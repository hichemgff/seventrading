// La page d'un profil, façon Instagram (18 octobre 2026) : la photo ronde, les publications, les abonnés et les
// abonnements en chiffres (un clic ouvre la liste), la bio, ses prop firms, ses 4 dernières semaines ; ses records
// en bulles (« à la une »), l'année et « Côte à côte » en feuilles ; les onglets Aperçu (le mur de toutes ses
// publications) et Trophées (et Enregistrés sur le sien) ; un clic sur une tuile ouvre la publication en grand.
//   node svtest.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8770+(W%13),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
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
const E=await p.evaluate(()=>{
  const av=document.querySelector('.cm-ig-av .cm-ro'), n=[...document.querySelectorAll('.cm-ig-n>button')];
  return {nom:(document.querySelector('.cm-ig-l1 h2')||{}).innerText||'',rond:av?getComputedStyle(av).borderRadius:'',
    n:n.map(b=>b.innerText.replace(/\s+/g,' ').trim()),lignes:[...document.querySelectorAll('.cm-pf-li')].map(x=>x.innerText.trim()),
    bio:(document.querySelector('.cm-pf-bio')||{}).innerText||'',firmes:document.querySelectorAll('.cm-ig-f>span').length,
    quatre:(document.querySelector('.cm-pf-4s-n b')||{}).innerText,pastilles:document.querySelectorAll('.cm-c4-l i.g,.cm-c4-l i.r').length,
    hl:[...document.querySelectorAll('.cm-hl-i em')].map(x=>x.innerText),onglets:[...document.querySelectorAll('.cm-ig-tabs button')].map(b=>b.innerText.replace(/\s+/g,' ').trim()),
    tuiles:document.querySelectorAll('#cm-ig-c .cm-tuile').length,img:document.querySelectorAll('#cm-ig-c .cm-tuile img').length,
    vieux:document.querySelectorAll('.cm-pa,.cm-pf-mos,.cm-pf-aside,.cm-rec,.cm-abos,.cm-clubs').length};
});
ok(E.nom.startsWith('SniperNQ')&&E.rond==='50%','en-tête : '+E.nom.split('\n')[0]+' · photo ronde ('+E.rond+')');
ok(E.n.length===3&&/^3 publications$/.test(E.n[0])&&/abonnés?$/.test(E.n[1])&&/^3 abonnements$/.test(E.n[2]),'les chiffres d’Instagram : '+E.n.join(' · '));
ok(E.lignes.some(x=>/Lyon/.test(x))&&!E.lignes.some(x=>/Trade depuis/.test(x))&&/Scalper NQ/.test(E.bio)&&E.firmes===4,'la bio, la ville, 4 prop firms ; plus de « Trade depuis » (retiré le 7 novembre 2026)');
ok(+E.quatre>0&&E.pastilles>0,'les 4 dernières semaines : '+E.quatre+' séances, '+E.pastilles+' pastilles');
ok(['Meilleure séance','Précision','Série verte','Semaine record','Payouts certifiés','Mois record','L’année','Côte à côte'].every(x=>E.hl.includes(x)),'les records à la une : '+E.hl.join(' · '));
ok(E.onglets.length===2&&/^Aperçu/.test(E.onglets[0])&&/^Trophées/.test(E.onglets[1]),'deux onglets (plus d’Abonnements ni de Records) : '+E.onglets.join(' · '));
ok(E.tuiles===3&&E.img>=1&&!E.vieux,'le mur : '+E.tuiles+' tuiles (une par publication), plus rien de l’ancien profil');
await p.screenshot({path:S+'shots/sv_'+W+'_1.png'});
// Une tuile ouvre la publication en grand ; ← → passent à la voisine ; Échap ferme et rend le focus.
await p.evaluate(()=>{const t=document.querySelector('#cm-ig-c .cm-tuile');t.scrollIntoView({block:'center'});t.focus();t.click()});await p.waitForTimeout(700);
const V=await p.evaluate(()=>({on:document.getElementById('cm-pv')&&document.getElementById('cm-pv').classList.contains('on'),n:(document.querySelector('.cm-pv-n')||{}).innerText,
  post:!!document.querySelector('#cm-pv .cm-post'),id:(document.querySelector('#cm-pv .cm-post')||{}).dataset?.pid}));
ok(V.on&&V.post&&V.n==='1 / 3','la publication en grand, « '+V.n+' »');
await p.screenshot({path:S+'shots/sv_'+W+'_vue.png'});
await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);
const V2=await p.evaluate(()=>({n:(document.querySelector('.cm-pv-n')||{}).innerText,id:(document.querySelector('#cm-pv .cm-post')||{}).dataset?.pid}));
ok(V2.n==='2 / 3'&&V2.id!==V.id,'→ : la publication suivante ('+V2.n+')');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.querySelector('#cm-pv.on')&&!!document.activeElement.closest('.cm-tuile')),'Échap ferme, le focus revient à la tuile');
// Les abonnés : la liste en feuille.
await p.evaluate(()=>document.querySelectorAll('.cm-ig-n>button')[1].click());await p.waitForTimeout(500);
ok(await p.evaluate(()=>document.getElementById('sf-prof').classList.contains('on')&&document.querySelectorAll('#sf-prof .cm-ligne').length>=2),'un clic sur « abonnés » ouvre la liste');
await p.screenshot({path:S+'shots/sv_'+W+'_abos.png'});
await p.evaluate(()=>spFermer(true));await p.waitForTimeout(300);
// L'année et « Côte à côte » : en feuilles.
await p.evaluate(()=>[...document.querySelectorAll('.cm-hl-i')].find(b=>/L’année/.test(b.innerText)).click());await p.waitForTimeout(500);
const A=await p.evaluate(()=>({b:document.querySelectorAll('#sf-prof .cm-histo-b>div:not(.cm-histo-grille)').length}));
ok(A.b>=48,'« L’année » : l’histogramme en feuille ('+A.b+' barres)');
await p.evaluate(()=>{sf.svMode='payouts';sf.svGran='mois';cmAnneeMaj()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelectorAll('#sf-prof .cm-histo-b.payouts>div:not(.cm-histo-grille)').length===12),'les payouts certifiés, mois par mois (12 barres)');
await p.evaluate(()=>spFermer(true));await p.waitForTimeout(300);
await p.evaluate(()=>[...document.querySelectorAll('.cm-hl-i')].find(b=>/Côte à côte/.test(b.innerText)).click());await p.waitForTimeout(500);
ok(await p.evaluate(()=>document.querySelectorAll('#sf-prof .cm-cmp tbody tr').length>=8&&!/\$/.test(document.querySelector('#sf-prof .cm-cmp').innerText)),'« Côte à côte » : ses chiffres et les miens, sans un montant');
await p.screenshot({path:S+'shots/sv_'+W+'_cote.png'});
await p.evaluate(()=>spFermer(true));await p.waitForTimeout(300);
// Trophées.
await p.evaluate(()=>{sf.svTab='trophees';renderCommu()});await p.waitForTimeout(500);
ok(await p.evaluate(()=>document.querySelectorAll('.cm-tro .cm-tr').length===10),'Trophées : la vitrine de dix');
// Suivre : le chiffre des abonnés suit.
await p.evaluate(()=>{sf.svTab='apercu';renderCommu()});await p.waitForTimeout(300);
const ab0=await p.evaluate(()=>parseInt(document.querySelectorAll('.cm-ig-n>button')[1].innerText));
await p.evaluate(()=>sfSuivre('u3'));await p.waitForTimeout(500);
const S1=await p.evaluate(()=>({b:document.querySelector('.cm-pf-suivre').innerText.trim(),ab:parseInt(document.querySelectorAll('.cm-ig-n>button')[1].innerText)}));
ok(/Abonné|Suivi/.test(S1.b)&&S1.ab===ab0+1,'Suivre : « '+S1.b+' », '+ab0+' → '+S1.ab+' abonnés');
// Mon profil : Modifier le profil, Enregistrés.
await p.evaluate(()=>document.querySelector('.cm-tabs [data-t=profil]').click());await p.waitForTimeout(1400);
const M=await p.evaluate(()=>({nom:document.querySelector('.cm-ig-l1 h2').innerText,b:document.querySelector('.cm-pf-act .cm-btn').innerText.trim(),
  cote:[...document.querySelectorAll('.cm-hl-i em')].some(x=>/Côte/.test(x.innerText)),onglets:[...document.querySelectorAll('.cm-ig-tabs button')].map(b=>b.innerText.replace(/\s+/g,' ').trim())}));
ok(/TomJedusor/.test(M.nom)&&/Modifier le profil/.test(M.b)&&!M.cote&&M.onglets.length===3&&/Enregistrés/.test(M.onglets[2]),'mon profil : « '+M.b+' », pas de côte à côte avec moi-même, '+M.onglets.join(' · '));
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(600);
await p.screenshot({path:S+'shots/sv_'+W+'_moi.png'});
// Depuis le fil, le nom d'un auteur mène à son profil.
await p.evaluate(()=>socOnglet('fil'));await p.waitForTimeout(800);
await p.evaluate(()=>{const n=document.querySelector('#sf-p-p1 .cm-qui .cm-nom');n.scrollIntoView({block:'center'});n.click()});await p.waitForTimeout(900);
ok(await p.evaluate(()=>soc.onglet==='profil'&&/LeaScalp/.test(document.querySelector('.cm-ig-l1 h2').innerText)),'depuis le fil : le profil de LeaScalp');
ok(await p.evaluate(()=>!document.querySelector('#view-commu [title],#cm-pv [title]')),'aucune bulle title');
ok(natives===0,'aucune boîte native');
console.log(errs.join('\n')||'NO ERRORS');await fin();
