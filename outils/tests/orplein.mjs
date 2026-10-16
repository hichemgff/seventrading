// L'or plein : liste tout élément visible au fond d'or opaque (bouton, rond, pastille, étiquette),
// sur toutes les vues et quelques fenêtres. Choix de l'utilisateur : « je ne veux plus le voir nulle part ».
//   node orplein.mjs [largeur hauteur]
import {ouvrir,empireGros,OBJECTIFS_JS,OBJECTIFS_VOIR_JS,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8470+W%31,W,H,false);
await p.route(/flag-icons/,r=>r.continue());
await empireGros(p);
await p.evaluate(()=>{window.fbFns=null;currentUser={uid:'moi',email:'eyniss.bouzned@gmail.com'}});
const etats=[['accueil',"switchView('home')"],['accueil 1 compte',"switchView('home');a2Filtre&&a2Filtre('li')"],['challenges',"switchView('dashboard');openPhase('challenge')"],['financés',"switchView('dashboard');openPhase('funded')"],
 ['objectifs',"switchView('goals')"],['dictionnaire',"switchView('dico')"],['dico fiche',"switchView('dico');dicoOuvrir('cpi')"],['compta',"switchView('compta-global')"],['compta journal',"switchView('compta-global');cpVue('j')"],['compta feuille',"switchView('compta-global');cpVue('j');var r=document.querySelector('#cp-j-g .cpj-r');r&&cpjOuvrir(r.dataset.t,r.dataset.id)"],['mois',"switchView('compta-mensuel')"],['stats',"switchView('stats')"],['cycles',"switchView('sim')"],
 ['coffre',"switchView('payout')"],['discipline',"switchView('risk')"],['calendrier',"switchView('calendar')"],['empire',"switchView('empire')"],['macro',"switchView('macro')"],
 ['commu',"switchView('commu')"],['comparateur',"switchView('comparateur');cpfAller('liste')"],['comparaison',"switchView('comparateur');cpfAller('liste');var O=cpfOffres('eval');cpf.sel=[O[0].id,O[3].id];cpfModal(true)"],
 ['guides',"switchView('comparateur');cpf.modal=false;cpf.sel=[];cpfAller('guides')"],['guide',"switchView('comparateur');cpfAller('guide','apex')"],
 ['fiche',"openAccountPage(Object.keys(getUserData().accounts)[0])"],['assistant',"addAccount()"],['ajout',"switchView('compta-global');cpaOuvrir('saisie','expense')"],
 ['disc cfg',"switchView('risk');dscCfgOuvrir()"],['obj cfg',"switchView('goals');objCfgOuvrir({})"],['mode trading',"mtOuvrir()"],['profil',"openSettings()"]];
// Le Mode Trading : la bibliothèque, puis des blocs qui en viennent.
etats.push(['mode trading bibliothèque',"mtOuvrir();mtBibOuvrir()"]);
etats.push(['mode trading blocs ajoutés',"mtOuvrir();['vix','cpi','fg','secteurs','relatif','ndxlg'].forEach(function(i){mtBibAjouter(i)})"]);
// L'accueil avec des objectifs de la semaine et du mois : le bloc « Tes objectifs » (en dernier).
etats.push(['accueil objectifs',OBJECTIFS_JS+";switchView('home');"+OBJECTIFS_VOIR_JS]);
const tout={};
for(const [nom,js] of etats){
  await p.evaluate(()=>{try{closeModal()}catch(e){};['cpaFermer','dscCfgFermer','objCfgFermer','mtFermer'].forEach(f=>{try{window[f]&&window[f](true)}catch(e){}});document.querySelectorAll('#dsc-cfg,#obj-cfg,.cpa-ov').forEach(e=>e.remove());
    document.querySelectorAll('.modal-overlay.active,.settings-overlay.active').forEach(m=>m.classList.remove('active'))});
  try{await p.evaluate(js)}catch(e){console.log('!',nom,e.message.slice(0,60));continue}
  await p.waitForTimeout(1300);
  await p.evaluate(()=>{document.querySelectorAll('.cpx-rv').forEach(e=>e.classList.add('vu'))});
  const r=await p.evaluate(()=>{
    const orv=(r,g,b)=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(!d)return false;const s=d/(1-Math.abs(2*l-1));let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360;return h>=36&&h<=58&&s>.4&&l>.35&&l<.85};
    const plein=(s)=>{const cs=[...(s.backgroundColor+' '+s.backgroundImage).matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/g)];
      const forts=cs.filter(m=>(m[4]==null||+m[4]>=.8)&&orv(+m[1],+m[2],+m[3]));return forts.length>=1&&(cs.length<=3||forts.length>=cs.length/2)};
    const o={};
    document.querySelectorAll('body *').forEach(e=>{
      if(e.closest('.hud,.v2-tick,.sidebar,.mapx-scene,#boot-overlay,#login-overlay,.vt-cf-svg,.cpx-rang,.ab-i,.acc-boss,svg'))return;
      const q=e.getBoundingClientRect();if(q.width<10||q.height<10||q.width>420)return;
      const s=getComputedStyle(e);if(s.visibility==='hidden'||+s.opacity<.2||s.display==='none')return;
      if(!plein(s))return;
      const c=[...e.classList].filter(x=>!/^jd-/.test(x)).slice(0,2).join('.');let a=e.parentElement;while(a&&!(a.classList&&a.classList.length))a=a.parentElement;
      const k=(a?'.'+[...a.classList][0]+' ':'')+e.tagName.toLowerCase()+(c?'.'+c:'');o[k]=(o[k]||0)+1});
    return o});
  Object.entries(r).forEach(([k,n])=>{tout[k]=tout[k]||{n:0,v:new Set()};tout[k].n+=n;tout[k].v.add(nom)});
}
const L=Object.entries(tout).sort((a,b)=>b[1].n-a[1].n);
L.forEach(([k,x])=>console.log(String(x.n).padStart(4),' ',k,'  ←',[...x.v].join(', ')));
console.log(L.length?L.length+' sortes d’or plein':'OK   aucun or plein');
console.log(errs.length?errs.slice(0,3).join('\n'):'NO ERRORS');
await fin();
