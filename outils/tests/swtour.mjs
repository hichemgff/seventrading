// La visite guidée en mode Swing (outils/swing/sw-tour.js) : ses 17 étapes, chacune posée sur un élément visible (la
// bascule, le menu « Ma semaine », les blocs du cockpit, Mes comptes, le premier bloc de la Discipline, des Statistiques, du
// Calendrier, de la Comptabilité, le pupitre de la Communauté, la recherche) — jamais sous la barre du haut, la bulle dans
// l'écran, le focus gardé dedans, le menu ouvert au téléphone pour les étapes du menu ; le clavier ; son état à part
// (data.tutoriel.sw), celui du Scalping intact ; Mon profil (et le mode qui change), la palette ⌘K, l'aide « ? », la reprise,
// le rappel (en pause, jamais faite), les gestes de la fin ; en mode Scalping, la visite d'avant ; mouvement réduit ; rien
// de natif, aucun title.
//   node swtour.mjs            (1440 900, 390 844, 360 740)
//   node swtour.mjs 390 844    (une seule)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import {communaute} from './sfmock.mjs';
const SP=S+'shots/';
const TAILLES=process.argv[2]?[[+process.argv[2],+(process.argv[3]||900)]]:[[1440,900],[390,844],[360,740]];
let ko=0;
const ok=(c,m)=>{console.log((c?'  ok   ':'  ÉCHEC ')+m);if(!c)ko++};
const IDS='intro,bascule,menu,semaine,plan,positions,stress,calendrier,regles,comptes,discipline,stats,kal,compta,commu,recherche,fin';
// La cible attendue de chaque étape.
const CIBLES={bascule:'#jdm',semaine:'#sw-salle',plan:'#sw-plan',positions:'#sw-pos',stress:'#sw-stress',calendrier:'#sw-cal',regles:'#sw-regles',
  comptes:'#cpt-salle',discipline:'#view-risk',stats:'#view-stats',kal:'#view-calendar',compta:'#view-compta-global',commu:'#view-commu',recherche:'.hud-bar',menu:'#sidebar'};

/* L'étape à l'écran : la découpe recouvre la cible, la bulle tient dans l'écran (comme tutoriel.mjs). */
async function etat(p){
  return p.evaluate((CIBLES)=>{
    const W=innerWidth,H=innerHeight,e=TU.L[TU.i],b=document.querySelector('#tu .tu-bulle').getBoundingClientRect(),t=document.querySelector('#tu .tu-trou').getBoundingClientRect();
    const C=(TU.cibles||[]).filter(x=>x.isConnected);
    let u=null;
    if(C.length){const R=C.map(x=>x.getBoundingClientRect());u={l:Math.min(...R.map(r=>r.left)),t:Math.min(...R.map(r=>r.top)),r:Math.max(...R.map(r=>r.right)),b:Math.max(...R.map(r=>r.bottom))}}
    const dedans=u?(t.left<=Math.max(4,u.l)+2&&t.top<=Math.max(4,u.t)+2&&t.right>=Math.min(W-4,u.r)-2&&(t.bottom>=Math.min(H,u.b)-2||t.bottom>=H*0.3)):true;
    const vue=u?(u.r>0&&u.l<W&&u.b>0&&u.t<H):true;
    const hb=document.querySelector('.hud-bar'),tk=document.querySelector('.v2-tick');
    let haut=hb?hb.getBoundingClientRect().bottom:0;
    if(tk&&tk.getBoundingClientRect().height>0&&getComputedStyle(tk).display!=='none')haut=Math.max(haut,tk.getBoundingClientRect().bottom);
    const dansPage=C.length&&!C[0].closest('#sidebar,.hud-bar,.v2-tick');
    const cachee=!!(u&&dansPage&&u.t<haut-2);
    const sel=CIBLES[e.id], bonne=!sel||C.some(x=>x.matches(sel)||!!x.closest(sel));
    return {id:e.id,centre:!!e.centre,n:C.length,dedans,vue,cachee,bonne,
      bulle:b.left>=-1&&b.top>=-1&&b.right<=W+1&&b.bottom<=H+1,
      focus:!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#tu .tu-bulle')),
      chevauche:u&&!e.centre&&W>=760?Math.max(0,Math.min(b.right,t.right)-Math.max(b.left,t.left))*Math.max(0,Math.min(b.bottom,t.bottom)-Math.max(b.top,t.top))/(b.width*b.height):0,
      menu:document.getElementById('sidebar').classList.contains('open'),vueApp:currentView,
      ou:u?'découpe '+[t.left,t.top,t.right,t.bottom].map(Math.round).join(',')+' / cible '+[u.l,u.t,u.r,u.b].map(Math.round).join(','):''};
  },CIBLES);
}
async function posee(p,k){
  await p.waitForFunction(k=>{
    if(!TU.on||TU.i!==k)return false;
    const b=document.querySelector('#tu .tu-bulle'),t=document.querySelector('#tu .tu-trou');
    return !!b&&!b.classList.contains('change')&&!t.getAnimations().length;
  },k,{timeout:9000,polling:100}).catch(()=>{});
  await p.waitForTimeout(250);
}

for(const [W,H] of TAILLES){
  console.log('\n═══ '+W+' × '+H+' ═══');
  const {p,errs,fin}=await ouvrir(8641,W,H,false);
  let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
  const mobile=W<760;
  await p.clock.setFixedTime(new Date(SW_HEURE));
  await swRoutes(p);
  await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
  await communaute(p);
  // La visite du Scalping en pause au calendrier : elle ne doit jamais bouger pendant celle du Swing.
  await p.evaluate(()=>{const d=getUserData();d.tutoriel={v:1,etat:'interrompu',etape:'calendrier',vues:['intro','menu','accueil']};
    jdModeChoisir('swing',{sans:1});switchView('home');window.scrollTo(0,0)});
  await p.waitForTimeout(1600);
  const scalp0=await p.evaluate(()=>JSON.stringify(Object.assign({},getUserData().tutoriel,{sw:undefined})));

  // ═══ 1. Toute la visite du Swing ═══
  await p.evaluate(()=>tuOuvrir());await p.waitForTimeout(1200);
  const L=await p.evaluate(()=>({sw:TU.sw,ids:TU.L.map(e=>e.id).join(','),t:document.getElementById('tu-t').textContent,
    d:document.querySelector('#tu .tu-bulle').getAttribute('role')==='dialog'&&document.querySelector('#sidebar').hasAttribute('inert')}));
  ok(L.sw&&L.ids===IDS&&/cockpit Swing/.test(L.t)&&L.d,'en mode Swing, la visite du Swing : 17 étapes, la bulle en dialogue, l’app inerte');
  const N=17;let pb=[];
  for(let i=0;i<N;i++){
    await posee(p,i);
    const E=await etat(p);
    const pbs=[];
    if(!E.centre&&!E.n)pbs.push('aucune cible');
    if(!E.bonne)pbs.push('pas la bonne cible');
    if(!E.dedans)pbs.push('découpe à côté ('+E.ou+')');
    if(!E.vue)pbs.push('cible hors écran');
    if(E.cachee)pbs.push('cible sous la barre du haut ('+E.ou+')');
    if(!E.bulle)pbs.push('bulle hors écran');
    if(!E.focus)pbs.push('focus hors bulle');
    if(E.chevauche>.12)pbs.push('bulle sur la cible '+Math.round(E.chevauche*100)+' %');
    if(mobile&&E.id==='menu'&&!E.menu)pbs.push('menu fermé');
    if(mobile&&/^(semaine|plan|positions|stress|calendrier|regles|comptes|discipline|stats|kal|compta|commu)$/.test(E.id)&&E.menu)pbs.push('menu resté ouvert');
    const vues={semaine:'home',plan:'home',positions:'home',stress:'home',calendrier:'home',regles:'home',comptes:'dashboard',discipline:'risk',stats:'stats',kal:'calendar',compta:'compta-global',commu:'commu'};
    if(vues[E.id]&&E.vueApp!==vues[E.id])pbs.push('vue '+E.vueApp);
    if(pbs.length)pb.push(E.id+' : '+pbs.join(', '));
    if([0,1,2,3,4,9,10,14,15,16].indexOf(i)>=0)await p.screenshot({path:SP+'swtour-'+String(i).padStart(2,'0')+'-'+E.id+'-'+W+'.png'});
    if(i===5){await p.keyboard.press('ArrowLeft');await posee(p,4);const r=await etat(p);ok(r.id==='plan','← : l’étape d’avant');await p.keyboard.press('ArrowRight');await posee(p,5)}
    if(i<N-1)await p.keyboard.press(i%2?'ArrowRight':'Enter');
  }
  ok(!pb.length,'chaque étape pointe sa cible, visible, jamais sous la barre du haut ; la bulle dans l’écran, le focus dedans'+(pb.length?' — '+pb.join(' | '):''));
  const fin1=await p.evaluate(()=>({b:[...document.querySelectorAll('#tu .tu-puce')].map(x=>x.textContent.trim()).join('|'),sw:getUserData().tutoriel.sw}));
  ok(fin1.b==='Ouvrir une position|Poser mon plan de la semaine|Régler ma Discipline','la fin : « Ouvrir une position », « Poser mon plan de la semaine », « Régler ma Discipline »');
  for(let k=0;k<7;k++)await p.keyboard.press('Tab');
  ok(await p.evaluate(()=>!!document.activeElement.closest('#tu .tu-bulle')),'Tab : le focus reste dans la bulle');
  await p.evaluate(()=>document.querySelector('#tu .tu-go').focus());
  await p.keyboard.press('Enter');await p.waitForTimeout(900);
  const t1=await p.evaluate(()=>{const T=getUserData().tutoriel;return {on:TU.on,sw:T.sw,scalp:JSON.stringify(Object.assign({},T,{sw:undefined})),v:currentView}});
  ok(!t1.on&&t1.sw&&t1.sw.etat==='termine'&&t1.sw.vues.length===17&&t1.sw.n===1&&t1.v==='home','Terminer : la visite du Swing finie (data.tutoriel.sw), tout est vu, retour au cockpit');
  ok(t1.scalp===scalp0,'l’état de la visite du Scalping n’a pas bougé');

  // ═══ 2. Interrompre, puis reprendre depuis Mon profil ═══
  await p.evaluate(()=>tuOuvrir());await p.waitForTimeout(900);
  for(let k=0;k<5;k++){await p.keyboard.press('ArrowRight');await p.waitForTimeout(950)}
  const arret=await p.evaluate(()=>TU.L[TU.i].id);
  await p.keyboard.press('Escape');await p.waitForTimeout(700);
  const t2=await p.evaluate(()=>{const T=getUserData().tutoriel;return {on:TU.on,sw:T.sw,scalp:JSON.stringify(Object.assign({},T,{sw:undefined}))}});
  ok(!t2.on&&t2.sw.etat==='interrompu'&&t2.sw.etape===arret&&t2.scalp===scalp0,'Échap en cours de route : la visite du Swing en pause à « '+arret+' » ; celle du Scalping intacte');
  await p.evaluate(()=>openSettings());await p.waitForTimeout(900);
  const pf=await p.evaluate(()=>{const b=document.getElementById('pf-visite'),l=b&&b.closest('.pf-pref');return {b:b?b.textContent.trim():'',t:l?l.textContent:''}});
  ok(/Reprendre la visite/.test(pf.b)&&/Visite guidée du Swing/.test(pf.t)&&/En pause/.test(pf.t),'Mon profil → Préférences : « Visite guidée du Swing », « '+pf.b+' »');
  await p.evaluate(()=>{const b=document.getElementById('pf-visite');b.scrollIntoView({block:'center'})});await p.waitForTimeout(200);
  await p.screenshot({path:SP+'swtour-profil-'+W+'.png'});
  // Le mode change depuis Mon profil : la ligne de la visite suit.
  await p.evaluate(()=>jdModeProfil('scalping'));await p.waitForTimeout(400);
  const pf2=await p.evaluate(()=>{const b=document.getElementById('pf-visite'),l=b&&b.closest('.pf-pref');return {b:b?b.textContent.trim():'',t:l?l.textContent:'',n:document.querySelectorAll('#pf-visite').length}});
  await p.evaluate(()=>jdModeProfil('swing'));await p.waitForTimeout(400);
  const pf3=await p.evaluate(()=>{const b=document.getElementById('pf-visite'),l=b&&b.closest('.pf-pref');return l?l.textContent:''});
  ok(pf2.n===1&&!/du Swing/.test(pf2.t)&&/Reprendre la visite/.test(pf2.b)&&/calendrier|Ma progression/i.test(pf2.t)&&/du Swing/.test(pf3),'Mon profil : passer en Scalping montre la visite du Scalping (en pause à son étape), revenir au Swing la sienne');
  await p.click('#pf-visite');await p.waitForTimeout(1300);
  ok(await p.evaluate(()=>TU.on&&TU.sw&&TU.L[TU.i].id==='intro'&&!!document.querySelector('#tu [data-tu="reprendre"]')&&!!document.querySelector('#tu [data-tu="recommencer"]')),'relance : « Reprendre » ou « Recommencer »');
  await p.click('#tu [data-tu="reprendre"]');await p.waitForTimeout(1500);
  ok(await p.evaluate((a)=>TU.on&&TU.L[TU.i].id===a,arret),'« Reprendre » : retour à « '+arret+' »');
  await p.click('#tu .tu-x');await p.waitForTimeout(600);
  ok(await p.evaluate(()=>!TU.on),'× : la visite se ferme');

  // ═══ 3. La palette ⌘K et l'aide « ? » ouvrent la visite du mode affiché ═══
  await p.keyboard.press('Control+k');await p.waitForTimeout(400);
  await p.keyboard.type('visite');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>/Visite guidée/.test((document.querySelector('.jdk-it.sel')||{}).textContent||'')),'palette : « Visite guidée » trouvée');
  await p.keyboard.press('Enter');await p.waitForTimeout(1300);
  ok(await p.evaluate(()=>TU.on&&TU.sw&&!document.querySelector('.jdk.on')),'palette → la visite du Swing');
  await p.keyboard.press('Escape');await p.waitForTimeout(600);
  if(!mobile){
    await p.evaluate(()=>{document.activeElement&&document.activeElement.blur&&document.activeElement.blur()});
    await p.keyboard.press('?');await p.waitForTimeout(400);
  }else{await p.evaluate(()=>{document.querySelector('.v2-aide').classList.add('on')});await p.waitForTimeout(300)}
  await p.click('.v2-aide.on .v2-aide-visite');await p.waitForTimeout(1300);
  ok(await p.evaluate(()=>TU.on&&TU.sw&&!document.querySelector('.v2-aide.on')),'aide « ? » → la visite du Swing');
  await p.keyboard.press('Escape');await p.waitForTimeout(600);

  // ═══ 4. Le rappel discret suit le mode ═══
  await p.evaluate(()=>{const d=getUserData();d.tutoriel.sw={v:1,etat:'interrompu',etape:'stress',vues:['intro','bascule']};tuRappel()});
  await p.waitForTimeout(700);
  const rp=await p.evaluate(()=>{const x=document.getElementById('tu-rappel');return {on:!!document.querySelector('#tu-rappel.on'),t:x?x.textContent:''}});
  ok(rp.on&&/visite du Swing est en pause/.test(rp.t)&&/7 \/ 17/.test(rp.t),'rappel : « Ta visite du Swing est en pause » ('+rp.t.replace(/\s+/g,' ').trim()+')');
  await p.screenshot({path:SP+'swtour-rappel-'+W+'.png'});
  await p.click('#tu-rappel .tu-r-go');await p.waitForTimeout(1600);
  ok(await p.evaluate(()=>TU.on&&TU.sw&&TU.L[TU.i].id==='stress'&&currentView==='home'),'« Reprendre » du rappel : la visite repart du stress test');
  await p.keyboard.press('Escape');await p.waitForTimeout(600);
  await p.evaluate(()=>{const x=document.getElementById('tu-rappel');if(x)x.classList.remove('on');tuRappel()});await p.waitForTimeout(300);
  ok(await p.evaluate(()=>!document.querySelector('#tu-rappel.on')),'le rappel ne se montre qu’une fois');
  // Une visite du Swing jamais faite : proposée une fois.
  await p.evaluate(()=>{delete getUserData().tutoriel.sw;tuRappel()});await p.waitForTimeout(700);
  const rp2=await p.evaluate(()=>({on:!!document.querySelector('#tu-rappel.on'),t:(document.getElementById('tu-rappel')||{}).textContent||'',r:!!getUserData().tutoriel.sw.rappel}));
  ok(rp2.on&&/visite du mode Swing t’attend/.test(rp2.t)&&/Commencer/.test(rp2.t)&&rp2.r,'une visite du Swing jamais faite : « La visite du mode Swing t’attend », une fois');
  await p.click('#tu-rappel .tu-r-x');await p.waitForTimeout(300);
  await p.evaluate(()=>tuRappel());await p.waitForTimeout(300);
  ok(await p.evaluate(()=>!document.querySelector('#tu-rappel.on')),'… et pas deux');
  // En mode Scalping, le rappel est celui de la visite du Scalping.
  await p.evaluate(()=>{const d=getUserData();d.tutoriel.etat='plus-tard';delete d.tutoriel.rappel;jdModeChoisir('scalping',{sans:1});tuRappel()});await p.waitForTimeout(700);
  const rp3=await p.evaluate(()=>({on:!!document.querySelector('#tu-rappel.on'),t:(document.getElementById('tu-rappel')||{}).textContent||''}));
  ok(rp3.on&&/La visite guidée t’attend/.test(rp3.t)&&!/Swing/.test(rp3.t),'en mode Scalping : le rappel de la visite du Scalping');
  await p.evaluate(()=>{document.getElementById('tu-rappel').classList.remove('on');jdModeChoisir('swing',{sans:1});switchView('home')});await p.waitForTimeout(800);

  // ═══ 5. Les gestes de la fin ═══
  await p.evaluate(()=>{tuOuvrir({reprendre:false});});await p.waitForTimeout(700);
  await p.evaluate(()=>tuAller(TU.L.length-1,1));await posee(p,16);
  await p.click('#tu [data-v="sw-position"]');await p.waitForTimeout(1500);
  ok(await p.evaluate(()=>!TU.on&&!!document.querySelector('#sw-f.on')&&currentView==='home'),'« Ouvrir une position » : la feuille d’une position, sur le cockpit');
  await p.evaluate(()=>swfFermer(true));await p.waitForTimeout(300);
  await p.evaluate(()=>{tuOuvrir({reprendre:false});});await p.waitForTimeout(700);
  await p.evaluate(()=>tuAller(TU.L.length-1,1));await posee(p,16);
  await p.click('#tu [data-v="sw-plan"]');await p.waitForTimeout(1600);
  const pl=await p.evaluate(()=>{const r=document.getElementById('sw-plan').getBoundingClientRect();return {on:TU.on,top:Math.round(r.top)}});
  ok(!pl.on&&pl.top>=0&&pl.top<240,'« Poser mon plan de la semaine » : le plan, en haut de l’écran ('+pl.top+' px)');
  await p.evaluate(()=>{tuOuvrir({reprendre:false});});await p.waitForTimeout(700);
  await p.evaluate(()=>tuAller(TU.L.length-1,1));await posee(p,16);
  await p.click('#tu [data-v="discipline"]');await p.waitForTimeout(1300);
  const dc=await p.evaluate(()=>({v:currentView,cfg:!!document.querySelector('#dsc-cfg.on'),txt:(document.querySelector('#dsc-cfg')||{}).textContent||''}));
  ok(dc.v==='risk'&&dc.cfg&&/Plan de la semaine posé/.test(dc.txt),'« Régler ma Discipline » : « Configurer », la bibliothèque du swing');
  await p.evaluate(()=>{try{dscCfgFermer(true)}catch(e){}switchView('home')});await p.waitForTimeout(600);

  // ═══ 6. En mode Scalping, la visite d'avant ═══
  await p.evaluate(()=>{const d=getUserData();d.tutoriel=Object.assign({},d.tutoriel,{etat:'interrompu',etape:'calendrier'});jdModeChoisir('scalping',{sans:1});switchView('home')});await p.waitForTimeout(900);
  const swAvant=await p.evaluate(()=>JSON.stringify(getUserData().tutoriel.sw));
  await p.evaluate(()=>tuOuvrir());await p.waitForTimeout(1200);
  const sc=await p.evaluate(()=>({sw:TU.sw,ids:TU.L.map(e=>e.id),t:document.getElementById('tu-t').textContent,rep:!!document.querySelector('#tu [data-tu="reprendre"]')}));
  ok(sc.sw===false&&sc.ids.length>=18&&['accueil','carte','journee','compta','bande'].every(x=>sc.ids.indexOf(x)>=0)&&sc.ids.indexOf('bascule')<0&&/Bienvenue dans ton cockpit$/.test(sc.t)&&sc.rep,
    'en mode Scalping : la visite d’avant ('+sc.ids.length+' étapes), sa reprise au calendrier');
  await p.click('#tu [data-tu="reprendre"]');await p.waitForTimeout(1500);
  ok(await p.evaluate(()=>TU.on&&TU.L[TU.i].id==='calendrier'&&currentView==='calendar'),'… « Reprendre » : le calendrier');
  await p.keyboard.press('Escape');await p.waitForTimeout(700);
  ok(await p.evaluate((a)=>{const T=getUserData().tutoriel;return T.etat==='interrompu'&&T.etape==='calendrier'&&JSON.stringify(T.sw)===a},swAvant),'… son état reste le sien, celui du Swing ne bouge pas');

  // ═══ 7. Mouvement réduit, rien de natif ═══
  await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');jdModeChoisir('swing',{sans:1});switchView('home');tuOuvrir({reprendre:false})});await p.waitForTimeout(600);
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(700);
  ok(await p.evaluate(()=>!document.querySelector('#tu .tu-trou.glisse')&&getComputedStyle(document.querySelector('#tu .tu-bulle')).transitionDuration.split(',').every(x=>parseFloat(x)===0)
    &&document.querySelector('#tu .tu-sv-sw-bascule .swu-pouce').getAnimations().length===0),'mouvement réduit : rien ne glisse, la scène est posée');
  const nat=await p.evaluate(()=>({t:document.querySelectorAll('#tu [title],#tu-rappel [title]').length,s:document.querySelectorAll('#tu select,#tu input').length}));
  ok(!nat.t&&!nat.s,'aucune bulle title, aucun champ natif dans la visite');
  await p.keyboard.press('Escape');await p.waitForTimeout(400);
  await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));
  ok(natives===0,'aucune boîte native ('+natives+')');
  console.log(errs.length?'erreurs : '+errs.slice(0,4).join(' | '):'  ok   aucune erreur de page');
  if(errs.length)ko++;
  await fin();
}
console.log('\n'+(ko?ko+' ÉCHEC(S)':'TOUT EST BON'));
process.exitCode=ko?1:0;
