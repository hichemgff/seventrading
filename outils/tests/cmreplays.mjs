// Les Replays (23 octobre 2026, « que ce soit l'Instagram du trading ») : chaque séance publiée avec son graphique se rejoue
// en vertical, au rythme de ses trades (15 à 45 s depuis le 31 octobre 2026 ; le moteur de « Ta story »). La rangée du Fil (après la deuxième publication, dans Tout et
// Séances), celle d'Explorer (sous « À la une »), l'onglet Replays d'un profil, et le lecteur plein écran #cm-rl : une
// séance par écran, ↑ ↓ et la molette, la lecture en boucle, la pause au clic, le like au double-clic, ← → et la barre qu'on
// fait glisser, commenter (la publication en grand par-dessus), enregistrer, suivre, l'auteur, Échap, le focus gardé ; le
// mouvement réduit ; le mode clair (il reste sombre) ; jamais un profil privé, jamais un repartage.
//   node cmreplays.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {poserControles,controleur} from './cmcontrole.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,b,errs,fin}=await ouvrir(8600+(W%11),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/cmr_'+n+'_'+W+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
// Les bougies du contrat, autour des prix des trades.
await p.route('**/api/bougies**',r=>{
  const u=new URL(r.request().url());
  const tf=u.searchParams.get('tf'), pas={'1m':60,'5m':300,'15m':900,'1h':3600}[tf]||300;
  const de=Math.floor(+u.searchParams.get('de')/pas)*pas, a=+u.searchParams.get('a');
  const B=[];let px=21392;for(let t=de;t<=a;t+=pas){const o=px;const c=o+Math.sin(t/1700)*2.2+Math.cos(t/530)*1.6;B.push([t,o,Math.max(o,c)+1.2,Math.min(o,c)-1.2,c]);px=c+(21395-c)*.06}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sym:u.searchParams.get('sym'),tf,demande:tf,bougies:B})});
});
await empireGros(p);await communaute(p,{dm:true});
await p.evaluate(()=>{
  const db=__db, auj=todayISO(), now=Date.now();
  const T=(h,m,d,e,s,sens,q,net)=>{const f=x=>String(x).padStart(2,'0');const m2=m+d;return [f(h)+':'+f(m)+':00',f(h+Math.floor(m2/60))+':'+f(m2%60)+':00',e,s,sens,q,net,d*60].join('|')};
  const gen=(seed,n)=>{let s=seed,L=[];const r=()=>{s=(s*16807)%2147483647;return s/2147483647};let h=9,m=35;
    for(let i=0;i<n;i++){const d=4+Math.floor(r()*10), e=21385+Math.round(r()*16), sens=r()<.55?'L':'S', pts=Math.round((r()-.4)*16*4)/4, q=1+Math.floor(r()*2);
      L.push(T(h,m,d,e,sens==='L'?e+pts:e-pts,sens,q,Math.round(pts*2*q*100)/100));m+=d+3+Math.floor(r()*8);if(m>=60){h++;m-=60}}
    return L};
  const qui=[['u3','SniperNQ'],['u4','LeaScalp'],['u5','Marco.ES'],['u6','QuantKid'],['u2','Eyniss'],['u7','Yasmine_F']];
  qui.forEach(([u,nom],i)=>{
    const t=gen(7+i*13,5+i*2), net=Math.round(t.reduce((s,x)=>s+Number(x.split('|')[6]),0)*100)/100;
    db['posts/r'+i]={uid:u,pseudo:nom,texte:i===0?'Ouverture NY : trois entrées propres au retest du VWAP. Le replay dit tout. #NQ':'',img:false,cree:now-(i*95+8)*6e4,
      votes:i===3?{u2:{l:true},u5:{l:true},u7:{l:true},u4:{n:5}}:{},nCom:i===3?4:0,cat:'seance',
      g:{iso:auj,k:'K'+i,cpt:i%2?'Topstep 50K':'Apex 100K',f:i%2?'Topstep':'Apex',sym:'MNQ',tz:'P',n:t.length,net,v:i===0?1:0,t},
      s:{titre:i===0?'Séance du matin':'',prs:[]}};
  });
  // jamais : un repartage (l'original a son replay), un profil privé qu'on ne suit pas, une publication sans graphique
  db['posts/rp']={uid:'u5',pseudo:'Marco.ES',texte:'Regardez ça',img:false,cree:now-3*6e4,votes:{},nCom:0,cat:'seance',rp:{pid:'r0',uid:'u3',pseudo:'SniperNQ',cat:'seance'}};
  db['public/u9']={pseudo:'Discret',prive:true,autorises:[],maj:now};
  db['posts/prv']={uid:'u9',pseudo:'Discret',texte:'',img:false,cree:now-4*6e4,votes:{},nCom:0,cat:'seance',g:{iso:auj,sym:'MNQ',tz:'P',n:1,net:10,t:[T(9,40,5,21390,21395,'L',1,10)]}};
  switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();
});
await p.waitForTimeout(2600);
// la vitesse du lecteur est une préférence de l'appareil : on part de ×1
await p.evaluate(()=>{try{localStorage.removeItem('jd-cmr-vitesse')}catch(e){}CMR.vit=1});
await poserControles(p,'.cm-xp,#cm-rl.on,#cm-pv.on');
const controle=controleur(p,ok,mobile);

/* ── 1. La rangée du Fil ── */
let R=await p.evaluate(()=>{
  const rang=document.querySelector('#soc-host .cmr-rang'), liste=document.querySelector('#soc-host .cm-liste');
  const enfants=liste?[...liste.children]:[], i=enfants.indexOf(rang);
  return {rang:!!rang,avant:enfants.slice(0,Math.max(0,i)).filter(e=>e.matches('.cm-post')).length,
    ids:[...document.querySelectorAll('#soc-host .cmr-rang .cmr-t')].map(t=>t.dataset.pid),
    lib:(document.querySelector('#soc-host .cmr-t')||{}).getAttribute?document.querySelector('#soc-host .cmr-t').getAttribute('aria-label'):'',
    titre:(document.querySelector('#soc-host .cmr-rang h3')||{}).textContent,
    montant:!!document.querySelector('#soc-host .cmr-t[data-montant="seance"]')};
});
ok(R.rang,'le Fil a sa rangée « Replays »');
ok(R.avant===2,'la rangée vient après la deuxième publication ('+R.avant+')');
ok(R.ids.length===6&&R.ids.every(x=>/^r\d$/.test(x)),'six affiches : les séances avec leur graphique ('+R.ids.join(',')+')');
ok(!R.ids.includes('rp')&&!R.ids.includes('prv'),'ni un repartage ni un profil privé qu’on ne suit pas');
ok(R.ids[0]==='r0','les plus récentes d’abord');
ok(/^Replay de SniperNQ : séance du .+, 5 trades, [+−-]\$/.test(R.lib),'une affiche dit ce qu’elle montre ('+R.lib+')');
ok(R.titre==='Replays','son titre : « Replays »');
ok(R.montant,'le net d’une affiche est celui d’une séance publiée (data-montant)');
await p.evaluate(()=>document.querySelector('#soc-host .cmr-rang').scrollIntoView({block:'center'}));
await p.waitForTimeout(1500);
R=await p.evaluate(()=>{
  const t=document.querySelector('#soc-host .cmr-t'), cv=t.querySelector('canvas'), x=cv.getContext('2d'), d=x.getImageData(0,0,cv.width,cv.height).data;
  let vert=0,clair=0;for(let i=0;i<d.length;i+=16){if(d[i+1]>150&&d[i]<120)vert++;if(d[i]>200&&d[i+1]>200&&d[i+2]>200)clair++}
  return {pret:document.querySelectorAll('#soc-host .cmr-t.pret').length,w:cv.width,h:cv.height,vert,clair};
});
ok(R.pret>=3,'les affiches visibles se dessinent ('+R.pret+')');
ok(Math.abs(R.h/R.w-16/9)<.02,'une affiche est verticale, 9:16 ('+R.w+'×'+R.h+')');
ok(R.clair>20,'une affiche montre l’image de sa séance (titre, bougies, trades)');
await shot('fil');
await controle('la rangée du Fil');
// les sections : la rangée dans Tout et Séances, pas dans Payouts, Analyses, Enregistrés ni sous un #tag
R=await p.evaluate(()=>{
  const a={};
  [['seances','tous',''],['payouts','tous',''],['analyses','tous',''],['tout','favoris',''],['tout','tous','nq'],['tout','suivis','']].forEach(([s,f,t])=>{
    sf.sec=s;sf.filtre=f;sf.tag=t;renderCommu();a[s+'|'+f+'|'+t]=document.querySelectorAll('#soc-host .cmr-rang .cmr-t').length});
  sf.sec='tout';sf.filtre='tous';sf.tag='';renderCommu();
  return a;
});
ok(R['seances|tous|']===6,'dans « Séances », la rangée reste');
ok(!R['payouts|tous|']&&!R['analyses|tous|'],'pas dans Payouts ni Analyses');
ok(!R['tout|favoris|']&&!R['tout|tous|nq'],'pas dans Enregistrés ni sous un #tag');
ok(R['tout|suivis|']===0||R['tout|suivis|']>=2,'Abonnements : les replays de ses abonnements seulement ('+R['tout|suivis|']+')');

/* ── 2. Le lecteur ── */
await p.evaluate(()=>document.querySelector('#soc-host .cmr-rang').scrollIntoView({block:'center'}));
await p.waitForTimeout(300);
await p.click('#soc-host .cmr-t[data-pid="r0"]');
await p.waitForTimeout(1400);
R=await p.evaluate(()=>{
  const el=document.getElementById('cm-rl'), S=[...el.querySelectorAll('.cmr-s')], on=S.filter(s=>s.classList.contains('on'));
  return {on:el.classList.contains('on'),role:el.getAttribute('role'),modal:el.getAttribute('aria-modal'),lab:el.getAttribute('aria-label'),n:S.length,
    actif:on.length===1?on[0].dataset.pid:null,inertes:S.filter(s=>s.hasAttribute('inert')).length,cpt:(el.querySelector('#cmr-n')||{}).textContent,
    foc:document.activeElement&&document.activeElement.className,t:CMR.t,pause:CMR.pause,pret:!!(on[0]&&on[0].classList.contains('pret')),
    bloque:document.documentElement.classList.contains('sf-bloque'),title:el.querySelectorAll('[title]').length,
    canvas:(()=>{const c=on[0]&&on[0].querySelector('.cmr-c');return c?{w:c.width,h:c.height,lab:c.getAttribute('aria-label')}:null})()};
});
ok(R.on&&R.role==='dialog'&&R.modal==='true'&&R.lab==='Replays','le lecteur s’ouvre : une fenêtre « Replays »');
ok(R.n===6&&R.actif==='r0'&&R.inertes===5,'une séance par écran : la choisie active, les autres inertes ('+R.n+', '+R.actif+', '+R.inertes+')');
ok(R.cpt==='1 / 6','le compteur ('+R.cpt+')');
ok(/cmr-jeu/.test(R.foc||''),'le focus va au lecteur');
ok(R.pret&&!R.pause&&R.t>.3,'la séance se joue d’elle-même ('+(R.t||0).toFixed(2)+' s)');
ok(R.bloque,'la page derrière est figée');
ok(!R.title,'aucune bulle title');
ok(R.canvas&&Math.abs(R.canvas.h/R.canvas.w-16/9)<.02&&/Replay de la séance de SniperNQ .* : 5 trades, \d+ % gagnants, [+−-]\$.* de net/.test(R.canvas.lab),'l’image : verticale, et dite pour un lecteur d’écran');
// la vitesse (31 octobre 2026) : ×0,5 · ×1 · ×2 dans l'en-tête, ×1 par défaut
R=await p.evaluate(()=>{const g=document.querySelector('#cm-rl .cmr-tete .cmr-vit');return g?{role:g.getAttribute('role'),lab:g.getAttribute('aria-label'),
  b:[...g.querySelectorAll('button')].map(b=>b.textContent+(b.getAttribute('aria-checked')==='true'?'*':'')+(b.tabIndex===0?'0':''))}:null});
ok(R&&R.role==='radiogroup'&&R.lab==='Vitesse du replay'&&R.b.join(' ')==='×0,5 ×1*0 ×2','la vitesse dans l’en-tête : ×1 coché par défaut ('+(R&&R.b.join(' '))+')');
await shot('lecteur');
await controle('le lecteur');
const t1=await p.evaluate(()=>CMR.t);await p.waitForTimeout(1200);const t2=await p.evaluate(()=>CMR.t);
ok(t2-t1>.8&&t2-t1<1.8,'le temps avance comme une vidéo ('+(t2-t1).toFixed(2)+' s en 1,2 s)');
// le dessin change avec le temps (les bougies défilent)
R=await p.evaluate(async()=>{
  const c=document.querySelector('#cm-rl .cmr-s.on .cmr-c'), x=c.getContext('2d');
  const a=x.getImageData(0,0,c.width,c.height).data;await new Promise(r=>setTimeout(r,900));const b=x.getImageData(0,0,c.width,c.height).data;
  let d=0;for(let i=0;i<a.length;i+=8)if(a[i]!==b[i])d++;return d;
});
ok(R>200,'l’image se redessine en jouant ('+R+' points changent)');
// un clic : la pause (il attend un double-clic) ; Espace la relance
await p.click('#cm-rl .cmr-s.on .cmr-jeu',{position:{x:60,y:300}});
await p.waitForTimeout(450);
R=await p.evaluate(()=>({pause:CMR.pause,cls:document.querySelector('#cm-rl .cmr-s.on').classList.contains('pause'),lab:document.querySelector('#cm-rl .cmr-s.on .cmr-jeu').getAttribute('aria-label'),t:CMR.t}));
ok(R.pause&&R.cls&&R.lab==='Lire le replay','un clic met en pause (et le dit)');
await p.waitForTimeout(600);
ok(Math.abs(await p.evaluate(()=>CMR.t)-R.t)<.01,'en pause, le temps ne bouge plus');
await shot('pause');
// ← → : une seconde et demie
const ta=await p.evaluate(()=>CMR.t);await p.keyboard.press('ArrowRight');const tb=await p.evaluate(()=>CMR.t);
ok(Math.abs(tb-ta-1.5)<.02,'→ avance d’une seconde et demie');
await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowLeft');
ok(Math.abs(await p.evaluate(()=>CMR.t)-Math.max(0,ta-1.5))<.02,'← recule');
// la barre se fait glisser
const bar=await p.evaluate(()=>{const r=document.querySelector('#cm-rl .cmr-s.on .cmr-bar').getBoundingClientRect();return {x:r.left,y:r.top+r.height-3,w:r.width}});
await p.mouse.move(bar.x+bar.w*.2,bar.y);await p.mouse.down();await p.mouse.move(bar.x+bar.w*.75,bar.y,{steps:5});await p.mouse.up();
R=await p.evaluate(()=>({t:CMR.t,D:cmrDuree(CMR.M[CMR.l[CMR.i]]),v:document.querySelector('#cm-rl .cmr-s.on .cmr-bar').getAttribute('aria-valuenow')}));
ok(Math.abs(R.t-R.D*.75)<.4+R.D*.02&&R.v===String(Math.round(R.t)),'la barre se fait glisser ('+R.t.toFixed(2)+' s sur '+R.D.toFixed(1)+' s, aria-valuenow '+R.v+')');
await p.keyboard.press(' ');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!CMR.pause),'Espace relance la lecture');
// le double-clic like
await p.dblclick('#cm-rl .cmr-s.on .cmr-jeu',{position:{x:120,y:260}});
await p.waitForTimeout(700);
R=await p.evaluate(()=>({v:(__db['posts/r0'].votes||{}).moi,on:document.querySelector('#cm-rl .cmr-s.on .cmr-like').classList.contains('on'),
  n:document.querySelector('#cm-rl .cmr-s.on .cmr-like span').textContent,pause:CMR.pause,feed:document.querySelector('#sf-p-r0 .cm-respect')&&document.querySelector('#sf-p-r0 .cm-respect').classList.contains('on')}));
ok(R.v&&R.v.l===true,'un double-clic like la séance (Firestore)');
ok(R.on&&R.n==='1','le cœur se remplit, son nombre suit');
ok(!R.pause,'le double-clic ne met pas en pause');
ok(R.feed,'la publication du Fil le sait aussi');
// enregistrer, suivre
await p.click('#cm-rl .cmr-s.on [data-a="s"]');await p.waitForTimeout(600);
R=await p.evaluate(()=>({fav:(getUserData().social.favoris||[]).includes('r0'),b:document.querySelector('#cm-rl .cmr-s.on [data-a="s"]').getAttribute('aria-pressed'),foc:document.activeElement&&document.activeElement.dataset.a}));
ok(R.fav&&R.b==='true','« Enregistrer » la garde dans tes enregistrés');
ok(R.foc==='s','le focus reste sur le bouton');
await p.click('#cm-rl .cmr-s.on .cmr-suivre');await p.waitForTimeout(700);
R=await p.evaluate(()=>({su:(getUserData().social.suivis||[]).includes('u3'),t:document.querySelector('#cm-rl .cmr-s.on .cmr-suivre').textContent,on:!!document.querySelector('#cm-rl.on')}));
ok(R.su&&R.t==='Abonné','« Suivre » : abonné ('+R.t+')');
ok(R.on,'le lecteur reste ouvert');
// commenter : la publication en grand, par-dessus ; le lecteur attend ; Échap ne ferme qu'elle
await p.click('#cm-rl .cmr-s.on [data-a="c"]');await p.waitForTimeout(900);
R=await p.evaluate(()=>({pv:!!document.querySelector('#cm-pv.on'),pid:CM.pv&&CM.pv.pid,foc:document.activeElement&&document.activeElement.tagName}));
ok(R.pv&&R.pid==='r0','« Commenter » ouvre la publication en grand, par-dessus le lecteur');
ok(/TEXTAREA|INPUT/.test(R.foc),'le champ du commentaire prend la main');
const tc=await p.evaluate(()=>CMR.t);await p.waitForTimeout(700);
ok(Math.abs(await p.evaluate(()=>CMR.t)-tc)<.05,'le replay attend pendant ce temps');
await shot('commenter');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
R=await p.evaluate(()=>({pv:!!document.querySelector('#cm-pv.on'),rl:!!document.querySelector('#cm-rl.on'),bloque:document.documentElement.classList.contains('sf-bloque'),
  foc:document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.a}));
ok(!R.pv&&R.rl,'Échap ferme la publication, le lecteur reste');
ok(R.bloque,'la page reste figée sous le lecteur');
ok(R.foc==='c','le focus revient à « Commenter »');
// ↓ : la suivante (le défilement, l'observateur)
await p.evaluate(()=>{const j=document.querySelector('#cm-rl .cmr-s.on .cmr-jeu');j.focus()});
await p.keyboard.press('ArrowDown');await p.waitForTimeout(1300);
R=await p.evaluate(()=>({i:CMR.i,pid:(document.querySelector('#cm-rl .cmr-s.on')||{}).dataset.pid,cpt:document.getElementById('cmr-n').textContent,t:CMR.t,
  inerte:document.querySelector('#cm-rl .cmr-s[data-pid="r0"]').hasAttribute('inert'),foc:document.activeElement&&document.activeElement.closest('.cmr-s')&&document.activeElement.closest('.cmr-s').dataset.pid}));
ok(R.i===1&&R.pid==='r1'&&R.cpt==='2 / 6','↓ : la séance suivante ('+R.pid+', '+R.cpt+')');
ok(R.inerte,'la précédente devient inerte');
ok(R.foc==='r1','le focus suit la séance');
ok(R.t<2.5,'elle part du début ('+R.t.toFixed(2)+' s)');
await shot('suivante');
// la molette fait défiler le flux (scroll-snap)
const fx=await p.evaluate(()=>{const r=document.getElementById('cmr-flux').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
await p.mouse.move(fx.x,fx.y);await p.mouse.wheel(0,900);await p.waitForTimeout(1500);
ok(await p.evaluate(()=>CMR.i)===2,'la molette passe à la suivante ('+(await p.evaluate(()=>CMR.i))+')');
await p.keyboard.press('Home');await p.waitForTimeout(1300);
ok(await p.evaluate(()=>CMR.i)===0,'Début : la première');
await p.keyboard.press('End');await p.waitForTimeout(1500);
R=await p.evaluate(()=>({i:CMR.i,suiv:document.querySelector('#cm-rl .cmr-nav [data-nav="1"]').disabled}));
ok(R.i===5&&R.suiv,'Fin : la dernière, « suivant » éteint');
// Tab reste dans le lecteur ; une lettre ne déclenche aucun raccourci de l'app
for(let k=0;k<14;k++)await p.keyboard.press('Tab');
ok(await p.evaluate(()=>!!document.activeElement.closest('#cm-rl')),'Tab reste dans le lecteur');
await p.keyboard.press('?');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.querySelector('.v2-aide.on')),'une lettre n’ouvre pas l’aide derrière le lecteur');
// Échap ferme ; le focus revient à l'affiche de la dernière séance vue (ou à ce qui l'a ouvert)
await p.keyboard.press('Escape');await p.waitForTimeout(400);
R=await p.evaluate(()=>({on:!!document.querySelector('#cm-rl.on'),vue:currentView,cmx:document.documentElement.classList.contains('cmx'),bloque:document.documentElement.classList.contains('sf-bloque'),
  foc:document.activeElement&&document.activeElement.classList.contains('cmr-t')?document.activeElement.dataset.pid:'',raf:CMR.raf}));
ok(!R.on&&R.vue==='commu','Échap ferme le lecteur (la Communauté reste ouverte)');
ok(!R.bloque&&!R.raf,'la page revient, plus rien ne tourne');
ok(R.foc==='r5','le focus revient à l’affiche de la dernière séance vue ('+R.foc+')');
// l'auteur : le lecteur se ferme, son profil s'ouvre
await p.evaluate(()=>{document.querySelector('#soc-host .cmr-t[data-pid="r1"]').click()});
await p.waitForTimeout(900);
await p.click('#cm-rl .cmr-s.on .cmr-nom');await p.waitForTimeout(800);
R=await p.evaluate(()=>({on:!!document.querySelector('#cm-rl.on'),o:soc.onglet,u:sf.profil}));
ok(!R.on&&R.o==='profil'&&R.u==='u4','le nom de l’auteur mène à son profil');

/* ── 3. L'onglet Replays d'un profil ── */
await p.waitForTimeout(600);
R=await p.evaluate(()=>({tabs:[...document.querySelectorAll('#soc-host .cm-ig-tabs [role=tab]')].map(t=>t.textContent)}));
ok(R.tabs.length===3&&/^Replays1$/.test(R.tabs[1]),'l’onglet « Replays » entre Aperçu et Trophées ('+R.tabs.join(' · ')+')');
await p.evaluate(()=>{sf.svTab='replays';renderCommu()});await p.waitForTimeout(1200);
R=await p.evaluate(()=>({n:document.querySelectorAll('#soc-host .cmr-grille .cmr-t').length,sel:(document.querySelector('#soc-host .cm-ig-tabs [aria-selected="true"]')||{}).textContent,
  pret:document.querySelectorAll('#soc-host .cmr-grille .cmr-t.pret').length,cols:getComputedStyle(document.querySelector('#soc-host .cmr-grille')).gridTemplateColumns.split(' ').length}));
ok(R.n===1&&/Replays/.test(R.sel||''),'ses replays en grille ('+R.n+')');
ok(R.pret===1,'l’affiche se dessine');
ok(R.cols>=3,'trois colonnes au moins, comme les Reels d’un profil ('+R.cols+')');
await shot('profil');
await controle('l’onglet Replays d’un profil');
await p.click('#soc-host .cmr-grille .cmr-t');await p.waitForTimeout(800);
R=await p.evaluate(()=>({on:!!document.querySelector('#cm-rl.on'),n:CMR.l.length,ou:CMR.ou}));
ok(R.on&&R.n===1&&R.ou==='pf:u4','depuis le profil : ses replays seulement');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
// un profil sans replay n'a pas l'onglet
R=await p.evaluate(()=>{sf.profil='u2';sf.svTab='replays';renderCommu();
  const posts=(soc.posts||[]).filter(x=>x.uid==='u2'&&cmrOk(x)).length;
  return {posts,tabs:[...document.querySelectorAll('#soc-host .cm-ig-tabs [role=tab]')].map(t=>t.textContent),sel:(document.querySelector('#soc-host .cm-ig-tabs [aria-selected="true"]')||{}).textContent}});
ok(R.posts===1?R.tabs.some(t=>/^Replays/.test(t)):(!R.tabs.some(t=>/^Replays/.test(t))&&/Aperçu/.test(R.sel)),'un profil sans replay n’a pas l’onglet (et revient à l’Aperçu)');

/* ── 4. Explorer ── */
await p.evaluate(()=>{sf.profil=null;sf.svTab='apercu';soc.onglet='explorer';renderCommu()});
await p.waitForTimeout(1500);
R=await p.evaluate(()=>{
  const x=document.querySelector('#soc-host .cm-xp'), secs=[...x.children], i=secs.findIndex(s=>s.classList.contains('cmr-rang'));
  return {i,avant:i>0?secs[i-1].className:'',ids:[...document.querySelectorAll('#soc-host .cm-xp .cmr-t')].map(t=>t.dataset.pid),
    tout:!!document.querySelector('#soc-host .cm-xp .cmr-rang .cmr-tout')};
});
ok(R.i>0&&/cm-xp-une/.test(R.avant),'Explorer : la rangée sous « À la une » ('+R.avant+')');
ok(R.ids[0]==='r3','Explorer range d’abord les replays qui font réagir ('+R.ids.slice(0,3).join(',')+')');
await p.evaluate(()=>{const e=document.querySelector('#soc-host .cm-xp .cmr-rang');e.scrollIntoView({block:'center'})});
await p.waitForTimeout(1000);
await shot('explorer');
await controle('la rangée d’Explorer');
await p.click('#soc-host .cm-xp .cmr-rang .cmr-tout');await p.waitForTimeout(900);
R=await p.evaluate(()=>({on:!!document.querySelector('#cm-rl.on'),actif:(document.querySelector('#cm-rl .cmr-s.on')||{}).dataset.pid,n:CMR.l.length,ou:CMR.ou}));
ok(R.on&&R.actif==='r3'&&R.n===6&&R.ou==='explorer','« Tout voir » ouvre le lecteur sur la première');
await p.keyboard.press('Escape');await p.waitForTimeout(300);

/* ── 5. Le mode clair : le lecteur et les affiches restent sombres ── */
R=await p.evaluate(async()=>{
  jdApparence('clair');await new Promise(r=>setTimeout(r,200));
  document.querySelector('#soc-host .cmr-t').click();await new Promise(r=>setTimeout(r,700));
  const rl=document.getElementById('cm-rl'), t=document.querySelector('#soc-host .cmr-t');
  const o={rl:getComputedStyle(rl).colorScheme,bg:getComputedStyle(rl).backgroundColor,nom:getComputedStyle(rl.querySelector('.cmr-s.on .cmr-nom')).color,tuile:getComputedStyle(t).colorScheme};
  cmrFermer();jdApparence('sombre');await new Promise(r=>setTimeout(r,200));return o;
});
ok(/dark/.test(R.rl)&&/dark/.test(R.tuile),'en clair, le lecteur et les affiches restent sombres ('+R.rl+', '+R.tuile+')');
ok(/rgba?\(\s*(?:[0-3]?\d),/.test(R.bg)&&R.nom==='rgb(255, 255, 255)','le noir du lecteur, le nom en blanc ('+R.bg+', '+R.nom+')');

/* ── 6. Le mouvement réduit : rien ne se joue tout seul ── */
await p.emulateMedia({reducedMotion:'reduce'});
await p.evaluate(()=>document.querySelector('#soc-host .cm-xp .cmr-t[data-pid="r2"]').click());
await p.waitForTimeout(1000);
R=await p.evaluate(()=>({pause:CMR.pause,t:CMR.t,D:cmrDuree(CMR.M[CMR.l[CMR.i]]),cls:document.querySelector('#cm-rl .cmr-s.on').classList.contains('pause'),lab:document.querySelector('#cm-rl .cmr-s.on .cmr-jeu').getAttribute('aria-label')}));
ok(R.pause&&R.t>R.D-2.5&&R.cls&&R.lab==='Lire le replay','en mouvement réduit : l’image du résultat, en pause ('+R.t.toFixed(1)+' s sur '+R.D.toFixed(1)+' s)');
await shot('calme');
await p.click('#cm-rl .cmr-s.on .cmr-jeu',{position:{x:80,y:300}});await p.waitForTimeout(800);
R=await p.evaluate(()=>({pause:CMR.pause,t:CMR.t}));
ok(!R.pause&&R.t<1.5,'« Lire » la rejoue depuis le début ('+R.t.toFixed(2)+' s)');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.emulateMedia({reducedMotion:'no-preference'});

/* ── 7. En mode Swing : la rangée dans « Tout », pas dans « Positions » ── */
R=await p.evaluate(()=>{
  if(typeof jdModeChoisir!=='function')return null;
  jdModeChoisir('swing',{sans:1});soc.onglet='fil';renderCommu();
  const tout=document.querySelectorAll('#soc-host .cmr-rang .cmr-t').length;
  sf.sec='positions';renderCommu();const pos=document.querySelectorAll('#soc-host .cmr-rang .cmr-t').length;
  sf.sec='tout';jdModeChoisir('scalping',{sans:1});renderCommu();return {tout,pos};
});
if(R)ok(R.tout===6&&R.pos===0,'en Swing : dans « Tout » ('+R.tout+'), pas dans « Positions » ('+R.pos+')');

ok(!natives,'aucune boîte native');
console.log('erreurs JS',errs);
if(errs.length)process.exitCode=1;
await fin();
