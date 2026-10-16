// Les boutons d'or en verre liquide : aucun bouton d'or plein ne reste, dans toutes les vues et
// les fenêtres principales (Before 30 excepté : l'espace de Hichem).
//   node orverre.mjs [largeur hauteur]   (« liste » en 3e argument : affiche tous les boutons dorés trouvés)
import {ouvrir,empireGros,OBJECTIFS_JS,OBJECTIFS_VOIR_JS,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900, LISTE=process.argv[4]==='liste';
const {p,errs,fin}=await ouvrir(8445,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);await communaute(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});
// Un bouton « d'or plein » : un fond (couleur ou dégradé) doré presque opaque.
const scan=()=>p.evaluate(()=>{
  const or=(r,g,b,a)=>a>=0.55&&r>=170&&g>=120&&b<=140&&r-b>=70&&g-b>=40;
  const cols=s=>[...String(s).matchAll(/rgba?\(([^)]+)\)/g)].map(m=>m[1].split(',').map(Number)).map(c=>({r:c[0],g:c[1],b:c[2],a:c.length>3?c[3]:1}));
  const out=[];
  document.querySelectorAll('button,a,[role=button],input[type=button],input[type=submit],.cp-btn,.dsc-btn,.sf-btn,.vt-b,.cpf-btn').forEach(e=>{
    const r=e.getBoundingClientRect(); if(r.width<8||r.height<8)return;
    const cs=getComputedStyle(e); if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)return;
    if(e.closest('#view-before30,.b30,[id^="b30"]'))return;
    const l=cols(cs.backgroundColor).concat(cols(cs.backgroundImage));
    const dor=l.filter(c=>or(c.r,c.g,c.b,c.a));
    const cls=(e.className&&e.className.baseVal==null?String(e.className):'').trim().split(/\s+/).slice(0,3).join('.');
    if(dor.length){
      out.push(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(cls?'.'+cls:'')+' « '+(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,30).replace(/\n/g,' ')+' »');
    }
    // Un bouton dessiné par un pseudo-élément (le « Ouvrir → » de l'empire est un ::before)
    ['::before','::after'].forEach(ps=>{
      const s=getComputedStyle(e,ps); if(!/^["'].+["']$/.test(s.content)||s.display==='none')return;
      if(cols(s.backgroundColor).concat(cols(s.backgroundImage)).some(c=>or(c.r,c.g,c.b,c.a)))
        out.push(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(cls?'.'+cls:'')+ps+' « '+s.content.slice(1,-1).slice(0,30)+' »');
    });
  });
  return [...new Set(out)];
});
const vues=[['home','accueil'],['dashboard','tableau de bord'],['compta-global','compta'],['compta-mensuel','compta mois'],['payout','coffre-fort'],['risk','discipline'],['dico','dictionnaire'],
  ['calendar','calendrier'],['sim','propfirms'],['comparateur','comparateur'],['commu','communauté'],['stats','statistiques'],['goals','objectifs'],['empire','empire'],['macro','macro'],['admin','admin']];
const tous={};
const noter=(ou,l)=>{l.forEach(x=>{(tous[x]=tous[x]||[]).push(ou)})};
for(const [v,nom] of vues){
  await p.evaluate(v=>{try{switchView(v)}catch(e){}},v);await p.waitForTimeout(900);
  noter(nom,await scan());
}
// L'accueil avec des objectifs de la semaine et du mois : le bloc « Tes objectifs »
await p.evaluate(OBJECTIFS_JS+";switchView('home');"+OBJECTIFS_VOIR_JS);await p.waitForTimeout(900);
noter('accueil objectifs',await scan());
// Les fenêtres
const fen=[['le journal',()=>{switchView('compta-global');cpVue('j')},()=>{}],
  ['la feuille du journal',()=>{switchView('compta-global');cpVue('j');var r=document.querySelector('#cp-j-g .cpj-r');r&&cpjOuvrir(r.dataset.t,r.dataset.id)},()=>cpjFermer(true)],
  ['centre d’ajout (payouts)',()=>{switchView('compta-global');cpaOuvrir('rapide','g','pay')},()=>cpaFermer(true)],
  ['centre d’ajout (dépenses)',()=>{cpaOuvrir('rapide','g','dep')},()=>cpaFermer(true)],
  ['configurer la discipline',()=>{switchView('risk');dscCfgOuvrir()},()=>dscCfgFermer(true)],
  ['configurer, par compte',()=>{dscCfgOuvrir('compte',Object.keys(getUserData().accounts).slice(0,2),'biblio')},()=>dscCfgFermer(true)],
  ['message',()=>{jdAlerte({titre:'Test',texte:'Un message.'})},()=>{document.querySelectorAll('.jda-ov').forEach(x=>x.remove())}],
  ['confirmation',()=>{jdConfirmer({titre:'Test',texte:'Sûr ?',ok:'Oui'})},()=>{document.querySelectorAll('.jda-ov').forEach(x=>x.remove())}],
  ['mon profil',()=>{openSettings()},()=>{try{closeSettings()}catch(e){}}],
  ['ajouter un compte',()=>{switchView('dashboard');addAccount()},()=>{try{closeWizard()}catch(e){document.querySelectorAll('.modal-overlay.active').forEach(x=>x.classList.remove('active'))}}],
  ['écran d’accès',()=>{const o=document.getElementById('login-overlay');o.style.display='';o.classList.add('active')},()=>{const o=document.getElementById('login-overlay');o.style.display='none'}]];
for(const [nom,ouvrirF,fermerF] of fen){
  await p.evaluate(`(${ouvrirF.toString()})()`).catch(()=>{});await p.waitForTimeout(900);
  noter(nom,await scan());
  await p.screenshot({path:S+'shots/orverre_'+nom.replace(/[^a-z]/gi,'_')+'_'+W+'.png'});
  await p.evaluate(`(${fermerF.toString()})()`).catch(()=>{});await p.waitForTimeout(300);
}
const l=Object.keys(tous);
if(LISTE)l.forEach(x=>console.log('  '+x+'  ← '+[...new Set(tous[x])].join(', ')));
ok(!l.length,l.length?l.length+' bouton(s) encore en or plein':'aucun bouton d’or plein');
ok(natives===0,'aucune fenêtre native');
console.log(errs.length?errs.slice(0,4):'NO ERRORS');
await fin();
