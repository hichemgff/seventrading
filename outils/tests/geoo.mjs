import {ouvrir} from './base.mjs';
const {p,fin}=await ouvrir(8351,1500,1000,false);
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const mk=n=>Array.from({length:n},(_,i)=>({pl:120,notes:'',validated:false,status:'validated',date:'2026-09-0'+(i+1),trades:2,winrate:50,mood:'',hours:'',score:3}));
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{
    'A1':{propFirm:'Take Profit Trader',size:50000,phase:'challenge',state:'active',displayName:'TPT 50K #1',challenge:{target:3000,dailyTarget:600,daysCount:5,days:mk(4)},funded:{target:250,days:[]}},
    'A2':{propFirm:'Apex',size:50000,phase:'challenge',state:'active',displayName:'Apex 50K',challenge:{target:3000,dailyTarget:600,daysCount:5,days:mk(3)},funded:{target:250,days:[]}}}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');
});
await p.waitForTimeout(1200);
console.log(JSON.stringify(await p.evaluate(()=>{const c=[...document.querySelectorAll('.account-card')].filter(e=>e.offsetParent);return {cartes:c.length,tailles:c.map(e=>e.offsetWidth+"x"+e.offsetHeight),overflow:document.documentElement.scrollWidth>innerWidth}})));
await fin();
