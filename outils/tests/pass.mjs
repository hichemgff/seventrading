// Le Pass de la Communauté (outils/communaute/pass*.js ; 23 octobre 2026, « gamifier l'espace communauté comme l'a fait
// Lucid avec Prop Pass » ; mythologie × trading × futur depuis le 30 octobre 2026, le design d'avant) : l'alpha de la saison
// lu dans les données (recalculé à part), le niveau et la ligue, la piste et la voie d'Ariane, réclamer et « Tout réclamer »,
// les défis, les coffres (Hermès, Ploutos, Midas, Minotaure) et leur ouverture, la Néo-Agora, le trésor (porter, retirer,
// vendre), les succès (jamais d'alpha), le Grand Livre (et les anciens libellés traduits), la capsule de la barre, la
// notification d'un niveau, la carte de trader (l'image 1080 × 1350), ce que portent les autres (le Fil, un profil), le
// Classement de l'alpha (podium, ligues,
// ta place, aucun montant), le clavier, le mouvement réduit, rien de natif ni qui déborde.
// Depuis le 31 octobre 2026 (le Pass inspiré du Prop Pass de Lucid, lot 1) : la saison en grand — « encore N jours » et la date
// de fin, jamais un compte à rebours ; la voie d'Ariane ouverte ; la piste en grand (colonnes de 196 px, l'épine, « 1 848 α ») ;
// la récolte d'alpha ; la barre collante sous la barre de la Communauté (le bug des onglets) et ta plaque de trader ; les
// fondations (l'état v2 et ses objets de départ, psSai, psPossede, psSauverVite, psAlphaEntre, psPublic / psLirePublic vérifiés).
// Lot 5 (« 4 bis ») : les travaux de la saison et le treizième, « Le Défieur », les insignes du Classement de l'alpha, la fin de saison
// forcée (rien ne se perd) et sa feuille « La saison 1 se referme ».
//   node pass.mjs [largeur hauteur]   (1440 900 ; aussi 390 844 ; JD_CLAIR=1 : en clair ; JD_SANS3D=1 : le coffre s'ouvre sans la 3D)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {passDemo} from './passdemo.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,b,errs,fin}=await ouvrir(9010+(W%11),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=(n,full)=>p.screenshot({path:S+'shots/pass_'+n+'_'+W+'.png',fullPage:!!full});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);await communaute(p,{dm:true});await passDemo(p);
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();});
await p.waitForTimeout(2800);
// Ce qui sort de l'écran, hors de ce qui défile exprès (la piste, les onglets, un sélecteur qui défile).
const deborde=async(sel)=>p.evaluate(sel=>{const W=document.documentElement.clientWidth;
  // un décor coupé par son cadre (le mot géant du pupitre, overflow:hidden) ne sort pas de l'écran
  const coupe=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a).overflowX;if(o==='hidden'||o==='clip'){const r=a.getBoundingClientRect();return r.left>=-1&&r.right<=W+1}}return false};
  return [...document.querySelectorAll(sel)].filter(e=>{if(e.closest('#ps-piste,.ps-tabs,.ps-seg'))return false;const r=e.getBoundingClientRect();return r.width>0&&(r.right>W+1||r.left<-1)&&!coupe(e)}).slice(0,6).map(e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)+'').join(' | ')},sel);
const controle=async(nom)=>{
  const R=await p.evaluate(()=>({t:document.querySelectorAll('#ps [title],#ps-ouv [title],#soc-host [title]').length,
    hx:document.documentElement.scrollWidth-document.documentElement.clientWidth,
    nat:document.querySelectorAll('#ps select,#ps input[type=checkbox]:not([hidden])').length}));
  ok(R.t===0&&R.nat===0,nom+' : aucune bulle title, rien de natif');
  ok(R.hx<=1,nom+' : pas de défilement horizontal ('+R.hx+')');
  const d=await deborde('#ps *');ok(!d,nom+' : rien ne sort de l’écran'+(d?' ('+d+')':''));
};

/* ── 1. L'entrée : la capsule de la barre, l'onglet ── */
let R=await p.evaluate(()=>{const c=document.getElementById('cmx-b-pass'), t=document.querySelector('#cm-tabs button[data-t="pass"]');
  return {chip:!!c,chipLab:c&&c.getAttribute('aria-label'),chipTxt:c&&c.textContent,tab:!!t,tabLab:t&&t.getAttribute('aria-label'),rec:psAReclamer().n}});
ok(R.tab,'l’onglet « Le Pass » est dans les rubriques de la Communauté');
if(!mobile)ok(R.chip&&/niveau 11, ligue Argent, 200 deltas, \d+ récompenses à réclamer/.test(R.chipLab||''),'la capsule de la barre : ton niveau et tes deltas ('+R.chipLab+')');
ok(new RegExp(R.rec+' récompenses à réclamer').test(R.tabLab||''),'l’onglet dit ce qui attend ('+R.tabLab+')');
if(!mobile){await p.click('#cmx-b-pass');}else{await p.evaluate(()=>psOuvrir())}
await p.waitForTimeout(1600);
R=await p.evaluate(()=>({o:soc.onglet,ps:!!document.getElementById('ps'),onglet:PSU.onglet}));
ok(R.o==='pass'&&R.ps&&R.onglet==='saison','la capsule ouvre le Pass, sur la saison');

/* ── 2. L'alpha de la saison, lu dans les données (recalculé à part) ── */
// octobre (jours de bourse du 1er au 22) : 16 bilans de Discipline × 40, 13 journées parfaites × 30 (les 5, 15 et 20 ne
// le sont pas), 8 équations posées × 30, 5 séances notées et commentées × 30, un challenge validé le 15 × 250, la visite
// d'aujourd'hui 20 → 1 690 ; niveau 11 (1 640 ≤ 1 690 < 1 848), ligue Argent.
R=await p.evaluate(()=>{const C=psCalc();return {g:C.g,n:C.N.n,l:C.L.id,fils:C.fils,dr:C.P.dr,S:C.S.id,de:C.S.de,
  h2:document.querySelector('#ps .ps-niv-t h2').textContent,xp:document.querySelector('#ps .ps-xp-p').getAttribute('aria-valuenow'),
  lg:document.querySelector('#ps .ps-lg').textContent,ks:[...document.querySelectorAll('#ps .ps-k b')].map(x=>x.textContent)}});
ok(R.S==='S1'&&R.de==='2026-10-01'&&await p.evaluate(()=>psSaison().nom==='Le Labyrinthe quantique'),'la saison 1, « Le Labyrinthe quantique », a commencé le 1er octobre');
ok(R.g===1690,'l’alpha de la saison : 1 690 ('+R.g+')');
ok(R.n===11&&R.l==='argent'&&/Niveau 11/.test(R.h2),'niveau 11, ligue Argent');
ok(/Ligue Argent · ligue Or au niveau 25/.test(R.lg),'la ligue et la suivante ('+R.lg+')');
ok(+R.xp===Math.round((1690-1640)/(1848-1640)*100),'la barre vers le niveau 12 ('+R.xp+' %)');
ok(R.fils===16&&R.dr===200,'16 fils d’Ariane, 200 deltas de bienvenue');
// La saison en grand (31 octobre 2026) : « encore N jours » et la date de fin — jamais un compte à rebours ; la voie d'Ariane
// ouverte jusqu'au niveau que tes bilans permettent ; « Tout réclamer » dit que rien ne se perd.
R=await p.evaluate(()=>{const t=document.querySelector('#ps .ps-sur-s time'), a=document.querySelector('#ps .ps-ar'), b=document.querySelector('#ps .ps-rec .ps-or');
  return {t:t&&t.textContent,dt:t&&t.getAttribute('datetime'),ar:a&&a.querySelector('span').textContent,tip:a&&a.getAttribute('data-tip'),sr:a&&a.textContent,
    jq:[0,1,3,5,16,59,60,200].map(psArianeJusqua),z:psArianeHTML({fils:0}),c:psArianeHTML({fils:60}),bt:b&&b.getAttribute('data-tip')}});
ok(new RegExp('^encore '+await p.evaluate(()=>psJoursRestants())+' jours · jusqu’au 31 janvier 2027$').test(R.t||'')&&R.dt==='2027-01-31','la saison : « '+R.t+' » (la date de fin)');
await p.waitForTimeout(1200);
ok(await p.evaluate(t=>document.querySelector('#ps .ps-sur-s time').textContent===t&&!/\d\s*(s|min|h)\b/.test(t),R.t),'pas de compte à rebours : le texte ne bouge pas, ni heures ni secondes');
ok(R.ar==='Voie d’Ariane ouverte jusqu’au niveau 26'&&R.tip==='Tes bilans de Discipline ouvrent la voie d’Ariane : 3 bilans pour 5 niveaux'&&/3 bilans pour 5 niveaux/.test(R.sr),'« '+R.ar+' » (16 fils), sa bulle, lue par un lecteur d’écran');
ok(R.jq.join(',')==='0,1,5,8,26,98,100,100','la voie d’Ariane ouverte : 0, 1, 3, 5, 16, 59, 60, 200 fils → '+R.jq.join(', '));
ok(/s’ouvre au premier bilan de Discipline/.test(R.z)&&/ouverte jusqu’au bout/.test(R.c),'sans bilan, « s’ouvre au premier bilan » ; à 60 fils, « jusqu’au bout »');
ok(/^Rien ne se perd : ce que tu n’as pas réclamé t’est remis à la fin de la saison$/.test(R.bt||''),'« Tout réclamer » : rien ne se perd (sa bulle)');
await shot('saison');
await controle('la saison');

/* ── 3. La piste ── */
R=await p.evaluate(()=>{const cols=[...document.querySelectorAll('#ps-piste .ps-col')];
  return {n:cols.length,ici:(document.querySelector('#ps-piste .ps-col.ici')||{}).dataset.n,passe:cols.filter(c=>c.classList.contains('passe')).length,
    pret:document.querySelectorAll('#ps-piste .ps-rc.e-pret').length,verrou:document.querySelectorAll('#ps-piste .ps-rc.e-verrou').length,
    b12:(document.querySelector('#ps-piste .ps-col[data-n="12"] .ps-rc.b')||{}).className}});
ok(R.n===100&&R.ici==='11'&&R.passe===10,'100 niveaux, tu es au 11 ('+R.ici+')');
ok(R.pret===22,'22 récompenses de la piste à réclamer (11 niveaux, deux voies)');
const dr0=await p.evaluate(()=>psCalc().P.dr);
const r1=await p.evaluate(()=>psRecompense(1,'a'));
await p.evaluate(()=>document.querySelector('#ps-piste .ps-col[data-n="1"] .ps-rc.a .ps-recl').scrollIntoView({block:'nearest',inline:'nearest'}));
await p.click('#ps-piste .ps-col[data-n="1"] .ps-rc.a .ps-recl');await p.waitForTimeout(600);
R=await p.evaluate(()=>({dr:psCalc().P.dr,co:psCalc().P.co,etat:document.querySelector('#ps-piste .ps-col[data-n="1"] .ps-rc.a').className,
  toast:(document.querySelector('#ps-toast.on')||{}).textContent,foc:document.activeElement&&document.activeElement.className}));
ok((r1.dr&&R.dr===dr0+r1.dr)||(r1.co&&R.co[r1.co]>=1),'réclamer le niveau 1 donne sa récompense ('+JSON.stringify(r1)+')');
ok(/e-fait/.test(R.etat)&&/Niveau 1/.test(R.toast||''),'la case passe à « Réclamé », un message le dit');
ok(/ps-recl/.test(R.foc||''),'le focus passe à la récompense suivante');
// le clavier sur la piste
await p.focus('#ps-piste');
const sl0=await p.evaluate(()=>document.getElementById('ps-piste').scrollLeft);
await p.keyboard.press('End');await p.waitForTimeout(700);
const sl1=await p.evaluate(()=>document.getElementById('ps-piste').scrollLeft);
await p.keyboard.press('Home');await p.waitForTimeout(700);
const sl2=await p.evaluate(()=>document.getElementById('ps-piste').scrollLeft);
ok(sl1>sl0&&sl2<sl1,'Fin et Début font défiler la piste ('+Math.round(sl0)+' → '+Math.round(sl1)+' → '+Math.round(sl2)+')');
// La piste en grand (31 octobre 2026, à la manière du Prop Pass de Lucid) : des colonnes de 196 px (148 au téléphone), la voie du
// trader en haut, l'épine au milieu (le nœud, la ligne, l'alpha demandé), la voie d'Ariane en bas ; les étiquettes alignées.
await p.evaluate(()=>psPisteCaler(true));await p.waitForTimeout(200);
R=await p.evaluate(()=>{const c=n=>document.querySelector('#ps-piste .ps-col[data-n="'+n+'"]'), r=e=>e?e.getBoundingClientRect():{};
  const c12=c(12), a=r(c12.querySelector('.ps-rc.a')), ep=r(c12.querySelector('.ps-ep')), b=r(c12.querySelector('.ps-rc.b')), nd=r(c12.querySelector('.ps-nd'));
  const la=document.querySelector('#ps .ps-pl-v.a'), lb=document.querySelector('#ps .ps-pl-v.b'), vis=e=>!!e&&e.getClientRects().length>0;
  const ligne=getComputedStyle(c12.querySelector('.ps-ep'),'::before');
  return {w:Math.round(r(c12).width),ordre:a.bottom<=ep.top+1&&ep.bottom<=b.top+1,centre:Math.abs((nd.top+nd.bottom)/2-(ep.top+ep.height/2))<=2,
    seuil:(c12.querySelector('.ps-nd-s')||{}).textContent,sr:(c12.querySelector('.ps-ep .cm-sr')||{}).textContent,
    seuils:[...document.querySelectorAll('#ps-piste .ps-col')].filter(x=>x.querySelector('.ps-nd-s')).map(x=>+x.dataset.n),
    ici:Math.round(r(c(11).querySelector('.ps-nd')).width),passe:!!c(10).querySelector('.ps-nd svg'),lc:[c(9).className,c(10).className,c(30).className,c(50).className,c(70).className,c(90).className].map(s=>(s.match(/l-(\w+)/)||[])[1]).join(','),
    ligne:ligne.backgroundColor,ap:Math.round(r(c12.querySelector('.ps-rc.a .ps-rc-ap')).height),apb:Math.round(r(c12.querySelector('.ps-rc.b .ps-rc-ap')).height),
    k:[1,2,10,12].map(n=>c(n).querySelector('.ps-rc.a .ps-rc-k').textContent).join(','),kb:c(20).querySelector('.ps-rc.b .ps-rc-k').textContent,
    alA:vis(la)?Math.abs(r(la).top-a.top)<=1&&Math.abs(r(la).bottom-a.bottom)<=1:null,alB:vis(lb)?Math.abs(r(lb).top-b.top)<=1&&Math.abs(r(lb).bottom-b.bottom)<=1:null,
    visuel:/ps-co ps-co-bronze/.test(psCoffreVisuel('bronze','m'))&&!!c(12).querySelector('.ps-rc.a .ps-co.ps-co-bronze')}});
ok(R.w===(mobile?148:196),'des colonnes de '+R.w+' px');
ok(R.ordre&&R.centre,'la voie du trader en haut, l’épine au milieu (le nœud sur la ligne), la voie d’Ariane en bas');
ok(/^1\s848\sα$/.test(R.seuil||'')&&/^1\s848 alpha de la saison pour le niveau 12$/.test(R.sr||''),'sous le niveau 12, « '+R.seuil+' » (et pour un lecteur d’écran : « '+R.sr+' »)');
ok(R.seuils.length===89&&R.seuils[0]===12&&R.seuils.indexOf(11)<0,'un seuil sous chaque niveau à venir, pas sous ceux atteints ('+R.seuils.length+')');
ok(R.ici===40&&R.passe,'le niveau atteint : un anneau de 40 px ; ceux d’avant, cochés');
ok(R.lc==='bronze,argent,or,platine,diamant,minotaure','chaque niveau à la couleur de sa ligue (9, 10, 30, 50, 70, 90 : '+R.lc+')');
ok(R.ap===(mobile?80:104)&&R.apb===(mobile?62:76),'les aperçus en grand : '+R.ap+' px sur la voie du trader, '+R.apb+' px sur celle d’Ariane');
ok(R.k==='Coffre,Deltas,Cadre,Coffre'&&R.kb==='Coffre','le genre de chaque récompense ('+R.k+' · '+R.kb+')');
ok(mobile?(R.alA===null&&R.alB===null):(R.alA&&R.alB),mobile?'au téléphone, les étiquettes des voies laissent leur place':'les étiquettes des deux voies alignées sur leurs cartes');
ok(R.visuel,'le visuel d’un coffre passe par psCoffreVisuel (le dessin d’aujourd’hui)');
// La récolte d'alpha (l'« Aura Farm » de Lucid) : les trois défis du jour, puis deux premiers pas qui restent.
R=await p.evaluate(()=>{const L=[...document.querySelectorAll('#ps .ps-sec-rk .ps-rk')], D=psDefis();
  return {n:L.length,t:L.map(x=>x.querySelector('.ps-rk-t b').textContent),j:D.jour.map(e=>e.x.t),pp:D.pp.filter(e=>!e.pris).map(e=>e.x.t),
    st:L.map(x=>x.querySelector('.ps-rk-t em').textContent),gestes:L.map(x=>(x.querySelector('.ps-recl,.ps-lien')||{}).textContent||''),
    rond:L.filter(x=>x.classList.contains('fait')).every(x=>!!x.querySelector('.ps-rk-o svg')),pied:!!document.querySelector('#ps .ps-rk-pied .ps-lien'),
    note:(document.querySelector('#ps .ps-rk-note')||{}).textContent}});
ok(R.n>=3&&R.n<=5&&R.t.slice(0,3).join('|')===R.j.join('|'),'ta récolte d’alpha : les trois défis du jour ('+R.t.slice(0,3).join(' · ')+')');
ok(R.t.slice(3).every(t=>R.pp.indexOf(t)>=0)&&R.n-3<=2,'puis deux premiers pas qui restent ('+R.t.slice(3).join(' · ')+')');
ok(R.st.every(s=>/^(Fait · ajouté à ton alpha|Fait · à réclamer|À faire|\d+ \/ \d+)$/.test(s))&&R.gestes.every(g=>/^(Réclamer|Y aller|)$/.test(g.trim())),'chaque ligne dit où elle en est et son geste ('+R.st.join(' · ')+')');
ok(R.rond&&R.pied&&/compte quand tu ouvres l’app/.test(R.note||''),'le rond coché d’un défi fait, « Tous les défis », la note');
const rk=await p.evaluate(()=>{const b=document.querySelector('#ps .ps-rk-l .ps-recl');if(!b)return null;const li=b.closest('.ps-rk');return {t:li.querySelector('.ps-rk-t b').textContent,dr:psCalc().P.dr}});
if(rk){await p.click('#ps .ps-rk-l .ps-recl');await p.waitForTimeout(500);
  R=await p.evaluate(t=>({dr:psCalc().P.dr,foc:!!(document.activeElement&&document.activeElement.closest('.ps-sec-rk')),
    pp:PS_PP.some(x=>x.t===t),reste:[...document.querySelectorAll('#ps .ps-rk-t b')].some(x=>x.textContent===t),toast:(document.querySelector('#ps-toast.on')||{}).textContent}),rk.t);
  ok(R.dr>rk.dr&&R.foc&&/Premier pas|Défi relevé/.test(R.toast||''),'réclamer depuis la récolte : la récompense arrive, le focus reste dans la récolte ('+rk.t+')');
  if(R.pp)ok(!R.reste,'un premier pas réclamé laisse sa place au suivant');}
await p.click('#ps .ps-rk-pied .ps-lien');await p.waitForTimeout(400);
ok(await p.evaluate(()=>PSU.onglet==='defis'),'« Tous les défis » ouvre l’onglet des défis');
await p.click('#ps-t-saison');await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(600);
await shot('piste');

/* ── 3 bis. La barre collante : sous la barre de la Communauté, jamais dessous ; ta plaque de trader ── */
// Bug du 31 octobre 2026 : en plein écran, les onglets collants passaient sous la barre de la Communauté.
R=await p.evaluate(()=>({h:document.getElementById('ps-plq').hidden,colle:document.getElementById('ps').classList.contains('colle'),inert:document.getElementById('ps-plq').hasAttribute('inert')}));
ok(R.h&&!R.colle&&R.inert,'en haut de la page, ta plaque est cachée (le pupitre est là)');
await p.evaluate(()=>window.scrollTo(0,900));await p.waitForTimeout(700);
const t900=await p.evaluate(()=>{const t=document.getElementById('ps-tabs').getBoundingClientRect(), e=document.elementFromPoint(t.left+t.width/2,t.top+t.height/2);
  return {dans:!!(e&&e.closest('#ps-tabs')),top:Math.round(t.top),bar:Math.round(document.getElementById('cmx-barre').getBoundingClientRect().bottom)}});
ok(t900.dans&&t900.top>=t900.bar,'après un défilement de 900 px, les onglets restent sous la barre de la Communauté (en haut à '+t900.top+' px, la barre finit à '+t900.bar+' px)');
// (au téléphone, le pupitre est plus long : on descend jusqu'à ce qu'il soit passé)
await p.evaluate(()=>{const s=document.getElementById('ps-salle');window.scrollTo(0,Math.max(900,Math.ceil(s.getBoundingClientRect().bottom+scrollY)+160))});await p.waitForTimeout(700);
R=await p.evaluate(()=>{const bar=document.getElementById('cmx-barre').getBoundingClientRect(), t=document.getElementById('ps-tabs').getBoundingClientRect(), q=document.getElementById('ps-plq'), qr=q.getBoundingClientRect();
  const dans=(r,sel)=>{const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!(e&&e.closest(sel))};
  const ors=[...document.querySelectorAll('#ps .ps-or')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.bottom>bar.bottom&&r.top<innerHeight&&getComputedStyle(b).visibility!=='hidden'});
  const enfants=[...q.children].filter(e=>e.getBoundingClientRect().width>0);
  return {cmx:Math.round(bar.bottom),tabs:Math.round(t.top),dansTabs:dans(t,'#ps-tabs'),plq:!q.hidden&&!q.hasAttribute('inert'),colle:document.getElementById('ps').classList.contains('colle'),
    pTop:Math.round(qr.top),pBas:Math.round(qr.bottom),pH:Math.round(qr.height),dansPlq:dans(qr,'#ps-plq'),ors:ors.length,orPlq:ors.length===1&&!!ors[0].closest('#ps-plq'),
    uneLigne:enfants.every(e=>{const r=e.getBoundingClientRect();return r.top>=qr.top-1&&r.bottom<=qr.bottom+1}),sw:q.scrollWidth-q.clientWidth,
    ps:(q.querySelector('.ps-plq-ps')||{}).textContent,psVis:!!q.querySelector('.ps-plq-ps')&&getComputedStyle(q.querySelector('.ps-plq-ps')).display!=='none',
    lv:(q.querySelector('.ps-plq-lv .cm-sr')||{}).textContent,xp:(q.querySelector('.ps-plq-xp')||{getAttribute(){}}).getAttribute('aria-label'),
    dr:(q.querySelector('.ps-plq-dr b')||{}).textContent,fin:q.querySelector('.ps-plq-fin')&&getComputedStyle(q.querySelector('.ps-plq-fin')).display!=='none'?q.querySelector('.ps-plq-fin').textContent:'',
    tout:(q.querySelector('#ps-plq-tout')||{getAttribute(){}}).getAttribute('aria-label'),toutW:Math.round(((q.querySelector('#ps-plq-tout')||{getBoundingClientRect(){return {}}}).getBoundingClientRect()).width||0),
    n:psAReclamer().n,g:psCalc().N.g,P:psCalc().P.dr}});
ok(R.dansTabs&&R.tabs>=R.cmx,'plus bas encore, les onglets restent sous la barre ('+R.tabs+' px)');
ok(R.plq&&R.colle&&R.dansPlq&&R.pTop>=R.cmx&&R.pBas<=R.tabs,'ta plaque paraît au-dessus des onglets, rien ne la recouvre ('+R.pTop+' → '+R.pBas+' px)');
ok(R.pH===(mobile?44:48)&&R.uneLigne&&R.sw<=0,'la plaque tient sur une ligne de '+R.pH+' px');
ok(R.ors===1&&R.orPlq,'une seule capsule d’or à l’écran : « Tout réclamer » de la plaque');
ok(new RegExp('^Tout réclamer : '+R.n+' récompenses$').test(R.tout||''),'« '+R.tout+' »');
ok(R.lv==='Niveau 11, ligue Argent'&&/^1\s690 alpha · niveau 12 dans 158$/.test(R.xp||''),'ton niveau, ta ligue, l’alpha vers le niveau suivant ('+R.xp+')');
ok(+String(R.dr).replace(/\s/g,'')===R.P,'tes deltas ('+R.dr+')');
if(mobile)ok(!R.psVis&&!R.fin&&R.toutW===40,'au téléphone : ni pseudo ni date, « Tout réclamer » en rond de 40 px');
else ok(R.psVis&&R.ps==='TomJedusor'&&/^Saison 1 · jusqu’au 31 janv\. 2027$/.test(R.fin),'ton pseudo et la fin de la saison (« '+R.fin+' », une date, jamais un décompte)');
await shot('colle');
await controle('la barre collante');
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(600);
R=await p.evaluate(()=>({h:document.getElementById('ps-plq').hidden,colle:document.getElementById('ps').classList.contains('colle'),y:scrollY,
  s:Math.round(document.getElementById('ps-salle').getBoundingClientRect().bottom)}));
ok(R.h&&!R.colle,'revenu en haut, la plaque s’en va (le pupitre est revenu)'+(R.h&&!R.colle?'':' '+JSON.stringify(R)));

/* ── 4. Tout réclamer ── */
// Les défis de la semaine sont tirés au sort chaque lundi : l'alpha attendu se lit dans les défis faits, pas encore pris.
const avant=await p.evaluate(()=>{const D=psDefis(), gd=[].concat(D.jour.map(e=>[e,PS_DEF_R.jour.g]),D.sem.map(e=>[e,PS_DEF_R.sem.g]),[[D.mois,PS_DEF_R.mois.g]])
  .reduce((t,[e,g])=>t+(e.fait&&!e.pris?g:0),0)+(psTravaux()||[]).reduce((t,e)=>t+(e.fait&&!e.pris?e.x.r.g||0:0),0);return {n:psAReclamer().n,g:psCalc().g,suc:psAReclamer().suc,gd}});
await p.click('#ps .ps-rec .ps-or');await p.waitForTimeout(800);
R=await p.evaluate(()=>({n:psAReclamer().n,g:psCalc().g,niv:psCalc().N.n,dr:psCalc().P.dr,co:psCalc().P.co,toast:(document.querySelector('#ps-toast.on')||{}).textContent}));
ok(R.n===0,'« Tout réclamer » : plus rien n’attend ('+avant.n+' réclamées)');
ok(R.g===avant.g+avant.gd,'les succès ne donnent pas d’alpha : seuls les défis (et les travaux) faits en donnent (+'+avant.gd+' → '+R.g+')');
ok(/réclamées/.test(R.toast||''),'un message résume ce qui est reçu');
const nCo=Object.values(R.co).reduce((a,b)=>a+b,0);
ok(nCo>0,'des coffres à ouvrir ('+JSON.stringify(R.co)+')');
await shot('tout');
// Les compteurs de la saison (psSai) suivent les défis réclamés : du jour, de la semaine, du mois, les semaines aux trois défis.
R=await p.evaluate(()=>{const C=psCalc(), D=psDefis(), s=psSai(C.P,C.S);
  return {s:Object.assign({},s,{tr:s.tr.length}),dj:D.jour.filter(e=>e.pris).length,ds:D.sem.filter(e=>e.pris).length,dm:D.mois.pris?1:0,sw:D.semToutPris?1:0,
    t:[C.P.tot.defJ||0,C.P.tot.defS||0,C.P.tot.defM||0]}});
ok(R.s.dj===R.dj&&R.s.ds===R.ds&&R.s.dm===R.dm&&R.s.sw===R.sw&&R.t[0]===R.dj&&R.t[1]===R.ds&&R.t[2]===R.dm,'les compteurs de la saison suivent les défis réclamés ('+JSON.stringify(R.s)+')');
// « Tout réclamer » de la plaque : le même geste ; quand la capsule s'en va, le focus reste dans la barre (l'onglet ouvert).
await p.evaluate(()=>{const C=psCalc(), r=psRecS(C.P,C.S);r.a=r.a.filter(n=>n!==1);PS.ver++;PS.memo=null;psMajVue()});
await p.evaluate(()=>{const s=document.getElementById('ps-salle');window.scrollTo(0,Math.max(900,Math.ceil(s.getBoundingClientRect().bottom+scrollY)+160))});await p.waitForTimeout(700);
R=await p.evaluate(()=>({n:psAReclamer().n,b:(document.getElementById('ps-plq-tout')||{getAttribute(){}}).getAttribute('aria-label')}));
ok(R.n===1&&R.b==='Tout réclamer : 1 récompense','une récompense de plus : la plaque le dit (« '+R.b+' »)');
await p.click('#ps-plq-tout');await p.waitForTimeout(700);
R=await p.evaluate(()=>({n:psAReclamer().n,cap:!!document.getElementById('ps-plq-tout'),foc:document.activeElement&&document.activeElement.id,o:PSU.onglet,toast:(document.querySelector('#ps-toast.on')||{}).textContent}));
ok(R.n===0&&!R.cap&&/réclamée/.test(R.toast||''),'« Tout réclamer » de la plaque : plus rien n’attend, la capsule s’en va');
ok(R.foc==='ps-t-'+R.o,'le focus reste dans la barre (l’onglet ouvert)');
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(400);

/* ── 4 bis. Le lot 5 (31 octobre 2026) : les travaux de la saison, « Le Défieur », les insignes du Classement de l'alpha, la fin
   de saison (rien ne se perd). L'état du Pass est gardé avant et rendu après : la suite du test ne voit rien de tout cela. ── */
await p.evaluate(()=>{window.__p5={pass:JSON.parse(JSON.stringify(getUserData().pass)),notifs:JSON.parse(JSON.stringify(getUserData().notifs||{})),sais:JSON.parse(JSON.stringify(PS_SAISONS)),dem:PS.dem}});
await p.click('#ps-t-defis');await p.waitForTimeout(700);
R=await p.evaluate(()=>{const L=psTravaux(), li=[...document.querySelectorAll('#ps .ps-sec-tr .ps-trv')];
  return {n:L.length,li:li.length,ids:li.map(x=>x.dataset.tr),h:(document.querySelector('#ps .ps-sec-tr h3')||{}).textContent,
    sous:(document.querySelector('#ps .ps-sec-tr .ps-sec-h p')||{}).textContent,ordre:[...document.querySelectorAll('#ps .ps-sec h3')].map(h=>h.textContent),
    vq:li.every((x,i)=>x.querySelector('.ps-df-p em').textContent.replace(/\s/g,'')===L[i].v+'/'+L[i].q),
    ob:psObjet('t-heracles'),src:psObjSource('t-heracles'),ag:[psAgora().une].concat(psAgora().items).indexOf('t-heracles')<0,
    marchand:(L.find(e=>e.x.id==='tr-marchand')||{}).v}});
ok(R.n===13&&R.li===13&&R.ids[12]==='tr-13'&&R.vq,'13 travaux : les douze, puis le treizième, chacun dit où il en est ('+R.li+' lignes)');
ok(R.h==='Les travaux de la saison'&&/^Douze travaux, comme Héraclès : ils comptent sur toute la saison Le Labyrinthe quantique\.$/.test(R.sous||''),'« Les travaux de la saison » et son sous-titre');
ok(R.ordre.indexOf('Les travaux de la saison')>0&&R.ordre.indexOf('Les travaux de la saison')===R.ordre.indexOf('Premiers pas')-1,'dans l’onglet Défis, juste avant les premiers pas');
ok(R.ob&&R.ob.t==='titre'&&R.ob.r==='mythique'&&R.ob.excl==='T13'&&R.src==='Le treizième travail de la saison'&&R.ag,'« Héraclès du Labyrinthe » : un titre Primordial, seulement par le treizième travail');
ok(R.marchand===0,'« Le marchand d’Hermès » attend le marché des traders (0 échange)');
await controle('les travaux');
// Un travail fait se réclame : L'Argonaute (15 coffres ouverts dans la saison) ; son alpha va à la saison.
const t0=await p.evaluate(()=>{const C=psCalc();psSai(C.P,C.S).co=15;PS.ver++;PS.memo=null;psOnglet('defis');const A=psAReclamer();return {g:psCalc().g,dr:psCalc().P.dr,n:A.n,tr:A.tr}});
R=await p.evaluate(()=>{const li=document.querySelector('#ps .ps-trv[data-tr="tr-argonaute"]');return {b:!!li.querySelector('.ps-recl'),fait:li.classList.contains('fait')}});
ok(R.b&&R.fait&&t0.tr===1,'un travail fait : « Réclamer » (compté avec les défis à réclamer : '+t0.tr+')');
await p.click('#ps .ps-trv[data-tr="tr-argonaute"] .ps-recl');await p.waitForTimeout(600);
R=await p.evaluate(()=>{const C=psCalc(), s=psSai(C.P,C.S);return {g:C.g,dr:C.P.dr,tr:s.tr.slice(),n:psAReclamer().tr,etat:(document.querySelector('#ps .ps-trv[data-tr="tr-argonaute"] .ps-cs')||{}).textContent,
  toast:(document.querySelector('#ps-toast.on')||{}).textContent,tx:psTxLib(C.P.tx[0]),foc:!!(document.activeElement&&document.activeElement.closest('#ps'))}});
ok(R.g===t0.g+600&&R.dr===t0.dr+300&&R.tr.indexOf('tr-argonaute')>=0,'réclamé : +600 alpha à la saison, +300 deltas ('+t0.g+' → '+R.g+')');
ok(/Réclamé/.test(R.etat||'')&&/Travail de la saison/.test(R.toast||'')&&R.tx==='Travail de la saison : L’Argonaute'&&R.n===0&&R.foc,'la ligne dit « Réclamé », un message et le Grand Livre aussi, le focus reste dans le Pass');
// Les douze faits : le treizième (le titre Primordial et 1 500 deltas) ; « Tout réclamer » reprend les travaux.
R=await p.evaluate(()=>{const C=psCalc(), P=C.P, s=psSai(P,C.S), j=psDec(C.S.de,2);
  P.j[j]=Object.assign({},P.j[j],{dsc:40,eq:30,dp:20,vis:60,pub:15,com:60,lk:200,nt:30});Object.assign(s,{co:15,mk:3,dj:60,sw:8});PS.ver++;PS.memo=null;
  const L=psTravaux();return {faits:L.filter(e=>e.fait).length,t13:L[12].fait&&!L[12].pris,a:psAReclamer().tr}});
ok(R.faits===13&&R.t13&&R.a===12,'les douze faits : le treizième travail est prêt ('+R.a+' travaux à réclamer)');
await p.evaluate(()=>psToutClic());await p.waitForTimeout(700);
R=await p.evaluate(()=>{const C=psCalc(), P=C.P, s=psSai(P,C.S);return {tr:s.tr.length,inv:P.inv['t-heracles']===1,reste:psTravaux().filter(e=>e.fait&&!e.pris).length,n:psAReclamer().n,
  li:document.querySelectorAll('#ps .ps-trv .ps-cs.fait').length}});
ok(R.tr===13&&R.inv&&R.reste===0&&R.n===0&&R.li===13,'« Tout réclamer » reprend les travaux : les treize réclamés, « Héraclès du Labyrinthe » dans ton trésor');
await shot('travaux',true);
// « Le Défieur » : le 15e succès (les défis du jour relevés à vie).
R=await p.evaluate(()=>{const L=psSucces(), d=L.find(e=>e.s.id==='defieur');return {n:L.length,t:d&&d.s.t,p:d&&d.s.p.join(','),v:d&&d.v,j:psCalc().P.tot.defJ||0}});
ok(R.n===15&&R.t==='Le Défieur'&&R.p==='10,50,150,400,1000'&&R.v===R.j,'15 succès : « Le Défieur » (les défis du jour relevés à vie : '+R.v+')');
// Les insignes : la semaine et le mois finis, d'après le Pass publié des autres (passdemo : wp, mp) et ton alpha ; une seule fois.
R=await p.evaluate(()=>{const C=psCalc(), P=C.P, lw=psDec(C.sem.k,-7), MA=psMoisAvant(C.jour.k), j1=psDec(lw,1), j2=psDec(MA.de,14);
  P.ins={};P.insVu={};
  // ton alpha : 3e de la semaine dernière (entre Marco.ES, 1 100, et SniperNQ, 780) et 3e du mois dernier (entre 4 800 et 2 900)
  P.j[j1]=Object.assign({},P.j[j1]);P.j[j1].b=(Number(P.j[j1].b)||0)+940-psAlphaEntre(lw,psDec(lw,6));
  P.j[j2]=Object.assign({},P.j[j2]);P.j[j2].b=(Number(P.j[j2].b)||0)+3500-psAlphaEntre(MA.de,MA.a);
  PS.ver++;PS.memo=null;PS.dem=true;
  const N0=notifEtat(getUserData()).liste.length, a=psInsignesVerifier(true), b=psInsignesVerifier(true), N=notifEtat(getUserData()).liste, x=N.filter(y=>y.t==='pass'&&y.quoi==='insigne').map(ntfContenu);
  return {a,b,lw,mk:MA.k,ins:Object.keys(P.ins),vu:P.insVu,n:N.length-N0,c:x,tx:P.tx.filter(t=>t.k==='insigne').map(psTxLib),pub:psPublic().ins,
    pal:[[1,3],[1,2],[2,6],[3,5],[9,20],[11,40],[0,50]].map(z=>psInsPalier(z[0],z[1])).join(','),nom:psInsNom('w1:2026-10-19')+' | '+psInsNom('m1:2026-10')+' | '+psInsNom('lg:or:S1')}});
ok(R.a.join(',')==='w3:'+R.lw+',m3:'+R.mk,'tes insignes : sur le podium de la semaine dernière et du mois dernier ('+R.a.join(', ')+')');
ok(R.b.length===0&&R.ins.length===2&&R.vu.w===R.lw&&R.vu.m===R.mk,'donnés une seule fois : le second passage ne donne rien');
ok(R.n===2&&R.c.length===2&&R.c.every(c=>c.t==='Insigne'&&/Pass/.test(c.b)&&c.a[0]==='pass'&&c.a[1]==='succes')&&R.c.some(c=>/Sur le podium de la semaine du /.test(c.b))&&R.c.some(c=>/Sur le podium du mois d/.test(c.b)),
  'la cloche le dit : « '+R.c.map(c=>c.t+' · '+c.b.replace(/<[^>]+>/g,'').split(' dans ')[0]).join(' » « ')+' » (un clic : le Pass, ses succès)');
ok(R.tx.length===2&&R.tx.every(t=>/^Insigne : Sur le podium/.test(t))&&R.pub.indexOf('w3:'+R.lw)>=0&&R.pub.indexOf('m3:'+R.mk)>=0,'le Grand Livre les écrit, ton Pass publié les porte');
ok(R.pal==='1,,3,,10,,'&&/^Champion de la semaine du 19\soct\. \| Champion du mois d’octobre 2026 \| Relique de la ligue Or · saison 1$/.test(R.nom),'les paliers (1er sur 3, podium sur 6, top 10 sur 20) et les noms ('+R.pal+' · '+R.nom+')');
await p.click('#ps-t-succes');await p.waitForTimeout(700);
R=await p.evaluate(()=>{const s=[...document.querySelectorAll('#ps .ps-sec')].find(x=>/Tes insignes/.test((x.querySelector('h3')||{}).textContent||''));
  return s?{n:s.querySelectorAll('.ps-ins').length,m:s.querySelectorAll('.ps-ins .ps-ins-m .jd-sf, .ps-ins .ps-ins-m svg').length,t:[...s.querySelectorAll('.ps-ins-t b')].map(b=>b.textContent),p:[...s.querySelectorAll('.ps-ins-t em')].map(b=>b.textContent)}:null});
ok(R&&R.n===2&&R.m>=2&&R.t.every(t=>t==='Sur le podium'),'l’onglet Succès : « Tes insignes », deux médaillons ('+(R&&R.p.join(' · '))+')');
await shot('insignes');
await controle('les insignes');
// Sans insigne : la phrase qui dit comment gagner le premier.
R=await p.evaluate(()=>{const P=psCalc().P, sv=P.ins;P.ins={};PS.ver++;PS.memo=null;psOnglet('succes');const t=(document.querySelector('#ps .ps-ins-vide')||{}).textContent;P.ins=sv;PS.ver++;PS.memo=null;psOnglet('succes');return t});
ok(/Termine une semaine dans le top 10 du Classement de l’alpha pour gagner ton premier insigne\./.test(R||''),'sans insigne : « Termine une semaine dans le top 10… »');
/* La fin de saison, une saison forcée (la saison 1 finit hier, la 2 commence aujourd'hui) : ce qui restait à réclamer de la 1 est
   remis d'office, une seule fois, avant tout calcul de la 2 ; la feuille « La saison 1 se referme » le montre, une seule fois. */
const f0=await p.evaluate(()=>{const C=psCalc(), P=C.P, r=psRecS(P,C.S), s=psSai(P,C.S);
  r.a=r.a.filter(n=>n!==2&&n!==3);r.b=r.b.filter(n=>n!==1);s.tr=s.tr.filter(id=>id!=='tr-argonaute');
  P.suc.fil=0;  // un succès dont les paliers attendent (Le fil d'Ariane : 16 bilans)
  PS_SAISONS[0].a=psDec(psAuj(),-1);PS_SAISONS[1].de=psAuj();PS.ver++;PS.memo=null;
  const A=psSaisonId('S1');PS.finEnCours=1;const Cf=psCalcSaison(A);let piste=0;for(let n=1;n<=Cf.N.n;n++)['a','b'].forEach(v=>{if(psCase(Cf,n,v)==='pret')piste++});
  const trv=psTravauxDe(Cf).filter(e=>e.fait&&!e.pris).length, suc=psSuccesDe(Cf).filter(e=>e.pret).reduce((t,e)=>t+e.atteint-e.pris,0);PS.finEnCours=0;
  return {piste,trv,suc,dr:P.dr,tx:P.tx.length,vuS:P.vu.s,ins:Object.keys(P.ins).length}});
ok(f0.piste>=3&&f0.trv>=1&&f0.suc>=1&&f0.vuS==='S1','avant la fin : '+f0.piste+' cases de la piste, '+f0.trv+' travail, '+f0.suc+' paliers de succès attendent');
/* Une fin de saison qui échoue en route (une erreur au premier travail, après la piste et les défis) : la saison 1 reste ouverte
   (P.vu), psVerifierNiveau ne la fait plus passer à la 2, et le calcul suivant la reprend ; à l'arrivée, exactement l'état que donne
   une fin sans erreur — rien de perdu, rien de donné deux fois. Ensuite, l'état d'avant la fin est rendu (la suite le reprend). */
R=await p.evaluate(()=>{
  const d=getUserData(), avant=JSON.parse(JSON.stringify(d.pass)), A=psSaisonId('S1');
  // l'état, sans ce qui tient à l'instant ou à l'ordre (le Grand Livre, l'heure des insignes, le détail du bilan)
  const canon=x=>Array.isArray(x)?(x.every(v=>v===null||typeof v!=='object')?x.slice().sort():x.map(canon)):x&&typeof x==='object'?Object.keys(x).sort().reduce((o,k)=>(o[k]=canon(x[k]),o),{}):x;
  const etat=P=>{const c=JSON.parse(JSON.stringify(P));delete c.tx;c.ins=Object.keys(c.ins||{}).sort();Object.keys(c.sai||{}).forEach(s=>{const f=c.sai[s]&&c.sai[s].fin;if(f)c.sai[s].fin={n:f.n,g:f.g,l:f.l,f:f.f}});return JSON.stringify(canon(c))};
  const reprendre=()=>{d.pass=JSON.parse(JSON.stringify(avant));PS.ver++;PS.memo=null;PS.don=null;PS.deMoi=null};
  reprendre();psCalc();const ref=etat(psEtat()), refFin=!!(psEtat().sai.S1&&psEtat().sai.S1.fin);
  reprendre();const vrai=psTravailReclamer, err=console.error;let n=0, r1=null, r2=null, r3=null;
  window.psTravailReclamer=function(){if(++n===1)throw new Error('essai : une erreur en route');return vrai.apply(this,arguments)};
  console.error=()=>{};
  try{
    psCalc();const P1=psEtat();r1={vu:P1.vu.s,fin:!!(P1.sai.S1&&P1.sai.S1.fin),donne:JSON.stringify(P1.rec)!==JSON.stringify(avant.rec)};
    psVerifierNiveau();r2={vu:psEtat().vu.s,hist:JSON.stringify(psEtat().hist||{})===JSON.stringify(avant.hist||{})};
    PS.ver++;PS.memo=null;psCalc();const P3=psEtat();
    PS.finEnCours=1;const Cf=psCalcSaison(A);let reste=0;for(let k=1;k<=Cf.N.n;k++)['a','b'].forEach(v=>{if(psCase(Cf,k,v)==='pret')reste++});
    r3={vu:P3.vu.s,fin:!!(P3.sai.S1&&P3.sai.S1.fin),reste,tr:psTravauxDe(Cf).filter(e=>e.fait&&!e.pris).length,suc:psSuccesDe(Cf).filter(e=>e.pret).length,
      meme:etat(P3)===ref,lignes:P3.tx.filter(t=>t.k==='fin').length};
  }finally{PS.finEnCours=0;window.psTravailReclamer=vrai;console.error=err}
  reprendre();
  return {n,refFin,r1,r2,r3};
});
ok(R.refFin&&R.n>=2&&R.r1.vu==='S1'&&!R.r1.fin&&R.r1.donne&&R.r2.vu==='S1'&&R.r2.hist,'une fin de saison qui échoue en route (la piste déjà remise) : la saison 1 reste ouverte, psVerifierNiveau ne la fait pas passer');
ok(R.r3&&R.r3.vu==='S2'&&R.r3.fin&&R.r3.reste===0&&R.r3.tr===0&&R.r3.suc===0&&R.r3.lignes===1,'le calcul suivant la referme : plus rien à réclamer dans la saison 1, une ligne au Grand Livre');
ok(R.r3&&R.r3.meme,'à l’arrivée, exactement l’état d’une fin sans erreur : rien de perdu, rien de donné deux fois');
R=await p.evaluate(()=>{const C=psCalc(), P=C.P, A=psSaisonId('S1'), f=P.sai.S1&&P.sai.S1.fin, Cf=psCalcSaison(A);
  let reste=0;for(let n=1;n<=Cf.N.n;n++)['a','b'].forEach(v=>{if(psCase(Cf,n,v)==='pret')reste++});
  const t=P.tx.find(x=>x.k==='fin');
  return {S:C.S.id,vu:P.vu.s,f:f?{n:f.n,g:f.g,l:f.l,fl:f.f,rem:f.rem,ins:f.ins}:null,h:P.hist.S1,cn:Cf.N.n,cg:Cf.g,reste,trR:psTravauxDe(Cf).filter(e=>e.fait&&!e.pris).length,
    sucR:psSuccesDe(Cf).filter(e=>e.pret).length,lg:Object.keys(P.ins).filter(k=>/^lg:[a-z]+:S1$/.test(k)),tx:t?psTxLib(t):'',txN:t&&t.n,sous:t?psFinTxSous(t):''}});
ok(R.S==='S2'&&R.vu==='S2'&&R.f,'la saison 2 commence : la 1 est refermée ('+R.S+')');
ok(R.f&&R.f.rem.piste>=f0.piste&&R.f.rem.tr>=f0.trv&&R.f.rem.suc>=f0.suc&&R.reste===0&&R.trR===0&&R.sucR===0,'rien ne se perd : tout ce qui attendait est remis d’office ('+(R.f&&R.f.rem.n)+' récompenses : '+(R.f&&[R.f.rem.piste+' de la piste',R.f.rem.def+' défis',R.f.rem.tr+' travaux',R.f.rem.suc+' succès'].join(', '))+')');
ok(R.f&&R.h&&R.h.n===R.cn&&R.h.g===R.cg&&R.f.n===R.cn&&R.f.g===R.cg&&R.h.l===R.f.l,'le bilan de la saison 1 : niveau '+R.cn+', '+R.cg+' alpha, ligue '+(R.h&&R.h.l)+' (P.hist et P.sai.S1.fin)');
ok(R.lg.length===1&&R.f.ins.indexOf(R.lg[0])>=0,'la relique de la ligue finale ('+R.lg[0]+')');
ok(R.tx==='Remis à la fin de la saison 1'&&R.txN===R.f.rem.n&&/récompenses/.test(R.sous),'une ligne au Grand Livre : « '+R.tx+' » ('+R.sous+')');
R=await p.evaluate(()=>{const P=psCalc().P, n=P.tx.length;PS.ver++;PS.memo=null;psCalc();psCalc();return {n:P.tx.length===n,une:P.tx.filter(t=>t.k==='fin').length}});
ok(R.n&&R.une===1,'une seule fois : un nouveau calcul ne remet rien');
// La feuille : à l'ouverture du Pass, une fois.
await p.evaluate(()=>{window.scrollTo(0,0);psOuvrir('saison')});await p.waitForTimeout(1200);
R=await p.evaluate(()=>{const o=document.getElementById('ps-fin');if(!o)return null;const txt=o.innerText;
  return {on:o.classList.contains('on'),role:o.getAttribute('role'),modal:o.getAttribute('aria-modal'),lab:(document.getElementById(o.getAttribute('aria-labelledby'))||{}).textContent,
    desc:(document.getElementById(o.getAttribute('aria-describedby'))||{}).textContent,txt,foc:document.activeElement&&document.activeElement.textContent,
    em:!!o.querySelector('.ps-em'),ins:o.querySelectorAll('.ps-ins').length,fig:document.documentElement.classList.contains('ps-fin-on'),
    ors:[...o.querySelectorAll('.ps-or')].map(b=>b.textContent),vu:!!psCalc().P.sai.S1.fin.vu}});
ok(R&&R.on&&R.role==='dialog'&&R.modal==='true'&&R.lab==='La saison 1 se referme'&&R.fig,'à l’ouverture du Pass : « La saison 1 se referme » (une fenêtre, la page figée)');
ok(R&&/Le Labyrinthe quantique/.test(R.txt)&&R.em&&/Niveau \d+/.test(R.txt)&&/Ligue /.test(R.txt)&&/alpha de la saison/.test(R.txt)&&/fils? d’Ariane/.test(R.txt),'la saison, l’emblème du niveau final, la ligue, l’alpha, les fils d’Ariane');
ok(R&&/Rien ne se perd/.test(R.txt)&&/t’a été remis : \d+ récompenses/.test(R.desc||'')&&R.ins>=1,'ce qui a été remis (« '+(R&&R.desc)+' ») et l’insigne de la saison');
ok(R&&/Ce qui commence : Saison 2 · Opération Toison d’or/.test(R.txt)&&!/[$€]/.test(R.txt),'ce qui commence : la saison 2 ; jamais un montant');
ok(R&&R.ors.length===1&&/^Commencer la saison 2$/.test(R.ors[0])&&R.foc==='Commencer la saison 2'&&/Partager mon bilan de saison/.test(R.txt)&&R.vu,'« Partager mon bilan de saison », et « Commencer la saison 2 » (la capsule d’or, le focus)');
// Les bulles de la cloche : celles d'avant (la relique, donnée par la fin de saison) s'en vont quand la feuille s'ouvre, et aucune
// n'arrive par-dessus tant qu'elle est ouverte (la notification reste dans la cloche) ; la relique s'y dit « Fin de saison ».
R=await p.evaluate(()=>{const N0=notifEtat(getUserData()).liste.length, lg=Object.keys(psEtat().ins).find(k=>/^lg:[a-z]+:S1$/.test(k)), b0=document.querySelectorAll('#ntf-banc .ntf-bul:not(.sort)').length;
  psNotifier({id:'ps-i-essai-'+Date.now(),t:'pass',quoi:'insigne',ins:lg,ts:Date.now()});
  const c=ntfContenu({t:'pass',quoi:'insigne',ins:lg});
  return {b0,p:notifBullesPossibles(),b:document.querySelectorAll('#ntf-banc .ntf-bul:not(.sort)').length,l:notifEtat(getUserData()).liste.length-N0,c:{t:c.t,b:c.b.replace(/<[^>]+>/g,''),a:c.a.join(',')}}});
ok(R.b0===0&&R.b===0&&!R.p&&R.l===1,'la feuille ouverte : aucune bulle de la cloche par-dessus (celles d’avant s’en vont, une nouvelle reste dans la cloche)');
ok(R.c.t==='Fin de saison'&&/^La saison 1 se referme : ta relique de la ligue \S+ et ton bilan de saison t’attendent dans le Pass\.$/.test(R.c.b)&&R.c.a==='pass,saison','la relique dans la cloche : « '+R.c.t+' · '+R.c.b+' » (jamais une place du Classement)');
await shot('fin');
R=await p.evaluate(()=>({t:document.querySelectorAll('#ps-fin [title]').length,nat:document.querySelectorAll('#ps-fin select,#ps-fin input').length}));
const dfin=await deborde('#ps-fin *');
ok(R.t===0&&R.nat===0&&!dfin,'la feuille : aucune bulle title, rien de natif, rien ne déborde'+(dfin?' ('+dfin+')':''));
for(let i=0;i<3;i++)await p.keyboard.press('Tab');
ok(await p.evaluate(()=>!!(document.activeElement&&document.activeElement.closest('#ps-fin'))),'Tab reste dans la feuille');
const img=await p.evaluate(async()=>{const c=await psSaisonImage('S1');return c?{w:c.width,h:c.height}:null});
ok(img&&img.w===1080&&img.h===1350,'le bilan de saison en image : 1080 × 1350');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
R=await p.evaluate(()=>({on:document.getElementById('ps-fin').classList.contains('on'),fig:document.documentElement.classList.contains('ps-fin-on'),foc:!!(document.activeElement&&document.activeElement!==document.body),bp:notifBullesPossibles()}));
ok(!R.on&&!R.fig&&R.foc&&R.bp,'Échap la ferme, le focus revient (et les bulles de la cloche reviennent)');
await p.evaluate(()=>{soc.onglet='pass';renderCommu()});await p.waitForTimeout(900);
ok(await p.evaluate(()=>!document.getElementById('ps-fin').classList.contains('on')),'rouvrir le Pass : la feuille ne revient pas (une seule fois)');
// « Revoir le bilan » : la ligne de la fin de saison au Grand Livre rouvre la feuille, autant de fois qu'on veut (vu ne change pas).
await p.evaluate(()=>psOnglet('activite'));await p.waitForTimeout(700);
R=await p.evaluate(()=>{const b=document.querySelector('#ps .ps-tx li.fin .ps-tx-bil');if(!b)return null;b.scrollIntoView({block:'center'});
  return {t:b.textContent,lab:b.getAttribute('aria-label'),vu:psEtat().sai.S1.fin.vu,n:document.querySelectorAll('#ps .ps-tx-bil').length}});
ok(R&&/^Revoir le bilan/.test(R.t)&&R.lab==='Revoir le bilan de la saison 1'&&R.n===1,'au Grand Livre, la ligne de la fin de saison : « Revoir le bilan »');
await shot('revoir');
{const vu0=R&&R.vu;await p.waitForTimeout(250);await p.click('#ps .ps-tx li.fin .ps-tx-bil');await p.waitForTimeout(700);
 R=await p.evaluate(vu0=>({on:document.getElementById('ps-fin').classList.contains('on'),t:(document.getElementById('ps-fs-t')||{}).textContent,vu:psEtat().sai.S1.fin.vu===vu0,
   part:/Partager mon bilan de saison/.test(document.getElementById('ps-fin').innerText)}),vu0);}
ok(R.on&&R.t==='La saison 1 se referme'&&R.vu&&R.part,'un clic la rouvre : le bilan et « Partager mon bilan de saison » se revoient');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
R=await p.evaluate(()=>{const a=document.activeElement;return {on:document.getElementById('ps-fin').classList.contains('on'),foc:!!(a&&(a.classList.contains('ps-tx-bil')||a.id==='ps-t-activite'))}});
ok(!R.on&&R.foc,'Échap la ferme, le focus revient au Grand Livre');
// Après une absence d'une saison entière (la 2 passée sans venir) : « Ce qui commence » et la capsule disent la saison en cours.
R=await p.evaluate(()=>{const s1=Object.assign({},PS_SAISONS[1]), s2=Object.assign({},PS_SAISONS[2]);
  PS_SAISONS[1].de=psDec(psAuj(),-30);PS_SAISONS[1].a=psDec(psAuj(),-1);PS_SAISONS[2].de=psAuj();
  const div=document.createElement('div');div.innerHTML=psFinHTML(psSaisonId('S1'),psEtat());
  const r={cur:psSaison().id,suiv:(div.querySelector('.ps-fs-suiv')||{}).textContent,or:(div.querySelector('.ps-or')||{}).textContent};
  Object.assign(PS_SAISONS[1],s1);Object.assign(PS_SAISONS[2],s2);PS.ver++;PS.memo=null;return r});
ok(R.cur==='S3'&&/^Ce qui commence : Saison 3 · /.test(R.suiv||'')&&R.or==='Commencer la saison 3','après une absence : « '+R.suiv+' », « '+R.or+' »');
// La saison 1 rendue telle qu'avant (la suite du test la reprend).
await p.evaluate(()=>{const d=getUserData();PS_SAISONS.forEach((s,i)=>Object.assign(s,window.__p5.sais[i]));d.pass=window.__p5.pass;d.notifs=window.__p5.notifs;PS.dem=window.__p5.dem;PS.insFile=[];
  clearTimeout(PS.tP);PS.ver++;PS.memo=null;PS.don=null;PS.deMoi=null;document.querySelectorAll('#ntf-banc>*').forEach(e=>e.remove());psOuvrir('saison');window.scrollTo(0,0)});
await p.waitForTimeout(900);
R=await p.evaluate(()=>({S:psCalc().S.id,g:psCalc().g,n:psAReclamer().n,fin:!!document.querySelector('#ps-fin.on')}));
ok(R.S==='S1'&&R.n===0&&!R.fin,'la saison 1 rendue telle qu’avant pour la suite ('+R.g+' alpha)');

/* ── 5. Les coffres : ouvrir, acheter ── */
// JD_SANS3D=1 : une machine sans carte graphique et chargée, où le rendu logiciel de WebGL prend plusieurs secondes par image (un
// clic y attend plus de 30 s) : le coffre s'ouvre comme sans three (l'ouverture d'avant, en CSS) et les contrôles propres à la 3D
// sont sautés ; tout le reste du test tourne. Sans la variable, rien ne change.
const SANS3D=process.env.JD_SANS3D==='1';
await p.click('#ps-t-coffres');await p.waitForTimeout(700);
// l'onglet des coffres charge three (l'ouverture en 3D, pass-3d.js)
await p.waitForFunction(()=>window.PS3&&(PS3.pret||PS3.ko),null,{timeout:20000}).catch(()=>{});
if(!SANS3D)ok(await p.evaluate(()=>PS3.pret&&!PS3.ko),'l’onglet des coffres prépare la 3D (three, le bloom, les extras)');
else{await p.evaluate(()=>{PS3.pret=false;PS3.ko=true});console.log('(JD_SANS3D=1 : le coffre s’ouvre sans la 3D)')}
const inv0=await p.evaluate(()=>Object.keys(psCalc().P.inv).length);
const dr1=await p.evaluate(()=>psCalc().P.dr);
const co0=await p.evaluate(()=>psSai(psCalc().P).co);
await p.click('#ps .ps-cof .ps-cof-a .ps-b:not(.off)');await p.waitForTimeout(400);
R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv');return {on:o&&o.classList.contains('on'),role:o&&o.getAttribute('role'),modal:o&&o.getAttribute('aria-modal'),lab:o&&o.getAttribute('aria-labelledby'),fig:document.documentElement.classList.contains('ps-ouv-on')}});
ok(R.on&&R.role==='dialog'&&R.modal==='true'&&R.lab==='ps-ouv-t'&&R.fig,'ouvrir un coffre : une fenêtre (dialog modal), la page figée');
await shot('ouvre1');
if(!SANS3D){
// La scène 3D : le canevas derrière la fenêtre, le coffre en CSS retiré, la carte qui attend que la relique éclate.
R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv'), ob=o.querySelector('.ps-ouv-obj');
  return {p3d:o.classList.contains('p3d'),cv:!!o.querySelector(':scope>canvas.ps3-cv'),s:!!PS3.S,an:getComputedStyle(ob).animationName,del:parseFloat(getComputedStyle(ob).animationDelay),
    rev:PS3.S&&PS3.S.tRev,cof:getComputedStyle(o.querySelector('.ps-ouv-cof')).display,cvh:o.querySelector('canvas.ps3-cv').getAttribute('aria-hidden')}});
ok(R.p3d&&R.cv&&R.s&&R.an==='ps3-obj'&&Math.abs(R.del-R.rev)<.02&&R.cof==='none'&&R.cvh==='true','l’ouverture en 3D : la scène derrière la fenêtre, la carte paraît quand la relique éclate ('+(R.rev||0).toFixed(2)+' s)');
// un clic pendant la scène passe au résultat : la carte tout de suite, puis le texte et le focus
await p.evaluate(()=>{PS3.S.t0=performance.now()-1000});await p.mouse.click(40,40);await p.waitForTimeout(250);
R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv');return {vite:o.classList.contains('p3d-vite'),on:o.classList.contains('on'),an:getComputedStyle(o.querySelector('.ps-ouv-obj')).animationName}});
ok(R.vite&&R.on&&R.an==='ps3-obj-v','un clic passe au résultat, la fenêtre reste ouverte');
}
await p.waitForTimeout(1600);
R=await p.evaluate(()=>({t:document.getElementById('ps-ouv-t').textContent,p:document.querySelector('#ps-ouv p').textContent,foc:document.activeElement&&document.activeElement.closest&&!!document.activeElement.closest('#ps-ouv'),
  inv:Object.keys(psCalc().P.inv).length,dr:psCalc().P.dr,vif:(document.getElementById('ps-vif')||{}).textContent}));
ok(R.t&&(R.inv===inv0+1||R.dr>dr1),'le coffre donne un objet, ou des deltas pour un doublon ('+R.t+' · '+R.p+')');
ok(await p.evaluate(c=>psSai(psCalc().P).co===c+1,co0),'le coffre ouvert compte dans la saison (psSai : '+(co0+1)+')');
ok(R.foc,'le focus est dans la fenêtre');
ok(/ouvert : /.test(R.vif||''),'un lecteur d’écran l’entend ('+R.vif+')');
await shot('ouvre2');
// Tab reste dans la fenêtre, Échap la ferme et rend le focus
for(let i=0;i<4;i++)await p.keyboard.press('Tab');
ok(await p.evaluate(()=>!!document.activeElement.closest('#ps-ouv')),'Tab reste dans la fenêtre');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
R=await p.evaluate(()=>({on:document.getElementById('ps-ouv').classList.contains('on'),fig:document.documentElement.classList.contains('ps-ouv-on'),foc:document.activeElement&&(document.activeElement.className||'')}));
ok(!R.on&&!R.fig,'Échap ferme la fenêtre');
ok(await p.evaluate(()=>!PS3.S&&!PS3.raf&&!document.querySelector('canvas.ps3-cv')),'la scène 3D s’arrête et quitte la page');
// acheter un coffre d'Hermès (300 deltas)
const dr2=await p.evaluate(()=>psCalc().P.dr), cb=await p.evaluate(()=>psCalc().P.co.bronze||0);
if(dr2>=300){await p.evaluate(()=>{const c=[...document.querySelectorAll('#ps .ps-cof')].find(x=>/Hermès/.test(x.textContent));c.querySelector('.ps-cof-a .ps-b:last-child').click()});
  await p.waitForTimeout(500);
  R=await p.evaluate(()=>({dr:psCalc().P.dr,co:psCalc().P.co.bronze||0}));
  ok(R.dr===dr2-300&&R.co===cb+1,'acheter un coffre d’Hermès : −300 deltas, un coffre de plus');}
await controle('les coffres');

/* ── 6. La Néo-Agora ── */
await p.click('#ps-t-agora');await p.waitForTimeout(700);
R=await p.evaluate(()=>{const A=psAgora();return {une:A.une,prix:A.uneP,items:A.items.length,html:document.querySelectorAll('#ps .ps-agc').length,
  sp:(document.querySelector('#ps .ps-une .ps-px em')||{}).textContent}});
ok(R.une&&R.items===6&&R.html===6&&R.sp==='−20 %','la vitrine du jour : un objet à la une (−20 %), six autres');
R=await p.evaluate(()=>{const A=psAgora(), P=psCalc().P;const it=A.items.find(id=>!P.inv[id]&&psPrixAgora(id)<=P.dr);return it?{id:it,p:psPrixAgora(it),dr:P.dr}:null});
if(R){await p.evaluate(id=>{const c=[...document.querySelectorAll('#ps .ps-agc')].find(x=>x.querySelector('[onclick*="\''+id+'\'"]'));c.querySelector('[onclick*="psAcheterClic"]').click()},R.id);
  await p.waitForTimeout(500);
  const Q=await p.evaluate(id=>({a:!!psCalc().P.inv[id],dr:psCalc().P.dr}),R.id);
  ok(Q.a&&Q.dr===R.dr-R.p,'acheter à la Néo-Agora : l’objet est à toi, son prix est payé ('+R.id+', '+R.p+')');}
else ok(true,'(rien d’abordable à la Néo-Agora aujourd’hui)');
await shot('agora',true);

/* ── 7. Le trésor : porter, retirer, vendre ── */
await p.click('#ps-t-collection');await p.waitForTimeout(700);
await p.evaluate(()=>{PSU.col='cadre';psOnglet('collection')});await p.waitForTimeout(400);
let cadre=await p.evaluate(()=>{const P=psCalc().P;return Object.keys(P.inv).find(id=>PS_OBJ[id]&&PS_OBJ[id].t==='cadre'&&id!=='c-verre')||'c-verre'});
await p.evaluate(id=>{const b=[...document.querySelectorAll('#ps .ps-ob')].map(x=>x.querySelector('[onclick*="psPorterClic(\''+id+'\'"]')).find(Boolean);b.click()},cadre);
await p.waitForTimeout(600);
R=await p.evaluate(id=>({eq:psCalc().P.eq.c,carte:!!document.querySelector('#ps .ps-tc-moi .ps-cad.ps-'+id),pub:psPublic().eq.c}),cadre);
ok(R.eq===cadre&&R.carte&&R.pub===cadre,'porter un cadre : il entoure ta photo sur ta carte, et part dans ton Pass publié ('+cadre+')');
await shot('collection');
// le Fil : ta photo porte le cadre
await p.evaluate(()=>{soc.onglet='fil';renderCommu()});await p.waitForTimeout(1500);
R=await p.evaluate(id=>({moi:document.querySelectorAll('#soc-host .ps-cad.ps-'+id).length,sn:!!document.querySelector('#sf-p-p0 .cm-post-h .ps-cad.ps-c-or'),
  seau:(document.querySelector('#sf-p-p0 .cm-post-h .ps-lv')||{}).textContent}),cadre);
ok(R.moi>0,'dans le Fil, ta photo porte ton cadre');
ok(R.sn&&/31/.test(R.seau||''),'SniperNQ porte son cadre d’or, et son niveau à côté de son nom ('+(R.seau||'')+')');
await p.evaluate(()=>psOuvrir('collection'));await p.waitForTimeout(1200);
// retirer
await p.evaluate(()=>{PSU.col='cadre';psOnglet('collection')});await p.waitForTimeout(300);
await p.evaluate(()=>{const b=document.querySelector('#ps .ps-ob.sans [onclick*="psRetirerClic"]');if(b)b.click()});await p.waitForTimeout(500);
R=await p.evaluate(()=>psCalc().P.eq.c||'');
ok(!R,'« Sans cadre » retire le cadre');
// vendre (un objet qu'on ne porte pas)
const aVendre=await p.evaluate(()=>{const P=psCalc().P, eq=Object.values(P.eq);return Object.keys(P.inv).find(id=>PS_OBJ[id]&&!PS_OBJ[id].depart&&eq.indexOf(id)<0)||''});
if(aVendre){
  const t=await p.evaluate(id=>PS_OBJ[id].t,aVendre);
  await p.evaluate(t=>{PSU.col=t;psOnglet('collection')},t);await p.waitForTimeout(300);
  const dv=await p.evaluate(id=>({dr:psCalc().P.dr,rb:psRemb(id)}),aVendre);
  await p.evaluate(id=>{const b=[...document.querySelectorAll('#ps [onclick*="psVendreClic(\''+id+'\')"]')][0];b.click()},aVendre);
  await p.waitForTimeout(500);
  const dlg=await p.evaluate(()=>{const o=document.querySelector('.jda-ov.on, .jda-ov');return o?o.textContent:''});
  ok(/Vendre/.test(dlg),'vendre demande confirmation dans une fenêtre de l’app');
  await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-ov button')].find(x=>/^Vendre$/.test(x.textContent.trim()));b.click()});
  await p.waitForTimeout(600);
  const Q=await p.evaluate(id=>({a:!!psCalc().P.inv[id],dr:psCalc().P.dr}),aVendre);
  ok(!Q.a&&Q.dr===dv.dr+dv.rb,'vendu : il quitte le trésor, 40 % de son prix revient ('+aVendre+', +'+dv.rb+')');
}
await controle('le trésor');

/* ── 8. Les succès : des deltas et des coffres, jamais d'alpha ── */
await p.click('#ps-t-succes');await p.waitForTimeout(700);
R=await p.evaluate(()=>{const L=psSucces();return {n:L.length,pret:L.filter(e=>e.pret).length,txt:(document.querySelector('#ps .ps-suc-tot')||{}).textContent}});
ok(R.n===15,'15 succès (dont « Le Défieur »), cinq paliers chacun');
await shot('succes',true);

/* ── 9. Les défis ── */
await p.click('#ps-t-defis');await p.waitForTimeout(700);
R=await p.evaluate(()=>{const D=psDefis();return {j:D.jour.length,s:D.sem.length,m:!!D.mois,pp:D.pp.length,
  sem4:D.sem.filter(e=>e.fait).every(e=>e.pris),semF:D.sem.filter(e=>e.fait).map(e=>e.x.t).join(', '),html:document.querySelectorAll('#ps .ps-df').length,an:(document.querySelector('#ps .ps-mo .ap-an')||{}).getAttribute&&document.querySelector('#ps .ps-mo .ap-an').getAttribute('aria-label')}});
ok(R.j===3&&R.s===3&&R.m&&R.pp===13,'trois défis du jour, trois de la semaine, le défi du mois, 13 premiers pas');
ok(R.sem4===true,'les défis de la semaine déjà faits : réclamés avec le reste ('+(R.semF||'aucun cette semaine')+')');
ok(/sur 20/.test(R.an||''),'le défi du mois dans l’anneau ('+R.an+')');
await shot('defis',true);
await controle('les défis');

/* ── 10. Le Grand Livre ── */
await p.click('#ps-t-activite');await p.waitForTimeout(700);
R=await p.evaluate(()=>({j:document.querySelectorAll('#ps .ps-act>li').length,tx:[...document.querySelectorAll('#ps .ps-tx li b')].map(x=>x.textContent)}));
ok(R.j>=16,'ton alpha jour par jour depuis le 1er octobre ('+R.j+' jours)');
ok(R.tx.length>=10&&R.tx.some(t=>/^(Succès|Niveau|Défi|Premier pas)/.test(t)),'tes mouvements : ce que tu as réclamé ('+R.tx.filter(t=>!/^[+−-]/.test(t)).slice(0,3).join(' · ')+'…)');
// Les mouvements écrits avant le 30 octobre 2026 (le mythe d'avant, puis le marché d'un jour) se lisent avec les noms d'aujourd'hui.
R=await p.evaluate(()=>[{k:'coffre',l:'Coffre de bronze ouvert',co:'bronze'},{k:'achat',l:'Lot standard acheté',co:'or'},{k:'achat',l:'Marbre acheté à l’Agora',o:'b-marbre'},
  {k:'succes',l:'Succès : Main de fer II'},{k:'succes',l:'Succès : Payday III'},{k:'piste',l:'Niveau 20 · voie financée'},{k:'pp',l:'Premier pas : Ouvre ton premier lot'}].map(psTxLib));
ok(R.join(' | ')==='Coffre d’Hermès ouvert | Coffre de Midas acheté | Marbre du parquet acheté à la Néo-Agora | Succès : L’Égide II | Succès : Le toucher de Midas III | Niveau 20 · voie d’Ariane | Premier pas : Ouvre ton premier coffre',
  'les anciens libellés du Grand Livre, traduits ('+R.join(' | ')+')');

/* ── 11. Un niveau de plus : la notification ── */
R=await p.evaluate(()=>{const P=psCalc().P;P.vu={s:'S1',n:9,g:1300};PS.dem=true;psVerifierNiveau();
  const N=notifEtat(getUserData()), x=(N.liste||[]).find(y=>y.t==='pass');return x?{n:x.n,de:x.de,c:ntfContenu(x)}:null});
ok(R&&R.n===11&&R.de===9&&/Niveau 11/.test(R.c.t+' '+R.c.b),'monter de niveau arrive dans la cloche ('+(R&&R.c.t)+')');

/* ── 12. La carte de trader : l'image ── */
R=await p.evaluate(async()=>{const c=await psCarteImage(sfMoi());return c?{w:c.width,h:c.height}:null});
ok(R&&R.w===1080&&R.h===1350,'la carte de trader en image : 1080 × 1350');

/* ── 12 bis. Les fondations du Pass (version 2, 31 octobre 2026) ── */
// L'état : les nouvelles clés normalisées, une clé inconnue jamais effacée.
R=await p.evaluate(()=>{const P=psEtat();const av={mk:P.mk,ins:P.ins,sai:P.sai};P.mk=[];P.ins='x';P.sai=null;P.zz={garde:1};psEtat();
  const r={mk:P.mk&&!Array.isArray(P.mk)&&typeof P.mk==='object',ins:!!P.ins&&typeof P.ins==='object',sai:!!P.sai&&typeof P.sai==='object',cles:typeof P.cles==='object',mkVu:typeof P.mkVu==='object',insVu:typeof P.insVu==='object',zz:P.zz&&P.zz.garde===1};
  delete P.zz;P.mk=av.mk;P.ins=av.ins;P.sai=av.sai;return r});
ok(Object.values(R).every(Boolean),'l’état : mk, mkVu, cles, sai, ins, insVu normalisés, une clé inconnue gardée');
// La version 2 : les trois objets de départ (un avatar, une typographie, une ambiance), une seule fois, jamais portés d'office ;
// tant que le catalogue ne les connaît pas, rien ne se donne.
R=await p.evaluate(()=>{const P=psEtat(), ids=['a-taureau','p-systeme','m-olympe'], T=['avatar','police','ambiance'], ajout=[];
  const sauve=JSON.parse(JSON.stringify(P)), tx=x=>P.tx.filter(t=>t.k==='depart2').length, r={};
  const absents=ids.filter(id=>!psObjet(id));
  if(absents.length){P.v=1;ids.forEach(id=>delete P.inv[id]);psEtat();r.attend=P.v===1&&ids.every(id=>!P.inv[id])&&tx()===0}else r.attend=true;
  ids.forEach((id,i)=>{if(!psObjet(id)){PS_OBJ[id]={t:T[i],nom:'Essai '+id,r:'commun',depart:1};ajout.push(id)}});
  P.v=1;ids.forEach(id=>delete P.inv[id]);const n0=tx();
  psEtat();r.v=P.v;r.inv=ids.every(id=>P.inv[id]===1);r.une=tx()===n0+1;
  psEtat();psEtat();r.encore=tx()===n0+1;r.porte=['a','p','m'].every(f=>!P.eq[f]);
  r.lib=(P.tx.find(t=>t.k==='depart2')||{}).l;
  // un Pass neuf naît en version 2, ses objets de départ dans le cadeau de bienvenue, sans ce mouvement
  const d={};psEtat(d);r.neuf=d.pass.v===2&&ids.every(id=>d.pass.inv[id])&&!d.pass.tx.some(t=>t.k==='depart2');
  ajout.forEach(id=>delete PS_OBJ[id]);Object.keys(P).forEach(k=>delete P[k]);Object.assign(P,sauve);PS.ver++;PS.memo=null;
  return r});
ok(R.attend,'sans les objets de départ au catalogue, rien d’inconnu ne se donne (la version attend)');
ok(R.v===2&&R.inv&&R.une&&R.encore&&R.porte,'P.v = 2 : les trois objets de départ, une seule fois, rien de porté d’office');
ok(R.lib==='De nouveaux objets de départ : un avatar, une typographie, une ambiance'&&R.neuf,'le Grand Livre le dit ; un Pass neuf les a dès la bienvenue');
// Posséder : le trésor ou un dépôt au marché ; un doublon se compte partout.
R=await p.evaluate(()=>{const P=psEtat(), id=Object.keys(PS_OBJ).find(i=>!P.inv[i]&&!PS_OBJ[i].depart&&!PS_OBJ[i].excl), dr=P.dr, n0=psNbObjets(P);
  P.mk={'moi-essai':{k:'v',o:id,px:1000,ts:Date.now(),e:'ouvert'}};
  const r={pos:psPossede(P,id),nb:psNbObjets(P)===n0+1,btn:/À toi/.test(psAchatBtn(id,100,false,P))};
  const out=psDonner(P,{o:id},'Essai','essai');r.dbl=out.doublon===id&&!P.inv[id]&&P.dr===dr+psRemb(id);
  P.mk['moi-essai'].e='paye';r.paye=!psPossede(P,id);r.proto=!psPossede(P,'constructor')&&psObjet('constructor')===null&&psObjet('__proto__')===null;
  P.dr=dr;P.mk={};P.tx=P.tx.filter(t=>t.k!=='essai');return r});
ok(R.pos&&R.nb&&R.btn&&R.dbl&&R.paye&&R.proto,'posséder : le trésor ou un dépôt au marché (doublon, « À toi », le trésor de Crésus) ; rien de « constructor »');
// L'écriture tout de suite : sans attendre 1,2 s, une seule fois.
R=await p.evaluate(async()=>{let n=0;const b=window.saveUserData, j=window.jdSauverChamps;window.saveUserData=function(){n++;return b.apply(this,arguments)};window.jdSauverChamps=function(){return false};
  psSauver();const ok1=psSauverVite()===true&&n===1;await new Promise(r=>setTimeout(r,1500));const r={vite:ok1,une:n===1};window.saveUserData=b;window.jdSauverChamps=j;return r});
ok(R.vite&&R.une,'psSauverVite : l’écriture part tout de suite, celle qui attendait n’a plus lieu');
// L'alpha entre deux jours : celui de la saison se retrouve ; les jours d'avant la saison comptent ; le mois d'avant est gardé.
R=await p.evaluate(()=>{const C=psCalc(), P=C.P, a=psAlphaEntre(C.S.de,C.jour.k), MA=psMoisAvant(C.jour.k);
  const g0=psAlphaEntre(MA.de,MA.a);P.j[psDec(MA.de,1)]={lk:3};P.j['2020-01-02']={lk:3};psElaguer(P);
  const r={saison:a===C.g,mois:psAlphaEntre(MA.de,MA.a)===g0+6,garde:!!P.j[psDec(MA.de,1)],part:!P.j['2020-01-02'],vide:psAlphaEntre('2026-10-31','2026-10-01')===0&&psAlphaEntre('x','y')===0,ma:MA};
  delete P.j[psDec(MA.de,1)];return r});
ok(R.saison&&R.mois&&R.garde&&R.part&&R.vide,'psAlphaEntre : l’alpha de la saison se retrouve, le mois d’avant ('+R.ma.k+') reste jusqu’à sa publication');
// Ce que voient les autres : les chiffres, la semaine et le mois d'avant, les insignes, ce qu'on porte — vérifiés.
R=await p.evaluate(()=>{const C=psCalc(), P=C.P, sv={eq:JSON.parse(JSON.stringify(P.eq)),ins:P.ins};
  P.ins={['w1:'+psDec(C.sem.k,-7)]:Date.now()-1000,'s3:S1':Date.now(),'faux':Date.now()};P.eq.in=['w1:'+psDec(C.sem.k,-7),'faux','s3:S1','w1:'+psDec(C.sem.k,-7),'m1:2026-09'];
  P.eq.ch=['pay','fil','constructor','pay','dj','su','no'];P.eq.a='a-inconnu';PS.ver++;PS.memo=null;
  const o=psPublic(), lw=psDec(C.sem.k,-7), MA=psMoisAvant(C.jour.k);
  const r={k:o.k&&typeof o.k.dj==='number'&&o.k.su===Object.values(P.suc).reduce((a,b)=>a+(+b||0),0)&&o.k.no===psNbObjets(P),
    wp:o.wp&&o.wp.k===lw&&o.wp.g===psAlphaEntre(lw,psDec(C.sem.k,-1)),mp:o.mp&&o.mp.k===MA.k&&o.mp.g===psAlphaEntre(MA.de,MA.a),sp:!('sp' in o),
    ins:JSON.stringify(o.ins),in:JSON.stringify(o.eq.in),ch:JSON.stringify(o.eq.ch),a:!('a' in o.eq),moi:JSON.stringify(psDe(sfMoi()).eq.ch)};
  P.eq=sv.eq;P.ins=sv.ins;PS.ver++;PS.memo=null;return r});
ok(R.k&&R.wp&&R.mp&&R.sp,'psPublic : les chiffres (k), la semaine et le mois d’avant (wp, mp) ; pas de saison d’avant en saison 1');
ok(R.ins==='["s3:S1","w1:'+await p.evaluate(()=>psDec(psLundi(psAuj()),-7))+'"]'&&R.in==='["w1:'+await p.evaluate(()=>psDec(psLundi(psAuj()),-7))+'","s3:S1"]','les insignes publiés : bien formés, gagnés, trois au plus portés ('+R.ins+' · '+R.in+')');
ok(R.ch==='["pay","fil","dj","su"]'&&R.moi===R.ch&&R.a,'les quatre chiffres : connus, sans doublon, quatre au plus ; un objet inconnu n’est pas publié');
R=await p.evaluate(()=>{const x={s:'S0',n:50,g:9999,eq:{c:'c-or',b:'c-verre',k:'constructor',a:'a-inconnu',in:['w3:2026-10-19','<b>',1,'lg:or:S1','m10:2026-09','w1:2026-10-12'],ch:['ins','no','zz','dj','su','fil']},
    k:{dj:-4,su:'7',no:1e9},wp:{k:'2026-10-19',g:-5},mp:{k:'2026-13',g:4},sp:{s:'S1',n:140,g:12000},ins:Array.from({length:30},(_,i)=>'w10:2026-'+String(1+i%9).padStart(2,'0')+'-0'+(1+i%9))};
  const o=psLirePublic(x);return {n:o.n,eq:JSON.stringify(o.eq),k:JSON.stringify(o.k),wp:JSON.stringify(o.wp),mp:o.mp,sp:JSON.stringify(o.sp),ins:o.ins.length,
    u6:psDe('u6'),u3:psDe('u3')}});
ok(R.n===0&&R.eq==='{"c":"c-or","in":["w3:2026-10-19","lg:or:S1","m10:2026-09"],"ch":["ins","no","dj","su"]}','psLirePublic : un objet du mauvais genre ou inconnu, un insigne mal formé, un chiffre inconnu ne passent pas ('+R.eq+')');
ok(R.k==='{"dj":0,"su":7,"no":10000}'&&R.wp==='{"k":"2026-10-19","g":0}'&&R.mp===null&&R.sp==='{"s":"S1","n":100,"g":12000,"l":"minotaure"}'&&R.ins===9,'les chiffres bornés, wp, mp et sp vérifiés, les insignes sans doublon (24 au plus) — même d’une autre saison');
const lw=await p.evaluate(()=>psDec(psLundi(psAuj()),-7));
ok(R.u6&&JSON.stringify(R.u6.ins)==='["w1:'+lw+'"]'&&R.u6.wp&&R.u6.wp.g===1600&&R.u6.wp.k===lw&&R.u6.mp&&R.u6.mp.g===6400&&R.u6.k&&R.u6.k.dj===32,'le Pass de QuantKid (passdemo) : champion de la semaine d’avant, son alpha de la semaine et du mois d’avant');
ok(await p.evaluate(()=>{const a=psDe('u6').eq;return (psObjet('a-cyber')?a.a==='a-cyber'&&a.p==='p-cyber'&&a.m==='m-cnossos':!a.a&&!a.p&&!a.m)&&(psObjet('p-inscription')?psDe('u3').eq.p==='p-inscription':!psDe('u3').eq.p)}),
  'son avatar, sa typographie, son ambiance : lus quand le catalogue les connaît, sinon écartés');

/* ── 13. Le clavier dans les onglets ── */
await p.click('#ps-t-saison');await p.waitForTimeout(500);
await p.focus('#ps-t-saison');await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);
R=await p.evaluate(()=>({o:PSU.onglet,foc:document.activeElement.id,sel:document.getElementById('ps-t-defis').getAttribute('aria-selected')}));
ok(R.o==='defis'&&R.foc==='ps-t-defis'&&R.sel==='true','→ passe à l’onglet suivant, le focus suit');
await p.keyboard.press('End');await p.waitForTimeout(300);
ok(await p.evaluate(()=>PSU.onglet==='activite'),'Fin : le dernier onglet');

/* ── 14. Le Classement de l'alpha ── */
await p.evaluate(()=>{soc.onglet='classement';soc.clBoard='gloire';soc.periode='tout';soc.clQui='tous';renderCommu()});await p.waitForTimeout(2200);
R=await p.evaluate(()=>{const pod=[...document.querySelectorAll('#soc-host .cc-pod-c')];
  return {pod:pod.map(x=>x.className),ps:pod.map(x=>(x.querySelector('.cc-pod-ps')||{}).textContent),lg:document.querySelectorAll('#soc-host .cc-lg-c').length,
    moi:(document.querySelector('#soc-host .cc-lg-c.moi .cc-lg-t b')||{}).textContent,rows:[...document.querySelectorAll('#soc-host .cc-cl-tab .cc-cl-r, #soc-host .cc-cl-tab [data-uid]')].length,
    txt:document.getElementById('soc-host').innerText,ec:(document.querySelector('#soc-host .cc-moi-ec')||{}).textContent}});
ok(R.pod.length===3&&R.ps[0]==='QuantKid'&&/ps-b-minotaure/.test(R.pod[0]),'le podium : QuantKid champion, sur la bannière qu’il porte');
ok(R.ps[1]==='Marco.ES'&&R.ps[2]==='SniperNQ','puis Marco.ES et SniperNQ');
ok(R.lg===6&&R.moi==='Argent','les six ligues, la tienne éclairée');
ok(/alpha pour passer devant/.test(R.ec||''),'ta place dit ce qu’il te manque ('+(R.ec||'').trim()+')');
ok(!/\$\s?\d/.test(R.txt)&&/Classement de l’alpha/.test(R.txt),'aucun montant dans le Classement de l’alpha');
await shot('classement',true);
// le podium au clavier
await p.focus('#soc-host .cc-pod-c.r1');await p.keyboard.press('Enter');await p.waitForTimeout(1500);
ok(await p.evaluate(()=>/QuantKid/.test((document.querySelector('.cm-ig-l1 h2, .cm-pf h2')||{}).textContent||'')),'Entrée sur le champion ouvre son profil');

/* ── 15. Un profil : la bannière, le titre, la citation, la carte ── */
await p.evaluate(()=>sfProfil('u3'));await p.waitForTimeout(1600);
R=await p.evaluate(()=>({ban:(document.querySelector('.cm-ig-h')||{}).className,h2:(document.querySelector('.cm-ig-h h2 .ps-lv')||{}).textContent,
  titre:(document.querySelector('.cm-ig-titre')||{}).textContent,cit:(document.querySelector('.cm-ig-cit')||{}).textContent}));
ok(/ps-ban ps-b-or/.test(R.ban||''),'le profil de SniperNQ porte sa bannière');
ok(/31/.test(R.h2||'')&&/Stratège/.test(R.titre||'')&&/Un trade à la fois/.test(R.cit||''),'son niveau, son titre et sa citation');
await p.evaluate(()=>{sf.svTab='trophees';renderCommu()});await p.waitForTimeout(1000);
ok(await p.evaluate(()=>!!document.querySelector('.cm-ig-carte .ps-tc.ps-b-or')),'Trophées : sa carte de trader');
await shot('profil');

/* ── 15 bis. Sans three (hors ligne) : l'ouverture d'avant, en CSS ── */
{const reste0=await p.evaluate(()=>Object.values(psCalc().P.co).reduce((a,b)=>a+b,0));
 if(reste0>0){
  await p.evaluate(()=>{window.__p3=PS3.pret;PS3.pret=false;PS3.ko=true;psOuvrir('coffres')});await p.waitForTimeout(900);
  await p.click('#ps .ps-cof .ps-cof-a .ps-b:not(.off)');await p.waitForTimeout(300);
  R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv');return {joue:o.classList.contains('joue'),p3d:o.classList.contains('p3d'),cv:!!o.querySelector('canvas.ps3-cv'),an:getComputedStyle(o.querySelector('.ps-ouv-cof')).animationName}});
  ok(R.joue&&!R.p3d&&!R.cv&&/ps-co-pose/.test(R.an),'sans three : l’ouverture d’avant (le coffre en CSS se pose)');
  await p.keyboard.press('Escape');await p.waitForTimeout(300);
  await p.evaluate(()=>{PS3.pret=window.__p3;PS3.ko=false});
 }}

/* ── 16. Le mouvement réduit : le coffre s'ouvre sans animation ── */
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');psOuvrir('coffres')});await p.waitForTimeout(1200);
const reste=await p.evaluate(()=>Object.values(psCalc().P.co).reduce((a,b)=>a+b,0));
if(reste>0){
  await p.click('#ps .ps-cof .ps-cof-a .ps-b:not(.off)');await p.waitForTimeout(150);
  R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv');return {joue:o.classList.contains('joue'),an:getComputedStyle(o.querySelector('.ps-ouv-t')).animationName,foc:!!document.activeElement.closest('#ps-ouv')}});
  ok(!R.joue&&(R.an==='none'||!R.an)&&R.foc,'mouvement réduit : tout est posé tout de suite, le focus dans la fenêtre');
  await p.keyboard.press('Escape');await p.waitForTimeout(200);
}
await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));
ok(natives===0,'aucune boîte native');
console.log(errs.length?errs.join('\n'):'aucune erreur de la page');
if(errs.length)process.exitCode=1;
await fin();
