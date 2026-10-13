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
await p.evaluate(()=>{
  const nom=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
  const ZONES='#cm-seuil,#soc-profil,#soc-signal,.cm-fil,.cm-pf,#sf-prof.on,#sf-story.on';
  window.__cm={
    // Les montants visibles hors d'une séance publiée ou d'un payout.
    montants(sel){
      const out=[];
      document.querySelectorAll(sel).forEach(root=>{
        const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
        while((n=w.nextNode())){
          const t=n.nodeValue;if(!/\$\s?\d|\d\s?\$|\d\s?€|\bUSD\b/.test(t))continue;
          const el=n.parentElement;if(!el||!el.getClientRects().length||el.closest('[data-montant]'))continue;
          out.push(nom(el)+' « '+t.trim().slice(0,30)+' »');
        }
      });
      return out;
    },
    // Ce qui sort de l'écran sans un conteneur qui défile ou coupe.
    debords(){
      const vw=document.documentElement.clientWidth,out=[];
      if(document.documentElement.scrollWidth>vw+1)out.push('page '+document.documentElement.scrollWidth+' > '+vw);
      document.querySelectorAll(ZONES).forEach(z=>z.querySelectorAll('*').forEach(e=>{
        const r=e.getBoundingClientRect();if(!r.width||!r.height||(r.right<=vw+1&&r.left>=-1))return;
        let a=e.parentElement;
        while(a&&a!==document.body){const s=getComputedStyle(a);
          if(/(auto|scroll|hidden|clip)/.test(s.overflowX)){const ra=a.getBoundingClientRect();if(ra.right<=vw+1&&ra.left>=-1)return}
          a=a.parentElement}
        out.push(nom(e)+' '+Math.round(r.left)+'→'+Math.round(r.right));
      }));
      return out.slice(0,8);
    },
    // Les cibles de moins de 40 px (au doigt). Un lien dans une phrase et le nom d'un auteur (son avatar,
    // juste à côté, mène au même endroit) en sont dispensés.
    petites(){
      const out=[];
      document.querySelectorAll(ZONES).forEach(z=>z.querySelectorAll('button,[role=tab],[role=radio],[role=button],[role=option],input:not([type=hidden]):not([type=file]),textarea').forEach(e=>{
        if(e.closest('.cm-texte p,.cm-c p,.cm-ex-t,.cm-e-note,.cm-pf-bio,.cm-pa-p,.cm-qui'))return;
        const t=e.matches('input[type=checkbox]')?(e.closest('label')||e):e;
        if(!t.getClientRects().length)return;
        const r=t.getBoundingClientRect();if(r.width<1||r.height<1)return;
        if(r.height<39.5||r.width<39.5)out.push(nom(t)+' '+Math.round(r.width)+'×'+Math.round(r.height));
      }));
      return [...new Set(out)].slice(0,10);
    },
    // Un libellé qui sort de son bouton (il déborde sur ses voisins), ou un nom de rubrique coupé.
    // Le texte d'un bloc qui coupe exprès (points de suspension) n'est compté que pour les rubriques.
    serres(){
      const out=[];
      document.querySelectorAll(ZONES).forEach(z=>z.querySelectorAll('button,[role=tab],[role=radio],[role=button],a.cm-btn').forEach(e=>{
        if(!e.getClientRects().length||!e.clientWidth)return;
        const r=e.getBoundingClientRect(),w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
        for(let t;(t=w.nextNode());){
          if(!t.nodeValue.trim())continue;
          let a=t.parentElement,coupe=false;
          while(a){if(/(hidden|clip|auto|scroll)/.test(getComputedStyle(a).overflowX)){coupe=true;break}if(a===e)break;a=a.parentElement}
          if(coupe){const el=t.parentElement;if(el.closest('.cm-tabs')&&el.scrollWidth>el.clientWidth+1)out.push('rubrique coupée « '+t.nodeValue.trim()+' »');continue}
          const g=document.createRange();g.selectNodeContents(t);const q=g.getBoundingClientRect();
          if(q.width&&(q.right>r.right+1||q.left<r.left-1))out.push(nom(e)+' « '+t.nodeValue.trim().slice(0,24)+' » '+Math.round(q.width)+' px pour '+Math.round(r.width));
        }
      }));
      return [...new Set(out)].slice(0,8);
    },
    // Les étiquettes d'un axe (mois de l'année, heures d'une séance, jours) ne se chevauchent pas.
    chevauche(){
      const out=[];
      document.querySelectorAll(ZONES).forEach(z=>z.querySelectorAll('.cm-histo-x,.cm-axe,.cm-c4-j').forEach(row=>{
        const r=[...row.children].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!=='none'&&e.textContent.trim())
          .map(e=>({t:e.textContent.trim(),b:e.getBoundingClientRect()})).filter(x=>x.b.width).sort((a,b)=>a.b.left-b.b.left);
        for(let i=1;i<r.length;i++)if(r[i].b.left<r[i-1].b.right-.5)out.push('« '+r[i-1].t+' » / « '+r[i].t+' »');
      }));
      return out.slice(0,6);
    },
    // Un bloc écrasé : son contenu est plus haut que lui et déborde sur ses voisins (un interrupteur
    // à hauteur minimale dans une colonne qui défile, par exemple).
    ecrases(){
      const out=[];
      document.querySelectorAll(ZONES).forEach(z=>z.querySelectorAll('.cm-sw,.cm-ligne,.cm-res-l,.cm-champ,.cm-seg button,.cm-menu-l button,.cm-e-photo,.cm-in,.cm-btn,.cm-pres').forEach(e=>{
        if(!e.getClientRects().length||!e.clientHeight)return;
        if(/(hidden|clip|auto|scroll)/.test(getComputedStyle(e).overflowY))return;
        if(e.scrollHeight>e.clientHeight+2)out.push(nom(e)+' « '+e.textContent.trim().slice(0,22)+' » '+e.scrollHeight+' px pour '+e.clientHeight);
      }));
      return [...new Set(out)].slice(0,8);
    },
    // Rien de natif : title, select, case à cocher visible.
    natif(){
      const out=[];
      document.querySelectorAll(ZONES).forEach(z=>{
        z.querySelectorAll('[title]').forEach(e=>out.push('title sur '+nom(e)));
        z.querySelectorAll('select').forEach(e=>{if(e.getClientRects().length)out.push('select '+nom(e))});
        z.querySelectorAll('input[type=checkbox]').forEach(e=>{if(e.getClientRects().length&&parseFloat(getComputedStyle(e).opacity)>.01)out.push('case visible '+nom(e))});
      });
      return out;
    }
  };
});
const controle=async(etape,o={})=>{
  const r=await p.evaluate(o=>({deb:__cm.debords(),ser:__cm.serres(),chv:__cm.chevauche(),ecr:__cm.ecrases(),pet:o.mobile?__cm.petites():[],nat:__cm.natif()}),{mobile});
  ok(!r.deb.length,etape+' : rien ne déborde'+(r.deb.length?' — '+r.deb.join(' | '):''));
  ok(!r.ser.length,etape+' : aucun libellé ne sort de son bouton'+(r.ser.length?' — '+r.ser.join(' | '):''));
  ok(!r.chv.length,etape+' : aucune étiquette d’axe n’en chevauche une autre'+(r.chv.length?' — '+r.chv.join(' | '):''));
  ok(!r.ecr.length,etape+' : aucun bloc écrasé (texte qui déborde sur le voisin)'+(r.ecr.length?' — '+r.ecr.join(' | '):''));
  if(mobile)ok(!r.pet.length,etape+' : cibles d’au moins 40 px'+(r.pet.length?' — '+r.pet.join(' | '):''));
  ok(!r.nat.length,etape+' : rien de natif (title, select, case visible)'+(r.nat.length?' — '+r.nat.join(' | '):''));
};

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
ok(T.t==='fil,profil,classement,comparer'&&T.ic.every(neutre),'les quatre rubriques, symboles blancs ou gris (plus de couleur d’identité) : '+T.ic.join(' · '));
ok(T.on==='fil'&&T.sel==='fil'&&T.pilF==='rgb(92, 92, 97)'&&!T.pilB&&+T.pil>.9,'Le Fil choisi : le pouce gris d’Apple glisse dessous ('+T.pilF+')');
ok(sansLis(T.lis)&&neutre(T.bord),'le pupitre : du verre sans liseré ni bord coloré');
ok(T.instr===4&&!/\$|€/.test(T.seuil),'le pupitre : 4 instruments, aucun montant (« '+T.seuil.replace(/\s+/g,' ').slice(0,90)+'… »)');
ok(/a |enchaîne/.test(T.pouls),'le pouls : '+T.pouls.replace(/\s+/g,' '));
await shot('fil');
await controle('le Fil');
// Les rubriques au clavier.
const kb=await p.evaluate(()=>{const b=document.querySelector('#cm-tabs [data-t=fil]');b.focus();return document.activeElement.dataset.t});
await p.keyboard.press('ArrowRight');
ok(kb==='fil'&&await p.evaluate(()=>document.activeElement.dataset.t)==='profil','flèche droite : le focus passe à « Mon profil »');
await p.keyboard.press('End');
ok(await p.evaluate(()=>document.activeElement.dataset.t)==='comparer','Fin : « Comparer les séances »');
// Le compositeur, le menu d'un post, la recherche, une story.
await p.evaluate(()=>{window.scrollTo(0,0);sfComposer(true)});await p.waitForTimeout(900);
const co=await p.evaluate(()=>{const c=document.querySelector('.cm-compo'),s=getComputedStyle(c),t=getComputedStyle(document.getElementById('sf-ta'));
  return {lis:getComputedStyle(c,'::before').content,b:s.borderTopColor,ta:t.backgroundColor,act:!!c.querySelector('.cm-act'),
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
for(const t of ['apercu','trophees','abonnements','records','posts']){
  await p.evaluate(t=>{sf.profil='u3';soc.onglet='profil';sf.svTab=t;renderCommu();window.scrollTo(0,0)},t);await p.waitForTimeout(700);
  const m=await p.evaluate(()=>__cm.montants('.cm-pf'));
  ok(!m.length,'profil de SniperNQ, onglet '+t+' : aucun montant hors séance publiée'+(m.length?' — '+m.join(' | '):''));
  if(t==='apercu'||t==='records')await controle('profil, '+t);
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
ok(sansLis(pr.lis)&&neutre(pr.b)&&neutre(pr.i)&&pr.pil==='rgb(92, 92, 97)'&&pr.sw===2&&pr.st==='res','Ta présence : du verre sans couleur (tuile grise), deux interrupteurs, la story en pastilles');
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
