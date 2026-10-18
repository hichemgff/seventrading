import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const {p,errs,fin}=await ouvrir(8762,1440,900,false);
await empireGros(p);await communaute(p);
const L=(...a)=>console.log(...a);
const recharger=async()=>{await p.evaluate(()=>{soc.posts=null;soc.public=null;soc.partage=null;renderCommu()});await p.waitForTimeout(1800)};
// SniperNQ est privé, personne n'est accepté ; ses trades complets sont dans prive/u3
await p.evaluate(()=>{
  const pu=__db['public/u3'], pa=__db['partage/u3'];
  __db['prive/u3']={pseudo:'SniperNQ',stats:pu.stats,jours:pa.jours,bio:'Scalper NQ, compte privé',ville:'Lyon',maj:Date.now()};
  __db['public/u3']={pseudo:'SniperNQ',visible:false,prive:true,suivis:['u2'],autorises:[],stats:{pay:0,jours:{}},maj:Date.now()};
  __db['partage/u3']={pseudo:'Privé',jours:{},maj:Date.now()};
  switchView('commu');
});
await recharger();
L('1. fil :',await p.evaluate(()=>[...document.querySelectorAll('.cm-post .cm-qui .cm-nom')].map(b=>b.innerText).join(', ')),'| stories :',await p.evaluate(()=>[...document.querySelectorAll('.cm-story b')].map(b=>b.innerText).join(', ')));
await p.evaluate(()=>sfProfil('u3'));await p.waitForTimeout(900);
L('   verrou :',await p.evaluate(()=>document.querySelector('.cm-pf-prive').innerText.replace(/\n+/g,' | ')));
await p.click('.cm-pf-prive .cm-pf-suivre');await p.waitForTimeout(700);
L('2. demande :',await p.evaluate(()=>document.querySelector('.cm-pf-prive .cm-pf-suivre').innerText+' · '+document.querySelector('.cm-pf-prive p').innerText+' · mes suivis publiés='+JSON.stringify(__db['public/moi'].suivis)));
await p.screenshot({path:S+'shots/abo_demande.png'});
// SniperNQ accepte
await p.evaluate(()=>{__db['public/u3'].autorises=['moi']});
await recharger();
await p.evaluate(()=>sfProfil('u3'));await p.waitForTimeout(1200);
L('3. accepté :',await p.evaluate(()=>JSON.stringify({verrou:!!document.querySelector('.cm-pf-prive'),bouton:document.querySelector('.cm-pf-suivre').innerText,bio:(document.querySelector('.cm-pf-bio')||{}).innerText,quatre:document.querySelector('.cm-pf-4s-n b').innerText,activites:document.querySelectorAll('.cm-pa').length})));
await p.evaluate(()=>socOnglet('fil'));await p.waitForTimeout(800);
L('   fil :',await p.evaluate(()=>[...document.querySelectorAll('.cm-post .cm-qui .cm-nom')].map(b=>b.innerText).join(', ')),'| stories :',await p.evaluate(()=>[...document.querySelectorAll('.cm-story b')].map(b=>b.innerText).join(', ')));
// Je suis privé et Eyniss me demande
await p.evaluate(()=>{getUserData().social.prive=true;__db['public/u2'].suivis=['u3','moi'];__db['public/u5'].suivis=['moi']});
await p.evaluate(async()=>{await socPublier()});
await recharger();
L('4. demandes :',await p.evaluate(()=>JSON.stringify({rail:[...document.querySelectorAll('.cm-fil-rail .cm-dem .cm-ligne .cm-nom')].map(b=>b.innerText),pastille:document.querySelector('.cm-tabs [data-t=profil]').dataset.n})));
await p.screenshot({path:S+'shots/abo_rail.png'});
await p.evaluate(()=>sfRepondre('u2',true));await p.waitForTimeout(600);
await p.evaluate(()=>sfRepondre('u5',false));await p.waitForTimeout(600);
L('   après :',await p.evaluate(()=>JSON.stringify({autorises:__db['public/moi'].autorises,prive:Object.keys(__db['prive/moi']||{}),demandes:sfDemandes(),abonnes:spAbonnes('moi')})));
// Mes abonnés : comme sur Instagram, un clic sur le nombre d'abonnés ouvre la liste.
await p.evaluate(()=>{sfProfil(sfMoi())});await p.waitForTimeout(900);
await p.evaluate(()=>document.querySelectorAll('.cm-ig-n>button')[1].click());await p.waitForTimeout(600);
await p.screenshot({path:S+'shots/abo_moi.png'});
L('   mes abonnés :',await p.evaluate(()=>(document.querySelector('#sf-prof .cm-sheet-b')||{innerText:'(pas de liste)'}).innerText.replace(/\s+/g,' ').slice(0,160)));
console.log(errs.join('\n')||'NO ERRORS');await fin();
