import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8770+(W%13),W,H,false);
await empireGros(p);await communaute(p);
await p.evaluate(()=>{
  const db=__db;
  Object.assign(db['public/u3'],{bio:'Scalper NQ depuis 2021. Ouverture NY uniquement, 3 comptes Apex. #NQ',ville:'Lyon, France',tags:['Scalping','NQ','Order flow'],couv:2,
    suivis:['u2','u4','moi'],firmes:['Apex','Topstep','Take Profit Trader','Tradeify'],depuis:'2024-03-10'});
  Object.assign(db['public/u2'],{suivis:['u3']});Object.assign(db['public/u4'],{suivis:['u3','u5']});
  db['posts/p4']={uid:'u3',pseudo:'SniperNQ',texte:'Petite séance, deux trades propres.',img:false,cree:Date.now()-50*3600e3,votes:{u2:{l:true}},nCom:0,type:'seance',
    s:{iso:'2026-09-30',titre:'Séance du mercredi matin',net:265,n:2,win:100,best:180,d0:34200,d1:36000,pts:[0,85,265],mk:[1,1],cpt:['Apex 100K'],tr:[]}};
  db['posts/p5']={uid:'u3',pseudo:'SniperNQ',texte:'Mon plan du jour sur le NQ #plan',img:true,cree:Date.now()-70*3600e3,votes:{},nCom:0};
  db['postImg/p5']=db['postImg/p2'];
  switchView('commu');soc.posts=null;soc.public=null;soc.partage=null;sfProfil('u3');
});
await p.waitForTimeout(2800);
const L=(...a)=>console.log(...a);
L('en-tête :',await p.evaluate(()=>JSON.stringify({nom:document.querySelector('.cm-pf-qui h2').innerText,lignes:[...document.querySelectorAll('.cm-pf-li')].map(x=>x.innerText),
  mosaique:document.querySelectorAll('.cm-pf-m').length+' tuiles dont '+document.querySelectorAll('.cm-pf-m:not(.vide)').length+' pleines',
  quatre:document.querySelector('.cm-pf-4s-n b').innerText,pastilles:document.querySelectorAll('.cm-c4-l i.g,.cm-c4-l i.r').length,barres:[...document.querySelectorAll('.sv-bar,.cm-bar')].map(b=>b.innerText.replace(/\n/g,' ')),
  onglets:[...document.querySelectorAll('.cm-pf-tabs button')].map(b=>b.innerText),aside:[...document.querySelectorAll('.cm-pf-aside .cm-h3')].map(b=>b.innerText),
  trophees:document.querySelectorAll('.cm-tro>div').length,exploits:document.querySelectorAll('.cm-ex li').length,photos:document.querySelectorAll('.cm-photos button').length,
  histo:document.querySelectorAll('.cm-histo-b>div').length,activites:document.querySelectorAll('.cm-pa').length,clubs:document.querySelectorAll('.cm-clubs>span').length,
  comptes:document.querySelectorAll('.sv-chaussures>div,.cm-comptes>div').length,cmp:document.querySelectorAll('.cm-cmp tbody tr').length,bouclierClip:getComputedStyle(document.querySelector('.cm-bl.xl')).clipPath})));
await p.screenshot({path:S+'shots/sv_'+W+'_1.png'});
await p.evaluate(()=>window.scrollTo(0,820));await p.waitForTimeout(1200);await p.screenshot({path:S+'shots/sv_'+W+'_2.png'});
await p.evaluate(()=>window.scrollTo(0,1600));await p.waitForTimeout(1500);await p.screenshot({path:S+'shots/sv_'+W+'_3.png'});
await p.evaluate(()=>{sf.svMode='payouts';sf.svGran='mois';renderCommu()});await p.waitForTimeout(300);
L('histo mensuel payouts :',await p.evaluate(()=>document.querySelectorAll('.cm-histo-b>div').length+' barres, '+document.querySelectorAll('.cm-histo-b.payouts>div:not(.cm-histo-grille)>i').length));
for(const t of ['trophees','abonnements','records','posts']){await p.evaluate(t=>{sf.svTab=t;renderCommu()},t);await p.waitForTimeout(400);
  L('onglet',t,':',await p.evaluate(()=>document.querySelector('.cm-pf-main').innerText.replace(/\s+/g,' ').slice(0,140)))}
await p.evaluate(()=>{sf.svTab='abonnements';renderCommu()});await p.evaluate(()=>window.scrollTo(0,500));await p.waitForTimeout(400);
await p.screenshot({path:S+'shots/sv_'+W+'_abos.png'});
await p.evaluate(()=>{sf.svTab='apercu';sfSuivre('u3')});await p.waitForTimeout(400);
L('suivre :',await p.evaluate(()=>document.querySelector('.cm-pf-suivre').innerText+' · abonnés '+document.querySelectorAll('.cm-pf-soc b')[1].innerText));
await p.evaluate(()=>document.querySelector('.cm-tabs [data-t=profil]').click());await p.waitForTimeout(1400);
L('mon profil :',await p.evaluate(()=>document.querySelector('.cm-pf-qui h2').innerText+' · bouton='+document.querySelector('.cm-pf-act .cm-btn').innerText+' · comparaison='+!!document.querySelector('.cm-cmp')+' · comptes='+document.querySelectorAll('.sv-chaussures>div,.cm-comptes>div').length));
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(800);
await p.screenshot({path:S+'shots/sv_'+W+'_moi.png'});
await p.evaluate(()=>socOnglet('fil'));await p.waitForTimeout(800);
await p.click('#sf-p-p1 .cm-qui .cm-nom');await p.waitForTimeout(900);
L('depuis le fil :',await p.evaluate(()=>soc.onglet+' / '+document.querySelector('.cm-pf-qui h2').innerText));
console.log(errs.join('\n')||'NO ERRORS');await fin();
