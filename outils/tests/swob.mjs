// L'onboarding en mode Swing (outils/swing/sw-ob.js) : un trader du swing seul (ses règles — la bibliothèque du swing à la
// place des sessions de la journée —, ses comptes « Ce compte servira au swing », l'aperçu du cockpit, le récapitulatif,
// l'arrivée et ses deux premiers gestes, la visite du Swing), un trader des deux modes (les règles des deux, celles du swing
// marquées ; le mode de chaque compte au clavier ; la visite du Scalping), « Plus tard » sur le style (rien du swing), les
// données écrites (mode, modes, acc.mode, mode:'swing' des règles, l'état de la visite du Swing à part) ; rien de natif,
// aucun title, rien qui déborde (1440, 390, 360).
//   node swob.mjs            (toutes les largeurs)
//   node swob.mjs 390 844    (une seule)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes} from './swdemo.mjs';
const SP=S+'shots/';
const TAILLES=process.argv[2]?[[+process.argv[2],+(process.argv[3]||900)]]:[[1440,900],[390,844],[360,740]];
let ko=0;
const ok=(c,m)=>{console.log((c?'  ok   ':'  ÉCHEC ')+m);if(!c)ko++};

async function nouveau(p,uid){
  await p.evaluate((uid)=>{
    try{localStorage.clear()}catch(_){}
    currentUser={uid:uid,email:'tom@exemple.com'};
    const d=defaultUserData(); d.__email='tom@exemple.com';
    userDataCache=d;
    window.saveUserData=async x=>{userDataCache=x};
    window.socPublier=async()=>{};
    document.getElementById('login-overlay').style.display='none';
    document.getElementById('boot-overlay').style.display='none';
    // Un trader neuf : le mode Scalping, la visite jamais faite.
    try{if(typeof jdModeAppliquer==='function')jdModeAppliquer(d)}catch(e){}
    try{renderHome()}catch(e){}
    startOnboarding();
  },uid);
  await p.waitForTimeout(900);
}
const etape=p=>p.evaluate(()=>OB.s.etape);
async function suivant(p,attente){await p.click('#ob-go',{force:true});await p.waitForTimeout(attente||650)}
async function deborde(p){
  return p.evaluate(()=>{
    const W=innerWidth,out=[];
    if(document.documentElement.scrollWidth>W+1)out.push('page '+document.documentElement.scrollWidth);
    document.querySelectorAll('#ob *').forEach(e=>{
      const r=e.getBoundingClientRect(); if(r.width<1||r.height<1)return;
      const s=getComputedStyle(e); if(s.visibility==='hidden'||s.display==='none')return;
      if(r.right<=W+1&&r.left>=-1)return;
      let a=e.parentElement,coupe=false;
      while(a&&a.id!=='ob'){const o=getComputedStyle(a);if(/(hidden|auto|scroll|clip)/.test(o.overflowX)){const q=a.getBoundingClientRect();if(q.right<=W+1&&q.left>=-1){coupe=true;break}}a=a.parentElement}
      if(!coupe)out.push(String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,40)+' '+Math.round(r.left)+'→'+Math.round(r.right));
    });
    return out.slice(0,6);
  });
}
async function controle(p,W,nom){
  const d=await deborde(p);
  ok(!d.length,W+' '+nom+' : rien ne déborde'+(d.length?' — '+d.join(' | '):''));
  await p.evaluate(()=>{const m=document.querySelector('#ob .ob-main');if(m){m.style.scrollBehavior='auto'}});
  await p.screenshot({path:SP+'swob-'+nom+'-'+W+'.png'});
}
// Les cartes de compte : les deux premières prop firms choisies, remplies (formule, taille).
async function remplirComptes(p,modes){
  const ids=await p.evaluate(()=>OB.s.comptes.map(c=>c.id));
  for(let i=0;i<ids.length;i++){
    const id=ids[i];
    if(i>0)await p.evaluate(id=>{OB.s.comptes.forEach(c=>{c.edit=c.id===id});obScene(false)},id);
    await p.waitForTimeout(150);
    if(modes&&modes[i])await p.click(`#ob [data-ob="swb-mode"][data-c="${id}"][data-v="${modes[i]}"]`);
    const eod=await p.$(`#ob [data-c="${id}"][data-k="p"][data-v="eod"]`);
    await p.click(eod?`#ob [data-c="${id}"][data-k="p"][data-v="eod"]`:`#ob [data-c="${id}"][data-k="p"]`);await p.waitForTimeout(150);
    await p.click(`#ob [data-c="${id}"][data-k="t"][data-v="50000"]`);await p.waitForTimeout(200);
    await p.click(`#ob [data-ob="cpt-ok"][data-c="${id}"]`);await p.waitForTimeout(200);
  }
  return ids;
}

for(const [W,H] of TAILLES){
  console.log('\n═══ '+W+' × '+H+' ═══');
  const {p,errs,fin}=await ouvrir(8631,W,H,false);
  let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
  await p.clock.setFixedTime(new Date(SW_HEURE));
  await swRoutes(p);
  const large=W>=1180;

  // ═══ 1. Un trader du swing seul ═══
  await nouveau(p,'sw-seul');
  await p.keyboard.press('Enter');await p.waitForTimeout(700);
  await p.fill('#ob-pseudo','SwingTom');await suivant(p);
  ok(await etape(p)==='trading','Toi → Ton trading');
  await p.click('#ob [data-k="styles"][data-v="Swing"]');await p.waitForTimeout(250);
  const note=await p.evaluate(()=>(document.querySelector('#ob .ob-mode')||{}).textContent||'');
  ok(/tableau de bord Swing/.test(note)&&/barre du haut/.test(note),'« Ton style » Swing : la note dit le tableau de bord Swing, la bascule dans la barre du haut ('+note.slice(0,60)+'…)');
  if(large){
    const ap=await p.evaluate(()=>{const a=document.querySelector('#ob-apercu'),s=a.querySelector('.swb-ap');
      return {sw:!!s,vise:!!(s&&s.classList.contains('vise')),autre:a.querySelectorAll('.ob-ap-s.vise').length,mo:(a.querySelector('.swb-ap-mo')||{}).textContent||'',
        sem:(s&&s.querySelector('.ob-ap-l em')||{}).textContent||'',t:s?[...s.querySelectorAll('.swb-ap-t>span')].map(x=>x.textContent).join('|'):'',
        n:(s&&s.querySelector('.swb-ap-n')||{}).textContent}});
    ok(ap.sw&&ap.vise&&ap.autre===1&&ap.mo==='Swing'&&ap.sem==='S42'&&ap.t==='Ta semaine|Ton plan|Tes positions'&&ap.n==='0',
      'l’aperçu « Ton espace se construit » : le cockpit Swing (ta semaine S42, ton plan, tes positions), seul éclairé à l’étape du style, « Swing » dans la barre '+JSON.stringify(ap));
  }
  await controle(p,W,'1-style');
  await suivant(p);
  const mk=await p.evaluate(()=>document.querySelector('#ob .ob-p').textContent);
  ok(/cockpit Swing/.test(mk)&&!/équation du risque/.test(mk),'Tes marchés : à quoi ils servent, en mode Swing ('+mk.slice(-70)+')');
  await p.click('#ob [data-k="instruments"][data-v="NQ"]');await suivant(p);
  await p.click('#ob [data-k="chemin"][data-v="neuf"]');await suivant(p);
  await p.click('#ob [data-k="firmes"][data-v="apex"]');await p.click('#ob [data-k="firmes"][data-v="topstep"]');await suivant(p);
  ok(await etape(p)==='comptes','Tes prop firms → Tes comptes');
  const cm=await p.evaluate(()=>({note:(document.querySelector('#ob .ob-cpt.ouvert .swb-cpt-mode')||{}).textContent||'',seg:document.querySelectorAll('#ob .swb-seg').length}));
  ok(/Ce compte servira au swing/.test(cm.note)&&!cm.seg,'carte de compte : « Ce compte servira au swing », sans choix de mode');
  await remplirComptes(p);
  const fm=await p.evaluate(()=>[...document.querySelectorAll('#ob .ob-cpt.ferme')].map(c=>(c.querySelector('.swb-mo')||{}).textContent||''));
  ok(fm.length===2&&fm.every(t=>t==='Swing'),'comptes repliés : leur mode en pastille (« Swing ») '+JSON.stringify(fm));
  if(large){
    const apc=await p.evaluate(()=>[...document.querySelectorAll('#ob-apercu .ob-ap-c .swb-mo')].map(x=>x.textContent));
    ok(apc.length===2&&apc.every(t=>t==='Swing'),'l’aperçu : le mode de chaque compte');
  }
  await controle(p,W,'2-comptes');
  await suivant(p);
  ok(await etape(p)==='regles','Tes comptes → Tes règles');
  const rg=await p.evaluate(()=>({ses:document.querySelectorAll('#ob .ob-ses').length,hm:document.querySelectorAll('#ob .ob-hman').length,eq:/Équation du risque/.test(document.querySelector('#ob-scene').textContent),
    n:document.querySelectorAll('#ob .swb-regle').length,on:[...document.querySelectorAll('#ob .swb-regle.on')].map(b=>b.dataset.k).join(','),
    marques:document.querySelectorAll('#ob .swb-regle .swb-mo').length,blocs:[...document.querySelectorAll('#ob .ob-bloc-t>b')].map(b=>b.textContent).join('|'),
    clip:(document.querySelector('#ob .ob-clip-t span')||{}).textContent||'',cpt:document.querySelector('#ob .ob-compteur').textContent,
    attendu:DSC_BIBLIO_SWING.filter(g=>g[2]).reduce((n,g)=>n+g[2].length,0)}));
  ok(!rg.ses&&!rg.hm&&!rg.eq,'swing seul : ni sessions, ni horaires de la journée, ni équation du risque');
  ok(rg.n===rg.attendu&&rg.n===12&&!rg.marques,'la bibliothèque du swing (DSC_BIBLIO_SWING) : '+rg.n+' règles, sans marque (tout est du swing)');
  ok(rg.blocs==='Ta routine de la semaine|Tes positions|Les nuits et les week-ends|Ta taille|Ton mental','ses groupes, dans l’ordre de la bibliothèque : '+rg.blocs);
  ok(rg.on==='plan,journal,stop,flat,micro,courir'&&/par position/.test(rg.clip),'cochées d’office : le plan, le journal, le stop, la nuit à plat, le mental ; la taille par position ('+rg.on+')');
  ok(/^7 règles dans ta checklist du soir, en mode Swing$/.test(rg.cpt),'le compteur : « '+rg.cpt+' »');
  await p.click('#ob .swb-regle[data-k="revue"]');await p.waitForTimeout(150);
  await p.focus('#ob .swb-regle[data-k="micro"]');await p.keyboard.press(' ');await p.waitForTimeout(200);
  const rg2=await p.evaluate(()=>({r:OB.s.reglesSw,foc:document.activeElement&&document.activeElement.getAttribute('data-f'),cpt:document.querySelector('#ob .ob-compteur').textContent,
    aria:document.querySelector('#ob .swb-regle[data-k="revue"]').getAttribute('aria-checked')}));
  ok(rg2.r.revue===true&&rg2.r.micro===false&&rg2.aria==='true'&&rg2.foc==='swb:micro'&&/^7 règles/.test(rg2.cpt),'souris et clavier (Espace) : une règle de plus, une de moins ; le focus reste sur la règle');
  if(large){
    const apr=await p.evaluate(()=>[...document.querySelectorAll('#ob-apercu .ob-ap-r')].map(x=>x.textContent));
    ok(apr[0]==='Plan de la semaine posé','l’aperçu : la checklist du soir du swing ('+apr.join(', ')+')');
  }
  await controle(p,W,'3-regles');
  await suivant(p);await suivant(p);
  ok(await etape(p)==='recap','La communauté → Récapitulatif');
  const rc=await p.evaluate(()=>({mode:(document.querySelector('#ob .swb-rc-mode')||{}).textContent||'',
    cpt:[...document.querySelectorAll('#ob .ob-rc-l .swb-mo')].map(x=>x.textContent).join(','),
    rg:[...document.querySelectorAll('#ob .ob-rc-r li')].map(x=>x.textContent).join('|')}));
  ok(/Ton tableau de bord : Swing/.test(rc.mode)&&rc.cpt==='Swing,Swing','récapitulatif : le tableau de bord Swing, le mode de chaque compte');
  ok(/Plan de la semaine posé/.test(rc.rg)&&/Revue du week-end faite/.test(rc.rg)&&!/Pas de micro-gestion/.test(rc.rg)&&!/Équation/.test(rc.rg),'récapitulatif : les règles du swing gardées');
  await controle(p,W,'4-recap');
  await suivant(p,1500);
  const D=await p.evaluate(()=>{const d=getUserData();return {mode:d.mode,modes:(d.modes||[]).join(','),
    acc:Object.keys(d.accounts).map(k=>d.accounts[k].mode),regles:(d.risk.regles||[]).map(r=>r.label+'|'+(r.mode||'')),rules:d.rules.challenge.length,
    tu:d.tutoriel||null,styles:(d.setup.styles||[]).join(',')}});
  ok(D.mode==='swing'&&D.modes==='swing'&&D.styles==='Swing','les données : mode et modes Swing ('+D.mode+', '+D.modes+')');
  ok(D.acc.length===2&&D.acc.every(m=>m==='swing'),'ses comptes : mode Swing ('+D.acc.join(', ')+')');
  const att=['Plan de la semaine posé','Revue du week-end faite','Journal de trading rempli','Stop posé à l’entrée','À plat selon les règles de ma firme','2 contrats au maximum','Laisser courir jusqu’au plan'];
  ok(D.regles.length===7&&D.regles.every(r=>/\|swing$/.test(r))&&att.every((l,i)=>D.regles[i]===l+'|swing')&&D.rules===7,
    'ses règles : celles du swing, dans l’ordre, toutes avec mode:\'swing\' (la taille comprise) ; data.rules d’accord');
  const ar=await p.evaluate(()=>({p:document.querySelector('#ob-arrivee .ob-arr>.ob-p').textContent,b:[...document.querySelectorAll('#ob .swb-arr-b b')].map(x=>x.textContent).join('|'),
    s:!!document.querySelector('#ob .swb-arr-s'),f:document.activeElement&&document.activeElement.id,grp:(document.querySelector('#ob .swb-arr')||{getAttribute:()=>''}).getAttribute('role')}));
  ok(/cockpit Swing/.test(ar.p)&&ar.b==='Ouvrir ma première position|Poser mon plan de la semaine'&&!ar.s&&ar.f==='ob-visite'&&ar.grp==='group',
    'l’arrivée : le cockpit Swing, « Ouvrir ma première position », « Poser mon plan de la semaine » ; focus sur « Lancer la visite guidée »');
  await controle(p,W,'5-arrivee');
  await p.click('#ob-visite');await p.waitForTimeout(1500);
  const v=await p.evaluate(()=>({on:TU.on,sw:TU.sw,id:TU.L[TU.i]&&TU.L[TU.i].id,t:(document.getElementById('tu-t')||{}).textContent,n:TU.L.length,ob:!!document.querySelector('#ob.on')}));
  ok(v.on&&v.sw&&v.id==='intro'&&/cockpit Swing/.test(v.t)&&v.n===17&&!v.ob,'« Lancer la visite guidée » : la visite du Swing ('+v.n+' étapes, « '+v.t+' »)');
  await p.keyboard.press('Escape');await p.waitForTimeout(700);
  const t1=await p.evaluate(()=>getUserData().tutoriel);
  ok(t1&&t1.sw&&t1.sw.etat==='plus-tard'&&t1.etat===undefined,'Échap : la visite du Swing remise à plus tard, dans son état à part (data.tutoriel.sw) ; celui du Scalping intact');

  // ═══ 2. « Ouvrir ma première position » ═══
  await nouveau(p,'sw-pos');
  await p.evaluate(()=>{OB.s.styles=['Swing'];OB.s.vues.trading=1;OB.s.chemin='debut';obAller('recap',1)});await p.waitForTimeout(600);
  await suivant(p,1500);
  await p.click('#ob [data-ob="swb-position"]');await p.waitForTimeout(1600);
  const po=await p.evaluate(()=>({ob:!!document.querySelector('#ob.on'),f:!!document.querySelector('#sw-f.on'),v:currentView,m:jdMode(),t:(getUserData().tutoriel||{}).sw}));
  ok(!po.ob&&po.f&&po.v==='home'&&po.m==='swing'&&po.t&&po.t.etat==='plus-tard','« Ouvrir ma première position » : le cockpit, la feuille d’une position ouverte ; la visite du Swing à plus tard');
  await p.screenshot({path:SP+'swob-6-position-'+W+'.png'});
  await p.evaluate(()=>{if(typeof swfFermer==='function')swfFermer(true)});await p.waitForTimeout(300);

  // ═══ 3. « Poser mon plan de la semaine » ═══
  await nouveau(p,'sw-plan');
  await p.evaluate(()=>{OB.s.styles=['Swing'];OB.s.vues.trading=1;OB.s.chemin='debut';obAller('recap',1)});await p.waitForTimeout(600);
  await suivant(p,1500);
  await p.click('#ob [data-ob="swb-plan"]');await p.waitForTimeout(1800);
  const pl=await p.evaluate(()=>{const r=document.getElementById('sw-plan').getBoundingClientRect();return {ob:!!document.querySelector('#ob.on'),top:Math.round(r.top),v:currentView,f:document.activeElement&&document.activeElement.closest&&!!document.activeElement.closest('#sw-plan')}});
  ok(!pl.ob&&pl.v==='home'&&pl.top>=0&&pl.top<240&&pl.f,'« Poser mon plan de la semaine » : le plan du cockpit, en haut de l’écran, le focus sur son titre ('+pl.top+' px)');

  // ═══ 4. « Explorer par moi-même » (swing seul) ═══
  await nouveau(p,'sw-seul2');
  await p.evaluate(()=>{OB.s.styles=['Swing'];OB.s.vues.trading=1;OB.s.chemin='debut';obAller('recap',1)});await p.waitForTimeout(600);
  await suivant(p,1500);
  await p.click('#ob [data-ob="seul"]');await p.waitForTimeout(700);
  const se=await p.evaluate(()=>({ob:!!document.querySelector('#ob.on'),t:getUserData().tutoriel}));
  ok(!se.ob&&se.t&&se.t.sw&&se.t.sw.etat==='plus-tard'&&se.t.etat===undefined,'« Explorer par moi-même » : la visite du Swing remise à plus tard (et pas celle du Scalping)');

  // ═══ 5. Un trader des deux modes ═══
  await nouveau(p,'sw-deux');
  await p.keyboard.press('Enter');await p.waitForTimeout(700);
  await p.fill('#ob-pseudo','DeuxModes');await suivant(p);
  await p.click('#ob [data-k="styles"][data-v="Scalping"]');await p.click('#ob [data-k="styles"][data-v="Swing"]');await p.waitForTimeout(250);
  const note2=await p.evaluate(()=>(document.querySelector('#ob .ob-mode')||{}).textContent||'');
  ok(/les deux tableaux de bord/.test(note2)&&/barre du haut/.test(note2),'Scalping et Swing : « les deux tableaux de bord », la bascule dans la barre du haut');
  if(large){const mo=await p.evaluate(()=>(document.querySelector('#ob-apercu .swb-ap-mo')||{}).textContent);ok(mo==='Scalping · Swing','l’aperçu : « Scalping · Swing »')}
  await suivant(p);
  const mk2=await p.evaluate(()=>document.querySelector('#ob .ob-p').textContent);
  ok(/Mode Trading et ton cockpit Swing/.test(mk2),'Tes marchés : l’équation, le Mode Trading et le cockpit Swing');
  await suivant(p);
  await p.click('#ob [data-k="chemin"][data-v="neuf"]');await suivant(p);
  await p.click('#ob [data-k="firmes"][data-v="apex"]');await p.click('#ob [data-k="firmes"][data-v="topstep"]');await suivant(p);
  const sg=await p.evaluate(()=>{const g=document.querySelector('#ob .ob-cpt.ouvert .swb-seg');return g?{role:g.getAttribute('role'),n:g.querySelectorAll('[role=radio]').length,on:(g.querySelector('[aria-checked=true]')||{}).dataset.v,dit:(document.querySelector('#ob .swb-mode-dit')||{}).textContent||''}:null});
  ok(sg&&sg.role==='radiogroup'&&sg.n===3&&sg.on==='deux'&&/En Scalping et en Swing/.test(sg.dit),'deux modes : un sélecteur Scalping · Les deux · Swing par carte, « Les deux » par défaut');
  const id0=await p.evaluate(()=>OB.s.comptes[0].id);
  await p.focus(`#ob [data-f="swbm:${id0}:deux"]`);await p.keyboard.press('ArrowRight');await p.waitForTimeout(250);
  const kb=await p.evaluate(id=>({m:OB.s.comptes[0].mode,f:document.activeElement&&document.activeElement.getAttribute('data-f'),dit:document.querySelector('#ob .swb-mode-dit').textContent}),id0);
  ok(kb.m==='swing'&&kb.f==='swbm:'+id0+':swing'&&/Seulement en mode Swing/.test(kb.dit),'au clavier (→) : « Swing », le focus le suit, la phrase aussi');
  await controle(p,W,'7-deux-comptes');
  await remplirComptes(p,[null,'scalping']);
  const fm2=await p.evaluate(()=>[...document.querySelectorAll('#ob .ob-cpt.ferme')].map(c=>(c.querySelector('.swb-mo')||{}).textContent||''));
  ok(fm2.join(',')==='Swing,Scalping','comptes repliés : chacun son mode ('+fm2.join(', ')+')');
  await suivant(p);
  ok(await etape(p)==='regles','Tes comptes → Tes règles');
  const r2=await p.evaluate(()=>({ses:document.querySelectorAll('#ob .ob-ses').length,sec:(document.querySelector('#ob .swb-sec')||{}).textContent||'',
    n:document.querySelectorAll('#ob .swb-regle').length,m:document.querySelectorAll('#ob .swb-regle .swb-mo').length,journal:!!document.querySelector('#ob .swb-regle[data-k="journal"]'),
    clips:document.querySelectorAll('#ob .ob-clip').length,cpt:document.querySelector('#ob .ob-compteur').textContent,eq:/Équation du risque remplie/.test(document.querySelector('#ob-scene').textContent)}));
  ok(r2.ses===4&&r2.eq&&/Côté Swing/.test(r2.sec),'deux modes : les règles du Scalping (sessions, équation), puis « Côté Swing »');
  ok(r2.n===11&&r2.m===11&&!r2.journal&&r2.clips===1,'« Côté Swing » : 11 règles marquées « Swing » — le journal et la taille, communs, une seule fois');
  ok(/^10 règles dans tes checklists du soir, dont 5 du swing$/.test(r2.cpt),'le compteur : « '+r2.cpt+' »');
  await p.evaluate(()=>{const m=document.querySelector('#ob .ob-main');m.style.scrollBehavior='auto';m.scrollTop=document.querySelector('#ob .swb-sec').offsetTop-80});await p.waitForTimeout(200);
  await controle(p,W,'8-deux-regles');
  await suivant(p);await suivant(p);
  const rc2=await p.evaluate(()=>({mode:(document.querySelector('#ob .swb-rc-mode')||{}).textContent||'',cpt:[...document.querySelectorAll('#ob .ob-rc-l .swb-mo')].map(x=>x.textContent).join(','),
    m:[...document.querySelectorAll('#ob .ob-rc-r li')].filter(li=>li.querySelector('.swb-mo')).map(li=>li.textContent.replace('Swing','')).join('|'),n:document.querySelectorAll('#ob .ob-rc-r li').length}));
  ok(/Scalping et Swing/.test(rc2.mode)&&rc2.cpt==='Swing,Scalping'&&rc2.n===10&&/^Plan de la semaine posé\|Stop posé/.test(rc2.m),'récapitulatif : les deux tableaux de bord, le mode de chaque compte, les règles du swing marquées');
  await controle(p,W,'9-deux-recap');
  await suivant(p,1500);
  const D2=await p.evaluate(()=>{const d=getUserData(),A=d.accounts,K=Object.keys(A);return {mode:d.mode,modes:(d.modes||[]).join(','),
    acc:K.map(k=>A[k].propFirm+':'+A[k].mode).join(','),regles:(d.risk.regles||[]).map(r=>r.label+'|'+(r.mode||''))}});
  ok(D2.mode==='scalping'&&D2.modes==='scalping,swing','les données : les deux modes, le Scalping d’abord');
  ok(/Apex[^:]*:swing/.test(D2.acc)&&/Topstep[^:]*:scalping/.test(D2.acc),'chaque compte garde le mode de sa carte ('+D2.acc+')');
  const sc=D2.regles.filter(r=>/\|$/.test(r)).map(r=>r.slice(0,-1)), sw=D2.regles.filter(r=>/\|swing$/.test(r)).map(r=>r.replace(/\|swing$/,''));
  ok(sc.join(',')==='Équation du risque remplie,Journal de trading rempli,2 contrats au maximum,Pas de revenge trading,Pas d’overtrading'
    &&sw.join(',')==='Plan de la semaine posé,Stop posé à l’entrée,À plat selon les règles de ma firme,Pas de micro-gestion,Laisser courir jusqu’au plan',
    'les règles : celles du Scalping sans mode (elles valent pour les deux), celles du swing avec mode:\'swing\'');
  const ar2=await p.evaluate(()=>({p:document.querySelector('#ob-arrivee .ob-arr>.ob-p').textContent,s:(document.querySelector('#ob .swb-arr-s')||{}).textContent||'',n:document.querySelectorAll('#ob .swb-arr-b').length}));
  ok(/deux tableaux de bord/.test(ar2.p)&&/barre du haut/.test(ar2.p)&&/Côté Swing/.test(ar2.s)&&ar2.n===2,'l’arrivée : les deux tableaux de bord, et « Côté Swing » ses deux premiers gestes');
  await controle(p,W,'10-deux-arrivee');
  await p.click('#ob-visite');await p.waitForTimeout(1500);
  const v2=await p.evaluate(()=>({on:TU.on,sw:TU.sw,ids:TU.L.map(e=>e.id).join(',')}));
  ok(v2.on&&v2.sw===false&&/accueil/.test(v2.ids)&&/carte/.test(v2.ids),'« Lancer la visite guidée » : celle du tableau de bord affiché, le Scalping');
  await p.keyboard.press('Escape');await p.waitForTimeout(700);
  const t2=await p.evaluate(()=>getUserData().tutoriel);
  ok(t2&&t2.etat==='plus-tard'&&!t2.sw,'… remise à plus tard dans l’état du Scalping ; celui du Swing n’existe pas encore');

  // ═══ 6. « Plus tard » sur le style : rien du swing ═══
  await nouveau(p,'sw-tard');
  await p.keyboard.press('Enter');await p.waitForTimeout(700);
  await suivant(p);
  await p.click('#ob [data-k="styles"][data-v="Swing"]');await p.waitForTimeout(150);
  await p.click('#ob .ob-tard');await p.waitForTimeout(600);
  await p.evaluate(()=>{OB.s.chemin='neuf';OB.s.firmes=['apex'];obAller('comptes',1)});await p.waitForTimeout(600);
  const tc=await p.evaluate(()=>({mode:document.querySelectorAll('#ob .swb-cpt-mode,#ob .swb-seg').length}));
  await p.evaluate(()=>obAller('regles',1));await p.waitForTimeout(600);
  const tr=await p.evaluate(()=>({ses:document.querySelectorAll('#ob .ob-ses').length,sw:document.querySelectorAll('#ob .swb-regle,#ob .swb-sec').length}));
  ok(!tc.mode&&tr.ses===4&&!tr.sw,'« Plus tard » sur le style : le mode n’est pas écrit, l’onboarding reste celui du Scalping');
  await p.evaluate(()=>{OB.s.comptes=[];obAller('recap',1)});await p.waitForTimeout(500);
  await suivant(p,1400);
  const D3=await p.evaluate(()=>{const d=getUserData();return {mode:d.mode,r:(d.risk.regles||[]).filter(r=>r.mode).length,n:(d.risk.regles||[]).length}});
  ok(D3.mode===undefined&&D3.n>0&&D3.r===0,'… aucune donnée du swing : ni mode, ni règle du swing');
  await p.click('#ob [data-ob="seul"]');await p.waitForTimeout(500);

  // ═══ 7. Rien de natif ═══
  await nouveau(p,'sw-nat');
  await p.evaluate(()=>{OB.s.styles=['Scalping','Swing'];OB.s.vues.trading=1;OB.s.chemin='neuf';OB.s.firmes=['apex'];obAller('comptes',1)});await p.waitForTimeout(600);
  const nat=await p.evaluate(()=>({sel:document.querySelectorAll('#ob select').length,cb:document.querySelectorAll('#ob input[type=checkbox],#ob input[type=radio]').length,title:document.querySelectorAll('#ob [title]').length}));
  await p.evaluate(()=>obAller('regles',1));await p.waitForTimeout(600);
  const nat2=await p.evaluate(()=>document.querySelectorAll('#ob [title]').length);
  ok(!nat.sel&&!nat.cb&&!nat.title&&!nat2,'aucun select, case à cocher ni bulle title');
  const nScalp=await p.evaluate(()=>obModeNote(['Scalping'])+'|'+obModeNote(['Day trading']));
  ok(/minute par minute\. Le Swing reste à un clic\.<\/span>.*Le Swing reste à un clic\.<\/span>/.test(nScalp)&&!/barre du haut/.test(nScalp),'« Ton style » sans le swing : la note d’avant, inchangée');
  ok(natives===0,'aucune boîte native du navigateur ('+natives+')');
  await p.evaluate(()=>obFermer());
  console.log(errs.length?'erreurs : '+errs.slice(0,4).join(' | '):'  ok   aucune erreur de page');
  if(errs.length)ko++;
  await fin();
}
console.log('\n'+(ko?ko+' ÉCHEC(S)':'TOUT EST BON'));
process.exitCode=ko?1:0;
