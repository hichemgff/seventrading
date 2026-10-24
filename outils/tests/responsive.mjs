// Le responsive partout : parcourt les vues, fenêtres et onglets à une largeur donnée et liste
// ce qui sort de l'écran (défilement horizontal de la page, blocs qui dépassent à droite ou à
// gauche sans conteneur qui défile). Captures dans shots/resp/<largeur>/.
//   node responsive.mjs [largeur hauteur]   (390 844 par défaut ; essayer 360 740, 768 1024, 1024 768, 1280 800)
import fs from 'fs';
import {ouvrir,empireGros,OBJECTIFS_JS,OBJECTIFS_VOIR_JS,S} from './base.mjs';
const W=+(process.argv[2]||390),H=+(process.argv[3]||844);
const D=S+'shots/resp/'+W+'/'; fs.mkdirSync(D,{recursive:true});
const {p,errs,fin}=await ouvrir(8400+Math.round(W/10)%90,W,H,false);
await p.route(/flag-icons/,r=>r.continue());
await empireGros(p);
await p.evaluate(()=>{window.fbFns=null;currentUser={uid:'moi',email:'hichemgff@gmail.com'};try{appliquerAccesAdmin()}catch(e){}});
const ferme=()=>p.evaluate(()=>{
  document.querySelectorAll('.modal-overlay.active,.settings-overlay.active,[id$=overlay].on,[id$=overlay].active').forEach(m=>{if(!/login|boot/.test(m.id))m.classList.remove('active','on')});
  try{closeModal()}catch(e){}
  try{if(typeof cpf!=='undefined'){cpf.modal=false;cpf.fiche='';cpf.aff=false}}catch(e){}
  try{if(typeof mtFermer==='function'&&document.getElementById('mt'))mtFermer()}catch(e){}
  ['cpbFermer','cpaFermer','cpjFermer','dscCfgFermer','objCfgFermer'].forEach(f=>{try{if(typeof window[f]==='function')window[f](true)}catch(e){}});
  document.querySelectorAll('#cpb,#dsc-cfg,#obj-cfg').forEach(e=>e.remove());
  document.querySelectorAll('#cpf-portail,.cpa-ov,.jda-ov').forEach(e=>{if(e.id==='cpf-portail')e.innerHTML='';else e.remove()});
  document.documentElement.classList.remove('cpf-bloque');
});
const etats=[];
const vues=['home','dashboard','goals','learning','dico','compta-global','compta-mensuel','stats','sim','payout','risk','calendar','empire','macro','commu','comparateur','admin'];
vues.forEach(v=>etats.push(['vue '+v,`switchView('${v}')`]));
etats.push(['funded',"openPhase('funded')"],['challenge',"openPhase('challenge')"]);
etats.push(['page compte',"openAccountPage(Object.keys(getUserData().accounts)[0])"]);
etats.push(['page compte financé',"openAccountPage(Object.keys(getUserData().accounts).find(k=>getUserData().accounts[k].phase==='funded'))"]);
[0,1,2,3].forEach(i=>etats.push(['assistant '+i,`addAccount();wizState.size=50000;wizState.firm='Apex';wizStep=${i};renderWiz()`]));
etats.push(['mon profil',"openSettings()"]);
['fil','classement','comparer'].forEach(t=>etats.push(['commu '+t,`switchView('commu');socOnglet('${t}')`]));
etats.push(['profil commu',"switchView('commu');sfProfil(sfMoi())"]);
etats.push(['comparateur liste',"switchView('comparateur');cpfAller('liste');cpf.vueL='liste';renderComparateur()"]);
etats.push(['comparateur cartes',"switchView('comparateur');cpf.vueL='cartes';cpfAller('liste')"]);
etats.push(['comparateur fiche',"switchView('comparateur');cpfAller('liste');cpxFiche(cpfOffres('eval')[0].id)"]);
etats.push(['comparateur affiner',"switchView('comparateur');cpfAller('liste');cpxAffiner(true)"]);
etats.push(['comparaison 3',"switchView('comparateur');cpfAller('liste');var O=cpfOffres('eval');cpf.sel=[O[0].id,O[5].id,O[9].id];cpfModal(true)"]);
etats.push(['comparateur financé',"switchView('comparateur');cpf.sel=[];cpfAller('liste');cpfOnglet('fin')"]);
etats.push(['guides',"switchView('comparateur');cpfOnglet('eval');cpfAller('guides')"]);
['apex','topstep','lucid'].forEach(g=>etats.push(['guide '+g,`switchView('comparateur');cpfAller('guide','${g}')`]));
etats.push(['centre ajout',"switchView('compta-global');cpaOuvrir('saisie','expense')"]);
etats.push(['centre payout',"switchView('compta-global');cpaOuvrir('saisie','payout','payout')"]);
etats.push(['bilan',"switchView('compta-global');cpbOuvrir()"]);
etats.push(['compta journal',"switchView('compta-global');cpVue('j')"],['compta feuille',"switchView('compta-global');cpVue('j');var r=document.querySelector('#cp-j-g .cpj-r');r&&cpjOuvrir(r.dataset.t,r.dataset.id)"]);
etats.push(['discipline config',"switchView('risk');dscCfgOuvrir()"]);
etats.push(['objectifs config',"switchView('goals');objCfgOuvrir({})"]);
etats.push(['mode trading',"mtOuvrir()"]);
// Learning : la bibliothèque, l'entraînement, une leçon et ses schémas, une stratégie, une annonce, un parcours.
etats.push(['learning bibliothèque',"switchView('learning');LRN.ray='tous';LRN.niv=0;lrnOnglet('biblio')"],['learning entraînement',"switchView('learning');lrnOnglet('ent');lrnQzAction('lancer')"]);
[['leçon','pf-drawdown'],['tableaux','or-types'],['schémas','lm-niveaux'],['bougies','lm-bougies'],['ruine','rq-ruine'],['stratégie','st-silver'],['annonce','ann-cpi']]
  .forEach(([n,id])=>etats.push(['learning '+n,`lrnOuvrir('${id}')`]));
etats.push(['learning parcours',"lrnParcoursOuvrir('debuter')"]);
['pilotage','comptes','pf','com','firmes'].forEach(t=>etats.push(['admin '+t,`switchView('admin');cpfAdmOnglet('${t}')`]));
// Le Mode Trading : la bibliothèque, puis des blocs qui en viennent.
etats.push(['mode trading bibliothèque',"mtOuvrir();mtBibOuvrir()"]);
etats.push(['mode trading blocs ajoutés',"mtOuvrir();['vix','cpi','fg','secteurs','relatif','ndxlg'].forEach(function(i){mtBibAjouter(i)})"]);
// L'accueil avec des objectifs de la semaine et du mois : le bloc « Tes objectifs » (en dernier).
etats.push(['accueil objectifs',OBJECTIFS_JS+";switchView('home');"+OBJECTIFS_VOIR_JS+";(document.querySelector('#acc2 .a2o')||document.querySelector('#obj-acc')).scrollIntoView()"]);
const bilan=[];
let n=0;
for(const [nom,js] of etats){
  await ferme(); await p.evaluate(()=>window.scrollTo(0,0));
  try{await p.evaluate(js)}catch(e){console.log('!',nom,e.message.slice(0,90));continue}
  await p.waitForTimeout(900);
  // Fait paraître tout ce qui attend le défilement (guides, révélations)
  await p.evaluate(()=>{document.querySelectorAll('.cpx-rv').forEach(e=>e.classList.add('vu'));document.querySelectorAll('.jd-rv').forEach(e=>e.classList.add('jd-vu','vu'))});
  const r=await p.evaluate(()=>{
    const vw=innerWidth, out=[];
    const pageDeborde=document.documentElement.scrollWidth>vw+1;
    const coupe=(e)=>{ // un ancêtre qui découpe ou fait défiler : le dépassement est voulu
      for(let a=e.parentElement;a&&a!==document.body&&a!==document.documentElement;a=a.parentElement){
        const s=getComputedStyle(a);
        if(/(hidden|auto|scroll|clip)/.test(s.overflowX)||/(hidden|clip)/.test(s.overflow))return true;
        if(s.position==='fixed'){const q=a.getBoundingClientRect();if(q.right<=1||q.left>=vw-1)return true}
      }return false};
    const visible=(e)=>{const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0.02};
    const tous=[...document.querySelectorAll('body *')].filter(e=>!e.closest('svg,.v2-tick,.v2-aurore,#boot-overlay,#login-overlay,.cpf-tip,.jd-cf-pop,.jd-cal,[aria-hidden=true],script,style,link'));
    const hors=new Set();
    tous.forEach(e=>{const q=e.getBoundingClientRect();if(!q.width||!q.height)return;
      if((q.right>vw+1.5||q.left<-1.5)&&visible(e)&&!coupe(e)){const st=getComputedStyle(e);if(st.position==='fixed'&&(q.right<=1||q.left>=vw-1||st.pointerEvents==='none'))return;hors.add(e)}});
    hors.forEach(e=>{if(hors.has(e.parentElement))return;const q=e.getBoundingClientRect();
      out.push((e.parentElement&&e.parentElement.className?String(e.parentElement.className).split(' ')[0]+' > ':'')+(e.id?'#'+e.id:e.tagName.toLowerCase())+'.'+[...e.classList].slice(0,3).join('.')+' ['+Math.round(q.left)+'→'+Math.round(q.right)+']')});
    return {pageDeborde,sw:document.documentElement.scrollWidth,out:out.slice(0,8)};
  });
  n++;
  const f=D+String(n).padStart(2,'0')+'-'+nom.replace(/[^a-zà-ü0-9]+/gi,'-')+'.png';
  await p.screenshot({path:f}).catch(()=>{});
  if(r.pageDeborde||r.out.length){bilan.push(nom);console.log('✗',nom,r.pageDeborde?'(page '+r.sw+' > '+W+')':'','\n    '+r.out.join('\n    '))}
}
console.log(bilan.length?'\n'+bilan.length+' état(s) qui débordent à '+W+' px':'\nRien ne déborde à '+W+' px');
console.log(errs.length?errs.slice(0,6).join('\n'):'NO ERRORS');
await fin();
