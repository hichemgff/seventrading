// Communauté → Classement → Discipline (1er novembre 2026) : les ligues de discipline et les défis entre amis.
// Le score de la semaine (lundi → dimanche, heure de Paris) tiré des règles de la Discipline tenues jour par jour, sans compte
// démo ni règle du swing ; la montée et la descente ; le groupe, sa zone, Ta place ; les défis (lancer, l'invitation et sa
// notification, accepter, la progression de chacun, la fin et sa notification) ; l'entrée « Lancer un défi » du profil ;
// aucun montant ; un profil privé hors des groupes ; les adresses ; le clavier ; rien de natif ; rien ne déborde.
//   node ligues.mjs [largeur hauteur]   (1440 900 par défaut ; aussi 390 844, 360 740 ; JD_CLAIR=1 pour le mode clair)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), TEL=W<700;
const {p,errs,fin}=await ouvrir(8641,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const pause=ms=>p.waitForTimeout(ms);
await empireGros(p);
await communaute(p,{});
const sufx=process.env.JD_CLAIR==='1'?'_clair':'';

// ── Les données : la semaine dernière (W0, finie) et celle-ci (W1) ──
const base=await p.evaluate(()=>{
  const d=getUserData(), W1=lgLundi(), W0=lgDec(W1,-7), auj=todayISO();
  // Rien d'autre ces deux semaines (les comptes du jeu d'essai) : seulement ce que le test pose.
  Object.values(d.accounts).forEach(a=>['challenge','funded'].forEach(ph=>{if(!a[ph])return;
    if(Array.isArray(a[ph].days))a[ph].days=a[ph].days.filter(x=>!(x&&x.date>=W0));
    if(a[ph].tv&&Array.isArray(a[ph].tv.trades))a[ph].tv.trades=a[ph].tv.trades.filter(t=>!(t&&t.date>=W0))}));
  const tr=(iso,n,h0)=>Array.from({length:n},(_,i)=>{const H=String(h0+i).padStart(2,'0');return {id:iso+'-'+h0+'-'+i,date:iso,t0:H+':05:00',t1:H+':15:00',ent:21000,sor:21002,sens:'L',qty:1,brut:40,sec:600}});
  const j=(iso,pl)=>({date:iso,pl,notes:'',status:'',validated:true,sessions:[],score:0});
  const lun=W0, mar=lgDec(W0,1), mer=lgDec(W0,2), jeu=lgDec(W0,3), ven=lgDec(W0,4);
  d.accounts['REEL-T']={propFirm:'Apex',size:50000,phase:'funded',state:'active',dailyLoss:1000,displayName:'Apex 50K test',
    challenge:{target:3000,days:[]},funded:{target:250,days:[j(lun,80),j(mar,200),j(jeu,120),{date:ven,pl:300,sw:{id:'pos1'},notes:'',status:''},j(auj,80)],
      tv:{trades:[...tr(lun,2,10),...tr(mar,5,10),...tr(jeu,3,10),...tr(auj,2,10)]}}};
  // Un compte démo qui trade lundi (6 trades : la règle « 3 trades » y casserait) et mercredi (seul ce jour-là)
  d.accounts['DEMO-T']={propFirm:'Apex',size:50000,phase:'funded',state:'active',demo:true,dailyLoss:200,
    challenge:{target:3000,days:[]},funded:{target:250,days:[j(lun,-500),j(mer,-900)],tv:{trades:[...tr(lun,6,14),...tr(mer,4,10)]}}};
  const R=riskData();
  R.regles=[{id:'r1',label:'3 trades au maximum par séance',desc:'',accounts:[],jours:[]},
    {id:'r2',label:'Pas de revenge trading',desc:'',accounts:[],jours:[]},
    {id:'r3',label:'Perte max du jour respectée',desc:'',accounts:[],jours:[]},
    {id:'rs',label:'Plan de la semaine posé',desc:'',accounts:[],jours:[],mode:'swing'}];
  R.days={};
  R.days[lun]={checks:{'rule:r2':true},man:{'rule:r2':true},conclusion:'',verdict:''};
  R.days[mar]={checks:{'rule:r2':true},man:{'rule:r2':true},conclusion:'',verdict:''};
  R.days[mer]={checks:{'rule:r1':true,'rule:r2':true,'rule:r3':true},man:{'rule:r1':true,'rule:r2':true,'rule:r3':true},conclusion:'',verdict:''};
  d.rituals=d.rituals||{};d.rituals[auj]={posee:Date.now()-3600e3,accs:[]};
  d.social.suivis=['u2','u3','u10'];
  delete d.ligue;
  // Les autres traders : leur semaine dernière (wp) et celle-ci, dans le palier Spartiate (1), groupe 1 (g = 0).
  const L=(s,p,g,sc,jj)=>({s,p,g,sc,j:jj});
  const pub=(u,w0,w1,x)=>{__db['public/'+u].lg=Object.assign({v:1},w1,{wp:w0},x||{})};
  pub('u2',L(W0,1,0,75,4),L(W1,2,0,91,3));
  pub('u3',L(W0,1,0,66,3),L(W1,2,0,72,2),{df:{'u3-defi1':{k:'eq5',a:['moi','u4'],deb:W1,fin:lgDec(W1,6),cree:Date.now()-7200e3}},dr:{'u3-defi1':{e:'ok',n:2,q:5,st:'cours'}}});
  pub('u4',L(W0,1,0,60,3),L(W1,2,0,55,3),{dr:{'u3-defi1':{e:'non'}}});
  pub('u5',L(W0,1,0,45,2),L(W1,0,0,40,2));
  pub('u6',L(W0,1,0,70,5),L(W1,1,0,80,2));
  pub('u7',L(W0,1,0,30,1),L(W1,1,0,null,0));
  // Deux profils qui ne doivent jamais paraître : un privé (même dans le groupe), un qui ne veut pas apparaître.
  __db['public/u10']={pseudo:'Fantome',visible:true,prive:true,autorises:[],stats:{pay:0,jours:{}},lg:Object.assign({v:1},L(W1,2,0,99,5),{wp:L(W0,1,0,99,5)}),maj:Date.now()};
  __db['public/u11']={pseudo:'Discret',visible:false,stats:{pay:0,jours:{}},lg:Object.assign({v:1},L(W1,2,0,98,5),{wp:L(W0,1,0,98,5)}),maj:Date.now()};
  return {W0,W1,auj,lun,mar,mer,jeu,ven};
});

// ── 1. Le score d'une semaine ──
{
  const r=await p.evaluate(b=>{const s=lgSemaine(b.W0);return {J:s.J.map(x=>x.e==='ok'?x.pct:x.e),sc:s.sc,j:s.j,classe:s.classe,
    // le même calcul vu du mode Swing : rien ne change
    sw:(()=>{const m=window.jdMode;window.jdMode=()=>'swing';LG.jm={};const t=lgSemaine(b.W0);window.jdMode=m;LG.jm={};return t.sc})(),
    // sans la marque démo : le lundi compte le compte démo et ses 6 trades
    sansDemo:(()=>{const a=getUserData().accounts['DEMO-T'];a.demo=false;LG.jm={};const t=lgSemaine(b.W0);a.demo=true;LG.jm={};return t.J[0].pct})()}},base);
  console.log(JSON.stringify(r));
  ok(r.J[0]===100&&r.J[1]===67&&r.J[3]===67,'le score jour par jour : lundi 100 (3 règles sur 3, les 6 trades du compte démo ignorés), mardi 67 (5 trades : « 3 trades » pas tenue, lue sur les trades), jeudi 67 (revenge pas cochée : pas prouvée) ('+r.J.join(' · ')+')');
  ok(r.J[2]==='sans'&&r.J[4]==='sans'&&r.J[5]==='sans'&&r.J[6]==='sans','ne comptent pas : mercredi (seul le compte démo a tradé, même coché), vendredi (une position du swing), le week-end sans trade');
  ok(r.sc===78&&r.j===3&&r.classe,'le score de la semaine = la moyenne des jours comptés : '+r.sc+' sur 100, '+r.j+' jours, classé');
  ok(r.sw===r.sc,'le même score vu du mode Swing (la règle du swing « Plan de la semaine » hors du score) : '+r.sw);
  ok(r.sansDemo===67,'sans la marque « démo », le lundi tomberait à '+r.sansDemo+' : la démo est bien tenue à l’écart');
}
// ── 2. Les zones : monter, descendre, se maintenir ──
{
  const z=await p.evaluate(()=>{
    const C=lgClasser([[95,4],[88,3],[82,5],[78,3],[60,3],[45,2],[30,1],[69,4],[100,1]].map(([sc,j],i)=>({uid:'x'+i,pseudo:'T'+i,sc,j})));
    return {n:C.n,k:C.k,z:C.cl.map(x=>x.sc+':'+x.zone),nc:C.nc.map(x=>x.sc),
      sommet:lgRes('monte',5),plancher:lgRes('descend',0),seul:lgClasser([{uid:'a',pseudo:'A',sc:85,j:3}]).cl[0].zone,
      deux:lgClasser([{uid:'a',pseudo:'A',sc:92,j:3},{uid:'b',pseudo:'B',sc:40,j:3}]).cl.map(x=>x.zone).join(',')}});
  console.log(JSON.stringify(z));
  ok(z.n===7&&z.k===1&&z.nc.join()==='30,100','classés dès deux jours comptés (7) ; un seul jour, même à 100, ne classe pas');
  ok(z.z.join(' ')==='95:monte 88:reste 82:reste 78:reste 69:reste 60:reste 45:descend','monte à 90 ou plus ; descend sous 50 ; le reste se maintient ('+z.z.join(' ')+')');
  const z2=await p.evaluate(()=>lgClasser([[80,3],[75,3],[72,3],[71,3],[68,3],[66,3]].map(([sc,j],i)=>({uid:'y'+i,pseudo:'U'+i,sc,j}))).cl.map(x=>x.sc+':'+x.zone).join(' '));
  ok(z2==='80:monte 75:reste 72:reste 71:reste 68:reste 66:descend','les 20 % premiers montent avec 70 ou plus, les 20 % derniers descendent sous 70 ('+z2+')');
  ok(z.sommet==='sommet'&&z.plancher==='reste'&&z.seul==='reste'&&z.deux==='monte,descend','au sommet on reste, au premier palier on ne descend pas, seul on se juge aux seuils ('+z.deux+')');
}

// ── 3. La Communauté : Classement → Discipline ; la semaine dernière se juge (montée), le groupe se choisit ──
await p.evaluate(b=>{const d=getUserData();d.ligue={v:1,s:b.W0,p:1,g:0,h:{},df:{},dr:{}};
  if(typeof adrDemarrer==='function')adrDemarrer();
  switchView('commu');soc.onglet='classement';soc.clBoard='gloire';soc.public=null;renderCommu()},base);
await pause(1600);
const segs=await p.evaluate(()=>[...document.querySelectorAll('#soc-host .cc-cl-brd [role=radio]')].map(b=>b.dataset.focus));
ok(segs.join()==='brd-gloire,brd-pay,brd-chal,brd-disc','un quatrième classement, « Discipline », sans septième rubrique ('+segs.join(',')+' ; rubriques : '+await p.evaluate(()=>document.querySelectorAll('#cm-tabs [role=tab],#cm-tabs button').length)+')');
// au clavier : → depuis « Challenges validés »
await p.focus('#soc-host [data-focus="brd-chal"]');await p.keyboard.press('ArrowRight');await pause(700);
const lire=()=>p.evaluate(()=>{
  const h=document.getElementById('soc-host'), q=s=>h.querySelector(s), qa=s=>[...h.querySelectorAll(s)];
  const L=getUserData().ligue;
  return {txt:h.innerText,lg:q('.lg')?q('.lg').dataset.lg:'',hash:location.hash,titre:document.title,foc:(document.activeElement||{}).dataset?.focus||'',
    p:L.p,g:L.g,s:L.s,h:L.h,
    moi:(q('.lg-moi')||{}).innerText||'',
    jours:qa('.lg-jc').map(b=>b.querySelector('.lg-jv').textContent),
    grp:qa('.lg-l').map(b=>b.querySelector('.lg-nom b').textContent+':'+b.querySelector('.lg-sc b').textContent+':'+(b.querySelector('.lg-z')||{}).className),
    zl:qa('.lg-zl').map(x=>x.textContent),
    pal:qa('.lg-pc').map(x=>x.querySelector('.lg-pt b').textContent+(x.classList.contains('moi')?'*':'')),
    der:(q('.lg-der')||{}).innerText||'',
    pub:(__db['public/moi']||{}).lg||null};
});
let a=await lire();
console.log(JSON.stringify({lg:a.lg,hash:a.hash,foc:a.foc,p:a.p,g:a.g,h:a.h,grp:a.grp,zl:a.zl,pal:a.pal,moi:a.moi.replace(/\s+/g,' ')}));
ok(a.lg==='ligue'&&a.foc==='brd-disc','← → Début Fin : « Discipline » au clavier, le focus suit');
ok(a.hash==='#communaute/classement/discipline'&&/ligues de discipline/.test(a.titre),'son adresse : '+a.hash+' (« '+a.titre+' »)');
const hW0=a.h[base.W0]||{};
ok(hW0.sc===78&&hW0.r===1&&hW0.n===6&&hW0.res==='monte'&&a.p===2,'la semaine dernière se juge : 1er sur 6 classés de son groupe avec 78 (les 20 % premiers, 70 ou plus) → monte de Spartiate à Stoïque (palier '+a.p+', '+JSON.stringify(hW0)+')');
ok(a.s===base.W1&&a.g===0,'la nouvelle semaine : son groupe choisi une fois (le groupe 1 de Stoïque, qui a de la place)');
ok(a.pal.join()==='Hoplite,Spartiate,Stoïque*,Argonaute,Gardien du Fil,Thésée','les six paliers, le tien éclairé ('+a.pal.join(', ')+')');
ok(/Tu es monté en Stoïque/.test(a.der)&&/1er sur 6/.test(a.der),'« La semaine dernière » : '+a.der.replace(/\s+/g,' '));
ok(a.grp.length===3&&a.grp.some(x=>/^Eyniss:91/.test(x))&&a.grp.some(x=>/^SniperNQ:72/.test(x))&&a.grp.some(x=>/^LeaScalp:55/.test(x))&&!a.grp.some(x=>/Fantome|Discret|QuantKid|Marco/.test(x)),
  'ton groupe : les traders de ton palier et de ton groupe, classés (deux jours au moins) ; ni le profil privé ni celui qui ne veut pas apparaître ('+a.grp.join(' | ')+')');
ok(a.zl[0]==='Zone de montée'&&/z-monte/.test(a.grp[0]),'la zone de montée en tête du groupe ('+a.zl.join(', ')+')');
ok(a.jours.length===7&&(/Pas encore classé/.test(a.moi)||/sur \d/.test(a.moi)),'ta semaine en sept cases ('+a.jours.join(' ')+'), « Ta place » : '+a.moi.replace(/\s+/g,' '));
ok(!/[$€]/.test(a.txt)&&!/P&L de|net du jour|\+\$|−\$/.test(a.txt),'aucun montant dans les ligues (ni $ ni €)');
await pause(900);
a=await lire();
ok(a.pub&&a.pub.s===base.W1&&a.pub.p===2&&a.pub.g===0&&a.pub.wp&&a.pub.wp.sc===78&&!('pnl' in a.pub)&&!JSON.stringify(a.pub).includes('pl'),'public/moi.lg publié : la semaine, le palier, le groupe, le score et la semaine d’avant, rien d’autre ('+JSON.stringify(a.pub).slice(0,160)+'…)');
await p.screenshot({path:S+'shots/ligues_'+W+sufx+'.png',fullPage:false});
await p.evaluate(()=>{const e=document.querySelector('#soc-host .lg-grp');if(e)e.scrollIntoView({block:'start'})});await pause(300);
await p.screenshot({path:S+'shots/ligues_grp_'+W+sufx+'.png'});

// ── 4. Les défis : l'invitation (la cloche), accepter, la progression de chacun ──
await p.evaluate(async()=>{dfRelever();await new Promise(r=>setTimeout(r,200))});
const n1=await p.evaluate(()=>{const N=getUserData().notifs||{};const x=(N.liste||[]).find(y=>y.id==='df-i-u3-defi1');
  return x?{x,C:ntfContenu(x),bulle:!!document.querySelector('#ntf-banc .ntf-i, #ntf-banc [data-id="df-i-u3-defi1"]')||!!document.querySelector('#ntf-banc')}:null});
ok(n1&&n1.C.t==='Défi entre amis'&&/SniperNQ/.test(n1.C.b)&&/Équation du risque posée 5 jours/.test(n1.C.b),'invité : une notification « Défi entre amis » ('+(n1?n1.C.b.replace(/<[^>]+>/g,''):'aucune')+')');
await p.evaluate(()=>dfRelever());
ok(await p.evaluate(()=>(getUserData().notifs.liste||[]).filter(y=>y.id==='df-i-u3-defi1').length)===1,'relever deux fois ne notifie pas deux fois');
// un clic sur la notification ouvre les défis
await p.evaluate(()=>{soc.clBoard='pay';renderCommu()});await pause(300);
await p.evaluate(()=>notifAller('defi','u3-defi1'));await pause(900);
a=await lire();
ok(a.lg==='defis'&&a.hash==='#communaute/classement/defis'&&await p.evaluate(()=>document.activeElement&&document.activeElement.id==='df-t-u3-defi1'),'un clic sur la notification ouvre « Défis entre amis » sur ce défi (le focus sur son titre) — '+a.hash);
const carte=()=>p.evaluate(id=>{const c=document.getElementById('df-c-'+id);if(!c)return null;
  return {txt:c.innerText,inv:!!c.querySelector('.df-inv'),parts:[...c.querySelectorAll('.df-p')].map(l=>l.querySelector('.df-p-n b').textContent+' · '+l.querySelector('.df-p-s').textContent+' · '+l.querySelector('.df-p-r').innerText.trim()),
    bars:[...c.querySelectorAll('[role=progressbar]')].map(b=>b.getAttribute('aria-valuenow')+'/'+b.getAttribute('aria-valuemax'))}},'u3-defi1');
let c1=await carte();
console.log(JSON.stringify(c1));
ok(c1&&c1.inv&&/Accepter/.test(c1.txt)&&/Refuser/.test(c1.txt),'l’invitation : « SniperNQ te lance ce défi », Accepter, Refuser');
ok(c1.parts.some(x=>/^SniperNQ · a lancé le défi · 2 sur 5/.test(x))&&c1.parts.some(x=>/^LeaScalp · A refusé/.test(x)),'chacun : la progression de l’auteur (2 sur 5, d’après son profil), un invité qui a refusé');
ok(await p.evaluate(()=>!!document.querySelector('#soc-host .lg-vue .lg-pastille')),'la pastille rouge des invitations sur « Défis entre amis »');
await p.click('#df-c-u3-defi1 .df-inv .cm-btn.c');await pause(900);
c1=await carte();
const pubDr=await p.evaluate(()=>((__db['public/moi']||{}).lg||{}).dr||{});
console.log(JSON.stringify({c1,pubDr}));
ok(!c1.inv&&c1.parts.some(x=>/^TomJedusor · 1 sur 5/.test(x))&&c1.bars.includes('1/5'),'accepté : ma progression mesurée toute seule (l’équation posée aujourd’hui : 1 sur 5) ('+c1.parts.join(' | ')+')');
ok(pubDr['u3-defi1']&&pubDr['u3-defi1'].e==='ok'&&pubDr['u3-defi1'].n===1&&pubDr['u3-defi1'].q===5,'ma réponse et ma progression publiées dans MON profil seulement (public/moi.lg.dr) : '+JSON.stringify(pubDr['u3-defi1']));
ok(await p.evaluate(()=>!(__db['public/u3'].lg.dr||{}).moi&&!JSON.stringify(__db['public/u3']).includes('"moi":{')),'personne n’écrit chez un autre : le profil de SniperNQ n’a pas changé');
// la progression d'un autre change : relue (dfVeiller), elle suit à l'écran
await p.evaluate(()=>{__db['public/u3'].lg.dr['u3-defi1']={e:'ok',n:4,q:5,st:'cours'}});
await p.evaluate(()=>dfVeiller());await pause(500);
c1=await carte();
ok(c1.parts.some(x=>/^SniperNQ · a lancé le défi · 4 sur 5/.test(x)),'la progression des autres se relit toute seule à l’écran ('+c1.parts[0]+')');

// ── 5. Lancer un défi (la feuille), depuis la rubrique puis depuis un profil ──
await p.click('#soc-host .df-lancer');await pause(500);
const f1=await p.evaluate(()=>{const s=document.querySelector('#sf-prof .df-sheet');return s?{dlg:s.getAttribute('role')+'/'+s.getAttribute('aria-modal'),
  cat:[...s.querySelectorAll('.df-co')].map(b=>b.querySelector('b').textContent),amis:[...s.querySelectorAll('.df-ami>span:not(.sf-av):not(.jd-av)')].map(b=>b.textContent.trim()),
  foc:document.activeElement&&document.activeElement.dataset.k,natif:s.querySelectorAll('select,input[type=checkbox],[title]').length,dore:s.querySelectorAll('.cm-dore').length}:null});
console.log(JSON.stringify(f1));
ok(f1&&f1.dlg==='dialog/true'&&f1.cat.length>=6&&f1.cat.includes('5 jours sans dépasser 3 trades')&&f1.cat.includes('Respecter sa règle d’arrêt toute la semaine'),'la feuille « Lancer un défi » (dialog) : '+f1.cat.length+' défis, dont les deux de la demande');
ok(f1.amis.join()==='Eyniss,SniperNQ','avec qui : les traders suivis au profil public (pas le profil privé) — '+f1.amis.join(', '));
ok(f1.natif===0&&f1.dore===1&&f1.foc==='trades3','rien de natif, une seule capsule d’or (« Lancer le défi »), le focus sur le défi choisi');
// au clavier : ↓ choisit le défi suivant ; Tab reste dans la feuille
await p.keyboard.press('ArrowDown');await pause(80);
ok(await p.evaluate(()=>document.activeElement.dataset.k==='arret'&&document.activeElement.getAttribute('aria-checked')==='true'),'↓ : « Respecter sa règle d’arrêt toute la semaine », choisi');
await p.click('#sf-prof .df-go, #df-go');await pause(200);
ok(/au moins un trader/.test(await p.evaluate(()=>document.getElementById('df-msg').textContent)),'sans personne : « Choisis au moins un trader que tu suis »');
for(let i=0;i<14;i++)await p.keyboard.press('Tab');
ok(await p.evaluate(()=>!!document.activeElement.closest('#sf-prof .df-sheet')),'Tab reste dans la feuille');
await p.click('#sf-prof .df-ami[data-uid="u2"]');await p.click('#sf-prof .df-ami[data-uid="u3"]');
await p.click('#df-go');await pause(900);
const cree=await p.evaluate(()=>{const L=getUserData().ligue, id=Object.keys(L.df).find(k=>L.df[k].k==='arret');const pub=((__db['public/moi']||{}).lg||{}).df||{};
  return {id,f:L.df[id],pub:pub[id]||null,sheet:!!document.querySelector('#sf-prof.on .df-sheet'),carte:!!document.getElementById('df-c-'+id),foc:document.activeElement&&document.activeElement.id}});
console.log(JSON.stringify(cree));
ok(cree.id&&cree.f.a.join()==='u2,u3'&&cree.f.deb===base.W1&&cree.f.fin===await p.evaluate(b=>lgDec(b.W1,6),base),'lancé : le défi, ses deux invités, cette semaine du lundi au dimanche');
ok(cree.pub&&cree.pub.a.join()==='u2,u3'&&!cree.sheet&&cree.carte&&cree.foc==='df-t-'+cree.id,'publié dans mon profil (public/moi.lg.df), la feuille fermée, sa carte et le focus sur son titre');
// Eyniss (u2) découvre l'invitation en relisant mon profil public, comme moi celle de SniperNQ
const vu2=await p.evaluate(id=>{const f=__db['public/moi'].lg.df[id];const Ld=dfLire(id,f,'moi','TomJedusor');return !!Ld&&Ld.a.indexOf('u2')>=0},cree.id);
ok(vu2,'Eyniss le découvre dans mon profil public (il y est invité)');
await p.screenshot({path:S+'shots/ligues_defis_'+W+sufx+'.png'});
// depuis le profil d'un trader suivi : « Lancer un défi », lui choisi d'office
await p.evaluate(()=>sfProfil('u2'));await pause(900);
const pf=await p.evaluate(()=>{const b=document.querySelector('#soc-host .cm-pf-defi');if(!b)return null;const r=b.getBoundingClientRect();const h=document.querySelector('#soc-host .cm-ig-h').getBoundingClientRect(), mx=Math.max(...[...b.parentNode.children].map(x=>x.getBoundingClientRect().right));return {l:b.getAttribute('aria-label'),w:Math.round(r.width),d:mx<=h.right-8}});
ok(pf&&/Lancer un défi à Eyniss/.test(pf.l)&&pf.d,'le profil d’Eyniss : « Lancer un défi » ('+JSON.stringify(pf)+')');
await p.screenshot({path:S+'shots/ligues_profil_'+W+sufx+'.png'});
await p.click('#soc-host .cm-pf-defi');await pause(500);
ok(await p.evaluate(()=>!!document.querySelector('#sf-prof.on .df-ami[data-uid="u2"][aria-checked="true"]')),'la feuille s’ouvre, Eyniss déjà choisi');
await p.keyboard.press('Escape');await pause(300);
ok(await p.evaluate(()=>!document.querySelector('#sf-prof.on .df-sheet')&&!!document.activeElement.closest('.cm-pf-defi')),'Échap ferme la feuille et rend le focus au bouton');
// un trader que je ne suis pas : la fenêtre de l'app le dit (rien de natif)
await p.evaluate(()=>sfProfil('u5'));await pause(700);
await p.click('#soc-host .cm-pf-defi');await pause(500);
ok(await p.evaluate(()=>/Suis d’abord/.test(document.body.innerText)&&!document.querySelector('#sf-prof.on .df-sheet')),'un trader que je ne suis pas : « Suis d’abord Marco.ES » (une fenêtre de l’app), pas de feuille');
await p.keyboard.press('Escape');await pause(300);

// ── 6. La fin d'un défi : le résultat et sa notification ──
const finR=await p.evaluate(async b=>{
  const L=getUserData().ligue, fin=lgDec(b.W0,6);
  L.df['moi-fini1']={k:'trades3',a:['u2'],deb:b.W0,fin,cree:Date.now()-9*864e5,ps:'TomJedusor'};
  L.df['moi-fini2']={k:'arret',a:['u2'],deb:b.W0,fin,cree:Date.now()-9*864e5,ps:'TomJedusor'};
  __db['public/u2'].lg.dr={'moi-fini1':{e:'ok',n:5,q:5,st:'ok'},'moi-fini2':{e:'ok',n:1,q:2,st:'ko'}};
  soc.public=null;await socChargerPublic();
  const m={t3:dfMesure('trades3',b.W0,fin),ar:dfMesure('arret',b.W0,fin),dll:dfMesure('dll',b.W0,fin),bi:dfMesure('bilan5',b.W0,fin),pa:dfMesure('parfait3',b.W0,fin),eq:dfMesure('eq5',b.W1,lgDec(b.W1,6))};
  dfRelever();
  const N=getUserData().notifs.liste, x1=N.find(y=>y.id==='df-f-moi-fini1'), x2=N.find(y=>y.id==='df-f-moi-fini2');
  return {m,c1:x1&&ntfContenu(x1),c2:x2&&ntfContenu(x2)};
},base);
console.log(JSON.stringify(finR));
ok(finR.m.t3.st==='ko'&&finR.m.t3.ko===base.mar&&finR.m.t3.kv===5,'« 5 jours sans dépasser 3 trades » : perdu le mardi (5 trades) — le compte démo et ses 6 trades du lundi ne comptent pas');
ok(finR.m.ar.st==='ok'&&finR.m.ar.n===3,'« Respecter sa règle d’arrêt toute la semaine » : tenue les trois jours tradés → réussi');
ok(finR.m.dll.st==='ok'&&finR.m.bi.st==='ko'&&finR.m.bi.n===2&&finR.m.pa.n===1&&finR.m.eq.n===1,'les autres défis mesurés tout seuls : perte max jamais touchée (réussi), bilan du soir 2 sur 5, journées parfaites 1, équation 1 cette semaine');
ok(finR.c1&&finR.c1.t==='Défi terminé'&&/pas réussi/.test(finR.c1.b)&&/Eyniss l’a réussi/.test(finR.c1.b.replace(/<[^>]+>/g,'')),'la notification de fin : '+(finR.c1?finR.c1.b.replace(/<[^>]+>/g,''):'aucune'));
ok(finR.c2&&/tu l’as réussi/.test(finR.c2.b.replace(/<[^>]+>/g,'')),'et pour la règle d’arrêt : '+(finR.c2?finR.c2.b.replace(/<[^>]+>/g,''):'aucune'));
await p.evaluate(()=>lgVoir('defis'));await pause(700);
const fini=await p.evaluate(()=>{const c=document.getElementById('df-c-moi-fini1');return c?{txt:c.innerText,res:(c.querySelector('.df-res')||{}).innerText||''}:null});
ok(fini&&/Terminé/.test(fini.txt)&&/Réussi par Eyniss/.test(fini.res)&&/pas cette fois pour toi/.test(fini.res),'la carte du défi terminé : « '+(fini?fini.res.trim():'')+' »');
const txtD=await p.evaluate(()=>document.getElementById('soc-host').innerText);
ok(!/[$€]/.test(txtD),'aucun montant dans les défis (ni $ ni €)');
await p.evaluate(()=>{const e=document.querySelector('#soc-host .df-h');if(e)e.scrollIntoView({block:'start'})});await pause(200);
await p.screenshot({path:S+'shots/ligues_defis2_'+W+sufx+'.png'});

// ── 7. Les adresses : le retour du navigateur ──
await p.evaluate(()=>lgVoir('ligue'));await pause(500);
ok(await p.evaluate(()=>location.hash)==='#communaute/classement/discipline','Ma ligue : #communaute/classement/discipline');
await p.goBack();await pause(900);
ok(await p.evaluate(()=>location.hash+'|'+(document.querySelector('#soc-host .lg')||{dataset:{}}).dataset.lg)==='#communaute/classement/defis|defis','le retour revient aux défis');
await p.evaluate(()=>{location.hash='#communaute/classement/discipline'});await pause(900);
ok(await p.evaluate(()=>(document.querySelector('#soc-host .lg')||{dataset:{}}).dataset.lg)==='ligue','une adresse tapée ouvre la ligue');

// ── 8. Un profil privé : hors des groupes, rien de publié ──
const pr=await p.evaluate(async()=>{
  const d=getUserData();d.social.prive=true;LG.pubSig='';const avant=(window.__ecrits||[]).length;
  await lgPublier();renderCommu();await new Promise(r=>setTimeout(r,300));
  const ecr=(window.__ecrits||[]).slice(avant).filter(e=>e.path==='public/moi'&&'lg' in e.m).length;
  const moi=(document.querySelector('#soc-host .lg-moi')||{}).innerText||'', grp=!!document.querySelector('#soc-host .lg-grp');
  lgVoir('defis');await new Promise(r=>setTimeout(r,300));
  const dfp=(document.querySelector('#soc-host .df-prive')||{}).innerText||'', lancer=!!document.querySelector('#soc-host .df-lancer');
  d.social.prive=false;lgVoir('ligue');
  return {ecr,moi,grp,dfp,lancer};
});
ok(pr.ecr===0&&/privé/.test(pr.moi)&&!pr.grp,'un profil privé : hors des groupes (« '+pr.moi.replace(/\s+/g,' ')+' »), rien de publié');
ok(/privé/.test(pr.dfp)&&!pr.lancer,'et pas de défi à lancer : « '+pr.dfp.replace(/\s+/g,' ')+' »');

// ── 9. Rien de natif, rien ne déborde, les cibles au doigt ──
await pause(500);
for(const v of ['ligue','defis']){
  await p.evaluate(v=>{lgVoir(v);window.scrollTo(0,0)},v);await pause(600);
  const g=await p.evaluate(()=>{const h=document.getElementById('soc-host');
    const deb=[...h.querySelectorAll('.lg *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left<-1)}).map(e=>e.className&&String(e.className).slice(0,40)).slice(0,5);
    const petits=[...h.querySelectorAll('.lg button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&(r.height<40||r.width<40)&&getComputedStyle(b).visibility!=='hidden'}).map(b=>(b.className||b.textContent).slice(0,30)+' '+Math.round(b.getBoundingClientRect().height));
    return {sw:document.documentElement.scrollWidth,iw:innerWidth,deb,petits,natif:h.querySelectorAll('.lg select,.lg input[type=checkbox],.lg [title]').length,vert:[...h.querySelectorAll('.lg *')].filter(e=>/48, 209, 88|rgb\(48, 209, 88/.test(getComputedStyle(e).color+getComputedStyle(e).backgroundColor)).length}});
  ok(g.sw<=g.iw&&!g.deb.length,v+' : rien ne déborde à '+W+' px ('+g.sw+' / '+g.iw+(g.deb.length?' : '+g.deb.join(', '):'')+')');
  ok(g.natif===0,v+' : rien de natif (ni liste, ni case, ni bulle title)');
  ok(g.vert===0,v+' : aucun vert (un palier, une place, un défi réussi ne sont pas des gains)');
  if(TEL)ok(!g.petits.length,v+' : les boutons font 40 px au doigt'+(g.petits.length?' ('+g.petits.join(', ')+')':''));
}
await p.evaluate(()=>{lgVoir('ligue');window.scrollTo(0,0)});await pause(500);
await p.screenshot({path:S+'shots/ligues_fin_'+W+sufx+'.png',fullPage:true});
ok(natives===0,'aucune boîte native ('+natives+')');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
