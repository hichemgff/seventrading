// La Communauté refaite : le socle (pupitre « En direct », rubriques, recherche, présence, signalements),
// le Fil et les profils. Vérifie, à chaque largeur :
//   · le style d'Apple (13 octobre 2026) : les rubriques en sélecteur segmenté (le pouce gris glisse sous la
//     rubrique choisie, symboles blancs ou gris), plus de couleur d'identité sur un bord ni de liseré (pupitre,
//     compositeur, bandeau d'un profil, ta présence), le champ du compositeur transparent dans sa carte ;
//   · aucun montant dans le pupitre ; sur les profils, un montant n'apparaît que dans une séance publiée
//     par le trader ou un payout (data-montant) ; un profil privé verrouillé ne montre rien ;
//   · aucune boîte native, aucun attribut title, aucun <select> ni case à cocher visible ;
//   · rien ne déborde de l'écran (hors rails qui défilent) ; sous 760 px, des cibles d'au moins 40 px ;
//   · aucun libellé ne sort de son bouton, aucune étiquette d'axe n'en chevauche une autre, aucun bloc
//     n'est écrasé (texte plus haut que sa boîte, qui déborde sur le voisin) ;
//   · les rubriques au clavier, la feuille « Modifier le profil » qui demande avant de perdre une saisie.
//   node commu.mjs [largeur hauteur]   (1440 900, 1280 800, 390 844, 360 740)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {poserControles,controleur} from './cmcontrole.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8811+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/commu_'+n+'_'+W+'.png'});
await empireGros(p);await communaute(p);
await p.evaluate(()=>{
  const db=__db;
  Object.assign(db['public/u3'],{bio:'Scalper NQ depuis 2021. Ouverture NY uniquement. #NQ',ville:'Lyon, France',tags:['Scalping','NQ'],couv:3,
    suivis:['u2','u4','moi'],firmes:['Apex','Topstep','Tradeify'],depuis:'2024-03-10'});
  Object.assign(db['public/u2'],{suivis:['u3']});
  db['posts/p4']={uid:'u3',pseudo:'SniperNQ',texte:'Petite séance, deux trades propres.',img:false,cree:Date.now()-50*3600e3,votes:{u2:{l:true}},nCom:0,type:'seance',
    s:{iso:'2026-09-30',titre:'Séance du mercredi matin',net:265,n:2,win:100,best:180,d0:34200,d1:36000,pts:[0,85,265],mk:[1,1],cpt:['Apex 100K'],tr:[]}};
  switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();
});
await p.waitForTimeout(2600);
// Les outils de contrôle, posés une fois dans la page.
await poserControles(p,'.cm-xp,#cm-pv.on,#cm-gv.on');
const controle=controleur(p,ok,mobile);

// 1. Le socle : les rubriques et leurs couleurs, le pupitre sans montant.
const T=await p.evaluate(()=>{
  const nav=document.getElementById('cm-tabs'),b=[...nav.querySelectorAll('button[data-t]')],pil=nav.querySelector('.cm-pil'),se=document.getElementById('cm-seuil');
  return {t:b.map(x=>x.dataset.t).join(','),ic:b.map(x=>getComputedStyle(x.querySelector('svg')).color),
    on:(nav.querySelector('button.on')||{}).dataset.t,sel:(nav.querySelector('[aria-selected=true]')||{}).dataset.t,
    pil:getComputedStyle(pil).opacity,pilF:getComputedStyle(pil).backgroundColor,pilB:parseFloat(getComputedStyle(pil).borderTopWidth)||0,
    lis:getComputedStyle(se,'::after').content,bord:getComputedStyle(se).borderTopColor,seuil:se.innerText,
    instr:document.querySelectorAll('#cm-s-instr .cm-in').length,pouls:(document.querySelector('#cm-pouls .cm-pouls-e')||{}).innerText||''};
});
// Une couleur neutre : blanc, gris ou noir (les canaux ne s'écartent pas), quelle que soit l'opacité.
const neutre=c=>{const m=(String(c).match(/[\d.]+/g)||[]).map(Number);return m.length>=3&&Math.max(m[0],m[1],m[2])-Math.min(m[0],m[1],m[2])<=12};
const sansLis=v=>/^(none|normal)$/.test(String(v||'none'));
// « La salle » (la salle des traders, traders.js, 6 novembre 2026) se place après le Fil ; « Le Pass » est le Minotor Pass depuis le 7.
ok(T.t==='fil,traders,explorer,pass,classement,comparer,profil'&&T.ic.every(neutre),'les sept rubriques (Le Fil, La salle, Explorer, Minotor Pass, Classement, Comparer, Mon profil), symboles blancs ou gris (plus de couleur d’identité) : '+T.t+' · '+T.ic.join(' · '));
// au téléphone (la barre d'onglets flottante du plein écran), le pouce est un verre clair (sphere.css, 7 novembre 2026)
const pouceOk=c=>c==='rgb(92, 92, 97)'||(W<=900&&c==='rgba(255, 255, 255, 0.15)');
ok(T.on==='fil'&&T.sel==='fil'&&pouceOk(T.pilF)&&!T.pilB&&+T.pil>.9,'Le Fil choisi : le pouce gris d’Apple glisse dessous ('+T.pilF+')');
ok(sansLis(T.lis)&&neutre(T.bord),'le pupitre : du verre sans liseré ni bord coloré');
ok(T.instr===4&&!/\$|€/.test(T.seuil),'le pupitre : 4 instruments, aucun montant (« '+T.seuil.replace(/\s+/g,' ').slice(0,90)+'… »)');
ok(/a |enchaîne/.test(T.pouls),'le pouls : '+T.pouls.replace(/\s+/g,' '));
await shot('fil');
await controle('le Fil');
// Les rubriques au clavier.
const kb=await p.evaluate(()=>{const b=document.querySelector('#cm-tabs [data-t=fil]');b.focus();return document.activeElement.dataset.t});
await p.keyboard.press('ArrowRight');
ok(kb==='fil'&&await p.evaluate(()=>document.activeElement.dataset.t)==='traders','flèche droite : le focus passe à « La salle »');
await p.keyboard.press('End');
ok(await p.evaluate(()=>document.activeElement.dataset.t)==='profil','Fin : « Mon profil »');
// Le compositeur, le menu d'un post, la recherche, une story.
await p.evaluate(()=>{window.scrollTo(0,0);sfComposer(true)});await p.waitForTimeout(900);
const co=await p.evaluate(()=>{const c=document.querySelector('.cm-compo'),s=getComputedStyle(c),t=getComputedStyle(document.getElementById('sf-ta'));
  return {lis:getComputedStyle(c,'::before').content,b:s.borderTopColor,ta:t.backgroundColor,act:!!c.querySelector('.cm-act,.cm-g'),
    puces:[...c.querySelectorAll('.cm-chip svg')].map(x=>getComputedStyle(x).color)}});
ok(sansLis(co.lis)&&neutre(co.b)&&co.ta==='rgba(0, 0, 0, 0)'&&co.puces.every(neutre)&&co.act,'le compositeur : la carte de verre est le champ (sans liseré, champ transparent, symboles blancs), la séance jointe');
await controle('le compositeur');
await p.evaluate(()=>{const b=document.querySelector('.cm-post .cm-menu-b');b.scrollIntoView({block:'center'});b.click()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!document.querySelector('.cm-menu.on [role=menuitem]')),'le menu d’un post s’ouvre (liste maison)');
await controle('le menu d’un post');
await p.keyboard.press('Escape');
ok(await p.evaluate(()=>!document.querySelector('.cm-menu.on')),'Échap ferme le menu');
await p.evaluate(()=>{window.scrollTo(0,0);const q=document.getElementById('sf-q');q.focus();q.value='sni';sfChercher('sni')});await p.waitForTimeout(400);
ok(await p.evaluate(()=>[...document.querySelectorAll('#sf-res .cm-res-l')].map(x=>x.innerText).join('|').includes('SniperNQ')),'la recherche trouve SniperNQ');
await controle('la recherche');
await p.evaluate(()=>{sfChercherFermer();document.getElementById('sf-q').value='';document.activeElement.blur();sfStoryOuvrir(1)});await p.waitForTimeout(1200);
await shot('story');
await controle('une story');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
// L'image agrandie : la visionneuse maison, Échap la ferme.
await p.evaluate(()=>{const i=document.querySelector('#sf-p-p2 .cm-media-img img');i.scrollIntoView({block:'center'});i.click()});await p.waitForTimeout(400);
ok(await p.evaluate(()=>document.getElementById('soc-lb').classList.contains('on')&&!!document.querySelector('#soc-lb .cm-lb-x')),'un graphique s’agrandit dans la visionneuse maison');
await p.keyboard.press('Escape');
ok(await p.evaluate(()=>!document.getElementById('soc-lb').classList.contains('on')),'Échap ferme la visionneuse');
// Les signalements, vus par un admin.
await p.evaluate(()=>{window.__adm=adminAutorise;adminAutorise=()=>true;soc.signaux=[{id:'r1',pid:'p1',raison:'Spam répété'}];window.scrollTo(0,0);renderCommu()});await p.waitForTimeout(500);
ok(await p.evaluate(()=>/1 signalement/.test((document.querySelector('#soc-signal .cm-sig')||{}).innerText||'')),'les signalements s’affichent pour un admin');
await controle('les signalements');
await p.evaluate(()=>{adminAutorise=window.__adm;soc.signaux=[];renderCommu()});

// 2. Les profils : jamais un montant hors séance publiée ou payout.
for(const t of ['apercu','trophees']){
  await p.evaluate(t=>{sf.profil='u3';soc.onglet='profil';sf.svTab=t;renderCommu();window.scrollTo(0,0)},t);await p.waitForTimeout(700);
  const m=await p.evaluate(()=>__cm.montants('.cm-pf'));
  ok(!m.length,'profil de SniperNQ, onglet '+t+' : aucun montant hors séance publiée'+(m.length?' — '+m.join(' | '):''));
  await controle('profil, '+t);
}
const pf=await p.evaluate(()=>{const h=document.querySelector('.cm-pf-hero');
  return {lis:getComputedStyle(h,'::before').content,b:getComputedStyle(h).borderTopColor,pil:getComputedStyle(document.querySelector('.cm-pf-tabs .cm-pil')).backgroundColor}});
ok(sansLis(pf.lis)&&neutre(pf.b)&&pf.pil==='rgb(92, 92, 97)','le profil : bandeau de verre sans liseré ni couleur, onglets au pouce gris');
await p.evaluate(()=>{sf.svTab='apercu';sf.profil='u2';renderCommu()});await p.waitForTimeout(600);
const m2=await p.evaluate(()=>({m:__cm.montants('.cm-pf'),s:document.querySelectorAll('.cm-pf [data-montant=seance]').length}));
ok(!m2.m.length&&m2.s===0,'profil d’Eyniss (aucune séance publiée) : aucun montant');
await p.evaluate(()=>{sf.svTab='apercu';sfProfil(sfMoi())});await p.waitForTimeout(800);
ok(await p.evaluate(()=>!__cm.montants('.cm-pf').length&&!document.querySelector('.cm-cmp')),'mon profil : aucun montant, pas de comparaison avec moi-même');
await shot('profil');
// La feuille « Modifier le profil » : interrupteurs maison, et rien ne se perd par mégarde.
await p.evaluate(()=>spEditer());await p.waitForTimeout(500);
await shot('edition');
await controle('Modifier le profil');
await p.evaluate(()=>{const t=document.getElementById('sp-bio');t.value='Nouvelle bio';t.dispatchEvent(new Event('input'))});
await p.keyboard.press('Escape');await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!document.querySelector('.jda-ov.on,.jda.on')||/Abandonner tes modifications/.test(document.body.innerText)),'Échap avec une saisie : la fenêtre maison demande avant d’abandonner');
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^Continuer$/.test(b.textContent.trim())&&b.offsetParent);b&&b.click()});await p.waitForTimeout(400);
ok(await p.evaluate(()=>document.getElementById('sf-prof').classList.contains('on')&&document.getElementById('sp-bio').value==='Nouvelle bio'),'« Continuer » : la feuille reste ouverte, la saisie intacte');
await p.evaluate(()=>{document.querySelector('.cm-sheet-pied .cm-btn:not(.cm-dore)').click()});await p.waitForTimeout(400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^Abandonner$/.test(b.textContent.trim())&&b.offsetParent);b&&b.click()});await p.waitForTimeout(500);
ok(await p.evaluate(()=>!document.getElementById('sf-prof').classList.contains('on')&&getUserData().social.bio!=='Nouvelle bio'),'« Abandonner » : fermée, rien d’enregistré');
// Un profil privé, vu par un non-abonné : le nom et c'est tout.
await p.evaluate(()=>{__db['public/u3']={pseudo:'SniperNQ',visible:false,prive:true,stats:{pay:0,jours:{}},maj:Date.now()};soc.posts=null;soc.public=null;soc.partage=null;sfProfil('u3')});
await p.waitForTimeout(2200);
const pv=await p.evaluate(()=>({p:!!document.querySelector('.cm-pf-prive'),s:!!document.querySelector('.cm-pf-4s,.cm-pa,.cm-tro'),m:__cm.montants('.cm-pf'),
  seuil:document.getElementById('cm-seuil').innerText}));
ok(pv.p&&!pv.s&&!pv.m.length,'profil privé verrouillé : ni stats, ni activités, ni montant');
ok(!/SniperNQ/.test(pv.seuil),'le pupitre ne montre pas un profil privé');
await controle('profil privé');

// 3. Ta présence (Classement) : interrupteurs maison, aucune case visible.
await p.evaluate(()=>{getUserData().social.prive=false;socOnglet('classement')});await p.waitForTimeout(1500);
const pr=await p.evaluate(()=>{const s=document.querySelector('.cm-pres');
  return {lis:getComputedStyle(s,'::before').content,b:getComputedStyle(s).borderTopColor,i:getComputedStyle(s.querySelector('.cm-pres-i')).backgroundColor,
    sw:document.querySelectorAll('.cm-pres label.cm-sw input[role=switch]').length,st:(document.getElementById('soc-story')||{}).value,
    pil:getComputedStyle(document.querySelector('#cm-tabs .cm-pil')).backgroundColor}});
ok(sansLis(pr.lis)&&neutre(pr.b)&&neutre(pr.i)&&pouceOk(pr.pil)&&pr.sw===2&&pr.st==='res','Ta présence : du verre sans couleur (tuile grise), deux interrupteurs, la story en pastilles');
await shot('classement');
await controle('Ta présence');
// Ta présence repliée dès que le pseudo est choisi : une ligne de résumé ; « Régler » la déplie, « Replier » la replie.
const rp=await p.evaluate(()=>{const s=document.querySelector('.cm-pres');return {ferme:!s.classList.contains('ouvert'),puces:s.querySelectorAll('.cm-pres-p').length,h:s.getBoundingClientRect().height}});
ok(rp.ferme&&rp.puces===4&&rp.h<(W<=760?200:110),'Ta présence repliée en une ligne de résumé ('+Math.round(rp.h)+' px)');
await p.evaluate(()=>document.querySelector('.cm-pres-regler').scrollIntoView({block:'center'}));
await p.click('.cm-pres-regler');await p.waitForTimeout(250);
ok(await p.evaluate(()=>document.querySelector('.cm-pres').classList.contains('ouvert')&&document.activeElement&&document.activeElement.id==='soc-pseudo'),'« Régler » la déplie, le pseudo prend le focus');
await p.click('.cm-pres-replier');await p.waitForTimeout(250);
ok(await p.evaluate(()=>!document.querySelector('.cm-pres').classList.contains('ouvert')),'« Replier » la replie');
// Un membre sans pseudo, un fil vide : les invitations, pas de trou.
await p.evaluate(()=>{const d=getUserData();window.__ps=d.social.pseudo;d.social.pseudo='';soc.posts=[];soc.onglet='fil';renderCommu()});await p.waitForTimeout(500);
ok(await p.evaluate(()=>!!document.querySelector('.cm-compo-vide .cm-dore')&&!!document.querySelector('.cm-liste .cm-vide')),'sans pseudo : l’invitation à le choisir ; fil vide : « Le fil t’attend »');
await controle('fil vide');
await p.evaluate(()=>{getUserData().social.pseudo=window.__ps;soc.posts=null;renderCommu()});await p.waitForTimeout(1500);
// Moins de mouvement : rien ne bouge.
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');socOnglet('fil')});await p.waitForTimeout(800);
ok(await p.evaluate(()=>getComputedStyle(document.getElementById('cm-s-mot')).animationName==='none'&&getComputedStyle(document.querySelector('.cm-ring:not(.vu)')||document.body,'::before').animationName==='none'),'mouvement réduit : le jour du pupitre et les anneaux des stories restent immobiles');
ok(natives===0,'aucune boîte native');
console.log(errs.length?errs.slice(0,5).join('\n'):'NO ERRORS');
await fin();
