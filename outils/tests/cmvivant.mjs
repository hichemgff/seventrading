// Le Fil, plus loin (23 octobre 2026, « que ce soit l'Instagram du trading ») : les sondages (le compositeur, voter, changer
// d'avis, les résultats, la fin, la tuile d'un mur ; refusé par Firestore, le sondage part dans l'enveloppe du texte), « Des
// traders pour toi » glissés dans le Fil, « Tu es à jour », épingler jusqu'à trois publications en tête de son mur, répondre à
// la story d'un trader par un message privé.
//   node cmvivant.mjs [largeur hauteur] [strict]   (1440 900 ; aussi 390 844 ; strict : la règle des publications refuse « sd »)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {poserControles,controleur} from './cmcontrole.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760,STRICT=process.argv[4]==='strict';
const {p,b,errs,fin}=await ouvrir(8620+(W%11)+(STRICT?3:0),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/cmv_'+n+'_'+W+(STRICT?'_strict':'')+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);await communaute(p,{dm:true,strict:STRICT});
await p.evaluate(()=>{
  const db=__db, now=Date.now();
  db['posts/sd1']={uid:'u4',pseudo:'LeaScalp',texte:'Votre biais pour demain ?',img:false,cree:now-40*6e4,votes:{u2:{p:0},u3:{p:0},u5:{p:2,l:true}},nCom:0,cat:'micro',sd:{q:'Le NQ demain ?',o:['Hausse','Baisse','Range'],fin:now+20*36e5}};
  db['posts/sd2']={uid:'u6',pseudo:'QuantKid',texte:'',img:false,cree:now-50*6e4,votes:{u2:{p:1},u3:{p:1},u5:{p:0}},nCom:0,cat:'micro',sd:{q:'Vous tradez le CPI ?',o:['Oui','Non'],fin:now-36e5}};
  for(let i=0;i<4;i++)db['posts/v'+i]={uid:['u5','u6','u7','u3'][i],pseudo:['Marco.ES','QuantKid','Yasmine_F','SniperNQ'][i],texte:'Analyse du jour n°'+(i+1)+' : le #NQ teste son plus haut.',img:false,cree:now-(30+i*60)*6e4,votes:{},nCom:0,cat:'macro'};
  db['posts/vieux1']={uid:'u6',pseudo:'QuantKid',texte:'Une vieille analyse.',img:false,cree:now-4*864e5,votes:{},nCom:0,cat:'macro'};
  db['posts/vieux2']={uid:'u7',pseudo:'Yasmine_F',texte:'Encore plus vieille.',img:false,cree:now-5*864e5,votes:{},nCom:0,cat:'macro'};
  switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();
});
await p.waitForTimeout(2600);
await poserControles(p,'.cm-xp,#cm-pv.on');
const controle=controleur(p,ok,mobile);

/* ── 1. Un sondage dans le Fil ── */
let R=await p.evaluate(()=>{
  const sd=document.querySelector('#sf-p-sd1 .cms-sd');
  return {sd:!!sd,q:sd&&sd.querySelector('.cms-sd-q').textContent,o:sd?[...sd.querySelectorAll('button.cms-sd-o')].map(x=>x.textContent):[],
    m:sd&&sd.querySelector('.cms-sd-m').textContent,grp:sd&&sd.querySelector('[role=group]').getAttribute('aria-label'),res:sd?sd.querySelectorAll('.res').length:-1};
});
ok(R.sd&&R.q==='Le NQ demain ?','le sondage dans sa publication ('+R.q+')');
ok(R.o.join('|')==='Hausse|Baisse|Range'&&R.res===0,'avant de voter : trois réponses à choisir, sans résultat');
ok(/^3 votes · Se termine dans (20|19) h$/.test(R.m||''),'ses votes et sa fin ('+R.m+')');
ok(R.grp==='Sondage : Le NQ demain ?','un groupe nommé pour un lecteur d’écran');
await p.evaluate(()=>document.querySelector('#sf-p-sd1').scrollIntoView({block:'center'}));
await shot('sondage');
await p.click('#sf-p-sd1 .cms-sd-o >> nth=1');
await p.waitForTimeout(700);
R=await p.evaluate(()=>{const sd=document.querySelector('#sf-p-sd1 .cms-sd');
  return {v:(__db['posts/sd1'].votes||{}).moi,lab:[...sd.querySelectorAll('.cms-sd-o')].map(x=>x.getAttribute('aria-label')),mien:(sd.querySelector('.mien')||{}).getAttribute?sd.querySelector('.mien').getAttribute('aria-pressed'):'',
    tete:(sd.querySelector('.tete .cms-sd-t')||{}).textContent,m:sd.querySelector('.cms-sd-m').textContent,foc:document.activeElement&&document.activeElement.className}});
ok(R.v&&R.v.p===1,'un clic vote (votes.moi.p = 1, Firestore)');
ok(R.lab[1]==='Baisse : 25 %, 1 vote (ton vote)'&&R.lab[0]==='Hausse : 50 %, 2 votes','les résultats en pourcentage, ton vote dit ('+R.lab.join(' / ')+')');
ok(R.mien==='true'&&R.tete==='Hausse','ton vote marqué, la réponse en tête aussi');
ok(/4 votes · Se termine dans .* · tu peux changer d’avis/.test(R.m),'4 votes, et « tu peux changer d’avis »');
ok(/mien/.test(R.foc||''),'le focus reste sur ta réponse');
await shot('vote');
await p.click('#sf-p-sd1 .cms-sd-o >> nth=2');
await p.waitForTimeout(700);
R=await p.evaluate(()=>({v:(__db['posts/sd1'].votes||{}).moi,lab:document.querySelector('#sf-p-sd1 .mien').getAttribute('aria-label')}));
ok(R.v&&R.v.p===2&&/^Range : 50 %, 2 votes \(ton vote\)$/.test(R.lab),'changer d’avis ('+R.lab+')');
// liker garde le vote (un seul champ par membre : votes.<uid>)
await p.click('#sf-p-sd1 .cm-respect');await p.waitForTimeout(600);
R=await p.evaluate(()=>(__db['posts/sd1'].votes||{}).moi);
ok(R&&R.l===true&&R.p===2,'liker la publication garde le vote');
// un sondage terminé : les résultats, plus de vote
R=await p.evaluate(()=>{const sd=document.querySelector('#sf-p-sd2 .cms-sd');
  return {fini:sd&&sd.classList.contains('fini'),btn:sd?sd.querySelectorAll('button').length:-1,m:sd&&sd.querySelector('.cms-sd-m').textContent,lab:sd?[...sd.querySelectorAll('.cms-sd-o')].map(x=>x.getAttribute('aria-label')):[]}});
ok(R.fini&&R.btn===0,'un sondage terminé ne se vote plus');
ok(/^3 votes · Terminé$/.test(R.m||'')&&R.lab[1]==='Non : 67 %, 2 votes','il montre son résultat ('+R.m+')');
await controle('les sondages');

/* ── 2. Des traders pour toi, « Tu es à jour » ── */
R=await p.evaluate(()=>{
  const L=[...document.querySelector('#soc-host .cm-liste').children], k=c=>L.findIndex(e=>e.matches(c));
  const posts=L.filter(e=>e.matches('.cm-post')), iS=k('.cms-sug'), iA=k('.cms-ajour');
  return {avantSug:L.slice(0,iS).filter(e=>e.matches('.cm-post')).length,cartes:document.querySelectorAll('#soc-host .cms-sug-c').length,
    apresA:L.slice(iA+1).filter(e=>e.matches('.cm-post')).map(e=>e.id),texte:iA>=0?L[iA].textContent:'',titre:(document.querySelector('#soc-host .cms-sug h3')||{}).textContent};
});
ok(R.avantSug===6&&R.cartes>=2,'« Des traders pour toi » après la sixième publication ('+R.avantSug+', '+R.cartes+' cartes)');
ok(R.titre==='Des traders pour toi','son titre');
ok(R.apresA.join(',')==='sf-p-vieux1,sf-p-vieux2','« Tu es à jour » après les publications des trois derniers jours');
ok(/Tu es à jour/.test(R.texte)&&/trois derniers jours/.test(R.texte)&&/Publications plus anciennes/.test(R.texte),'il le dit ('+R.texte.replace(/\s+/g,' ').trim()+')');
await p.evaluate(()=>document.querySelector('#soc-host .cms-sug').scrollIntoView({block:'center'}));await p.waitForTimeout(300);
await shot('suggestions');
await controle('les traders pour toi');
const avant=await p.evaluate(()=>document.querySelectorAll('#soc-host .cms-sug-c').length);
await p.click('#soc-host .cms-sug-c .cms-sug-x');await p.waitForTimeout(500);
R=await p.evaluate(()=>({n:document.querySelectorAll('#soc-host .cms-sug-c').length,foc:document.activeElement&&document.activeElement.className}));
ok(R.n===avant-1,'× écarte un trader ('+avant+' → '+R.n+')');
ok(/cms-sug-x/.test(R.foc||''),'le focus passe au suivant');
await p.evaluate(()=>{sf.filtre='favoris';renderCommu()});
R=await p.evaluate(()=>({sug:!!document.querySelector('#soc-host .cms-sug'),aj:!!document.querySelector('#soc-host .cms-ajour')}));
ok(!R.sug&&!R.aj,'pas dans « Enregistrés »');
await p.evaluate(()=>{sf.filtre='tous';renderCommu()});

/* ── 3. Écrire un sondage ── */
await p.evaluate(()=>{window.scrollTo(0,0);cmJoindre('sondage')});
await p.waitForTimeout(500);
R=await p.evaluate(()=>({ed:!!document.querySelector('.cms-ed'),chip:!!document.querySelector('.cm-chips .cm-chip.on, .cm-chips [aria-pressed="true"]'),dans:sf.dans,
  o:document.querySelectorAll('.cms-ed-o li').length,seg:[...document.querySelectorAll('.cms-ed-seg button')].map(x=>x.getAttribute('aria-checked')).join('')}));
ok(R.ed&&R.o===2,'la puce « Sondage » ouvre l’éditeur (deux réponses)');
ok(R.dans==='micro','il part dans « Analyse micro »');
ok(R.seg==='falsetruefalsefalse','24 h par défaut');
await p.evaluate(()=>document.querySelector('.cms-ed').scrollIntoView({block:'center'}));
// rien d'écrit : la question manque
await p.fill('#sf-ta','Petit sondage');
await p.evaluate(()=>sfPublier());await p.waitForTimeout(300);
R=await p.evaluate(()=>({msg:document.getElementById('cms-msg').textContent,foc:document.activeElement&&document.activeElement.id}));
ok(R.msg==='Écris la question de ton sondage.'&&R.foc==='cms-q','sans question : le message, et le focus sur la question');
await p.fill('#cms-q','Le NQ casse 21 500 ?');
await p.fill('#cms-o0','Oui');
await p.evaluate(()=>sfPublier());await p.waitForTimeout(300);
R=await p.evaluate(()=>({msg:document.getElementById('cms-msg').textContent,foc:document.activeElement&&document.activeElement.id}));
ok(R.msg==='Il faut au moins deux réponses.'&&R.foc==='cms-o1','une seule réponse : le message, le focus sur la deuxième');
await p.fill('#cms-o1','oui');
await p.evaluate(()=>sfPublier());await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.getElementById('cms-msg').textContent)==='Deux réponses sont identiques.','deux réponses identiques : refusées');
await p.fill('#cms-o1','Non');
// Entrée au bout : une réponse de plus ; jusqu'à quatre
await p.focus('#cms-o1');await p.keyboard.press('Enter');await p.waitForTimeout(250);
R=await p.evaluate(()=>({n:document.querySelectorAll('.cms-ed-o li').length,foc:document.activeElement&&document.activeElement.id}));
ok(R.n===3&&R.foc==='cms-o2','Entrée à la dernière réponse en ajoute une ('+R.n+')');
await p.keyboard.type('Range');await p.click('.cms-ed-plus');await p.waitForTimeout(200);
R=await p.evaluate(()=>({n:document.querySelectorAll('.cms-ed-o li').length,plus:!!document.querySelector('.cms-ed-plus')}));
ok(R.n===4&&!R.plus,'quatre réponses au plus');
await p.click('.cms-ed-x >> nth=3');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelectorAll('.cms-ed-o li').length)===3,'× retire une réponse');
// la durée au clavier
await p.focus('.cms-ed-seg button.on');await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);
R=await p.evaluate(()=>({d:sf.sd.d,foc:document.activeElement&&document.activeElement.dataset.d}));
ok(R.d==='3j'&&R.foc==='3j','← → choisissent la durée (3 jours)');
await shot('compositeur');
await controle('le compositeur d’un sondage');
await p.evaluate(()=>sfPublier());await p.waitForTimeout(1500);
R=await p.evaluate(()=>{const k=Object.keys(__db).filter(k=>/^posts\/[^/]+$/.test(k)&&__db[k].uid==='moi');const x=k.map(y=>__db[y]).find(y=>/Petit sondage/.test(y.texte||''));
  if(!x)return null;const pid=k.find(y=>__db[y]===x).split('/')[1];
  return {pid,sd:x.sd||null,env:/⁣|~/.test(x.texte||'')&&!x.sd,lu:cmsLire(Object.assign({id:pid},x)),fin:(cmsLire(Object.assign({id:pid},x))||{}).fin-Date.now(),att:sf.att,sdLocal:sf.sd}});
ok(R,'le sondage est publié');
if(R){
  ok(R.lu&&R.lu.q==='Le NQ casse 21 500 ?'&&R.lu.o.join('|')==='Oui|Non|Range','sa question et ses réponses ('+(R.lu?R.lu.o.join('|'):'')+')');
  ok(R.fin>3*864e5-6e4&&R.fin<=3*864e5,'sa fin, dans trois jours');
  ok(STRICT?(!R.sd):(!!R.sd),STRICT?'la règle refuse « sd » : le sondage est dans l’enveloppe du texte':'le sondage est un champ de la publication (sd)');
  ok(R.att==null&&R.sdLocal==null,'le compositeur se vide');
  R.pidMoi=R.pid;
}
const pidMoi=R&&R.pid;
await p.waitForTimeout(500);
R=await p.evaluate(pid=>{const sd=document.querySelector('#sf-p-'+pid+' .cms-sd');return {sd:!!sd,voir:sd&&sd.classList.contains('voir')}},pidMoi);
ok(R.sd&&R.voir,'l’auteur voit d’emblée les résultats de son sondage');

/* ── 4. Épingler sur son profil ── */
await p.evaluate(pid=>document.getElementById('sf-p-'+pid).scrollIntoView({block:'center'}),pidMoi);
await p.click('#sf-p-'+pidMoi+' .cm-menu > button');await p.waitForTimeout(200);
R=await p.evaluate(pid=>[...document.querySelectorAll('#sf-p-'+pid+' .cm-menu [role=menuitem]')].map(x=>x.textContent),pidMoi);
ok(R.includes('Épingler sur mon profil'),'le menu ⋯ de sa publication : « Épingler sur mon profil »');
await p.click('#sf-p-'+pidMoi+' .cm-menu [role=menuitem]:has-text("Épingler")');await p.waitForTimeout(900);
R=await p.evaluate(()=>({e:getUserData().social.epingles,pub:(__db['public/moi']||{}).epingles,toast:(document.getElementById('sf-toast')||{}).textContent}));
ok(R.e&&R.e[0]===pidMoi,'épinglée (social.epingles)');
ok(!STRICT?(R.pub&&R.pub[0]===pidMoi):true,'publiée dans le profil public (public.epingles)');
ok(/Épinglée en tête de ton profil/.test(R.toast||''),'elle le dit');
// les autres publications de moi : deux de plus, puis une quatrième refusée
await p.evaluate(async()=>{const d=getUserData();d.social.epingles=['a1','a2'].concat(d.social.epingles);await saveUserData(d)});
await p.click('#sf-p-'+pidMoi+' .cm-menu > button');await p.waitForTimeout(200);
R=await p.evaluate(pid=>[...document.querySelectorAll('#sf-p-'+pid+' .cm-menu [role=menuitem]')].map(x=>x.textContent),pidMoi);
ok(R.includes('Retirer de mon profil'),'épinglée : « Retirer de mon profil »');
await p.keyboard.press('Escape');
await p.evaluate(async pid=>{const d=getUserData();d.social.epingles=['a1','a2','a3'];await saveUserData(d)},pidMoi);
await p.evaluate(pid=>cmsEpingler(pid),pidMoi);await p.waitForTimeout(500);
R=await p.evaluate(()=>({alerte:(document.querySelector('.jda-ov')||{}).textContent||'',e:getUserData().social.epingles}));
ok(/Trois publications déjà épinglées/.test(R.alerte)&&R.e.length===3,'une quatrième : l’app le dit (fenêtre maison), rien ne change');
await p.evaluate(()=>{const b=document.querySelector('.jda-ov button');if(b)b.click()});await p.waitForTimeout(300);
await p.evaluate(async pid=>{const d=getUserData();d.social.epingles=[pid];await saveUserData(d)},pidMoi);
// le mur : l'épinglée d'abord, avec son épingle
await p.evaluate(()=>{soc.onglet='profil';sf.profil=null;sf.svTab='apercu';renderCommu()});
await p.waitForTimeout(1300);
R=await p.evaluate(()=>{const T=[...document.querySelectorAll('#soc-host .cm-mur .cm-tuile')];return {n:T.length,premier:T[0]&&T[0].dataset.pid,pin:T[0]&&T[0].classList.contains('cms-pin'),
  badge:!!(T[0]&&T[0].querySelector('.cms-pin-b')),lab:T[0]&&T[0].getAttribute('aria-label'),sd:!!(T[0]&&T[0].querySelector('.cm-t-sd')),autres:T.slice(1).some(t=>t.classList.contains('cms-pin'))}});
ok(R.premier===pidMoi&&R.pin&&R.badge,'sur le mur : l’épinglée en premier, avec son épingle');
ok(/^Épinglée · /.test(R.lab||''),'un lecteur d’écran l’entend ('+(R.lab||'').slice(0,40)+')');
ok(R.sd,'un sondage en tuile : sa question et ses réponses');
ok(!R.autres,'les autres tuiles ne sont pas épinglées');
await p.evaluate(()=>{const e=document.querySelector('#soc-host .cm-mur');e.scrollIntoView({block:'start'});window.scrollBy(0,-120)});
await shot('mur');
await controle('le mur et son épingle');

/* ── 5. Répondre à une story ── */
await p.evaluate(()=>{soc.onglet='fil';renderCommu()});await p.waitForTimeout(600);
const iSt=await p.evaluate(()=>(sf.stories||[]).findIndex(s=>!s.moi));
const iMoi=await p.evaluate(()=>(sf.stories||[]).findIndex(s=>s.moi));
if(iMoi>=0){await p.evaluate(i=>sfStoryOuvrir(i),iMoi);await p.waitForTimeout(400);
  ok(await p.evaluate(()=>!document.querySelector('#sf-story .cms-sr')),'pas de réponse à sa propre story');
  await p.evaluate(()=>sfStoryFermer());await p.waitForTimeout(200)}
await p.evaluate(i=>sfStoryOuvrir(i),iSt);await p.waitForTimeout(500);
const nom=await p.evaluate(i=>sf.stories[i].pseudo,iSt);
R=await p.evaluate(()=>{const i=document.querySelector('#sf-story .cms-sr-i');return {i:!!i,ph:i&&i.placeholder,lab:i&&i.getAttribute('aria-label')}});
ok(R.i&&R.ph==='Répondre à '+nom+'…'&&R.lab==='Répondre à '+nom+' en message privé','la story d’un autre : « Répondre à '+nom+'… »');
await p.click('#sf-story .cms-sr-i');
ok(await p.evaluate(()=>sfSt.pause===true),'écrire met la story en pause');
await p.keyboard.type('Belle séance, bravo !');
await p.keyboard.press('ArrowLeft');
ok(await p.evaluate(i=>sfSt.u===i&&!!document.querySelector('#sf-story.on'),iSt),'les flèches restent au champ (la story ne change pas)');
R=await p.evaluate(()=>{const c=getComputedStyle(document.querySelector('#sf-story .cms-sr-i'));return {b:c.borderColor,s:c.boxShadow}});
ok(!/212, 175, 55/.test(R.b+R.s),'le champ s’allume en clair, jamais en or');
await shot('story');
await p.keyboard.press('Enter');await p.waitForTimeout(1500);
R=await p.evaluate(nom=>{const k=Object.keys(__db).filter(k=>/^conversations\/[^/]+\/messages\/[^/]+$/.test(k)).map(k=>__db[k]).filter(m=>m.uid==='moi');
  return {m:k.map(x=>x.texte),toast:(document.getElementById('sf-toast')||{}).textContent,val:document.querySelector('#sf-story .cms-sr-i')&&document.querySelector('#sf-story .cms-sr-i').value}},nom);
ok(R.m.some(t=>/^En réponse à ta séance (d’aujourd’hui|d’hier|du .+) : Belle séance, bravo !$/.test(t)),'le message part en privé ('+R.m.filter(t=>/réponse/.test(t)).join(' | ')+')');
ok(R.toast==='Message envoyé à '+nom,'« Message envoyé à '+nom+' »');
ok(R.val==='','le champ se vide');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.querySelector('#sf-story.on')),'Échap ferme la story');

ok(!natives,'aucune boîte native');
console.log('erreurs JS',errs);
if(errs.length)process.exitCode=1;
await fin();
