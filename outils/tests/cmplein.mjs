// La Communauté en plein écran (outils/communaute/plein.*) et le réseau de trading (marche.*) sur un Firestore simulé :
// l'entrée par le menu (l'app s'efface, la barre de la Communauté), les rubriques, la recherche (« / »), l'Activité, le rail
// « Le marché » (six marchés puis « Voir les 4 autres », les tons — la volatilité et le taux en gris —, l'heure de Paris),
// « Aujourd'hui » (les annonces fortes, « Commenter »), les tendances, un $cashtag (le lien, le filtre, sa carte : le cours,
// ceux qui l'ont tradé — seulement ceux de Comparer —, « Publier sur $NQ »), les nouvelles publications en direct (la pastille
// et leurs auteurs, posées en tête sans recharger, l'écoute qui remplace la relecture de chaque minute), Échap qui quitte ; puis
// le mode clair (les pastilles de variation au chiffre blanc, aucun texte illisible), rien de natif ni qui déborde.
//   node cmplein.mjs 1440 900   (et 390 844)
import {ouvrir,empireGros} from './base.mjs';
import {communaute,marcheSimule} from './sfmock.mjs';
import {AUDIT} from './clairaudit.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),TEL=W<760,RAIL=W>=1180;
let echecs=0;const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c){echecs++;process.exitCode=1}};
const {p,errs,fin}=await ouvrir(+(process.env.JD_PORT||0)+8940+W%37,W,H,TEL);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss().catch(()=>{})});
const pause=ms=>p.waitForTimeout(ms);
const T0=Date.now();
const C=await marcheSimule(p,{agenda:true,maintenant:T0});
await empireGros(p);await communaute(p,{dm:true});
// Des publications qui parlent de $NQ et de $ES ; des trades partagés aujourd'hui avec leur contrat (Marco.ES n'est pas dans
// « Comparer » : il ne compte pas) ; une activité (likes, abonnés, une demande).
await p.evaluate(()=>{const db=window.__db,now=Date.now();
  db['posts/p0'].texte='Ouverture NY propre sur le $NQ, trois entrées au retest du VWAP. Patience payée. #scalp';
  db['posts/p2'].texte='Mon setup du jour sur l’$ES 5 min, qu’en pensez-vous ? #ES #setup';
  db['posts/p1'].texte=String(db['posts/p1'].texte||'')+' $NQ';
  const auj=todayISO();
  Object.keys(db).filter(k=>/^partage\//.test(k)).forEach(k=>{const j=db[k].jours||{};Object.keys(j).forEach(iso=>{j[iso]=j[iso].map(x=>{const f=String(x).split('|');while(f.length<11)f.push('');f[9]='MNQ';f[10]='P';return f.join('|')})})});
  ['u2','u3','u4','u5'].forEach(u=>{const d=db['partage/'+u];if(d&&!d.jours[auj]){const y=Object.keys(d.jours)[0];d.jours[auj]=d.jours[y]}});
  db['partage/u5'].cmp=false;
  const d=getUserData();
  d.notifs={init:true,vu:now-90*6e4,abonnes:['u2'],posts:{},rep:0,liste:[
    {id:'r1',t:'respect',pid:'p0',uids:['u4','u5'],n:3,ex:'Ouverture NY propre',ts:now-12*6e4},
    {id:'a1',t:'abonne',uid:'u6',ts:now-40*6e4},
    {id:'c1',t:'com',pid:'p2',n:2,ex:'Mon setup du jour',ts:now-3*36e5},
    {id:'r2',t:'respect',pid:'p3',uids:['u7'],n:1,ex:'Payout de 2 400 $',ts:now-4*864e5}]};
  notif.dem=['u3'];
});
const controle=nom=>p.evaluate(()=>{const r=[],W=innerWidth;
  document.querySelectorAll('#view-commu [title],.cmx [title]').forEach(e=>r.push('title « '+e.getAttribute('title').slice(0,30)+' »'));
  document.querySelectorAll('#view-commu select:not(.jd-sel):not([data-natif]),.cmx select:not(.jd-sel)').forEach(e=>{if(e.getBoundingClientRect().width)r.push('select natif')});
  if(document.documentElement.scrollWidth>W+1)r.push('la page déborde ('+document.documentElement.scrollWidth+' > '+W+')');
  document.querySelectorAll('#view-commu *,.cmx *').forEach(e=>{const b=e.getBoundingClientRect();if(!b.width||!b.height)return;const s=getComputedStyle(e);if(s.position==='fixed'||s.visibility==='hidden')return;
    if(b.right>W+1||b.left<-1){let q=e.parentElement,coupe=false;while(q&&q!==document.body){if(/(auto|scroll|hidden|clip)/.test(getComputedStyle(q).overflowX)){coupe=true;break}q=q.parentElement}
      if(!coupe)r.push('sort de l’écran : '+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,40)+' ('+Math.round(b.left)+'→'+Math.round(b.right)+')')}});
  return r.slice(0,5)});
const propre=async nom=>{const r=await controle(nom);ok(!r.length,nom+' : aucun title, rien de natif, rien qui déborde'+(r.length?' — '+r.join(' ; '):''))};

// ═══ 1. L'entrée par le menu ═══
await p.evaluate(()=>switchView('home'));await pause(800);
if(await p.evaluate(()=>{const n=document.querySelector('.sidebar .nav-item[data-view="commu"]'),r=n&&n.getBoundingClientRect();return !r||!r.width||r.right<=0||r.left>=innerWidth}))
  await p.evaluate(()=>toggleSidebar()),await pause(600);
// les bulles des annonces (l'agenda simulé) rangées d'abord : au téléphone, elles couvriraient l'entrée du menu
await p.evaluate(()=>document.querySelectorAll('#ntf-banc .ntf-bul').forEach(b=>{try{ntfBulleFermer(b)}catch(_){b.remove()}}));await pause(400);
await p.click('.sidebar .nav-item[data-view="commu"]');await pause(1700);
let E=await p.evaluate(()=>({cmx:document.documentElement.classList.contains('cmx'),vue:currentView,
  hud:getComputedStyle(document.querySelector('body>.hud-bar')).display,side:getComputedStyle(document.querySelector('.sidebar')).display,
  barre:!!document.getElementById('cmx-barre')&&getComputedStyle(document.getElementById('cmx-barre')).display!=='none',
  tabs:(document.getElementById('cm-tabs')||{}).parentNode&&document.getElementById('cm-tabs').parentNode.id}));
ok(E.cmx&&E.vue==='commu','le menu ouvre la Communauté en plein écran (html.cmx)');
ok(E.hud==='none'&&E.side==='none'&&E.barre,'l’app s’efface (barre du haut, menu) : seule la barre de la Communauté reste');
ok(E.tabs===(TEL?'cmx-onglets':'cmx-m'),'les rubriques vont '+(TEL?'dans la barre d’onglets du bas':'au milieu de la barre')+' ('+E.tabs+')');
await p.evaluate(()=>{soc.posts=null;soc.public=null;soc.partage=null;renderCommu()});await pause(2800);
await p.waitForFunction(()=>CMK&&CMK.c,null,{timeout:8000}).catch(()=>{});await pause(400);

// ═══ 2. Le marché ═══
if(RAIL){
  const M=await p.evaluate(()=>{const s=document.querySelector('.cmk-rail .cmk-mk');if(!s)return null;
    return {lignes:[...s.querySelectorAll('.cmk-l')].map(l=>({k:l.dataset.k,v:l.querySelector('.cmk-l-v>b').textContent,pct:l.querySelector('.cmk-pct').textContent,ton:l.querySelector('.cmk-pct').className})),
      lu:(s.querySelector('.cm-pl-h>span')||{}).textContent||'',plus:(s.querySelector('.cmk-plus')||{}).textContent||''}});
  ok(M&&M.lignes.length===6,'le rail « Le marché » : six marchés d’abord ('+(M&&M.lignes.map(x=>x.k).join(', '))+')');
  const nq=M.lignes.find(x=>x.k==='NQ'),ym=M.lignes.find(x=>x.k==='YM'),vix=M.lignes.find(x=>x.k==='VIX');
  ok(nq&&/25\s?210,50/.test(nq.v)&&nq.pct==='+0,79 %'&&/hausse/.test(nq.ton),'le NQ : 25 210,50 et +0,79 % dans la pastille verte');
  ok(ym&&ym.pct==='−0,37 %'&&/baisse/.test(ym.ton),'le Dow : −0,37 % dans la pastille rouge');
  ok(vix&&/neutre/.test(vix.ton)&&!/hausse/.test(vix.ton),'le VIX qui monte reste gris (ni un gain ni une perte)');
  const hParis=await p.evaluate(()=>new Date(CMK.t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'}));
  ok(M.lu==='Lu à '+hParis,'« Lu à » et l’heure de Paris de la lecture, jamais « différé » ('+M.lu+')');
  ok(/Voir les 4 autres/.test(M.plus),'« Voir les 4 autres »');
  await p.click('.cmk-plus');await pause(400);
  const M2=await p.evaluate(()=>({n:document.querySelectorAll('.cmk-rail .cmk-mk .cmk-l').length,t:document.querySelector('.cmk-plus').textContent,
    dix:[...document.querySelectorAll('.cmk-rail .cmk-l')].filter(l=>l.dataset.k==='US10Y').map(l=>l.querySelector('.cmk-pct').className+' '+l.querySelector('.cmk-l-v>b').textContent)[0]||'',
    f:document.activeElement&&document.activeElement.classList.contains('cmk-plus')}));
  ok(M2.n===10&&/Moins/.test(M2.t)&&M2.f,'un clic montre les dix marchés, le focus reste sur le bouton');
  ok(/neutre/.test(M2.dix)&&/4,031 %/.test(M2.dix),'le taux à 10 ans : 4,031 %, en gris');
  await p.click('.cmk-plus');await pause(300);
  // aujourd'hui
  const A=await p.evaluate(()=>[...document.querySelectorAll('.cmk-rail .cmk-ag .cmk-a')].map(a=>a.innerText.replace(/\s+/g,' ')));
  const hA=await p.evaluate(t=>new Date(t+2*3600e3).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'}),T0);
  ok(A.length===2&&A.every(x=>x.indexOf(hA)===0)&&A.some(x=>/Core CPI/.test(x))&&A.every(x=>/dans 2 h/.test(x)),'« Aujourd’hui » : les deux annonces fortes, à l’heure de Paris, « dans 2 h » ('+A.join(' | ')+')');
  // une annonce lointaine (« dans 54 h 59 », bug du 11 novembre 2026) : l'heure ne passe jamais sur le titre
  const chev=await p.evaluate(()=>{const r=[...document.querySelectorAll('.cmk-rail .cmk-ag .cmk-a')];r.forEach(a=>{const e=a.querySelector('.cmk-a-h em');if(e)e.textContent='dans 154 h 59'});
    return r.map(a=>{const e=a.querySelector('.cmk-a-h em'),t=a.querySelector('.cmk-a-t b');if(!e||!t)return -99;const g=document.createRange();g.selectNodeContents(e);return Math.round(g.getBoundingClientRect().right-t.getBoundingClientRect().left)})});
  ok(chev.length&&chev.every(d=>d<=-6),'« dans 154 h 59 » ne chevauche pas le titre de l’annonce (écart : '+chev.join(', ')+' px)');
  // les tendances
  const T=await p.evaluate(()=>[...document.querySelectorAll('.cmk-rail .cmk-tend .cmk-tr')].map(t=>t.innerText.replace(/\s+/g,' ')));
  ok(T.length>=2&&/^1 \$NQ 2 publications/.test(T[0])&&T.some(x=>/\$ES/.test(x)),'les tendances : $NQ en tête (2 publications), puis $ES ('+T.join(' | ')+')');
}else{
  const B=await p.evaluate(()=>{const b=document.querySelector('.cmk-bande');return b?{vis:getComputedStyle(b).display!=='none',n:b.querySelectorAll('.cmk-b').length,a:(b.querySelector('.cmk-b.ann')||{}).innerText||''}:null});
  ok(B&&B.vis&&B.n===11,'sans le rail, la bande du marché défile en tête du Fil (une annonce et dix marchés : '+(B&&B.n)+')');
  ok(B&&/Core CPI/.test(B.a),'la bande commence par l’annonce forte du jour ('+(B&&B.a.replace(/\s+/g,' '))+')');
}
await propre('le Fil et le marché');
await p.screenshot({path:'shots/cmplein_fil_'+W+'.png'});

// ═══ 3. Commenter une annonce ═══
if(RAIL){
  await p.click('.cmk-rail .cmk-ag .cmk-a-b');await pause(1600);
  const K=await p.evaluate(()=>({att:sf.att,ev:sf.ev&&sf.ev.t,ouvert:document.querySelector('#soc-host .cm-compo.deplie')!==null,f:document.activeElement&&document.activeElement.id}));
  ok(K.att==='macro'&&/CPI/.test(K.ev||'')&&K.ouvert,'« Commenter » joint l’annonce au compositeur, ouvert ('+K.ev+')');
  await p.evaluate(()=>{cmDetacher(true);CM.compoOuvert=false;renderCommu()});await pause(500);
}

// ═══ 4. Un $cashtag ═══
await p.evaluate(()=>{const a=document.querySelector('#soc-host .cm-post .cmk-cash');a&&a.scrollIntoView({block:'center'})});await pause(300);
await p.click('#soc-host .cm-post .cmk-cash');await pause(1300);
const K=await p.evaluate(()=>{const t=document.getElementById('cmk-tete');return {tag:sf.tag,chip:(document.querySelector('.cm-tagon')||{}).innerText||'',
  tete:t?t.innerText.replace(/\s+/g,' '):'',top:t?Math.round(t.getBoundingClientRect().top):-1,
  posts:[...document.querySelectorAll('#soc-host .cm-liste .cm-post')].map(x=>x.innerText).length,
  tous:[...document.querySelectorAll('#soc-host .cm-liste .cm-post')].every(x=>/\$NQ/.test(x.innerText)),
  barH:Math.round((document.getElementById('cmx-barre')||document.body).getBoundingClientRect().bottom)}});
ok(K.tag==='$nq'&&/\$NQ/.test(K.chip),'un clic sur $NQ filtre le Fil (la pastille « $NQ × »)');
ok(/\$NQ/.test(K.tete)&&/Nasdaq 100/.test(K.tete)&&/25\s?210,50/.test(K.tete)&&/\+0,79 %/.test(K.tete),'sa carte : le nom, le cours et la variation');
const tr=await p.evaluate(()=>{const T=cmkCommu('NQ');return {n:T.n,l:T.l,s:T.s,u:T.u}});
ok(tr.n>=1&&tr.u.indexOf('u5')<0&&new RegExp(tr.n+' traders? l’'+(tr.n>1?'ont':'a')+' tradé aujourd’hui').test(K.tete),'ceux qui l’ont tradé aujourd’hui, seulement ceux de Comparer (Marco.ES écarté) : '+tr.n+' traders, '+tr.l+' longs, '+tr.s+' shorts');
ok(new RegExp(tr.l+' longs?').test(K.tete)&&new RegExp(tr.s+' shorts?').test(K.tete),'les longs et les shorts sous la barre grise');
ok(K.posts===2&&K.tous,'seules les publications sur $NQ restent ('+K.posts+')');
ok(K.top>=K.barH-2,'la carte s’arrête sous la barre de la Communauté ('+K.top+' ≥ '+K.barH+')');
await propre('la carte d’un $cashtag');
await p.screenshot({path:'shots/cmplein_cash_'+W+'.png'});
await p.click('#cmk-tete .cm-btn.cm-dore');await pause(900);
const ta=await p.evaluate(()=>({v:(document.getElementById('sf-ta')||{}).value||'',f:document.activeElement&&document.activeElement.id}));
ok(/^\$NQ /.test(ta.v)&&ta.f==='sf-ta','« Publier sur $NQ » ouvre le compositeur, « $NQ » déjà écrit ('+JSON.stringify(ta.v)+')');
await p.evaluate(()=>{const t=document.getElementById('sf-ta');if(t)t.value='';CM.compoOuvert=false});
await p.evaluate(()=>{const b=document.querySelector('#cmk-tete .cm-rond');b&&b.click()});await pause(700);
ok(await p.evaluate(()=>!sf.tag&&!document.getElementById('cmk-tete')),'× rend tout le Fil');

// ═══ 5. Les nouvelles publications en direct ═══
const avant=await p.evaluate(()=>({n:soc.posts.length,poll:sf.poll,ecoute:!!CMK.stop}));
ok(avant.ecoute&&!avant.poll,'le Fil écoute les nouvelles publications en direct (plus de relecture chaque minute)');
await p.evaluate(()=>{const db=window.__db,now=Date.now();
  db['posts/pn1']={uid:'u2',pseudo:'Eyniss',texte:'Le $NQ casse le haut de la nuit',img:false,cree:now,votes:{},nCom:0};
  db['posts/pn2']={uid:'u6',pseudo:'QuantKid',texte:'À plat avant le CPI.',img:false,cree:now+1,votes:{},nCom:0};window.__relancer()});
await pause(1200);
const N1=await p.evaluate(()=>{const b=document.getElementById('sf-neuf');return {on:b&&b.classList.contains('on'),t:b?b.innerText.replace(/\s+/g,' '):'',av:b?b.querySelectorAll('.cm-pile-a').length:0}});
ok(N1.on&&/2 nouvelles publications/.test(N1.t)&&N1.av===2,'la pastille « 2 nouvelles publications » et les photos de leurs auteurs ('+N1.t+')');
await p.evaluate(()=>window.scrollTo(0,0));await pause(300);
await p.click('#sf-neuf');await pause(1100);
const N2=await p.evaluate(()=>({n:soc.posts.length,top:[...document.querySelectorAll('#soc-host .cm-liste .cm-post')].slice(0,2).map(x=>x.id),on:document.getElementById('sf-neuf').classList.contains('on')}));
ok(N2.n===avant.n+2&&N2.top.join(',')==='sf-p-pn2,sf-p-pn1'&&!N2.on,'un clic les pose en tête du Fil sans recharger ('+N2.top.join(', ')+')');

// ═══ 6. La recherche, l'Activité ═══
await p.evaluate(()=>{const a=document.activeElement;if(a&&a.blur)a.blur()});
await p.keyboard.press('/');await pause(500);
const R=await p.evaluate(()=>({pan:!document.getElementById('cmx-pan').hidden,f:document.activeElement&&document.activeElement.id}));
ok(R.pan&&R.f==='sf-q','« / » ouvre la recherche, le champ prend la main');
await p.keyboard.type('sni');await pause(500);
ok(await p.evaluate(()=>[...document.querySelectorAll('#cmx-pan .cm-res-l')].some(x=>/SniperNQ/.test(x.innerText))),'« sni » trouve SniperNQ');
await p.keyboard.press('Escape');await pause(250);
if(await p.evaluate(()=>!document.getElementById('cmx-pan').hidden)){await p.keyboard.press('Escape');await pause(250)}
ok(await p.evaluate(()=>document.getElementById('cmx-pan').hidden&&currentView==='commu'),'Échap ferme la recherche (la Communauté reste)');
const a0=await p.evaluate(()=>{const b=document.getElementById('cmx-n-act');return b&&!b.hidden?b.textContent:''});
ok(+a0>=1,'la pastille de l’Activité ('+a0+')');
await p.click('#cmx-b-act');await pause(900);
const A2=await p.evaluate(()=>({t:[...document.querySelectorAll('#cmx-pan-act .cmx-ag-t')].map(x=>x.innerText.replace(/\s+/g,' ')),
  dem:!!document.querySelector('#cmx-pan-act .cmx-ai.dem'),b:(document.getElementById('cmx-n-act')||{}).hidden}));
ok(A2.t.join(' · ')==='Nouveau · Aujourd’hui · Cette semaine','l’Activité rangée comme sur Instagram : « Nouveau », « Aujourd’hui », « Cette semaine » ('+A2.t.join(' · ')+')');
ok(A2.b===true,'l’ouvrir éteint sa pastille');
await propre('l’Activité');
await p.screenshot({path:'shots/cmplein_act_'+W+'.png'});
await p.keyboard.press('Escape');await pause(300);

// ═══ 7. Le mode clair ═══
await p.evaluate(()=>{jdApparence('clair');renderCommu()});await pause(1200);
await p.evaluate(()=>{document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})});await pause(200);
const clair=await p.evaluate(()=>{const g=document.querySelector('.cmk-pct.hausse');if(!g)return null;const s=getComputedStyle(g);return {bg:s.backgroundColor,c:s.color}});
if(clair)ok(clair.bg==='rgb(36, 138, 61)'&&clair.c==='rgb(255, 255, 255)','en clair, la pastille verte garde son chiffre blanc, sur le vert lisible du blanc ('+clair.bg+', '+clair.c+')');
const au=await p.evaluate(AUDIT);
const illis=au.texte.filter(x=>/cmk-|cmx-|cmm-|cm-neuf/.test(x));
ok(!illis.length,'en clair, chaque texte de la barre, du marché et de la carte se lit'+(illis.length?' — '+illis.slice(0,3).join(' ; '):''));
await p.screenshot({path:'shots/cmplein_clair_'+W+'.png'});
await p.evaluate(()=>jdApparence('sombre'));await pause(500);

// ═══ 8. Échap quitte ═══
await p.evaluate(()=>{const a=document.activeElement;if(a&&a.blur)a.blur();window.scrollTo(0,0)});
await p.keyboard.press('Escape');await pause(1200);
E=await p.evaluate(()=>({vue:currentView,cmx:document.documentElement.classList.contains('cmx'),hud:getComputedStyle(document.querySelector('body>.hud-bar')).display,ecoute:!!CMK.stop}));
ok(E.vue==='home'&&!E.cmx&&E.hud!=='none','Échap quitte : la vue d’avant revient, et l’app avec elle');
ok(!E.ecoute,'quitter la Communauté arrête l’écoute des publications');
ok(natives===0,'aucune boîte native ('+natives+')');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));
await fin();
console.log(echecs?echecs+' échec(s)':'TOUT EST BON');
