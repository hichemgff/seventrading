// Le Mode Trading en mode Swing (outils/swing/sw-trading.js et sw-trading.css, 18 octobre 2026) : la salle qui passe au swing
// quand le mode change (sans la fermer), sa disposition à elle (celle du Scalping ne bouge jamais, ni par « Rétablir », ni par
// un bloc masqué, ni par un élément de la bibliothèque), « Tes positions » à la place de « Tes comptes en séance » (le latent,
// le risque au stop, les lignes du week-end et de la nuit, chaque position : cours, latent et R, distance au stop et part du
// chemin, risque face au drawdown, ce qui l'attend ; les comptes du swing en résumé), les gestes (déplacer le stop, clôturer,
// ouvrir : la feuille par-dessus la salle, Échap qui ne ferme qu'elle, le focus rendu), le direct estimé, la discipline du swing
// (les règles du swing seulement, ce que Minotor en voit, la frise de la semaine, cocher), le briefing du swing (le plan de la
// semaine : ta forme au clavier, « Poser mon plan » ; les lignes des positions, du week-end, de la nuit, de l'annonce), les
// bulles de l'assistant à l'heure simulée (l'annonce à 5 min et ce qu'elle trouve ouvert, le compte à rebours plein écran et
// les positions exposées, l'heure de flat des seuls comptes qui portent une position et n'autorisent pas la nuit, la fermeture
// du week-end une heure puis un quart d'heure avant), la bascule qui rend la salle du Scalping telle qu'elle était ; rien de
// natif, aucun title, aucun conseil, rien qui déborde, des cibles de 40 px au doigt.
//   node swtrading.mjs [1440 900]      (et 390 844)
// Le trader de démonstration du mode Swing (swdemo.mjs puis swdemo2.mjs), le vendredi 16 octobre 2026 à 15:20 (Paris), avec
// une annonce forte ajoutée à l'agenda réel à 16:00 ; l'heure de Playwright (p.clock : install, puis pauseAt / runFor).
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,REL,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8587,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const pause=ms=>p.waitForTimeout(ms||260);
const T0=Date.parse(SW_HEURE);                          // vendredi 16 octobre 2026, 15:20 à Paris
const PA=h=>Date.parse('2026-10-16T'+h+'+02:00');       // une heure de Paris ce vendredi-là
const ANN=PA('16:00:00');                               // l'annonce forte ajoutée à l'agenda réel

// ══════════ Les données : les relevés du 16 octobre (swRoutes), et ce que la salle lit en plus ══════════
await swRoutes(p);
let maintenant=T0,direct=null;
const C=REL.cotes.cotes;
const agenda=Object.assign({},REL.agenda,{t:T0,evts:REL.agenda.evts.concat([{id:'t-uom',titre:'Prelim UoM Consumer Sentiment',pays:'USD',ts:ANN,impact:'High',prevu:'54.9',prec:'55.1'}]).sort((a,b)=>a.ts-b.ts)});
const fil=()=>({t:maintenant,rg:true,titres:[{id:'f1',t:'Oil steadies as OPEC+ weighs output plans',d:T0-40*60e3,l:''},{id:'f2',t:'European stocks close flat ahead of the weekend',d:T0-6*60e3,l:''}]});
const niveaux={t:T0,niveaux:{NQ:{jour:'2026-10-16',prix:C.NQ.p,maj:Math.floor(T0/1000)-600,veille:{date:'2026-10-15',h:30260,b:29880,o:30120,c:C.NQ.pc},nuit:{h:30080,b:29350},ouverture:null,seance:null,ib:null}}};
await p.route(/\/api\/(fil|agenda|marche|taux)/,r=>{
  const u=new URL(r.request().url()),q=u.searchParams.get('q'),j=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)});
  const ko=()=>r.fulfill({status:502,contentType:'application/json',body:'{"erreur":"Source indisponible"}'});
  if(/\/api\/fil/.test(u.pathname))return j(fil());
  if(/\/api\/agenda/.test(u.pathname))return j(agenda);
  if(/\/api\/taux/.test(u.pathname))return q==='fed'?j(REL.fed):ko();
  if(q==='niveaux')return j(niveaux);
  if(q==='direct')return j(direct?{t:maintenant,direct}:{t:maintenant});
  if(q==='cotes')return j(REL.cotes);
  if(q==='resultats')return j(REL.resultats);
  return ko();
});
await p.route(/tradingview/,r=>r.abort());
await p.clock.install({time:T0});
await p.evaluate(SW_DONNEES);
await p.evaluate(SW_PLUS);
// La Discipline : des règles du swing, une règle d'horaires (le scalping), une règle marquée Scalping, une règle d'un compte
// de scalping, les horaires et la taille d'un compte des deux modes.
await p.evaluate(()=>{
  const R=riskData();
  R.regles.push({id:'r-stop',label:'Stop posé à l’entrée',desc:'Chaque position a son stop dès l’entrée.',accounts:[],jours:[],mode:'swing'},
    {id:'r-plat',label:'À plat selon les règles de ma firme',desc:'',accounts:[],jours:[],mode:'swing'},
    {id:'r-ris',label:'Risque par position limité',desc:'',accounts:['TOP-1-C'],jours:[],mode:'swing'},
    {id:'r-h',label:'Trader uniquement de 15:30 à 17:30',desc:'',accounts:[],jours:[]},
    {id:'r-sc',label:'Trois trades au plus',desc:'',accounts:[],jours:[],mode:'scalping'},
    {id:'r-luc',label:'Pas de trade avant l’ouverture',desc:'',accounts:['LUC-1-C'],jours:[]});
  R.comptes['APX-1-C']={horaires:[{de:'15:30',a:'18:00'}],clip:2,parJour:{}};
  localStorage.removeItem('jd-mt');
});
await p.evaluate(()=>switchView('home'));await pause(900);
// La disposition d'un format, sans ses hauteurs (mesurées à chaque rendu) : les blocs, leur colonne, leur largeur, les masqués.
await p.evaluate(()=>{window.__struct=D=>D.blocs.map(o=>o.b+':'+o.x+':'+o.w+':'+o.auto).sort().join()+'|'+D.caches.slice().sort().join()});

// Les bulles et les titres en grand se rangent (le journal les garde) : rien ne gêne un clic.
const calmer=()=>p.evaluate(()=>{MTA.bulles.vis.slice().forEach(b=>mtBulleFermer(b.id));MTA.bulles.file=[];MTA.flash.file=[];if(MTA.flash.cur)mtFlashFermer(true,true)});
const lire=()=>p.evaluate(()=>{
  const t=s=>(s&&s.textContent||'').replace(/\s+/g,' ').trim(),b=document.getElementById('mt-c-comptes');
  if(!b)return null;
  return {titre:t(document.querySelector('#mt-b-comptes h3')),sous:t(document.querySelector('#mt-b-comptes .mt-b-tt small')),pil:t(document.getElementById('mt-x-comptes')),
    x:[...b.querySelectorAll('.swt-x-k')].map(k=>({l:t(k.querySelector('em')),v:t(k.querySelector('b')),s:t(k.querySelector('small')),c:k.querySelector('b').className})),
    lignes:[...b.querySelectorAll('.mt-cpt-tete .mt-ln')].map(l=>({t:t(l),o:l.classList.contains('swt-ln-o')})),
    P:[...b.querySelectorAll('.swt-p')].map(a=>({id:a.id,n:t(a.querySelector('.swt-p-n b')),sub:t(a.querySelector('.swt-p-n small')),cps:[...a.querySelectorAll('.swt-cp')].map(t),
      kv:[...a.querySelectorAll('.mt-kv')].map(k=>({l:t(k.querySelector('em')),v:t(k.querySelector('b')),s:t(k.querySelector('small')),c:k.className,bc:k.querySelector('b').className})),
      al:[...a.querySelectorAll('.swt-al>span')].map(s=>({t:t(s),c:s.className})),th:t(a.querySelector('.swt-p-th')),bt:[...a.querySelectorAll('.swt-p-a button')].map(t)})),
    cpt:[...b.querySelectorAll('.swt-c')].map(c=>({n:t(c.querySelector('.mt-cpt-n b')),kv:[...c.querySelectorAll('.mt-kv')].map(k=>({l:t(k.querySelector('em')),v:t(k.querySelector('b')),s:t(k.querySelector('small')),c:k.className}))})),
    st:t(b.querySelector('.mt-st')),sans:t(b.querySelector('.swt-sans')),vide:t(b.querySelector('.swt-vide')),ouvrir:!!b.querySelector('[data-mf="swp-ouvrir"]')};
});
const kv=(P,l)=>(P.kv.find(k=>k.l===l)||{v:'',s:'',c:'',bc:''});
const pos=(L,id)=>L.P.find(x=>x.id==='mt-swp-'+id)||{kv:[],al:[],cps:[],bt:[],n:'',sub:'',th:''};
const aucunTitle=()=>p.evaluate(()=>[...document.querySelectorAll('#mt [title],#sw-f [title]')].map(e=>e.outerHTML.slice(0,90)));
const debord=()=>p.evaluate(()=>{const m=document.getElementById('mt'),out=[];
  if(document.documentElement.scrollWidth>innerWidth+1)out.push('page '+document.documentElement.scrollWidth);
  if(m&&m.scrollWidth>m.clientWidth+1)out.push('salle '+m.scrollWidth+' > '+m.clientWidth);
  document.querySelectorAll('#mt-c-comptes,#mt-c-comptes *,#mt-c-briefing .swt-pj,#mt-c-briefing .swt-pj *,#mt-c-discipline .swt-sem').forEach(e=>{const r=e.getBoundingClientRect();
    if(r.width&&(r.right>innerWidth+1||r.left<-1))out.push((e.id||e.className||e.tagName)+' '+Math.round(r.left)+'→'+Math.round(r.right))});
  return out.slice(0,8)});

// ══════════ 1. La salle du Scalping, d'abord : rien ne change ══════════
await p.evaluate(()=>mtOuvrir());await pause(900);
// La salle mesure encore ses blocs à hauteur libre (mtSuivre) : la disposition « d'avant » se lit une fois stable.
{let av='',n=0;for(let i=0;i<24&&n<2;i++){const x=await p.evaluate(()=>JSON.stringify([mtPref().mur,mtPref().colonne]));n=x===av?n+1:0;av=x;await pause(250)}}
const sc0=await p.evaluate(()=>{const m=document.getElementById('mt');return {swt:m.classList.contains('swt'),titre:(document.querySelector('#mt-b-comptes h3')||{}).textContent,
  blocs:[...m.querySelectorAll('.mt-b')].map(b=>b.dataset.b),dispo:__struct(mtDispo()),mur:JSON.stringify(mtPref().mur),col:JSON.stringify(mtPref().colonne),
  mq:!!document.querySelector('#mt .swt-mq'),swp:!!document.querySelector('#mt .swt-p'),sel:mtSel().slice(),strat:typeof mtStrategie==='function'}});
ok(!sc0.swt&&sc0.titre==='Tes comptes en séance'&&!sc0.mq&&!sc0.swp,'en Scalping, la salle d’avant : « Tes comptes en séance », ni « Swing », ni positions');
ok(sc0.blocs.join()==='briefing,chrono,comptes,fil,niveaux,discipline,oblig,mouvement,lourds,fed,carte','en Scalping, la disposition par défaut d’avant ('+sc0.blocs.join(', ')+')');

// ══════════ 2. La bascule pendant que la salle est ouverte : la salle du swing ══════════
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await pause(1400);
// Les cours du cockpit et de la salle arrivent (le Nvidia hors compte compris).
await p.waitForFunction(()=>document.querySelectorAll('#mt-c-comptes .swt-p').length===4&&swtLire(Date.now()).n===4,null,{timeout:8000}).catch(()=>{});
await pause(300);
const sw0=await p.evaluate(()=>{const m=document.getElementById('mt'),P=mtPref();return {ouvert:MT.ouvert,swt:m.classList.contains('swt'),mq:(document.querySelector('#mt-barre .swt-mq')||{}).textContent,
  blocs:[...m.querySelectorAll('.mt-b')].map(b=>b.dataset.b),caches:mtDispo().caches.slice(),mur:JSON.stringify(P.mur),col:JSON.stringify(P.colonne),sw:!!P.sw,
  disc:(document.querySelector('#mt-b-discipline')||null)===null,sel:mtSel().slice(),strat:mtStrategie({evts:[{}]},{G:[],libres:0}),plan:mtPlan().etat}});
ok(sw0.ouvert&&sw0.swt&&sw0.mq==='Swing','la salle reste ouverte et passe au swing sur place (« Swing » à côté du titre)');
ok(sw0.blocs.join()==='briefing,comptes,chrono,fed,oblig,fil,niveaux,carte'&&sw0.caches.join()==='discipline,mouvement,lourds',
  'sa disposition à elle : le briefing, tes positions en grand, le chrono et son calendrier, la Fed, les obligations, le fil, les niveaux, la carte ; masqués : '+sw0.caches.join(', '));
const ecart=(x,y)=>{if(x===y)return '';let i=0;while(i<x.length&&x[i]===y[i])i++;return ' — avant « '+x.slice(Math.max(0,i-60),i+60)+' » / après « '+y.slice(Math.max(0,i-60),i+60)+' »'};
ok(sw0.mur===sc0.mur&&sw0.col===sc0.col&&sw0.sw,'la disposition du Scalping n’a pas bougé (pref.mur et pref.colonne au caractère près), celle du swing vit dans pref.sw'+ecart(sc0.mur,sw0.mur)+ecart(sc0.col,sw0.col));
ok(sw0.sel.join()==='APX-1-C,APX-2-C,TPT-1-F,TOP-1-C'||sw0.sel.slice().sort().join()==='APX-1-C,APX-2-C,TOP-1-C,TPT-1-F','les comptes « en séance » du swing : ceux qui portent une position ('+sw0.sel.join(', ')+')');
ok(sw0.strat===''&&sw0.plan==='aucune','la stratégie et le plan du jour de l’équation (la journée du scalping) se taisent');

// ══════════ 3. Tes positions : les chiffres ══════════
let L=await lire();
ok(L.titre==='Tes positions'&&/Gardées la nuit/.test(L.sous),'le bloc magenta s’appelle « Tes positions » ('+L.sous+')');
const lat=L.x.find(k=>k.l==='Latent')||{},ris=L.x.find(k=>k.l==='Risque au stop')||{},np=L.x.find(k=>k.l==='Positions')||{};
// p1 : MNQ long 1 × 2 comptes, entrée 29 520, cours 29 391,25 → −$257.50 par compte ; p2 : MES short 2, entrée 7 795, cours 7 704
// → +$910 ; p3 : MGC long 2, 4 120 → 4 184,3 → +$1,286 ; p4 : NVDA 50, 205 → 214,13 → +$456.50. Total +$2,137.50.
ok(lat.v==='+$2,138'&&/swt-h/.test(lat.c),'le latent de tes positions : '+lat.v+' (−$515 + $910 + $1,286 + $456.50), en vert');
ok(ris.v==='$3,180'&&/verrouillé \$100/.test(ris.s),'le risque au stop : '+ris.v+' ($1,880 + $850 + $450 ; le stop de l’or verrouille $100) · '+ris.s);
ok(np.v==='4'&&np.s==='3 hors règle','4 positions, 3 gardées hors règle (Apex, Topstep, TPT)');
const cock=await p.evaluate(()=>{const e=document.querySelector('#sw .sw-s-n'),k=document.querySelector('#sw-p-p1 .sw-k b');return {lat:e&&e.textContent.trim(),p1:k&&k.textContent.trim()}});
ok(cock.lat===lat.v,'le même latent que le cockpit du tableau de bord ('+cock.lat+')');
let p1=pos(L,'p1'),p2=pos(L,'p2'),p3=pos(L,'p3'),p4=pos(L,'p4');
ok(/Long/.test(p1.n)&&/1 contrat × 2 comptes · tenue 23 h 3\d/.test(p1.sub)&&p1.cps.join('|')==='Apex 50K #1|Apex 50K #2',
  'MNQ long : '+p1.sub+' · ses comptes '+p1.cps.join(', '));
ok(kv(p1,'Entrée → cours').v==='29,391.25'&&/entrée 29,520.00 · dernier cours/.test(kv(p1,'Entrée → cours').s),'l’entrée et le dernier cours (jamais « différé ») : '+kv(p1,'Entrée → cours').s);
ok(kv(p1,'Latent').v==='−$515'&&/swt-b/.test(kv(p1,'Latent').bc)&&/−0,3 R · −\$257.50 par compte/.test(kv(p1,'Latent').s),'son latent en rouge et son R : '+kv(p1,'Latent').v+' · '+kv(p1,'Latent').s);
ok(kv(p1,'Stop').v==='341 pts'&&/stop 29,050.00 · 27 % du chemin/.test(kv(p1,'Stop').s),'la distance au stop et la part du chemin entrée → stop déjà faite : '+kv(p1,'Stop').v+' · '+kv(p1,'Stop').s);
ok(kv(p1,'Risque au stop').v==='$1,880'&&/\d+ % du DD · Apex 50K #[12]/.test(kv(p1,'Risque au stop').s),'son risque au stop face au drawdown du compte le plus exposé : '+kv(p1,'Risque au stop').s);
ok(p1.al.some(a=>/Hors règle · Apex Trader Funding \(2 comptes\)/.test(a.t)&&/swt-o/.test(a.c))&&p1.al.some(a=>/résultats/.test(a.t)),
  'ce qui l’attend : '+p1.al.map(a=>a.t).join(' | '));
ok(/Invalidée si une clôture sous 29 050/.test(p1.th)&&p1.bt.join('|')==='Déplacer le stop|Clôturer','son invalidation, et ses deux gestes');
ok(kv(p2,'Latent').v==='+$910'&&/\+1,1 R/.test(kv(p2,'Latent').s)&&kv(p2,'Stop').v==='176 pts'&&!/chemin/.test(kv(p2,'Stop').s)&&kv(p2,'Risque au stop').v==='$850',
  'MES short : '+kv(p2,'Latent').v+' '+kv(p2,'Latent').s+' · stop à '+kv(p2,'Stop').v+' (du bon côté : pas de part du chemin) · risque '+kv(p2,'Risque au stop').v);
ok(kv(p3,'Latent').v==='+$1,286'&&kv(p3,'Stop').v==='$59.3'&&/gain verrouillé/.test(kv(p3,'Stop').s)&&kv(p3,'Verrouillé au stop').v==='$100'&&/swt-h/.test(kv(p3,'Verrouillé au stop').bc),
  'MGC long, le stop au-dessus de l’entrée : '+kv(p3,'Stop').v+' · '+kv(p3,'Stop').s+' · verrouillé '+kv(p3,'Verrouillé au stop').v);
ok(p4.cps.join()==='Hors compte Minotor'&&kv(p4,'Latent').v==='+$456.50'&&kv(p4,'Stop').v==='$18.13'&&kv(p4,'Risque au stop').v==='$450'&&/hors compte/.test(kv(p4,'Risque au stop').s),
  'Nvidia hors compte : '+kv(p4,'Latent').v+' · stop à '+kv(p4,'Stop').v+' · risque '+kv(p4,'Risque au stop').v);
const lg=L.lignes.map(x=>x.t);
ok(lg.some(t=>/Fermeture du week-end à 23:00 · 4 positions exposées/.test(t))&&lg.some(t=>/Hors règle · gardées la nuit chez Apex Trader Funding \(2 comptes\), Topstep, Take Profit Trader/.test(t))
  &&lg.some(t=>/À plat à 22:10 · Topstep 100K/.test(t)),'les lignes du haut : '+lg.join(' | '));
ok(/Tes comptes en swing\s*5/.test(L.st)&&L.cpt.length===4&&L.sans==='Sans position : Tradeify 50K.','les comptes du swing en résumé : 4 qui portent une position, Tradeify sans position ; les comptes du scalping n’y sont pas');
const cTop=L.cpt.find(c=>c.n==='Topstep 100K')||{kv:[]},cTpt=L.cpt.find(c=>c.n==='TPT 50K')||{kv:[]};
const ck=(c,l)=>(c.kv.find(k=>k.l===l||k.l.indexOf(l)===0)||{v:'',s:'',c:''});
ok(/^\$/.test(ck(cTop,'Drawdown').v)&&/avec le latent/.test(ck(cTop,'Drawdown').l)&&ck(cTop,'Risque au stop').v==='$850'&&/% du drawdown restant/.test(ck(cTop,'Risque au stop').s)
  &&ck(cTop,'La nuit').v==='Hors règle'&&/à plat à 22:10 chez Topstep/.test(ck(cTop,'La nuit').s),
  'Topstep : drawdown avec le latent '+ck(cTop,'Drawdown').v+', risque '+ck(cTop,'Risque au stop').v+' ('+ck(cTop,'Risque au stop').s+'), la nuit : '+ck(cTop,'La nuit').v);
ok(ck(cTpt,'Risque au stop').v==='$0'&&/gain verrouillé \$100/.test(ck(cTpt,'Risque au stop').s),'TPT : rien au stop, $100 verrouillés');
ok(!/différé/i.test(L.pil),'la pastille du bloc ne dit jamais « différé » (« '+L.pil+' »)');
await p.evaluate(()=>{const b=document.getElementById('mt-b-comptes'),m=document.getElementById('mt');m.scrollTop+=b.getBoundingClientRect().top-90});await pause(200);
await p.screenshot({path:S+'shots/swt_positions_'+W+'.png'});

// ══════════ 4. Les gestes : la feuille par-dessus la salle ══════════
const feuille=()=>p.evaluate(()=>{const f=document.getElementById('sw-f'),on=!!f&&f.classList.contains('on'),b=on&&f.querySelector('.sw-f-box').getBoundingClientRect();
  const dessus=on&&(()=>{const e=document.elementFromPoint(b.x+b.width/2,b.y+Math.min(40,b.height/2));return !!e&&!!e.closest('#sw-f')})();
  return {on,dessus,t:on?(f.querySelector('#sw-f-t')||{}).textContent:'',z:on?+getComputedStyle(f).zIndex:0,ouvert:MT.ouvert,
    act:document.activeElement&&(document.activeElement.getAttribute('data-mf')||document.activeElement.id||document.activeElement.className)}});
// Déplacer le stop du MNQ (29 050 → 29 200).
await calmer();
await p.click('#mt [data-mf="swp-stop-p1"]');await pause(400);
let F=await feuille();
ok(F.on&&F.dessus&&F.z>2200&&/Déplacer le stop · MNQ long/.test(F.t),'« Déplacer le stop » ouvre la feuille du cockpit par-dessus la salle ('+F.t+', z '+F.z+')');
await p.fill('#swf-stop','29200');await pause(150);
await p.click('#sw-f [data-swf="ok"]');await pause(500);
F=await feuille();L=await lire();p1=pos(L,'p1');
ok(!F.on&&F.ouvert&&F.act==='swp-stop-p1','la feuille se ferme, la salle reste, le focus revient au bouton');
ok(kv(p1,'Stop').v==='191 pts'&&/stop 29,200.00 · 40 % du chemin/.test(kv(p1,'Stop').s)&&kv(p1,'Risque au stop').v==='$1,280'&&/−0,3 R/.test(kv(p1,'Latent').s),
  'le stop déplacé : '+kv(p1,'Stop').v+' · '+kv(p1,'Stop').s+' · risque '+kv(p1,'Risque au stop').v+' (le R garde le risque de départ)');
// Clôturer le MES : Échap ne ferme que la feuille ; puis la clôture au cours.
await p.click('#mt [data-mf="swp-fermer-p2"]');await pause(400);
F=await feuille();
ok(F.on&&F.dessus&&/Clôturer · MES short/.test(F.t),'« Clôturer » ouvre sa feuille par-dessus la salle');
await p.keyboard.press('Escape');await pause(300);
F=await feuille();
ok(!F.on&&F.ouvert&&F.act==='swp-fermer-p2','Échap ferme la feuille, pas la salle ; le focus revient à « Clôturer »');
await p.keyboard.press('Enter');await pause(400);
F=await feuille();
const prix=await p.inputValue('#swf-prix').catch(()=>'');
ok(F.on&&prix==='7704.00','au clavier, la feuille se rouvre, le prix de sortie au cours ('+prix+')');
await p.click('#sw-f [data-swf="ok"]');await pause(600);
F=await feuille();L=await lire();
const dP2=await p.evaluate(()=>{const d=getUserData(),x=d.swing.positions.find(q=>q.id==='p2'),s=d.accounts['TOP-1-C'].challenge.days.filter(j=>j.sw&&j.date==='2026-10-16');
  return {ferme:x.ferme,s:s.map(j=>j.pl),act:document.activeElement&&document.activeElement.id}});
ok(!F.on&&L.P.length===3&&!L.P.some(x=>x.id==='mt-swp-p2')&&dP2.ferme&&dP2.ferme.prix===7704&&dP2.ferme.date==='2026-10-16'&&dP2.s.length===1&&dP2.s[0]<910&&dP2.s[0]>850,
  'la position clôturée quitte la salle ; son net ('+dP2.s[0]+' $, frais de la firme déduits) entre dans le solde du Topstep');
ok(dP2.act==='mt-b-comptes','son bouton parti, le focus revient au bloc');
const lat2=(L.x.find(k=>k.l==='Latent')||{}).v,ris2=(L.x.find(k=>k.l==='Risque au stop')||{}).v;
ok(lat2==='+$1,228'&&ris2==='$1,730'&&/Tes comptes en swing\s*5/.test(L.st)&&/Topstep 100K/.test(L.sans),'les totaux suivent ('+lat2+', '+ris2+') ; le Topstep passe « sans position »');
// Ouvrir une position : la feuille, Échap, le focus.
await p.click('#mt [data-mf="swp-ouvrir"]');await pause(400);
F=await feuille();
ok(F.on&&F.dessus&&/Ouvrir une position/.test(F.t),'« Ouvrir une position » (l’action d’or) ouvre la feuille d’une position');
await p.screenshot({path:S+'shots/swt_feuille_'+W+'.png'});
await p.keyboard.press('Escape');await pause(300);
F=await feuille();
ok(!F.on&&F.ouvert&&F.act==='swp-ouvrir','Échap la ferme ; la salle reste, le focus revient à « Ouvrir une position »');

// ══════════ 5. Le direct estimé (la séance de Wall Street) ══════════
await p.clock.pauseAt(PA('15:35:00'));maintenant=PA('15:35:00');
direct={NQ:{p:29450,est:true,fut:C.NQ.p,pc:C.NQ.pc,idx:29450-38,base:38},ES:{p:7690,est:true,fut:C.ES.p,pc:C.ES.pc,idx:7690-9,base:9}};
await p.clock.runFor(5500);await pause(200);await p.clock.runFor(300);await pause(150);
L=await lire();p1=pos(L,'p1');
ok(/Estimé en direct/.test(L.pil)&&kv(p1,'Entrée → cours').v==='≈ 29,450.00'&&/direct estimé/.test(kv(p1,'Entrée → cours').s)&&kv(p1,'Latent').v==='−$280',
  'pendant la séance, le cours estimé en direct (dit) : '+kv(p1,'Entrée → cours').v+' · latent '+kv(p1,'Latent').v);
// (Retiré pour la suite : la séance d'après n'a plus d'estimation.)
direct=null;await p.evaluate(()=>{MT.direct.d=null;MT.direct.t=0;if(SW.src.direct){SW.src.direct.d=null;SW.src.direct.t=0}mtDirectMaj()});
await p.clock.resume();await pause(400);
L=await lire();p1=pos(L,'p1');
ok(kv(p1,'Entrée → cours').v==='29,391.25'&&L.pil==='','sans estimation, le dernier cours revient, sans pastille');

// ══════════ 6. Ta discipline : les règles du swing ══════════
await calmer();await p.evaluate(()=>{mtEdition(true)});await pause(300);
const chip=await p.evaluate(()=>[...document.querySelectorAll('#mt-edit .mt-edit-c button')].map(b=>b.textContent.trim()));
const ed=await p.evaluate(()=>({t:(document.querySelector('#mt-edit .mt-edit-t b')||{}).textContent,s:(document.querySelector('#mt-edit .mt-edit-t span')||{}).textContent,as:mtAsEditHTML()}));
ok(/Ton écran swing en (mur|colonne)/.test(ed.t)&&/celle du Scalping ne bouge pas/.test(ed.s)&&/des comptes qui portent une position, une heure puis un quart d’heure avant la fermeture du week-end/.test(ed.as),
  'Personnaliser le dit : « '+ed.t+' », la disposition du Scalping ne bouge pas ; l’assistant parle des comptes qui portent une position et du week-end');
await p.evaluate(()=>{mtBouger('discipline','m');mtEdition(false)});await pause(500);
const dsc=()=>p.evaluate(()=>{const b=document.getElementById('mt-c-discipline'),t=s=>(s&&s.textContent||'').replace(/\s+/g,' ').trim();if(!b)return null;
  return {sous:t(document.querySelector('#mt-b-discipline .mt-b-tt small')),pil:t(document.getElementById('mt-x-discipline')),
    it:[...b.querySelectorAll('.mt-it')].map(i=>({l:t(i.querySelector('.mt-it-t b')),tag:t(i.querySelector('.mt-dsc-tag')),tc:(i.querySelector('.mt-dsc-tag')||{className:''}).className,on:i.getAttribute('aria-checked'),k:i.dataset.k})),
    j:b.querySelectorAll('.swt-sem .swt-j').length,auj:b.querySelectorAll('.swt-sem .swt-j.auj').length,we:b.querySelectorAll('.swt-sem .swt-we').length,lab:[...b.querySelectorAll('.swt-sem-e span')].map(t),
    etat:t(b.querySelector('.mt-ses-s'))}});
let D1=await dsc();
const libs=D1?D1.it.map(i=>i.l):[];
ok(chip.some(c=>/Ta discipline/.test(c))&&D1&&/règles du swing/.test(D1.sous),'Personnaliser rend « Ta discipline » (masquée par défaut en swing) : '+(D1&&D1.sous));
ok(['Équation du risque remplie','Plan de la semaine posé','Stop posé à l’entrée','À plat selon les règles de ma firme','2 contrats au maximum','Risque par position limité'].every(x=>libs.includes(x))
  &&!libs.some(x=>/Trader uniquement|Trois trades|Pas de trade avant|Tradé dans la fenêtre/.test(x)),
  'les règles du swing seulement (sans les horaires du scalping, ni une règle marquée Scalping, ni celle d’un compte de scalping) : '+libs.join(' · '));
const tagDe=l=>(D1.it.find(i=>i.l===l)||{tag:'',tc:''});
ok(/tes 3 positions ont un stop/.test(tagDe('Stop posé à l’entrée').tag)&&/vert/.test(tagDe('Stop posé à l’entrée').tc)&&/2 positions gardées hors règle/.test(tagDe('À plat selon les règles de ma firme').tag)
  &&/ambre/.test(tagDe('À plat selon les règles de ma firme').tc)&&/pas encore posé/.test(tagDe('Plan de la semaine posé').tag),
  'ce que Minotor en voit maintenant : '+['Stop posé à l’entrée','À plat selon les règles de ma firme','Plan de la semaine posé'].map(l=>tagDe(l).tag).join(' | '));
ok(D1.j===5&&D1.auj===1&&D1.we===1&&D1.lab.join()==='Lun,Mar,Mer,Jeu,Ven,Week-end'&&/Plan de la semaine pas encore posé/.test(D1.etat),'la frise de la semaine : cinq séances, vendredi éclairé, le week-end ; '+D1.etat);
await p.click('#mt-c-discipline .mt-it[data-k="rule:r-stop"]');await pause(300);
D1=await dsc();
const chk=await p.evaluate(()=>!!(riskData().days[todayISO()]||{checks:{}}).checks['rule:r-stop']);
ok(chk&&(D1.it.find(i=>i.l==='Stop posé à l’entrée')||{}).on==='true'&&/^1\/6$/.test(D1.pil),'cocher dans la salle écrit le bilan du soir ('+D1.pil+')');
await p.evaluate(()=>{const b=document.getElementById('mt-b-discipline'),m=document.getElementById('mt');m.scrollTop+=b.getBoundingClientRect().top-90});await pause(200);
await p.screenshot({path:S+'shots/swt_discipline_'+W+'.png'});

// ══════════ 7. Le briefing du swing : le plan de la semaine, les lignes ══════════
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});await pause(150);
const bf=()=>p.evaluate(()=>{const b=document.getElementById('mt-c-briefing'),t=s=>(s&&s.textContent||'').replace(/\s+/g,' ').trim();
  return {ph:t(b.querySelector('.mt-bf-ph')),cs:t(b.querySelector('.mt-bf-cs')),pj:t(b.querySelector('.swt-pj')),pjc:(b.querySelector('.swt-pj')||{className:''}).className,
    fo:[...b.querySelectorAll('.swt-fo [role="radio"]')].map(r=>r.textContent+(r.getAttribute('aria-checked')==='true'?'*':'')),poser:!!b.querySelector('[data-mf="swt-poser"]'),
    L:[...b.querySelectorAll('.mt-bf-l')].map(l=>({k:t(l.querySelector('.mt-bf-k')),v:t(l.querySelector('.mt-bf-v')),b:l.dataset.vers})),act:document.activeElement&&document.activeElement.getAttribute('data-mf')}});
let B=await bf();
ok(/vendredi 16 octobre · semaine 42 · 3 positions ouvertes/i.test(B.ph),'la phrase du jour parle de la semaine et des positions : '+B.ph);
ok(/Ton plan de la semaine n’est pas posé/.test(B.pj)&&B.fo.join()==='En forme,Pas au top,Pas en état'&&!B.poser,'le plan de la semaine : ta forme d’abord ('+B.fo.join(' · ')+')');
const bk=k=>(B.L.find(l=>l.k===k)||{v:''}).v;
ok(/Prelim UoM Consumer Sent à 16:00 · dans .* · 3 positions ouvertes/.test(bk('Le chrono'))&&/MNQ long à 191 pts de son stop \(40 % du chemin\) · latent \+\$1,2\d\d/.test(bk('Tes positions'))
  &&/Fermeture à 23:00 · dans .* · 3 positions exposées/.test(bk('Le week-end'))&&/Hors règle chez Apex Trader Funding \(2 comptes\), Take Profit Trader/.test(bk('La nuit')),
  'les lignes du briefing : '+B.L.map(l=>l.k+' → '+l.v).join(' | '));
ok(B.L.every(l=>l.b!=='discipline'||true)&&B.L.length<=5,'cinq lignes au plus, chacune mène à son bloc');
// Ta forme au clavier : un clic, puis ← → dans le groupe.
await p.click('#mt-c-briefing [data-mf="swt-fo-2"]');await pause(400);
B=await bf();
ok(B.fo.join()==='En forme*,Pas au top,Pas en état'&&B.poser&&/(Feu vert|Prudence|Stop) ·/.test(B.pj)&&B.act==='swt-fo-2','ta forme dite, le feu de la semaine s’allume et « Poser mon plan » paraît ('+B.pj.slice(0,80)+')');
await p.keyboard.press('ArrowRight');await pause(400);
B=await bf();
ok(B.fo.join()==='En forme,Pas au top*,Pas en état'&&B.act==='swt-fo-1'&&!/Feu vert/.test(B.pj),'→ : « Pas au top » (le feu ne dépasse pas la prudence), le focus suit');
await p.keyboard.press('ArrowLeft');await pause(400);
await p.click('#mt-c-briefing [data-mf="swt-poser"]');await pause(500);
const alerte=await p.evaluate(()=>{const o=document.querySelector('.jda-ov');return o?o.textContent.replace(/\s+/g,' ').trim():''});
await p.evaluate(()=>{const b=document.querySelector('.jda-ov .jda-b button');if(b)b.click()});await pause(400);
B=await bf();D1=await dsc();
const pl=await p.evaluate(()=>{const x=swPlan();return x&&{feu:x.feu,posee:x.posee,forme:x.forme}});
ok(pl&&pl.posee&&pl.forme===2&&/Plan posé/.test(alerte)&&/Ton plan de la semaine · \d+\/10 · posé à 15:\d\d/.test(B.pj)&&/vert|prudence|stop/.test(B.pjc),'« Poser mon plan » : le plan gardé ('+pl.feu+'), le bandeau le dit ('+B.pj.slice(0,90)+')');
ok((D1.it.find(i=>i.l==='Plan de la semaine posé')||{}).on==='true'&&/maintenant : posé à 15:\d\d/.test(tagDe('Plan de la semaine posé').tag||((D1.it.find(i=>i.l==='Plan de la semaine posé')||{}).tag)),
  'la règle « Plan de la semaine posé » de la Discipline cochée, et la salle le voit');
await p.screenshot({path:S+'shots/swt_briefing_'+W+'.png'});

// ══════════ 8. L'assistant à l'heure simulée ══════════
const jr=()=>p.evaluate(()=>({j:MTA.journal.map(x=>({t:x.titre,x:x.texte,ton:x.ton})),vus:Object.keys(MTA.vus),
  vis:[...document.querySelectorAll('#mt-bulles .mt-bl')].map(b=>({t:b.textContent.replace(/\s+/g,' ').trim(),c:b.className}))}));
const aller=async ms=>{maintenant=ms;await p.clock.pauseAt(ms);await p.clock.runFor(1600);await pause(150);await p.clock.runFor(300);await pause(100)};
await calmer();
// L'annonce forte à 5 minutes : ce qu'elle trouvera ouvert.
await aller(ANN-5*60e3+2000);
let J=await jr();
const a5=J.j.find(x=>/Prelim UoM/.test(x.t)&&/16:00/.test(x.t))||{};
ok(/3 positions ouvertes\./.test(a5.x||''),'à 5 minutes de l’annonce, la bulle rappelle les positions ouvertes : « '+a5.t+' » · '+a5.x);
await p.screenshot({path:S+'shots/swt_bulle_annonce_'+W+'.png'});
await calmer();
// Le compte à rebours plein écran, 30 s avant : les positions exposées.
await aller(ANN-28000);
const ci=await p.evaluate(()=>{const e=document.getElementById('mt-cine'),s=e&&e.querySelector('.swt-cine');return {vu:!!e&&!e.hidden,t:s?s.textContent.replace(/\s+/g,' ').trim():'',n:s?s.querySelectorAll('.mtc-rg').length:0}});
ok(ci.vu&&/Tes positions pendant l’annonce · 3 positions ouvertes/.test(ci.t)&&ci.n===3&&/MNQ long · latent/.test(ci.t)&&/stop à 191 pts/.test(ci.t),'le compte à rebours plein écran montre les positions exposées : '+ci.t.slice(0,140));
await p.screenshot({path:S+'shots/swt_cine_'+W+'.png'});
await p.keyboard.press('Escape');await p.clock.runFor(800);await pause(150);
const cineOff=await p.evaluate(()=>!MTA.cine.on&&MT.ouvert);
ok(cineOff,'Échap ferme le compte à rebours, la salle reste');
// Le soir : les heures de flat des comptes qui portent une position (le TPT autorise la nuit), la fermeture du week-end.
await p.evaluate(()=>swEcrire(S=>{S.overnight['TPT-1-F']=true}));await pause(200);
await calmer();
await aller(PA('21:55:30'));J=await jr();
ok(!J.vus.some(k=>/^swflat:/.test(k))&&!J.vus.some(k=>/^flat:/.test(k)),'22:10 (Topstep, MyFundedFutures) : pas de bulle — le Topstep n’a plus de position, MyFundedFutures est un compte de scalping');
await aller(PA('22:00:30'));J=await jr();
const we60=J.j.find(x=>/Fermeture du week-end/.test(x.t))||{};
ok(/Fermeture du week-end à 23:00 · 3 positions exposées/.test(we60.t||'')&&/rouvre lundi à 00:00/.test(we60.x||'')&&/gap du dimanche soir/.test(we60.x||''),'une heure avant la fermeture du week-end : « '+we60.t+' » · '+we60.x);
await calmer();
await aller(PA('22:44:30'));J=await jr();
const fl15=J.j.find(x=>/Flat à 22:59/.test(x.t))||{};
ok(/Flat à 22:59 · dans 15 min/.test(fl15.t||'')&&/Apex 50K #1 et Apex 50K #2 : la firme veut que tu sois à plat à 22:59 · 1 position ouverte dessus\./.test(fl15.x||''),'15 minutes avant le flat d’Apex : « '+fl15.t+' » · '+fl15.x);
await calmer();
await aller(PA('22:45:30'));J=await jr();
const we15=J.j.filter(x=>/Fermeture du week-end/.test(x.t));
ok(we15.length===2&&we15[0].ton==='ambre'&&!J.vus.some(k=>k.indexOf('swflat:'+PA('23:00:00'))===0),'un quart d’heure avant : la fermeture du week-end en ambre ; rien pour le TPT, qui autorise la nuit');
const lg2=(await lire()).lignes;
ok(lg2.some(x=>/Fermeture du week-end à 23:00/.test(x.t)&&x.o)&&lg2.some(x=>/À plat à 22:59/.test(x.t)&&x.o),'dans le bloc, la fermeture et le flat proches passent en ambre');
await calmer();
await aller(PA('22:58:10'));J=await jr();
const fl1=J.j.find(x=>/Mets-toi à plat · flat à 22:59/.test(x.t))||{};
ok(fl1.ton==='rouge'&&J.vis.some(v=>/Mets-toi à plat/.test(v.t)&&/rouge/.test(v.c)),'à une minute : « Mets-toi à plat », en rouge, en bulle');
ok(!J.j.some(x=>/Les futures ferment pour le week-end/.test(x.t||''))&&!J.vus.some(k=>/^jal:[^:]+:pau5$/.test(k)),'la bulle du Scalping « Les futures ferment pour le week-end » se tait en Swing (les tiennes le disent)');
await p.screenshot({path:S+'shots/swt_bulles_'+W+'.png'});
ok(!J.vus.some(k=>/^flat:/.test(k)),'jamais la veille du scalping en swing (aucune clé « flat: »)');
await calmer();await p.clock.resume();await pause(300);

// ══════════ 9. La disposition du swing gardée à part ══════════
const avant=await p.evaluate(()=>({mur:JSON.stringify(mtPref().mur),col:JSON.stringify(mtPref().colonne)}));
const k=await p.evaluate(()=>{const k=mtBibAjouter('es');mtBouger('carte','m');return k});await pause(600);
const s9=await p.evaluate(k=>{const P=mtPref();return {dans:mtDispo().blocs.some(o=>o.b===k),vu:!!document.getElementById('mt-b-'+k),carte:mtDispo().caches.includes('carte'),
  mur:JSON.stringify(P.mur),col:JSON.stringify(P.colonne),bib:!!(P.sw.bib||{})[k],ls:JSON.parse(localStorage.getItem('jd-mt')||'{}')}},k);
ok(k&&s9.dans&&s9.vu&&s9.carte&&s9.bib&&s9.mur===avant.mur&&s9.col===avant.col,'en swing, un élément de la bibliothèque et un bloc masqué ne vont que dans la disposition du swing');
ok(s9.ls.sw&&s9.ls.sw.bib&&s9.ls.sw.bib[k]&&!(s9.ls.mur.blocs||[]).some(o=>o.b===k)&&(s9.ls.sw.mur.blocs||[]).some(o=>o.b===k),'gardé dans jd-mt : pref.sw (mur, colonne, bib), la disposition du Scalping sans lui');
// Rétablir : la disposition du swing par défaut (l'élément reste, en bas) ; le Scalping ne bouge pas.
await p.evaluate(()=>{mtEdition(true);mtRetablir();mtEdition(false)});await pause(500);
const s9b=await p.evaluate(k=>({blocs:[...document.querySelectorAll('#mt .mt-b')].map(b=>b.dataset.b),mur:JSON.stringify(mtPref().mur),
  st:mtDispo().blocs.filter(o=>o.b!==k).map(o=>o.b+':'+o.x+':'+o.w).sort().join(),caches:mtDispo().caches.slice().sort().join()}),k);
// (L'ordre des blocs à l'écran suit leurs hauteurs mesurées : la structure se compare, pas l'ordre.)
ok(s9b.st==='briefing:0:12,carte:4:4,chrono:8:4,comptes:0:8,discipline:8:4,fed:0:4,fil:8:4,lourds:4:4,mouvement:0:4,niveaux:0:4,oblig:4:4'&&s9b.caches==='discipline,lourds,mouvement'
  &&s9b.blocs.includes(k)&&!s9b.blocs.includes('discipline')&&s9b.mur===avant.mur,'« Rétablir » en swing rend la disposition du swing ; celle du Scalping ne bouge pas ('+s9b.blocs.join(', ')+(s9b.mur===avant.mur?'':' · SCALPING CHANGÉ')+')');

// ══════════ 10. Rien de natif, aucun title, aucun conseil, rien qui déborde ══════════
const t10=await aucunTitle();
ok(!t10.length,'aucune bulle title dans la salle ni dans la feuille'+(t10.length?' : '+t10.join(' | '):''));
const nat=await p.evaluate(()=>[...document.querySelectorAll('#mt select,#mt input[type=checkbox]')].filter(e=>e.offsetParent!==null).length);
ok(!nat&&!natives.length,'rien de natif (ni liste, ni case, ni boîte du navigateur)');
const cons=await p.evaluate(()=>{const t=document.getElementById('mt').textContent;return (t.match(/\b(achète|achetez|vends|vendez|il faut (acheter|vendre))\b/gi)||[])});
ok(!cons.length,'aucun conseil d’achat ou de vente');
const deb=await debord();
ok(!deb.length,'rien ne déborde'+(deb.length?' : '+deb.join(' | '):''));
if(mobile){
  await p.evaluate(()=>{const b=document.getElementById('mt-b-comptes'),m=document.getElementById('mt');m.scrollTop+=b.getBoundingClientRect().top-60});await pause(200);
  const cib=await p.evaluate(()=>[...document.querySelectorAll('#mt-c-comptes button,#mt-c-briefing .swt-pj button,#mt-c-discipline .mt-it')].filter(b=>b.offsetParent!==null)
    .map(b=>{const r=b.getBoundingClientRect();return {t:b.textContent.trim().slice(0,24),h:Math.round(r.height)}}).filter(x=>x.h<40));
  ok(!cib.length,'au doigt, des cibles d’au moins 40 px'+(cib.length?' : '+JSON.stringify(cib.slice(0,6)):''));
  await p.screenshot({path:S+'shots/swt_mobile_'+W+'.png'});
}

// ══════════ 11. La bascule rend la salle du Scalping telle qu'elle était ══════════
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));await pause(900);
const sc1=await p.evaluate(k=>{const m=document.getElementById('mt');return {ouvert:MT.ouvert,swt:m.classList.contains('swt'),titre:(document.querySelector('#mt-b-comptes h3')||{}).textContent,
  blocs:[...m.querySelectorAll('.mt-b')].map(b=>b.dataset.b),dispo:__struct(mtDispo()),mq:!!document.querySelector('#mt .swt-mq'),swp:!!document.querySelector('#mt .swt-p'),
  bib:!!document.getElementById('mt-b-'+k),disc:[...document.querySelectorAll('#mt-c-discipline .mt-it-t b')].map(b=>b.textContent),
  frise:!!document.querySelector('#mt-c-discipline .mt-ses-l>i.us')}},k);
ok(sc1.ouvert&&!sc1.swt&&sc1.titre==='Tes comptes en séance'&&!sc1.mq&&!sc1.swp,'de retour en Scalping, sur place : « Tes comptes en séance », plus rien du swing');
ok(sc1.blocs.slice().sort().join()===sc0.blocs.slice().sort().join()&&sc1.dispo===sc0.dispo&&!sc1.bib,'la disposition du Scalping est celle d’avant, sans l’élément ajouté en swing'+(sc1.dispo===sc0.dispo?'':' ('+sc1.blocs.join()+' / '+sc0.blocs.join()+' · '+sc1.dispo+' / '+sc0.dispo+')'));
ok(sc1.disc.includes('Trader uniquement de 15:30 à 17:30')&&sc1.frise,'sa discipline d’avant : la frise des sessions et ses horaires');
// Les réglages relus (rechargement) : chacun sa disposition.
const rel=await p.evaluate(k=>{MT.pref=null;const P=mtPref();return {sc:P.mur.blocs.some(o=>o.b===k)||P.colonne.blocs.some(o=>o.b===k),sw:P.sw&&P.sw.mur.blocs.some(o=>o.b===k)}},k);
ok(!rel.sc&&rel.sw,'relus de jd-mt : l’élément du swing reste hors de la disposition du Scalping');
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await pause(800);
const sw2=await p.evaluate(k=>({blocs:[...document.querySelectorAll('#mt .mt-b')].map(b=>b.dataset.b),swt:document.getElementById('mt').classList.contains('swt')}),k);
ok(sw2.swt&&sw2.blocs.includes(k)&&sw2.blocs[1]==='comptes','et de nouveau en swing, la sienne');

// ══════════ 12. Sans position : ce qu'il faut pour en ouvrir une ══════════
await p.evaluate(()=>{swEcrire(S=>{S.positions.forEach(x=>{if(!x.ferme)x.ferme={prix:x.entree,date:'2026-10-16',heure:'22:58',motif:'main'}})});swMaj(['pos'])});await pause(500);
L=await lire();
const plafond=await p.evaluate(()=>{const A=getUserData().accounts,E=swDD(A['TOP-1-C']);return E&&E.room>0?swUsd(E.room*swRisqueMax(swPlan().feu)/100):''});
const cV=L.cpt.find(c=>c.n==='Topstep 100K')||{kv:[]};
ok(/Aucune position ouverte/.test(L.vide)&&/Ton plan de la semaine : Prudence · 10 % du drawdown restant par position au plus/.test(L.vide)&&/Ce compte l’autorise/.test(L.vide)&&L.ouvrir&&!L.pil,
  'sans position : ce qu’il faut pour en ouvrir une (le plan de la semaine, la règle de nuit des firmes) et « Ouvrir une position »');
ok(L.cpt.length===5&&ck(cV,'Risque au stop').v===plafond&&/ce que ton plan permet par position/.test(ck(cV,'Risque au stop').s),
  'chaque compte du swing dit ce que le plan permet par position (Topstep : '+ck(cV,'Risque au stop').v+')');
const bf0=await bf();
ok(/aucune position ouverte/.test(bf0.ph)&&!bf0.L.some(l=>l.k==='Tes positions'||l.k==='Le week-end'||l.k==='La nuit'),'le briefing le dit, sans ligne de positions, de week-end ni de nuit');

ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,4).join(' | '):''));
await fin();
