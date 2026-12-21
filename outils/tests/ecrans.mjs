// Les écrans d'ordinateur (9 novembre 2026, demande de l'utilisateur : « adapte le site à tout type d'écran, un portable 13, 14 ou
// 16 pouces, mais aussi des écrans externes plus grands ; fais un check complet pour voir s'il y a des bugs d'affichage ») : parcourt
// les vues, fenêtres, rubriques et onglets à une taille de fenêtre donnée (la zone utile du navigateur, barre d'outils déduite) et
// relève quatre sortes de défauts :
//   · ce qui sort de l'écran en largeur (la page défile de côté, un bloc dépasse sans conteneur qui défile) ;
//   · ce qui est coupé en bas d'une couche fixe (fenêtre, feuille, Mode Trading) sans qu'on puisse y défiler ;
//   · des boutons ou des champs qui se chevauchent (tous deux visibles et cliquables) ;
//   · du texte coupé net (débordement caché sans points de suspension).
// Captures dans shots/ecrans/<largeur>x<hauteur>/, bilan dans bilan.json.
//   node ecrans.mjs [largeur hauteur]   (1440 789 par défaut — voir TAILLES dans ecrans-tout.sh)
import fs from 'fs';
import {ouvrir,empireGros,OBJECTIFS_JS,OBJECTIFS_VOIR_JS,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||789);
const D=S+'shots/ecrans/'+W+'x'+H+'/'; fs.mkdirSync(D,{recursive:true});
const {p,errs,fin}=await ouvrir(8700+Math.round(W/10+H/7)%250,W,H,false);
await p.route(/flag-icons/,r=>r.continue());
await empireGros(p);
await p.evaluate(()=>{window.fbFns=null;currentUser={uid:'moi',email:'hichemgff@gmail.com'};try{appliquerAccesAdmin()}catch(e){}});
const ferme=()=>p.evaluate(()=>{
  document.querySelectorAll('.modal-overlay.active,.settings-overlay.active,[id$=overlay].on,[id$=overlay].active').forEach(m=>{if(!/login|boot/.test(m.id))m.classList.remove('active','on')});
  try{closeModal()}catch(e){}
  try{if(typeof cpf!=='undefined'){cpf.modal=false;cpf.fiche='';cpf.aff=false}}catch(e){}
  try{if(typeof mtFermer==='function'&&document.getElementById('mt'))mtFermer()}catch(e){}
  ['cpbFermer','cpaFermer','cpjFermer','dscCfgFermer','objCfgFermer','eqFermer','rituelFermer','tvnFermer'].forEach(f=>{try{if(typeof window[f]==='function')window[f](true)}catch(e){}});
  document.querySelectorAll('#cpb,#dsc-cfg,#obj-cfg').forEach(e=>e.remove());
  document.querySelectorAll('#cpf-portail,.cpa-ov,.jda-ov').forEach(e=>{if(e.id==='cpf-portail')e.innerHTML='';else e.remove()});
  document.documentElement.classList.remove('cpf-bloque');
  try{closeSidebar()}catch(e){}try{fermerPalette()}catch(e){}
  document.querySelectorAll('.jdk-ov,.jdk.on,#ec-story').forEach(e=>{try{e.classList.remove('on','active')}catch(_){}});try{if(typeof ecSimStop==='function')ecSimStop()}catch(e){}
});
const etats=[];
['home','dashboard','goals','learning','compta-global','compta-mensuel','stats','sim','payout','risk','calendar','empire','commu','comparateur','admin']
  .forEach(v=>etats.push(['vue '+v,`switchView('${v}')`]));
etats.push(['financés',"openPhase('funded')"],['challenges',"openPhase('challenge')"],['live',"openPhase('live')"],['démo',"openPhase('demo')"]);
etats.push(['page compte',"openAccountPage(Object.keys(getUserData().accounts)[0])"]);
etats.push(['page compte financé',"openAccountPage(Object.keys(getUserData().accounts).find(k=>getUserData().accounts[k].phase==='funded'))"]);
[0,1,2,3].forEach(i=>etats.push(['assistant '+i,`addAccount();wizState.size=50000;wizState.firm='Apex';wizStep=${i};renderWiz()`]));
etats.push(['mon profil',"openSettings()"]);
['fil','explorer','pass','classement','comparer','traders'].forEach(t=>etats.push(['commu '+t,`switchView('commu');socOnglet('${t}')`]));
etats.push(['profil commu',"switchView('commu');sfProfil(sfMoi())"]);
etats.push(['ma stratégie',"ouvrirRituel()"]);
etats.push(['comparateur liste',"switchView('comparateur');cpfAller('liste');cpf.vueL='liste';renderComparateur()"]);
etats.push(['comparateur cartes',"switchView('comparateur');cpf.vueL='cartes';cpfAller('liste')"]);
etats.push(['comparateur fiche',"switchView('comparateur');cpfAller('liste');cpxFiche(cpfOffres('eval')[0].id)"]);
etats.push(['comparaison 3',"switchView('comparateur');cpfAller('liste');var O=cpfOffres('eval');cpf.sel=[O[0].id,O[5].id,O[9].id];cpfModal(true)"]);
etats.push(['guides',"switchView('comparateur');cpfOnglet('eval');cpfAller('guides')"]);
etats.push(['guide apex',"switchView('comparateur');cpfAller('guide','apex')"]);
etats.push(['centre ajout',"switchView('compta-global');cpaOuvrir('saisie','expense')"]);
etats.push(['bilan',"switchView('compta-global');cpbOuvrir()"]);
etats.push(['compta journal',"switchView('compta-global');cpVue('j')"]);
etats.push(['discipline config',"switchView('risk');dscCfgOuvrir()"]);
etats.push(['objectifs config',"switchView('goals');objCfgOuvrir({})"]);
etats.push(['mode trading',"mtOuvrir()"]);
etats.push(['mode trading bibliothèque',"mtOuvrir();mtBibOuvrir()"]);
etats.push(['learning leçon',"lrnOuvrir('pf-drawdown')"]);
['pilotage','comptes','pf'].forEach(t=>etats.push(['admin '+t,`switchView('admin');cpfAdmOnglet('${t}')`]));
// Le menu ouvert (le tiroir des téléphones), la palette, l'École (sa démo : formateur, salon, amphi ; l'élève et son parcours).
etats.push(['menu ouvert',"toggleSidebar()"],['palette',"ouvrirPalette()"]);
etats.push(['école démo',"switchView('ecole');ecDemoOuvrir()"],['école salon',"switchView('ecole');ecDemoOuvrir();ecOnglet('salon')"],
  ['école amphi',"switchView('ecole');ecDemoOuvrir();ecOnglet('amphi')"],['école cours',"switchView('ecole');ecDemoOuvrir();ecOnglet('cours')"],
  ['école élève parcours',"switchView('ecole');ecDemoOuvrir();ecRole('eleve');ecOnglet('parcours')"]);
etats.push(['accueil objectifs',OBJECTIFS_JS+";switchView('home');"+OBJECTIFS_VOIR_JS]);

const MESURE=()=>{
  const vw=innerWidth, vh=innerHeight, out={larg:[],bas:[],chev:[],texte:[]};
  const nom=e=>(e.id?'#'+e.id:e.tagName.toLowerCase())+([...e.classList].slice(0,3).map(c=>'.'+c).join(''));
  const chemin=e=>{const p=e.parentElement;return (p&&p.className&&typeof p.className==='string'?p.className.split(' ')[0]+' > ':'')+nom(e)};
  const visible=e=>{const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0.02};
  const exclu=e=>!!e.closest('svg,canvas,.v2-tick,.v2-aurore,#boot-overlay,#login-overlay,.cpf-tip,.jd-cf-pop,.jd-cal,[aria-hidden=true],script,style,link,.jd-tip,#ntf-banc,#tvx-banc,.toast');
  const tous=[...document.querySelectorAll('body *')].filter(e=>!exclu(e));
  // 1. En largeur (la règle de responsive.mjs)
  const coupe=(e)=>{for(let a=e.parentElement;a&&a!==document.body&&a!==document.documentElement;a=a.parentElement){
      const s=getComputedStyle(a);
      if(/(hidden|auto|scroll|clip)/.test(s.overflowX)||/(hidden|clip)/.test(s.overflow))return true;
      if(s.position==='fixed'){const q=a.getBoundingClientRect();if(q.right<=1||q.left>=vw-1)return true}
    }return false};
  const pageDeborde=document.documentElement.scrollWidth>vw+1;
  const hors=new Set();
  tous.forEach(e=>{const q=e.getBoundingClientRect();if(!q.width||!q.height)return;
    if((q.right>vw+1.5||q.left<-1.5)&&visible(e)&&!coupe(e)){const st=getComputedStyle(e);if(st.position==='fixed'&&(q.right<=1||q.left>=vw-1||st.pointerEvents==='none'))return;hors.add(e)}});
  hors.forEach(e=>{if(hors.has(e.parentElement))return;const q=e.getBoundingClientRect();out.larg.push(chemin(e)+' ['+Math.round(q.left)+'→'+Math.round(q.right)+']')});
  // 2. Coupé en bas (ou en haut) d'une couche fixe sans défilement possible
  const bas=new Set();
  tous.forEach(e=>{
    if(e.children.length&&!/^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL)$/.test(e.tagName))return;      // les feuilles et les contrôles
    const q=e.getBoundingClientRect();if(q.width<2||q.height<2)return;
    if(q.bottom<=vh+1&&q.top>=-1)return;
    if(!visible(e))return;
    let fixe=null,def=false,cache=false;
    for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){
      const s=getComputedStyle(a);
      if(/(auto|scroll)/.test(s.overflowY)&&a.scrollHeight>a.clientHeight+1){def=true;break}
      if(/(hidden|clip)/.test(s.overflowY)||/(hidden|clip)/.test(s.overflow)){const r=a.getBoundingClientRect();if(q.top>=r.bottom-1||q.bottom<=r.top+1){cache=true;break}}
      if(s.position==='fixed'){fixe=a;break}
    }
    if(fixe&&!def&&!cache){const st=getComputedStyle(fixe);if(st.pointerEvents==='none'||+st.opacity<.05)return;bas.add(e)}
  });
  [...bas].slice(0,40).forEach(e=>{const q=e.getBoundingClientRect();out.bas.push(chemin(e)+' ['+Math.round(q.top)+'→'+Math.round(q.bottom)+' / '+vh+'] « '+String(e.textContent||e.value||'').trim().slice(0,30)+' »')});
  // 3. Des contrôles qui se chevauchent (tous deux au premier plan en leur centre)
  const ctl=[...document.querySelectorAll('button,a[href],[role=button],[role=tab],[role=switch],input:not([type=hidden]),select,textarea')].filter(e=>{
    if(exclu(e)||!visible(e))return false;const q=e.getBoundingClientRect();if(q.width<4||q.height<4||q.bottom<0||q.top>vh||q.right<0||q.left>vw)return false;
    if(getComputedStyle(e).pointerEvents==='none')return false;
    const t=document.elementFromPoint(Math.min(vw-1,Math.max(0,q.left+q.width/2)),Math.min(vh-1,Math.max(0,q.top+q.height/2)));return !!t&&(t===e||e.contains(t)||t.contains(e))});
  for(let i=0;i<ctl.length;i++)for(let j=i+1;j<ctl.length;j++){
    const a=ctl[i],b=ctl[j];if(a.contains(b)||b.contains(a))continue;
    const colle=e=>{for(let x=e;x&&x!==document.body;x=x.parentElement)if(getComputedStyle(x).position==='sticky')return true;return false};
    if(colle(a)!==colle(b))continue;                              // le contenu qui défile sous une barre collante : voulu
    const A=a.getBoundingClientRect(),B=b.getBoundingClientRect();
    const ix=Math.min(A.right,B.right)-Math.max(A.left,B.left),iy=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);
    if(ix<=2||iy<=2)continue;
    const m=Math.min(A.width*A.height,B.width*B.height);
    if(ix*iy>.2*m&&out.chev.length<20)out.chev.push(chemin(a)+' ⟷ '+chemin(b)+' ['+Math.round(ix)+'×'+Math.round(iy)+']');
  }
  // 4. Du texte coupé net
  tous.forEach(e=>{
    if(out.texte.length>=20)return;
    if(![...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim().length>2))return;
    const s=getComputedStyle(e);
    if(!/(hidden|clip)/.test(s.overflowX)&&!/(hidden|clip)/.test(s.overflow))return;
    if(s.textOverflow==='ellipsis'||s.webkitLineClamp&&s.webkitLineClamp!=='none')return;
    if(!visible(e))return;const q=e.getBoundingClientRect();if(q.bottom<0||q.top>vh||!q.width)return;
    if(e.clientWidth<=2||e.clientHeight<=2)return;                  // un texte pour lecteur d'écran (1 px exprès)
    if(e.scrollWidth>e.clientWidth+3)out.texte.push(chemin(e)+' ['+e.clientWidth+' < '+e.scrollWidth+'] « '+e.textContent.trim().slice(0,30)+' »');
  });
  return {pageDeborde,sw:document.documentElement.scrollWidth,out};
};

const bilan=[];
let n=0;
for(const [nomE,js] of etats){
  await ferme(); await p.evaluate(()=>window.scrollTo(0,0));
  try{await p.evaluate(js)}catch(e){bilan.push({etat:nomE,erreur:e.message.slice(0,120)});continue}
  await p.waitForTimeout(900);
  await p.evaluate(()=>{document.querySelectorAll('.cpx-rv').forEach(e=>e.classList.add('vu'));document.querySelectorAll('.jd-rv').forEach(e=>e.classList.add('jd-vu','vu'))});
  let r;try{r=await p.evaluate(MESURE)}catch(e){bilan.push({etat:nomE,erreur:'mesure : '+e.message.slice(0,100)});continue}
  n++;
  await p.screenshot({path:D+String(n).padStart(2,'0')+'-'+nomE.replace(/[^a-zà-ü0-9]+/gi,'-')+'.png'}).catch(()=>{});
  const o=r.out;
  if(r.pageDeborde||o.larg.length||o.bas.length||o.chev.length||o.texte.length)bilan.push({etat:nomE,page:r.pageDeborde?r.sw:0,larg:o.larg.slice(0,8),bas:o.bas.slice(0,8),chev:o.chev.slice(0,8),texte:o.texte.slice(0,8)});
}
fs.writeFileSync(D+'bilan.json',JSON.stringify(bilan,null,1));
const nb=k=>bilan.filter(b=>b[k]&&b[k].length).length;
console.log(W+'x'+H+' : '+n+' états · largeur '+(nb('larg')+bilan.filter(b=>b.page).length)+' · coupé en bas '+nb('bas')+' · chevauchements '+nb('chev')+' · texte coupé '+nb('texte')+' · erreurs '+bilan.filter(b=>b.erreur).length);
console.log(errs.length?'ERREURS DE PAGE : '+errs.slice(0,4).map(e=>String(e).split('\n')[0].slice(0,200)).join(' | '):'aucune erreur de page');
await fin();
