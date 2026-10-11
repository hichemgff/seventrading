// La visite guidée (outils/tutoriel/) : enchaînée après l'onboarding, chaque étape pointe un élément
// visible (projecteur et bulle dans l'écran), clavier (← → Entrée Échap, Tab gardé dans la bulle),
// menu latéral ouvert sur téléphone, relance depuis Mon profil / la palette / l'aide, reprise d'une
// visite interrompue, rappel discret, mouvement réduit.
//   node tutoriel.mjs            (1440 900, 1280 800, 390 844, 360 740)
//   node tutoriel.mjs 390 844    (une seule)
import {ouvrir,empireGros,S} from './base.mjs';
const SP=S+'shots/';
const TAILLES=process.argv[2]?[[+process.argv[2],+(process.argv[3]||900)]]:[[1440,900],[1280,800],[390,844],[360,740]];
let ko=0;
const ok=(c,m)=>{console.log((c?'  ok   ':'  ÉCHEC ')+m);if(!c)ko++};

/* L'étape à l'écran : la découpe recouvre bien la cible, la bulle tient dans l'écran. */
async function etat(p){
  return p.evaluate(()=>{
    const W=innerWidth,H=innerHeight,e=TU.L[TU.i],b=document.querySelector('#tu .tu-bulle').getBoundingClientRect(),t=document.querySelector('#tu .tu-trou').getBoundingClientRect();
    const C=(TU.cibles||[]).filter(x=>x.isConnected);
    let u=null;
    if(C.length){const R=C.map(x=>x.getBoundingClientRect());u={l:Math.min(...R.map(r=>r.left)),t:Math.min(...R.map(r=>r.top)),r:Math.max(...R.map(r=>r.right)),b:Math.max(...R.map(r=>r.bottom))}}
    const dedans=u?(t.left<=Math.max(4,u.l)+2&&t.top<=Math.max(4,u.t)+2&&t.right>=Math.min(W-4,u.r)-2&&(t.bottom>=Math.min(H,u.b)-2||t.bottom>=H*0.3)):true;
    const vue=u?(u.r>0&&u.l<W&&u.b>0&&u.t<H):true;
    // Une cible de la page ne se cache pas sous la barre du haut ni sous la bande défilante.
    const hb=document.querySelector('.hud-bar'),tk=document.querySelector('.v2-tick');
    let haut=hb?hb.getBoundingClientRect().bottom:0;
    if(tk&&tk.getBoundingClientRect().height>0&&getComputedStyle(tk).display!=='none')haut=Math.max(haut,tk.getBoundingClientRect().bottom);
    const dansPage=C.length&&!C[0].closest('#sidebar,.hud-bar,.v2-tick');
    const cachee=!!(u&&dansPage&&u.t<haut-2);
    return {id:e.id,centre:!!e.centre,n:C.length,dedans,vue,cachee,haut:Math.round(haut),
      bulle:b.left>=-1&&b.top>=-1&&b.right<=W+1&&b.bottom<=H+1,
      focus:!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#tu .tu-bulle')),
      chevauche:u&&!e.centre&&W>=760?Math.max(0,Math.min(b.right,t.right)-Math.max(b.left,t.left))*Math.max(0,Math.min(b.bottom,t.bottom)-Math.max(b.top,t.top))/(b.width*b.height):0,
      menu:document.getElementById('sidebar').classList.contains('open'),vueApp:currentView,
      ou:u?'découpe '+[t.left,t.top,t.right,t.bottom].map(Math.round).join(',')+' / cible '+[u.l,u.t,u.r,u.b].map(Math.round).join(','):''};
  });
}

for(const [W,H] of TAILLES){
  console.log('\n═══ '+W+' × '+H+' ═══');
  const {p,errs,fin}=await ouvrir(8622,W,H,false);
  let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
  const mobile=W<760;

  // ── 1. Juste après l'onboarding : « Lancer la visite guidée »
  await p.evaluate(()=>{
    try{localStorage.clear()}catch(_){}
    currentUser={uid:'visite',email:'v@exemple.com'};
    userDataCache=defaultUserData();
    window.saveUserData=async x=>{userDataCache=x};window.socPublier=async()=>{};
    document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
    startOnboarding();
  });
  await p.waitForTimeout(800);
  await p.click('#ob .ob-passer');await p.waitForTimeout(400);
  await p.click('.jda-ov .jda-ok');await p.waitForTimeout(1400);
  ok(await p.evaluate(()=>!!document.querySelector('#ob-arrivee:not([hidden])')),'arrivée de l’onboarding');
  await p.click('#ob-visite');await p.waitForTimeout(1300);
  ok(await p.evaluate(()=>TU.on&&TU.L[TU.i].id==='intro'&&!document.querySelector('#ob.on')),'« Lancer la visite guidée » : la visite s’ouvre sur sa bienvenue');
  ok(await p.evaluate(()=>{const b=document.querySelector('#tu .tu-bulle');return b.getAttribute('role')==='dialog'&&b.getAttribute('aria-modal')==='true'&&!!document.getElementById('tu-t')&&document.querySelector('#sidebar').hasAttribute('inert')}),'bulle : dialogue modal titré, l’app derrière inerte');
  await p.keyboard.press('Escape');await p.waitForTimeout(600);
  ok(await p.evaluate(()=>!TU.on&&getUserData().tutoriel.etat==='plus-tard'&&!document.querySelector('#sidebar').hasAttribute('inert')),'Échap sur la bienvenue : remise à plus tard, l’app rendue');

  // ── 2. Toute la visite, avec un vrai portefeuille
  await empireGros(p);
  await p.evaluate(()=>{switchView('stats');window.socPublier=async()=>{};delete getUserData().tutoriel});
  await p.waitForTimeout(900);
  await p.evaluate(()=>tuOuvrir());
  await p.waitForTimeout(900);
  const N=await p.evaluate(()=>TU.L.length);
  const ids=await p.evaluate(()=>TU.L.map(e=>e.id));
  ok(N>=18&&['menu','accueil','comptes','journee','progression','argent','propfirms','commu','recherche','notifs','moi','bande','raccourcis'].every(x=>ids.indexOf(x)>=0),'la visite couvre le menu, la barre du haut, la bande et les raccourcis ('+N+' étapes)');
  let pb=[], lent=0, lentId='';
  for(let i=0;i<N;i++){
    // L'étape est posée : la bulle a fini de changer et la découpe de glisser (8 s au plus : une machine
    // chargée — d'autres tests en parallèle — peut mettre du temps à dessiner une vue).
    const t0=Date.now();
    await p.waitForFunction(k=>{
      if(!TU.on||TU.i!==k)return false;
      const b=document.querySelector('#tu .tu-bulle'),t=document.querySelector('#tu .tu-trou');
      return !!b&&!b.classList.contains('change')&&!t.getAnimations().length;
    },i,{timeout:8000,polling:100}).catch(()=>{});
    await p.waitForTimeout(250);
    const E=await etat(p);
    if(Date.now()-t0>lent){lent=Date.now()-t0;lentId=E.id}
    const pbs=[];
    if(!E.centre&&!E.n)pbs.push('aucune cible');
    if(!E.dedans)pbs.push('découpe à côté ('+E.ou+')');
    if(!E.vue)pbs.push('cible hors écran');
    if(E.cachee)pbs.push('cible sous la barre du haut ('+E.ou+', barre '+E.haut+')');
    if(!E.bulle)pbs.push('bulle hors écran');
    if(!E.focus)pbs.push('focus hors bulle');
    if(E.chevauche>.12)pbs.push('bulle sur la cible '+Math.round(E.chevauche*100)+' %');
    if(mobile&&/^(menu|comptes|journee|progression|argent|propfirms|commu)$/.test(E.id)&&!E.menu)pbs.push('menu fermé');
    if(mobile&&/^(accueil|carte|discipline|calendrier|compta|comparateur)$/.test(E.id)&&E.menu)pbs.push('menu resté ouvert');
    if(pbs.length)pb.push(E.id+' : '+pbs.join(', '));
    if([0,1,2,3,6,8,12,14,17,N-1].indexOf(i)>=0)await p.screenshot({path:SP+'tu-'+String(i).padStart(2,'0')+'-'+E.id+'-'+W+'.png'});
    if(i===4){await p.keyboard.press('ArrowLeft');await p.waitForTimeout(1100);const r=await etat(p);ok(r.id==='comptes','← : étape précédente');await p.keyboard.press('ArrowRight');await p.waitForTimeout(1100)}
    if(i<N-1)await p.keyboard.press(i%2?'ArrowRight':'Enter');
  }
  ok(!pb.length,'chaque étape pointe un élément visible, bulle dans l’écran, focus dans la bulle (la plus lente à se poser : « '+lentId+' », '+lent+' ms)'+(pb.length?' — '+pb.join(' | '):''));
  // Tab reste dans la bulle
  for(let k=0;k<6;k++)await p.keyboard.press('Tab');
  ok(await p.evaluate(()=>!!document.activeElement.closest('#tu .tu-bulle')),'Tab : le focus reste dans la bulle');
  await p.evaluate(()=>document.querySelector('#tu .tu-go').focus());
  await p.keyboard.press('Enter');await p.waitForTimeout(800);
  ok(await p.evaluate(()=>!TU.on&&getUserData().tutoriel.etat==='termine'&&getUserData().tutoriel.vues.length===TU.L.length&&currentView==='stats'),'Terminer : visite finie, tout est vu, retour à la vue de départ');

  // ── 3. Interrompre, puis reprendre depuis Mon profil
  await p.evaluate(()=>tuOuvrir());await p.waitForTimeout(800);
  for(let k=0;k<6;k++){await p.keyboard.press('ArrowRight');await p.waitForTimeout(900)}
  const arret=await p.evaluate(()=>TU.L[TU.i].id);
  await p.keyboard.press('Escape');await p.waitForTimeout(700);
  ok(await p.evaluate((a)=>!TU.on&&getUserData().tutoriel.etat==='interrompu'&&getUserData().tutoriel.etape===a&&document.querySelector('#tu-toast.on')!==null,arret),'Échap en cours de route : visite en pause à « '+arret+' », un message le dit');
  await p.evaluate(()=>openSettings());await p.waitForTimeout(900);
  const bt=await p.evaluate(()=>{const b=document.getElementById('pf-visite');return b?b.textContent.trim():''});
  ok(/Reprendre la visite/.test(bt),'Mon profil → Préférences : « '+bt+' »');
  await p.evaluate(()=>{const b=document.getElementById('pf-visite');b.scrollIntoView();});
  await p.screenshot({path:SP+'tu-profil-'+W+'.png'});
  await p.click('#pf-visite');await p.waitForTimeout(1200);
  ok(await p.evaluate(()=>TU.on&&TU.L[TU.i].id==='intro'&&!!document.querySelector('#tu [data-tu="reprendre"]')&&!!document.querySelector('#tu [data-tu="recommencer"]')),'relance : « Reprendre » ou « Recommencer »');
  await p.screenshot({path:SP+'tu-reprise-'+W+'.png'});
  await p.click('#tu [data-tu="reprendre"]');await p.waitForTimeout(1300);
  ok(await p.evaluate((a)=>TU.on&&TU.L[TU.i].id===a,arret),'« Reprendre » : retour à « '+arret+' »');
  await p.click('#tu .tu-x');await p.waitForTimeout(600);
  ok(await p.evaluate(()=>!TU.on),'× : la visite se ferme');

  // ── 4. Depuis la palette ⌘K
  await p.evaluate(()=>{const d=getUserData();d.tutoriel={v:1,etat:'termine'}});
  await p.keyboard.press('Control+k');await p.waitForTimeout(400);
  await p.keyboard.type('visite');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>/Visite guidée/.test((document.querySelector('.jdk-it.sel')||{}).textContent||'')),'palette : « Visite guidée » trouvée');
  await p.keyboard.press('Enter');await p.waitForTimeout(1300);
  ok(await p.evaluate(()=>TU.on&&TU.L[TU.i].id==='intro'&&!document.querySelector('.jdk.on')),'palette → la visite s’ouvre');
  // Pendant la visite, les raccourcis de l'app attendent
  await p.keyboard.press('Control+k');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>!document.querySelector('.jdk.on')),'⌘K pendant la visite : rien ne s’ouvre derrière');
  await p.keyboard.press('Escape');await p.waitForTimeout(600);

  // ── 5. Depuis l'aide des raccourcis (?)
  if(!mobile){
    await p.evaluate(()=>{document.activeElement&&document.activeElement.blur&&document.activeElement.blur()});
    await p.keyboard.press('?');await p.waitForTimeout(400);
    ok(await p.evaluate(()=>!!document.querySelector('.v2-aide.on .v2-aide-visite')),'aide (?) : « Revoir la visite guidée »');
    await p.screenshot({path:SP+'tu-aide-'+W+'.png'});
    await p.click('.v2-aide.on .v2-aide-visite');await p.waitForTimeout(1300);
  }else{
    await p.evaluate(()=>{document.querySelector('.v2-aide').classList.add('on')});await p.waitForTimeout(300);
    await p.click('.v2-aide.on .v2-aide-visite');await p.waitForTimeout(1300);
  }
  ok(await p.evaluate(()=>TU.on&&!document.querySelector('.v2-aide.on')),'aide → la visite s’ouvre');
  await p.keyboard.press('Escape');await p.waitForTimeout(600);

  // ── 6. Le rappel discret d'une visite en pause
  await p.evaluate(()=>{const d=getUserData();d.tutoriel={v:1,etat:'interrompu',etape:'calendrier',vues:['intro','menu']};tuRappel()});
  await p.waitForTimeout(700);
  ok(await p.evaluate(()=>!!document.querySelector('#tu-rappel.on')&&/en pause/.test(document.querySelector('#tu-rappel').textContent)),'rappel : « Ta visite guidée est en pause »');
  await p.screenshot({path:SP+'tu-rappel-'+W+'.png'});
  await p.click('#tu-rappel .tu-r-go');await p.waitForTimeout(1400);
  ok(await p.evaluate(()=>TU.on&&TU.L[TU.i].id==='calendrier'&&currentView==='calendar'),'« Reprendre » du rappel : la visite repart du calendrier');
  await p.keyboard.press('Escape');await p.waitForTimeout(600);
  await p.evaluate(()=>{const x=document.getElementById('tu-rappel');if(x)x.classList.remove('on');tuRappel()});await p.waitForTimeout(300);
  ok(await p.evaluate(()=>!document.querySelector('#tu-rappel.on')),'le rappel ne se montre qu’une fois');

  // ── 7. Mouvement réduit : la découpe ne glisse pas, rien n'anime
  await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');tuOuvrir({reprendre:false})});await p.waitForTimeout(500);
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(700);
  ok(await p.evaluate(()=>!document.querySelector('#tu .tu-trou.glisse')&&getComputedStyle(document.querySelector('#tu .tu-bulle')).transitionDuration.split(',').every(x=>parseFloat(x)===0)),'mouvement réduit : rien ne glisse');
  await p.keyboard.press('Escape');await p.waitForTimeout(400);
  await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));

  ok(natives===0,'aucune boîte native ('+natives+')');
  console.log(errs.length?'erreurs : '+errs.slice(0,4).join(' | '):'  ok   aucune erreur de page');
  if(errs.length)ko++;
  await fin();
}
console.log('\n'+(ko?ko+' ÉCHEC(S)':'TOUT EST BON'));
process.exitCode=ko?1:0;
