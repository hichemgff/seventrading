// Les dates ne dépendent pas du fuseau de l'appareil : un trader aux Antilles (UTC−4) ou au Québec
// lit et écrit les mêmes jours qu'à Paris (heure de référence de Minotor). Le navigateur est lancé
// dans le fuseau donné, à une heure où Paris est déjà le lendemain.
//   node fuseau.mjs [America/Martinique]
import {ouvrir,S} from './base.mjs';
const TZ=process.argv[2]||'America/Martinique';
process.env.TZ=TZ;
const {p,errs,fin}=await ouvrir(8497,1440,900,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message().slice(0,60));d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
// Le 12 octobre 2026 à 23 h 30 UTC : 19 h 30 aux Antilles, déjà 1 h 30 le 13 à Paris.
await p.clock.setFixedTime(new Date('2026-10-12T23:30:00Z'));
await p.reload();await p.waitForTimeout(900);
await p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:16000}).catch(()=>{});
const base=await p.evaluate(()=>({tz:Intl.DateTimeFormat().resolvedOptions().timeZone,auj:todayISO()}));
ok(base.tz===TZ&&base.auj==='2026-10-13','fuseau de l’appareil '+base.tz+', aujourd’hui à Paris : '+base.auj);
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const j=(d,pl)=>Object.assign(emptyDay(),{date:d,pl,status:pl>0?'validated':'failed',validated:pl>0});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{
    'ACC-01-C':{propFirm:'Apex',size:50000,phase:'challenge',state:'active',displayName:'Apex 50K',createdAt:'2026-10-01',challenge:{target:3000,days:[j('2026-10-05',400)]},funded:{target:250,days:[]}},
    'ACC-01-F':{propFirm:'Topstep',size:50000,phase:'funded',state:'active',displayName:'Topstep 50K',createdAt:'2026-09-01',challenge:{target:3000,days:[]},
      funded:{target:250,days:[j('2026-10-12',900)],retraits:[{date:'2026-10-12',montant:500,split:90}]}}}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
});
// Une date seule s'affiche telle quelle (lue en UTC, elle reculait d'un jour à l'ouest de Greenwich)
ok(await p.evaluate(()=>fmtDay('2026-10-12'))==='12 oct. 2026','fmtDay(« 2026-10-12 ») : '+await p.evaluate(()=>fmtDay('2026-10-12')));
await p.evaluate(()=>{vueLive=false;openPhase('funded');openAccountPage('ACC-01-F')});await p.waitForTimeout(800);
const po=await p.evaluate(()=>[...document.querySelectorAll('.po-liste .po-l span')].map(e=>e.textContent).join(' | '));
ok(/12 oct\. 2026/.test(po),'fiche : le payout du 12 octobre est daté du 12 octobre ('+po+')');
await p.screenshot({path:S+'shots/fuseau_fiche.png'});
// Un compte créé ou validé maintenant est daté du jour de Paris (le 13), pas de la veille en UTC
const cree=await p.evaluate(()=>{openPhase('challenge');addAccount();wizState.size=50000;wizState.firm='Bulenox';createAccountFromWizard();
  const A=getUserData().accounts;const k=Object.keys(A).find(k=>A[k].propFirm==='Bulenox');return A[k].createdAt});
ok(cree==='2026-10-13','compte créé : '+cree);
const fin_=await p.evaluate(()=>{validerChallenge({nom:'ACC-01-C',live:false,buffer:0,activation:0});
  const A=getUserData().accounts;const k=Object.keys(A).find(k=>A[k].sourceChallengeName==='ACC-01-C');return {passe:A['ACC-01-C'].passedAt,cree:A[k].createdAt}});
ok(fin_.passe==='2026-10-13'&&fin_.cree==='2026-10-13','challenge validé le '+fin_.passe+', financé créé le '+fin_.cree);
// Le 31 octobre, la palette propose toujours les douze derniers mois (de novembre 2025 à octobre 2026) :
// reculer d'un mois depuis un 31 sautait un mois (« 31 septembre » = 1er octobre)
await p.clock.setFixedTime(new Date('2026-10-31T10:00:00Z'));
await p.evaluate(()=>{ouvrirPalette()});await p.waitForTimeout(300);
await p.fill('#jdk-q','2025');await p.waitForTimeout(400);
const mois=await p.evaluate(()=>[...document.querySelectorAll('.jdk-it')].map(e=>e.textContent).filter(t=>/2025/.test(t)).map(t=>t.match(/(\S+) 2025/)[1]));
await p.keyboard.press('Escape');
ok(mois.includes('Novembre')&&mois.includes('Décembre'),'palette le 31 : les mois de 2025 proposés — '+mois.join(', '));
ok(!natives.length,'aucune fenêtre native '+natives.join(' ; '));
ok(!errs.length,'aucune erreur '+errs.slice(0,3).join(' ; '));
await fin();
