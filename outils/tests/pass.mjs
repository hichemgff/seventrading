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
// Lot 2 : les coffres en grand — la rangée (un sélecteur au clavier), le panneau du coffre choisi, ce qu'il peut contenir (les chances
// de chaque rareté font 100 %, la chance de chaque objet est celle du tirage), la vitrine 3D qu'on fait tourner (rien ne tourne
// seul ; jetée en quittant l'onglet) ou son repli, les portraits 3D (sessionStorage, jamais localStorage) dans la rangée et la piste,
// l'ouverture en 3D inchangée. Les clés secrètes : passcles.mjs.
// Lot 3 : huit onglets ; le trésor en grand (huit genres, la rareté, « Seulement les miens », la vignette qui ouvre l'aperçu, l'aperçu
// du vrai certificat en 1 080 × 1 350, la feuille du bas au téléphone) ; les avatars (le Fil, ta plaque, ton Pass publié), les
// typographies (ta carte, ta plaque, le podium et l'en-tête d'un profil — jamais le Fil), les ambiances (ta carte, le haut de ton
// Pass, ta plaque — jamais le vert ni le rouge) ; « Ma carte » (dix sections, survoler sans porter, porter, au clavier, quatre
// chiffres au plus, trois insignes au plus) ; le 14e premier pas. Relecture du lot 3 : les genres et les raretés du trésor tiennent à
// 1 280 et 1 024 px, Or de Midas loin de l’or de l’action, le message de « Porter » centré en trois lignes au plus, le pseudo
// typographié au téléphone, l’aperçu d’une ambiance dans sa nappe, la consigne au doigt, recliquer « Système », vendre depuis l’aperçu.
// Lot 5 (« 4 bis ») : les travaux de la saison et le treizième, « Le Défieur », les insignes du Classement de l'alpha, la fin de saison
// forcée (rien ne se perd) et sa feuille « La saison 1 se referme ».
// Depuis le 7 novembre 2026, le Pass s'appelle « Minotor Pass » (minotorpass.mjs vérifie le nouveau nom, le tableau des tâches, les
// quêtes, l'Oracle, le Codex) ; ici, les tâches qui se cochent toutes seules sont coupées (window.JD_TACHES_AUTO = false) : les comptes
// d'alpha, de Mint’or et de coffres de ce test restent ceux qu'il réclame lui-même. Le tableau a 6 tâches du jour, 5 de la semaine.
//   node pass.mjs [largeur hauteur]   (1440 900 ; aussi 390 844 ; JD_CLAIR=1 : en clair ; JD_SANS3D=1 : le coffre s'ouvre sans la 3D)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {passDemo} from './passdemo.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,b,errs,fin}=await ouvrir(9010+(W%11),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
// Les cinq onglets (7 novembre 2026) : une page d'avant (Coffres, Trésor, Succès…) s'ouvre par son onglet puis par la barre des
// pages de ce groupe.
const ong=async o=>{const g=await p.evaluate(o=>psGroupeDe(o)[0],o);await p.click('#ps-t-'+g);await p.waitForTimeout(250);if(await p.$('#ps-s-'+o))await p.click('#ps-s-'+o)};
// une capture n'est pas un contrôle : en rendu logiciel (SwiftShader), celle d'une scène 3D en cours (l'ouverture) peut dépasser les
// 30 s de Playwright et laisser la page en mauvais état — on ne la prend pas ; une autre qui échoue est dite, le test continue
const shot=async(n,full)=>{
  if(await p.evaluate(()=>!!(window.PS3&&PS3.S&&PS3.logiciel)).catch(()=>false)){console.log('(capture '+n+' : la scène 3D tourne en rendu logiciel, pas de capture)');return}
  return p.screenshot({path:S+'shots/pass_'+n+'_'+W+'.png',fullPage:!!full}).catch(e=>console.log('(capture '+n+' impossible : '+String(e.message).split('\n')[0]+')'))};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await p.evaluate(()=>{window.JD_TACHES_AUTO=false});
await empireGros(p);await communaute(p,{dm:true});await passDemo(p);
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();});
await p.waitForTimeout(2800);
// Ce qui sort de l'écran, hors de ce qui défile exprès (la piste, les onglets, un sélecteur qui défile).
const deborde=async(sel)=>p.evaluate(sel=>{const W=document.documentElement.clientWidth;
  // un décor coupé par son cadre (le mot géant du pupitre, overflow:hidden) ne sort pas de l'écran
  const coupe=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a).overflowX;if(o==='hidden'||o==='clip'){const r=a.getBoundingClientRect();return r.left>=-1&&r.right<=W+1}}return false};
  return [...document.querySelectorAll(sel)].filter(e=>{if(e.closest('#ps-piste,.ps-tabs,.ps-seg,.ps-plq,.ps-cofr,.psk-objs,.psc-opts'))return false;const r=e.getBoundingClientRect();return r.width>0&&(r.right>W+1||r.left<-1)&&!coupe(e)}).slice(0,6).map(e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)+'').join(' | ')},sel);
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
ok(R.tab,'l’onglet « Minotor Pass » est dans les rubriques de la Communauté');
if(!mobile)ok(R.chip&&/niveau 11, ligue Argent, 200 Mint’or, \d+ récompenses à réclamer/.test(R.chipLab||''),'la capsule de la barre : ton niveau et tes Mint’or ('+R.chipLab+')');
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
ok(R.fils===16&&R.dr===200,'16 fils d’Ariane, 200 Mint’or de bienvenue');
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
ok(R.k==='Coffre,Mint’or,Cadre,Coffre'&&R.kb==='Coffre','le genre de chaque récompense ('+R.k+' · '+R.kb+')');
ok(mobile?(R.alA===null&&R.alB===null):(R.alA&&R.alB),mobile?'au téléphone, les étiquettes des voies laissent leur place':'les étiquettes des deux voies alignées sur leurs cartes');
ok(R.visuel,'le visuel d’un coffre passe par psCoffreVisuel (le dessin, ou son portrait en 3D)');
// La récolte d'alpha (l'« Aura Farm » de Lucid) : les trois défis du jour, puis deux premiers pas qui restent.
R=await p.evaluate(()=>{const L=[...document.querySelectorAll('#ps .ps-sec-rk .ps-rk')], D=psDefis();
  return {n:L.length,t:L.map(x=>x.querySelector('.ps-rk-t b').textContent),j:D.jour.map(e=>e.x.t),pp:D.pp.filter(e=>!e.pris).map(e=>e.x.t),
    st:L.map(x=>x.querySelector('.ps-rk-t em').textContent),gestes:L.map(x=>(x.querySelector('.ps-recl,.ps-lien')||{}).textContent||''),
    rond:L.filter(x=>x.classList.contains('fait')).every(x=>!!x.querySelector('.ps-rk-o svg')),pied:!!document.querySelector('#ps .ps-rk-pied .ps-lien'),
    note:(document.querySelector('#ps .ps-sec-rk .ps-info-p')||{}).textContent}});
ok(R.n>=7&&R.n<=9&&R.t.slice(0,6).join('|')===R.j.join('|'),'ta récolte d’alpha : les six tâches du jour ('+R.t.slice(0,6).join(' · ')+')');
ok(R.t[6]==='La moisson du jour'&&R.t.slice(7).every(t=>R.pp.indexOf(t)>=0)&&R.n-7<=2,'la moisson du jour, puis deux premiers pas qui restent ('+R.t.slice(7).join(' · ')+')');
ok(R.st.every(s=>/^(Fait · ajouté à ton alpha|Fait · à réclamer|Fait · tes Mint’or sont arrivés|À faire|Pas encore|\d+ \/ \d+|\d+ sur \d+ tâches.*|Reçue.*)$/.test(s))&&R.gestes.every(g=>/^(Réclamer|Y aller|)$/.test(g.trim())),'chaque ligne dit où elle en est et son geste ('+R.st.join(' · ')+')');
ok(R.rond&&R.pied&&/compte quand tu ouvres l’app/.test(R.note||''),'le rond coché d’une tâche faite, « Tout le tableau des tâches », la note');
// (un premier pas : ses Mint’or ; une tâche faite se coche d'elle-même quand l'auto n'est pas coupée — minotorpass.mjs)
const rk=await p.evaluate(()=>{const T=PS_PP.map(x=>x.t), b=[...document.querySelectorAll('#ps .ps-rk-l .ps-recl')].find(x=>T.indexOf(x.closest('.ps-rk').querySelector('.ps-rk-t b').textContent)>=0);if(!b)return null;
  b.id='rk-essai';const li=b.closest('.ps-rk');return {t:li.querySelector('.ps-rk-t b').textContent,dr:psCalc().P.dr}});
if(rk){await p.click('#rk-essai');await p.waitForTimeout(500);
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
ok(+String(R.dr).replace(/\s/g,'')===R.P,'tes Mint’or ('+R.dr+')');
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
const avant=await p.evaluate(()=>{const D=psDefis(), gd=[].concat(D.jour.map(e=>[e,psDefR(e.x,'jour').g]),D.sem.map(e=>[e,psDefR(e.x,'sem').g]),[[D.mois,PS_DEF_R.mois.g]],D.moisL.map(e=>[e,psDefR(e.x,'moisL').g]),D.sai.map(e=>[e,psDefR(e.x,'sai').g]))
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
// Un vrai clic à l'endroit où la capsule est à l'écran : le « scroll into view » de Playwright, sur un élément collé, faisait
// remonter la page (le pupitre revenait, la plaque partait) — un trader, lui, clique là où il la voit.
{const c=await p.evaluate(()=>{const r=document.getElementById('ps-plq-tout').getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2, e=document.elementFromPoint(x,y);
  return {x,y,dessus:!!(e&&e.closest('#ps-plq-tout'))}});
 ok(c.dessus,'la capsule de la plaque est au-dessus de tout, là où on la voit');
 await p.mouse.click(c.x,c.y);await p.waitForTimeout(700);}
R=await p.evaluate(()=>({n:psAReclamer().n,cap:!!document.getElementById('ps-plq-tout'),foc:document.activeElement&&document.activeElement.id,o:PSU.onglet,tab:psTabId(),toast:(document.querySelector('#ps-toast.on')||{}).textContent}));
ok(R.n===0&&!R.cap&&/réclamée/.test(R.toast||''),'« Tout réclamer » de la plaque : plus rien n’attend, la capsule s’en va');
ok(R.foc===R.tab,'le focus reste dans la barre (l’onglet ouvert)');
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(400);

/* ── 4 bis. Le lot 5 (31 octobre 2026) : les travaux de la saison, « Le Défieur », les insignes du Classement de l'alpha, la fin
   de saison (rien ne se perd). L'état du Pass est gardé avant et rendu après : la suite du test ne voit rien de tout cela. ── */
await p.evaluate(()=>{window.__p5={pass:JSON.parse(JSON.stringify(getUserData().pass)),notifs:JSON.parse(JSON.stringify(getUserData().notifs||{})),sais:JSON.parse(JSON.stringify(PS_SAISONS)),dem:PS.dem}});
await p.click('#ps-t-defis');await p.waitForTimeout(700);
R=await p.evaluate(()=>{const L=psTravaux(), li=[...document.querySelectorAll('#ps .ps-sec-tr .ps-trv')];
  return {n:L.length,li:li.length,ids:li.map(x=>x.dataset.tr),h:(document.querySelector('#ps .ps-sec-tr h3')||{}).textContent,
    sous:(document.querySelector('#ps .ps-sec-tr .ps-info-p')||{}).textContent,ordre:[...document.querySelectorAll('#ps .ps-sec h3')].map(h=>h.textContent),
    vq:li.every((x,i)=>x.querySelector('.ps-df-p em').textContent.replace(/\s/g,'')===L[i].v+'/'+L[i].q),
    ob:psObjet('t-heracles'),src:psObjSource('t-heracles'),ag:[psAgora().une].concat(psAgora().items).indexOf('t-heracles')<0,
    marchand:(L.find(e=>e.x.id==='tr-marchand')||{}).v}});
ok(R.n===13&&R.li===13&&R.ids[12]==='tr-13'&&R.vq,'13 travaux : les douze, puis le treizième, chacun dit où il en est ('+R.li+' lignes)');
ok(R.h==='Les travaux de la saison'&&/^Douze travaux, comme Héraclès : ils comptent sur toute la saison Le Labyrinthe quantique\.$/.test(R.sous||''),'« Les travaux de la saison » et son explication (derrière le ⓘ)');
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
ok(R.g===t0.g+600&&R.dr===t0.dr+300&&R.tr.indexOf('tr-argonaute')>=0,'réclamé : +600 alpha à la saison, +300 Mint’or ('+t0.g+' → '+R.g+')');
ok(/Réclamé/.test(R.etat||'')&&/Travail de la saison/.test(R.toast||'')&&R.tx==='Travail de la saison : L’Argonaute'&&R.n===0&&R.foc,'la ligne dit « Réclamé », un message et le Grand Livre aussi, le focus reste dans le Pass');
// Les douze faits : le treizième (le titre Primordial et 1 500 Mint’or) ; « Tout réclamer » reprend les travaux.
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
R=await p.evaluate(()=>{const L=psSucces(), d=L.find(e=>e.s.id==='defieur');return {n:L.length,tous:PS_SUC.length,sync:psSynchro(),argus:L.some(e=>e.s.id==='verif'),t:d&&d.s.t,p:d&&d.s.p.join(','),v:d&&d.v,j:psCalc().P.tot.defJ||0}});
ok(R.tous===15&&R.n===(R.sync?15:14)&&R.argus===R.sync&&R.t==='Le Défieur'&&R.p==='10,50,150,400,1000'&&R.v===R.j,'15 succès (14 sans la synchro Tradovate : ni « L’œil d’Argus ») : « Le Défieur » (les défis du jour relevés à vie : '+R.v+')');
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
await ong('succes');await p.waitForTimeout(700);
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
ok(R.c.t==='Fin de saison'&&/^La saison 1 se referme : ta relique de la ligue \S+ et ton bilan de saison t’attendent dans le Minotor Pass\.$/.test(R.c.b)&&R.c.a==='pass,saison','la relique dans la cloche : « '+R.c.t+' · '+R.c.b+' » (jamais une place du Classement)');
await shot('fin');
R=await p.evaluate(()=>({t:document.querySelectorAll('#ps-fin [title]').length,nat:document.querySelectorAll('#ps-fin select,#ps-fin input').length}));
const dfin=await deborde('#ps-fin *');
ok(R.t===0&&R.nat===0&&!dfin,'la feuille : aucune bulle title, rien de natif, rien ne déborde'+(dfin?' ('+dfin+')':''));
for(let i=0;i<3;i++)await p.keyboard.press('Tab');
ok(await p.evaluate(()=>!!(document.activeElement&&document.activeElement.closest('#ps-fin'))),'Tab reste dans la feuille');
const img=await p.evaluate(async()=>{const c=await psSaisonImage('S1');return c?{w:c.width,h:c.height}:null});
ok(img&&img.w===1080&&img.h===1350,'le bilan de saison en image : 1080 × 1350');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
// la feuille s'efface en 0,28 s (tant qu'elle se voit, elle est une fenêtre et aucune bulle ne vient) : sur une machine chargée, le
// fondu peut démarrer tard
await p.waitForFunction(()=>getComputedStyle(document.getElementById('ps-fin')).visibility==='hidden',null,{timeout:4000}).catch(()=>{});
R=await p.evaluate(()=>({on:document.getElementById('ps-fin').classList.contains('on'),fig:document.documentElement.classList.contains('ps-fin-on'),foc:!!(document.activeElement&&document.activeElement!==document.body),bp:notifBullesPossibles(),
  ae:document.activeElement?(document.activeElement.id||document.activeElement.tagName):''}));
ok(!R.on&&!R.fig&&R.foc&&R.bp,'Échap la ferme, le focus revient (et les bulles de la cloche reviennent)'+(R.on?' — encore ouverte':'')+(R.fig?' — page figée':'')+(R.foc?'':' — focus perdu ('+R.ae+')')+(R.bp?'':' — bulles bloquées'));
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
R=await p.evaluate(()=>{const a=document.activeElement;return {on:document.getElementById('ps-fin').classList.contains('on'),foc:!!(a&&(a.classList.contains('ps-tx-bil')||a.id==='ps-s-activite'||a.id==='ps-t-profil'))}});
ok(!R.on&&R.foc,'Échap la ferme, le focus revient au Grand Livre');
// 70 mouvements plus tard (des coffres, des clés, le marché…) : la ligne de la fin de saison reste au Grand Livre, après les 40
// derniers, avec son « Revoir le bilan » (psTx la garde au-delà des 60) — c'est le seul chemin vers la feuille et son image.
R=await p.evaluate(()=>{const P=psEtat();for(let i=0;i<70;i++)psTx(P,{k:'essai',l:'Essai '+i,dr:1});PS.ver++;PS.memo=null;psOnglet('activite');
  return {n:P.tx.length,fin:P.tx.findIndex(t=>t.k==='fin'),b:document.querySelectorAll('#ps .ps-tx li.fin .ps-tx-bil').length,li:document.querySelectorAll('#ps .ps-tx>li').length}});
ok(R.n===61&&R.fin===60&&R.b===1&&R.li===41,'70 mouvements plus tard : la fin de saison reste au Grand Livre (après les 40 derniers), « Revoir le bilan » aussi ('+R.n+' lignes, la fin au rang '+R.fin+')');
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
await ong('coffres');await p.waitForTimeout(700);
// l'onglet des coffres charge three (l'ouverture en 3D, pass-3d.js)
await p.waitForFunction(()=>window.PS3&&(PS3.pret||PS3.ko),null,{timeout:20000}).catch(()=>{});
if(!SANS3D)ok(await p.evaluate(()=>PS3.pret&&!PS3.ko),'l’onglet des coffres prépare la 3D (three, le bloom, les extras)');
else{await p.evaluate(()=>{PS3.pret=false;PS3.ko=true});console.log('(JD_SANS3D=1 : le coffre s’ouvre sans la 3D)')}
let inv0=await p.evaluate(()=>Object.keys(psCalc().P.inv).length);
let dr1=await p.evaluate(()=>psCalc().P.dr);
let co0=await p.evaluate(()=>psSai(psCalc().P).co);
// la vitrine et les portraits (le rendu logiciel des tests est lent : on attend qu'ils soient faits)
await p.waitForFunction(()=>PS3.ko||(PS3.vit&&PS3.vit.n>0),null,{timeout:180000,polling:500}).catch(()=>{});
await p.waitForFunction(()=>PS3.ko||PS3.pko||(!PS3.pf&&PS3_PORTRAITS.every(t=>PS3.portraits&&PS3.portraits[t]&&typeof PS3.portraits[t]==='object')),null,{timeout:300000,polling:1000}).catch(()=>{});
await p.waitForTimeout(600);
console.log('(la 3D : '+await p.evaluate(()=>PS3.ko?'absente':PS3.logiciel?'rendu logiciel':'carte graphique')+')');
/* ── 5 bis. La page des coffres (lot 2) : la rangée, le panneau, tout ce qu'il peut contenir, la vitrine, les portraits ── */
R=await p.evaluate(()=>{const g=document.getElementById('ps-cofr'), L=g?[...g.querySelectorAll('[role=radio]')]:[], P=psCalc().P, on=L.find(b=>b.getAttribute('aria-checked')==='true');
  return {role:g&&g.getAttribute('role'),lab:g&&g.getAttribute('aria-label'),n:L.length,on:on&&on.id,cur:PSU.cof,prem:PS_COFFRES_ORDRE.find(k=>Number(P.co[k])>0)||'bronze',
    px:L.map(b=>(b.querySelector('.ps-cofc-px')||{}).textContent).join('|'),tab:L.map(b=>b.tabIndex).join(''),
    nb:L.map(b=>{const e=b.querySelector('.ps-cof-n');return e?e.textContent:''}).join('|'),co:PS_COFFRES_ORDRE.map(k=>Number(P.co[k])>0?'×'+P.co[k]:'').join('|')}});
ok(R.role==='radiogroup'&&R.lab==='Choisir un coffre'&&R.n===4,'la rangée des quatre coffres : un sélecteur (« Choisir un coffre »)');
ok(R.on==='ps-cofc-'+R.prem&&R.cur===R.prem,'le coffre montré d’abord : le premier que tu possèdes ('+R.cur+')');
ok(/^\s*300\|\s*800\|2\s000\|5\s000$/.test(R.px.replace(/[^\d|\s]/g,'').trim())&&R.tab.replace(/[^0]/g,'').length===1,'chaque carte : sa pastille de prix ('+R.px+'), un seul arrêt du clavier');
ok(R.nb===R.co,'le ×N rouge des coffres à ouvrir ('+R.nb+')');
// au clavier : → ← Début Fin ; le panneau suit, le focus reste sur la rangée
await p.focus('#ps-cofr [aria-checked=true]');
const cofs=['bronze','argent','or','minotaure'], i0=cofs.indexOf(R.cur);
await p.keyboard.press('ArrowRight');await p.waitForTimeout(300);
R=await p.evaluate(()=>({cur:PSU.cof,foc:document.activeElement&&document.activeElement.id,pan:(document.getElementById('ps-cofd')||{}).className,h3:(document.querySelector('#ps-cofd .ps-cofd-t')||{}).textContent,
  vt:document.getElementById('ps-cofd-v').dataset.t,lab:document.getElementById('ps-cofd-v').getAttribute('aria-label')}));
const t1=cofs[(i0+1)%4];
ok(R.cur===t1&&R.foc==='ps-cofc-'+t1&&new RegExp('c-'+t1).test(R.pan)&&R.vt===t1,'→ : le coffre suivant ('+R.h3+'), le panneau suit, le focus reste sur la rangée');
await p.keyboard.press('End');await p.waitForTimeout(300);
R=await p.evaluate(()=>({cur:PSU.cof,foc:document.activeElement.id,h3:document.querySelector('#ps-cofd .ps-cofd-t').textContent,sur:document.querySelector('#ps-cofd .ps-sur').textContent,ph:document.querySelector('#ps-cofd .ps-cofd-p').textContent,
  lab:document.getElementById('ps-cofd-v').getAttribute('aria-label'),v3d:document.getElementById('ps-cofd-v').classList.contains('v3d')}));
ok(R.cur==='minotaure'&&R.foc==='ps-cofc-minotaure'&&R.h3==='Coffre du Minotaure','Fin : le coffre du Minotaure');
ok(R.sur==='Le Minotaure · le gardien du Labyrinthe'&&R.ph==='Le cœur du Labyrinthe : le seul coffre qui peut donner un Primordial.'&&R.lab===(R.v3d?'Le coffre du Minotaure en 3D':'Le coffre du Minotaure'),'son dieu, sa phrase, la vitrine nommée (« '+R.lab+' »)');
await p.keyboard.press('Home');await p.waitForTimeout(300);
R=await p.evaluate(()=>({cur:PSU.cof,h3:document.querySelector('#ps-cofd .ps-cofd-t').textContent,sur:document.querySelector('#ps-cofd .ps-sur').textContent,ph:document.querySelector('#ps-cofd .ps-cofd-p').textContent,
  ach:document.getElementById('ps-cofd-ach'),ouv:(document.getElementById('ps-cofd-ouv')||{}).textContent,n:Number(psCalc().P.co.bronze)||0,dr:psCalc().P.dr}));
ok(R.cur==='bronze'&&R.h3==='Coffre d’Hermès'&&R.sur==='Hermès · le dieu du commerce'&&R.ph==='Le coffre du desk : des objets de tous les jours, pour commencer ta collection.','Début : le coffre d’Hermès, son dieu et sa phrase');
ok(R.n?R.ouv==='Ouvrir · ×'+R.n:!R.ouv,'« Ouvrir · ×'+R.n+' » (seulement s’il y en a)');
// tout ce qu'il peut contenir : les chances de chaque rareté font 100 %, chaque objet a la sienne — celle du tirage
for(const t of cofs){
  R=await p.evaluate(t=>{psCofChoisir(t);const K=PS_COFFRES[t], rar=[...document.querySelectorAll('#ps-cofd .ps-cofd-rar li')], gr=[...document.querySelectorAll('#ps-cofd .ps-cofd-g')];
    const tot=rar.reduce((a,li)=>a+Number(li.dataset.p),0), ok1=rar.every(li=>{const r=li.className.replace('r-','');return K.tir[r]===Number(li.dataset.p)&&li.querySelector('b').textContent===psPct(K.tir[r])});
    const par=gr.map(g=>{const r=[...g.classList].find(c=>c.indexOf('r-')===0).slice(2), L=[...g.querySelectorAll('.ps-cofo')], pool=psCoffrePool(r);
      return {r,n:L.length,pool:pool.length,meme:L.map(x=>x.dataset.o).sort().join()===pool.slice().sort().join(),somme:L.reduce((a,x)=>a+Number(x.dataset.c),0),tir:K.tir[r],
        txt:L.every(x=>x.querySelector('.ps-cofo-t em').textContent.indexOf(psPct(K.tir[r]/pool.length))>=0),aToi:L.every(x=>x.classList.contains('a')===psPossede(psCalc().P,x.dataset.o))}});
    return {tot,ok1,nRar:rar.length,nTir:Object.keys(K.tir).length,par,note:(document.querySelector('#ps-cofd .ps-cofd-n')||{}).textContent}},t);
  ok(R.tot===100&&R.ok1&&R.nRar===R.nTir,t+' : les chances de chaque rareté font 100 %');
  ok(R.par.length===R.nTir&&R.par.every(x=>x.n===x.pool&&x.meme&&Math.abs(x.somme-x.tir)<1e-9&&x.txt&&x.aToi),t+' : chaque objet possible, sa chance (celle du tirage : '+R.par.map(x=>x.r+' '+x.n+' × '+(x.tir/x.pool).toFixed(2)).join(', ')+'), « À toi » coché');
}
ok(R.note==='Un objet que tu as déjà se change en Mint’or (40 % de son prix).','la note du doublon');
// le tirage lit la même liste : un hasard figé à 0 donne la première rareté et le premier objet de sa liste
R=await p.evaluate(()=>{const f=window.psHasard, P=psCalc().P;P.co.minotaure=(Number(P.co.minotaure)||0)+1;window.psHasard=()=>0;let r;try{r=psCoffreOuvrir('minotaure')}finally{window.psHasard=f}
  return {o:r&&r.o,r:r&&r.r,att:psCoffrePool('rare')[0]}});
ok(R.r==='rare'&&R.o===R.att,'le tirage d’un coffre lit la même liste que la page ('+R.o+')');
await p.evaluate(()=>psCofChoisir('bronze'));await p.waitForTimeout(300);
// la vitrine : le coffre en 3D qu'on fait tourner à la main (ou son repli sans WebGL)
R=await p.evaluate(()=>{const h=document.getElementById('ps-cofd-v'), d=h.getAttribute('aria-describedby'), a=d&&document.getElementById(d), x=document.getElementById('ps-cofd-aide');
  return {ko:!!PS3.ko,cv:!!h.querySelector('canvas.ps3-vit'),v3d:h.classList.contains('v3d'),role:h.getAttribute('role'),ti:h.getAttribute('tabindex'),aide:a&&a.textContent,t:PS3.vit&&PS3.vit.t,svg:!!h.querySelector('.ps-co'),n:PS3.vit&&PS3.vit.n,ang:PS3.vit&&PS3.vit.ang,
    lab:h.getAttribute('aria-label'),cur:getComputedStyle(h).cursor,aideVue:!!x&&getComputedStyle(x).visibility==='visible'}});
// la vitrine ne promet de tourner que quand la 3D y est (relecture du lot 2) : au clavier, « en 3D », décrite par son aide, la main
if(R.v3d)ok(R.role==='img'&&R.ti==='0'&&/Glisse, ou utilise ← et →, pour le faire tourner/.test(R.aide||'')&&R.aideVue&&R.lab==='Le coffre d’Hermès en 3D'&&R.cur==='grab','la vitrine en 3D : une image au clavier (tabindex 0), « Le coffre d’Hermès en 3D », « Glisse, ou utilise ← et →, pour le faire tourner », la main');
else ok(R.role==='img'&&R.ti===null&&!R.aide&&!R.aideVue&&R.lab==='Le coffre d’Hermès'&&R.cur!=='grab','sans 3D, la vitrine est un dessin : ni au clavier, ni « en 3D », ni l’aide, ni la main');
if(!R.ko){
  ok(R.cv&&R.v3d&&R.t==='bronze','la vitrine en 3D : le canevas du coffre choisi dans le panneau');
  const a0=R.ang;
  const fini=()=>p.waitForFunction(()=>PS3.vit&&!PS3.vit.raf,null,{timeout:30000}).catch(()=>{});
  await p.focus('#ps-cofd-v');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(250);await fini();
  R=await p.evaluate(()=>({ang:PS3.vit.ang}));
  ok(Math.abs(R.ang-(a0-Math.PI/12))<1e-6,'← la fait tourner de 15° ('+(a0*180/Math.PI).toFixed(0)+'° → '+(R.ang*180/Math.PI).toFixed(0)+'°)');
  await p.keyboard.press('Home');await p.waitForTimeout(250);await fini();
  ok(await p.evaluate(()=>Math.abs(PS3.vit.ang)<1e-6),'Début : de face');
  const b=await p.evaluate(()=>{const r=document.getElementById('ps-cofd-v').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
  await p.mouse.move(b.x,b.y);await p.mouse.down();await p.mouse.move(b.x+60,b.y,{steps:4});await p.mouse.move(b.x+120,b.y,{steps:4});await p.mouse.up();await p.waitForTimeout(1600);await fini();
  R=await p.evaluate(()=>({ang:PS3.vit.ang,n:PS3.vit.n}));
  ok(R.ang>.3,'glisser vers la droite la fait tourner ('+(R.ang*180/Math.PI).toFixed(0)+'°)');
  await p.waitForTimeout(1200);
  ok(await p.evaluate(n=>PS3.vit.n===n&&!PS3.vit.raf,R.n),'rien ne tourne tout seul : plus aucune image dessinée après le geste');
  // un geste coupé par la page redessinée (une synchro), relâché hors de la vitrine : rien ne reste accroché — un simple survol,
  // sans bouton, ne fait plus tourner le coffre (relecture du lot 2 : l'état du geste survivait à l'ancien hôte)
  {const r=await p.evaluate(()=>{const b=document.getElementById('ps-cofd-v').getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,top:b.top,bas:b.bottom,h:innerHeight}});
   await p.mouse.move(r.x,r.y);await p.mouse.down();await p.mouse.move(r.x+30,r.y,{steps:3});
   await p.evaluate(()=>{window.__hote=document.getElementById('ps-cofd-v');document.getElementById('ps-corps').dataset.h='';psMajVue()});
   await p.mouse.move(r.x,r.bas+40<r.h?r.bas+40:Math.max(4,r.top-40),{steps:2});await p.mouse.up();await fini();
   const a1=await p.evaluate(()=>PS3.vit.ang);
   const r2=await p.evaluate(()=>{const b=document.getElementById('ps-cofd-v').getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}});
   await p.mouse.move(r2.x-60,r2.y);await p.mouse.move(r2.x+60,r2.y,{steps:6});await p.waitForTimeout(300);await fini();
   const G=await p.evaluate(()=>({ang:PS3.vit.ang,neuf:document.getElementById('ps-cofd-v')!==window.__hote,v3d:!!document.querySelector('#ps-cofd-v.v3d canvas.ps3-vit')}));
   ok(G.neuf&&G.v3d&&Math.abs(G.ang-a1)<1e-6,'un geste coupé par la page redessinée : la vitrine suit le nouvel hôte, et un simple survol ne fait plus tourner le coffre ('+(a1*180/Math.PI).toFixed(0)+'° → '+(G.ang*180/Math.PI).toFixed(0)+'°)');
  }
  // un autre coffre : une autre scène dans le même rendu
  await p.evaluate(()=>psCofChoisir('or'));await p.waitForTimeout(500);
  ok(await p.evaluate(()=>PS3.vit&&PS3.vit.t==='or'&&!!document.querySelector('#ps-cofd-v.v3d canvas.ps3-vit')),'un autre coffre : sa vitrine (Midas)');
  // les portraits 3D : dans la rangée, gardés pour la visite (sessionStorage), jamais dans localStorage
  R=await p.evaluate(()=>{let ls=0;try{for(let i=0;i<localStorage.length;i++)if(/portrait/.test(localStorage.key(i)))ls++}catch(e){}
    let ss=0;try{ss=PS3_PORTRAITS.filter(t=>/^data:image\/(webp|png);base64,/.test(sessionStorage.getItem('ps3-portrait-v1-'+t)||'')).length}catch(e){}
    return {img:document.querySelectorAll('#ps-cofr img.ps-co-3d').length,blob:[...document.querySelectorAll('#ps-cofr img.ps-co-3d')].every(i=>/^blob:/.test(i.src)&&i.naturalWidth>0),ss,ls,pko:!!PS3.pko}});
  ok(R.pko||(R.img===4&&R.blob),'les portraits 3D des coffres dans la rangée ('+R.img+' images)');
  ok(R.pko||(R.ss===5&&R.ls===0),'gardés pour la visite : sessionStorage ('+R.ss+'), jamais localStorage ('+R.ls+')');
  await shot('coffres');
}else ok(R.svg&&!R.cv,'sans WebGL : le dessin du coffre dans la vitrine');
await p.evaluate(()=>{const s=document.querySelector('#ps .ps-sec-cof');window.scrollTo(0,0)});
await p.evaluate(()=>psCofChoisir(PS_COFFRES_ORDRE.find(k=>Number(psCalc().P.co[k])>0)||'bronze'));await p.waitForTimeout(300);
// (le tirage figé a ouvert un coffre : on repart de l'état d'après)
inv0=await p.evaluate(()=>Object.keys(psCalc().P.inv).length);dr1=await p.evaluate(()=>psCalc().P.dr);co0=await p.evaluate(()=>psSai(psCalc().P).co);
// (le geste qui ouvre prépare aussi la scène 3D : sur une machine très chargée il dépasse les 30 s d'un clic de Playwright)
await p.evaluate(()=>document.getElementById('ps-cofd-ouv').click());await p.waitForTimeout(400);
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
// (le geste, dans la même tâche que l'horloge reculée : sur une machine chargée, un clic de Playwright arrivait après la fin de la
// scène — il fermait alors la fenêtre, et le clic suivant tombait sur la barre de la Communauté, qui se fermait)
await p.evaluate(()=>{PS3.S.t0=performance.now()-1000;document.getElementById('ps-ouv').dispatchEvent(new MouseEvent('mousedown',{bubbles:true,clientX:40,clientY:40}))});await p.waitForTimeout(250);
R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv');return {vite:o.classList.contains('p3d-vite'),on:o.classList.contains('on'),an:getComputedStyle(o.querySelector('.ps-ouv-obj')).animationName}});
ok(R.vite&&R.on&&R.an==='ps3-obj-v','un clic passe au résultat, la fenêtre reste ouverte');
}
await p.waitForTimeout(1600);
R=await p.evaluate(()=>({t:document.getElementById('ps-ouv-t').textContent,p:document.querySelector('#ps-ouv p').textContent,foc:document.activeElement&&document.activeElement.closest&&!!document.activeElement.closest('#ps-ouv'),
  inv:Object.keys(psCalc().P.inv).length,dr:psCalc().P.dr,vif:(document.getElementById('ps-vif')||{}).textContent}));
ok(R.t&&(R.inv===inv0+1||R.dr>dr1),'le coffre donne un objet, ou des Mint’or pour un doublon ('+R.t+' · '+R.p+')');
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
// acheter un coffre d'Hermès (300 Mint’or)
const dr2=await p.evaluate(()=>psCalc().P.dr), cb=await p.evaluate(()=>psCalc().P.co.bronze||0);
if(dr2>=300){await p.evaluate(()=>{psCofChoisir('bronze');document.getElementById('ps-cofd-ach').click()});
  await p.waitForTimeout(500);
  R=await p.evaluate(()=>({dr:psCalc().P.dr,co:psCalc().P.co.bronze||0}));
  ok(R.dr===dr2-300&&R.co===cb+1,'acheter un coffre d’Hermès : −300 Mint’or, un coffre de plus');}
await controle('les coffres');
// les portraits dans la piste : les coffres et la pièce Δ, à la taille de leurs aperçus ; la vitrine partie avec l'onglet
if(await p.evaluate(()=>!PS3.ko&&!PS3.pko)){
  await p.evaluate(()=>psOnglet('saison'));await p.waitForTimeout(700);
  R=await p.evaluate(()=>{const co=[...document.querySelectorAll('#ps-piste .ps-rc img.ps-co-3d')], dr=[...document.querySelectorAll('#ps-piste .ps-rc img.ps-dr-3d')];
    const h=e=>Math.round(e.getBoundingClientRect().height), ap=Math.round(document.querySelector('#ps-piste .ps-rc.a .ps-rc-ap').getBoundingClientRect().height);
    return {co:co.length,dr:dr.length,maxCo:Math.max(0,...co.map(h)),maxDr:Math.max(0,...dr.map(h)),ap,vit:!!PS3.vit||!!PS3.vr||!!document.querySelector('canvas.ps3-vit')}});
  ok(R.co>20&&R.dr>20&&R.maxCo<=R.ap&&R.maxDr<=R.ap,'la piste : les coffres et la pièce des Mint’or en portraits 3D ('+R.co+' et '+R.dr+'), à la taille de leurs aperçus ('+R.maxCo+' et '+R.maxDr+' ≤ '+R.ap+' px)');
  ok(!R.vit,'la saison : la vitrine et son rendu sont partis avec l’onglet des coffres');
  await shot('piste3d');
}

/* ── 6. La Néo-Agora ── */
await ong('agora');await p.waitForTimeout(700);
ok(await p.evaluate(()=>!PS3.vit&&!PS3.vr&&!document.querySelector('canvas.ps3-vit')),'quitter l’onglet des coffres : la vitrine et son rendu s’en vont');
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
await ong('collection');await p.waitForTimeout(700);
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

/* ── 8. Les succès : des Mint’or et des coffres, jamais d'alpha ── */
await ong('succes');await p.waitForTimeout(700);
R=await p.evaluate(()=>{const L=psSucces();return {n:L.length,sync:psSynchro(),pret:L.filter(e=>e.pret).length,txt:(document.querySelector('#ps .ps-suc-tot')||{}).textContent,g:document.querySelectorAll('#ps .ps-sucs .ps-suc').length}});
ok(R.n===(R.sync?15:14)&&R.g===R.n,'15 succès (dont « Le Défieur » ; 14 sans la synchro Tradovate), cinq paliers chacun ('+R.g+' à l’écran)');
await shot('succes',true);

/* ── 9. Les défis ── */
await p.click('#ps-t-defis');await p.waitForTimeout(700);
R=await p.evaluate(()=>{const D=psDefis();return {j:D.jour.length,s:D.sem.length,m:!!D.mois,pp:D.pp.length,sync:psSynchro(),ppc:D.pp.some(e=>e.x.id==='pp-carte'),tvx:D.pp.some(e=>e.x.id==='pp-tvx'),
  sem4:D.sem.filter(e=>e.fait).every(e=>e.pris),semF:D.sem.filter(e=>e.fait).map(e=>e.x.t).join(', '),html:document.querySelectorAll('#ps .ps-df').length,an:(document.querySelector('#ps .ps-mo .ap-an')||{}).getAttribute&&document.querySelector('#ps .ps-mo .ap-an').getAttribute('aria-label')}});
ok(R.j===6&&R.s===5&&R.m&&R.pp===(R.sync?14:13)&&R.ppc&&R.tvx===R.sync,'six tâches du jour, cinq de la semaine, le défi du mois, 14 premiers pas (dont « Personnalise ta carte » ; 13 sans la synchro Tradovate : ni « Relie un compte à Tradovate »)');
ok(R.sem4===true,'les défis de la semaine déjà faits : réclamés avec le reste ('+(R.semF||'aucun cette semaine')+')');
ok(new RegExp('sur '+(await p.evaluate(()=>psDefis().mois.q))).test(R.an||''),'le défi du mois dans l’anneau ('+R.an+')');
await shot('defis',true);
await controle('les défis');

/* ── 10. Le Grand Livre ── */
await ong('activite');await p.waitForTimeout(700);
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

/* ── 12 ter. Le trésor en grand (lot 3) : huit genres, la rareté, « Seulement les miens », l'aperçu ── */
const clair=process.env.JD_CLAIR==='1', AP=mobile?'#psc-sh-b':'#psc-apc';
await p.evaluate(()=>psOuvrir('collection'));await p.waitForTimeout(1400);
await p.evaluate(()=>{PSU.col='cadre';PSU.rar='tout';PSU.miens=false;PSU.vu='';psOnglet('collection')});await p.waitForTimeout(400);
R=await p.evaluate(()=>{const n=t=>Object.keys(PS_OBJ).filter(id=>PS_OBJ[id].t===t).length, P=psCalc().P, sw=document.getElementById('ps-col-miens'), v=document.querySelector('#ps .ps-ob button.ps-ob-ap');
  return {seg:[...document.querySelectorAll('#ps-col-seg [role=radio]')].map(b=>b.textContent),av:n('avatar'),pol:n('police'),amb:n('ambiance'),
    dep:['a-taureau','p-systeme','m-olympe'].every(id=>psObjet(id)&&psObjet(id).depart&&P.inv[id])&&P.v===2,
    rar:[...document.querySelectorAll('#ps-col-rar [role=radio]')].map(b=>b.textContent.trim()).join(','),sw:sw&&sw.getAttribute('role'),swc:sw&&sw.getAttribute('aria-checked'),
    vign:document.querySelectorAll('#ps .ps-ob button.ps-ob-ap').length,aria:v&&v.getAttribute('aria-label'),pr:v&&v.getAttribute('aria-pressed'),
    agf:PS_AG_F.map(x=>x[0]).slice(-3).join(','),sansAv:PS_SANS.avatar}});
ok(R.seg.length===8&&/^Avatars/.test(R.seg[5])&&/^Typographies/.test(R.seg[6])&&/^Ambiances/.test(R.seg[7]),'le trésor : huit genres, dont les avatars, les typographies et les ambiances');
ok(R.av===30&&R.pol===9&&R.amb===14,'30 avatars (12 pièces et têtes antiques de plus, 7 novembre 2026, et 6 médailles du trading, vague 4 : passcos.mjs), 9 typographies, 14 ambiances au catalogue (6 du trading, vague 4)');
ok(R.dep,'les trois objets de départ (Taureau de Minotor, Système, Nuit de l’Olympe) sont dans ton trésor, version 2');
ok(R.rar==='Toutes,Mortel,Héroïque,Titan,Olympien,Divin,Primordial'&&R.sw==='switch'&&R.swc==='false','le filtre de rareté et l’interrupteur maison « Seulement les miens » (role=switch, rien de natif)');
ok(R.vign>0&&/^Voir .+ en grand$/.test(R.aria||'')&&/^(true|false)$/.test(R.pr||''),'chaque vignette est un bouton (« '+R.aria+' », aria-pressed)');
ok(R.agf==='avatar,police,ambiance','la vitrine de la Néo-Agora se filtre aussi par avatar, typographie, ambiance');
// Au-dessus du téléphone, les genres et les raretés passent à la ligne (relecture du 31 octobre 2026 : ils défilaient sans barre ni
// indice, hors d'atteinte d'une molette) : à 1 280 et 1 024 px, chacun tient dans la boîte visible de son groupe.
if(!mobile){
  for(const [w,h] of [[1280,800],[1024,768]]){
    await p.setViewportSize({width:w,height:h});await p.waitForTimeout(500);
    await p.evaluate(()=>{PSU.col='cadre';PSU.rar='tout';PSU.miens=false;PSU.vu='';psOnglet('collection')});await p.waitForTimeout(400);
    R=await p.evaluate(()=>['ps-col-seg','ps-col-rar'].flatMap(g=>{const e=document.getElementById(g), r=e.getBoundingClientRect();
      return [...e.querySelectorAll('[role=radio]')].filter(b=>{const q=b.getBoundingClientRect();return q.left<r.left-1||q.right>r.right+1||q.top<r.top-1||q.bottom>r.bottom+1||b.scrollWidth>b.clientWidth+1})
        .map(b=>b.textContent.trim()).concat(e.scrollWidth-e.clientWidth>1?['(le groupe défile)']:[])}));
    ok(R.length===0,'à '+w+' px, chaque genre et chaque rareté du trésor se voit'+(R.length?' (hors de vue : '+R.join(', ')+')':''));
  }
  await p.setViewportSize({width:W,height:H});await p.waitForTimeout(600);
  await p.evaluate(()=>{PSU.col='cadre';PSU.rar='tout';PSU.miens=false;PSU.vu='';psOnglet('collection')});await p.waitForTimeout(400);
}
// la rareté : Olympien
await p.click('#ps-col-rar [role=radio]:nth-child(5)');await p.waitForTimeout(400);
R=await p.evaluate(()=>({r:[...document.querySelectorAll('#ps .ps-ob[data-id]')].map(c=>(c.className.match(/\br-(\w+)/)||[])[1]),sans:!!document.querySelector('#ps .ps-ob.sans'),on:PSU.rar,
  foc:document.activeElement&&document.activeElement.closest&&!!document.activeElement.closest('#ps-col-rar')}));
ok(R.on==='epique'&&R.r.length>0&&R.r.every(x=>x==='epique')&&!R.sans,'la rareté Olympien : seulement les cadres olympiens ('+R.r.length+')');
await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);
ok(await p.evaluate(()=>PSU.rar==='legendaire'&&!!document.activeElement.closest('#ps-col-rar')),'au clavier, → passe à Divin, le focus reste');
await p.click('#ps-col-rar [role=radio]:nth-child(1)');await p.waitForTimeout(300);
// « Seulement les miens »
await p.click('#ps-col-miens');await p.waitForTimeout(400);
R=await p.evaluate(()=>{const P=psCalc().P;return {ids:[...document.querySelectorAll('#ps .ps-ob[data-id]')].map(c=>c.dataset.id),inv:Object.keys(P.inv).filter(id=>PS_OBJ[id]&&PS_OBJ[id].t==='cadre'),
  on:document.getElementById('ps-col-miens').getAttribute('aria-checked'),foc:document.activeElement&&document.activeElement.id}});
ok(R.on==='true'&&R.ids.length===R.inv.length&&R.ids.every(i=>R.inv.indexOf(i)>=0)&&R.foc==='ps-col-miens','« Seulement les miens » : tes '+R.ids.length+' cadres, le focus reste sur l’interrupteur');
await p.click('#ps-col-miens');await p.waitForTimeout(300);
// L'aperçu : une vignette ouvre l'objet en grand (au téléphone, une feuille du bas ; Échap rend le focus à la vignette).
const voir=async(t,choix)=>{await p.evaluate(t=>{PSU.col=t;PSU.rar='tout';PSU.miens=false;PSU.vu='';psOnglet('collection')},t);await p.waitForTimeout(300);
  const id=await p.evaluate(choix);await p.evaluate(id=>document.getElementById('ps-ob-v-'+id).scrollIntoView({block:'center'}),id);
  await p.click('#ps-ob-v-'+id);await p.waitForTimeout(500);return id};
const fermer=async()=>{if(mobile){await p.keyboard.press('Escape');await p.waitForTimeout(400)}};
let id3=await voir('banniere',()=>Object.keys(PS_OBJ).find(id=>PS_OBJ[id].t==='banniere'&&!psCalc().P.inv[id]&&!PS_OBJ[id].excl));
R=await p.evaluate(([id,AP])=>({pr:document.getElementById('ps-ob-v-'+id).getAttribute('aria-pressed'),tc:!!document.querySelector(AP+' .ps-tc.ps-'+id),h:(document.querySelector(AP+' h3')||{}).textContent,
  nom:PS_OBJ[id].nom,ou:(document.querySelector(AP+' .psc-ap-ou')||{}).textContent,eq:psCalc().P.eq.b||'',sh:!!document.querySelector('#sf-prof.on .psc-sheet'),apc:getComputedStyle(document.getElementById('psc-apc')).display}),[id3,AP]);
ok(R.pr==='true'&&R.tc&&R.h===R.nom,'une bannière qu’on n’a pas : sur ta carte entière, dans l’aperçu ('+R.nom+')');
ok(/^Où le trouver/.test(R.ou||'')&&R.eq!==id3,'… « Où le trouver » ; elle n’est pas portée');
ok(mobile?(R.sh&&R.apc==='none'):(!R.sh&&R.apc!=='none'),mobile?'au téléphone, l’aperçu s’ouvre dans une feuille du bas':'l’aperçu est la colonne de droite');
if(mobile){await p.keyboard.press('Escape');await p.waitForTimeout(500);
  R=await p.evaluate(id=>({on:!!document.querySelector('#sf-prof.on'),foc:document.activeElement&&document.activeElement.id}),id3);
  ok(!R.on&&R.foc==='ps-ob-v-'+id3,'Échap ferme la feuille et rend le focus à la vignette');}
id3=await voir('cadre',()=>Object.keys(psCalc().P.inv).find(id=>PS_OBJ[id]&&PS_OBJ[id].t==='cadre'));
R=await p.evaluate(([id,AP])=>({ph:(()=>{const e=document.querySelector(AP+' .psc-ap-ph .cm-av.ps-cad.ps-'+id);return e?Math.round(e.getBoundingClientRect().width):0})(),
  pub:!!document.querySelector(AP+' .psc-ap-pub .ps-cad.ps-'+id),btn:[...document.querySelectorAll(AP+' .psc-ap-a button, '+AP+' .psc-ap-a .ps-cs')].map(b=>b.textContent.trim()).join(' | ')}),[id3,AP]);
ok(R.ph===160&&R.pub,'un cadre en situation : ta photo de 160 px et une ligne du Fil');
ok(/Porter|Porté/.test(R.btn),'… ses gestes ('+R.btn+')');
await fermer();
// Porter depuis l'aperçu, puis le vendre à la Néo-Agora (inchangé : psVendre) — un objet à soi, qu'on ne porte pas
id3=await voir('titre',()=>{const P=psCalc().P;return Object.keys(P.inv).find(id=>PS_OBJ[id]&&PS_OBJ[id].t==='titre'&&!PS_OBJ[id].depart&&P.eq.t!==id)||'t-apprenti'});
R=await p.evaluate(([id,AP])=>({ven:!!document.querySelector(AP+' [onclick*="pscVendre(\''+id+'\'"]'),mk:/Mettre en vente au marché/.test(document.querySelector(AP).textContent),dep:!!PS_OBJ[id].depart,
  marche:typeof psmPeutVendre==='function',peut:typeof psmPeutVendre==='function'&&psmPeutVendre(id)&&psCalc().P.eq.t!==id}),[id3,AP]);
ok(R.dep||R.ven,'« Vendre à la Néo-Agora » dans l’aperçu d’un objet à toi');
ok(R.marche?R.mk===R.peut:!R.mk,R.marche?'« Mettre en vente au marché » pour un objet qui s’échange ('+(R.peut?'il y est':'pas pour celui-ci')+')':'sans le marché des traders, pas de « Mettre en vente au marché »');
await fermer();
R=await p.evaluate(()=>{const P=psCalc().P, id=Object.keys(P.inv).find(i=>PS_OBJ[i]&&!PS_OBJ[i].depart&&!PS_OBJ[i].excl&&Object.values(P.eq).indexOf(i)<0);if(!id)return null;
  window.psmVendreOuvrir=function(x){window.__mk=x};const h=pscApercuPanneau(id);document.getElementById('psc-apc').innerHTML=h;
  const b=document.querySelector('#psc-apc [onclick^="pscMettreEnVente"]');if(b)b.click();const r={id,b:!!b,mk:window.__mk};delete window.psmVendreOuvrir;delete window.__mk;return r});
ok(!R||(R.b&&R.mk===R.id),'avec le marché (lot 4), « Mettre en vente au marché » appelle psmVendreOuvrir('+(R&&R.id)+')');
await ong('collection');await p.waitForTimeout(300);
// Vendre depuis l'aperçu (relecture du 31 octobre 2026) : l'objet part, le focus va au titre de l'aperçu, jamais au corps de la page.
await p.evaluate(()=>{psCalc().P.inv['t-minotaure']=1;PS.ver++;PS.memo=null});
id3=await voir('titre',()=>'t-minotaure');
await p.focus(AP+' [id^="psc-ap-ven"]');await p.keyboard.press('Enter');await p.waitForTimeout(600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda button')].find(x=>x.textContent.trim()==='Vendre');if(b)b.focus()});
await p.keyboard.press('Enter');await p.waitForTimeout(900);
R=await p.evaluate(()=>{const a=document.activeElement;return {inv:!!psCalc().P.inv['t-minotaure'],foc:a&&a.id,anneau:a&&getComputedStyle(a).outlineStyle}});
ok(!R.inv&&/^psc-ap-h(-sh)?$/.test(R.foc||'')&&R.anneau==='none','« Vendre à la Néo-Agora » depuis l’aperçu : l’objet part, le focus va au titre de l’aperçu ('+R.foc+')');
await fermer();
// L'aperçu d'une ambiance : ta carte entière dans sa nappe (l'accent seul de la barre d'alpha ne la montrait presque pas)
id3=await voir('ambiance',()=>'m-tyr');
R=await p.evaluate(AP=>{const e=document.querySelector(AP+' .psc-ap-amb.ps-m-tyr'), c=e&&e.querySelector('.ps-tc.ps-m-tyr');return {e:!!e,c:!!c,op:e?parseFloat(getComputedStyle(e,'::before').opacity):0}},AP);
ok(R.e&&R.c&&Math.abs(R.op-(clair?.22:.55))<.01,'l’aperçu d’une ambiance : ta carte dans sa nappe (Pourpre de Tyr, à '+R.op+')');
await shot('tresor_ambiance');
await fermer();
// L'aperçu d'un habillage : le VRAI certificat (vcDessiner, 1 080 × 1 350), avec l'habillage, même sans le posséder
id3=await voir('cert',()=>'k-pourpre');
await p.waitForFunction(AP=>{const c=document.querySelector(AP+' .psc-ap-cert canvas');return !!c&&c.width===1080&&c.height===1350},AP,{timeout:20000}).catch(()=>{});
R=await p.evaluate(AP=>{const c=document.querySelector(AP+' .psc-ap-cert canvas');return {w:c&&c.width,h:c&&c.height,src:(document.querySelector(AP+' .psc-ap-src')||{}).textContent,
  n:(document.querySelector(AP+' .psc-ap-n')||{}).textContent,porte:psCalc().P.eq.k,a:!!psCalc().P.inv['k-pourpre'],lab:(document.querySelector(AP+' .psc-ap-cert')||{getAttribute(){}}).getAttribute('aria-label')}},AP);
ok(R.w===1080&&R.h===1350,'l’aperçu d’un habillage : ton vrai certificat, une image de 1 080 × 1 350 (vcDessiner)');
ok(/^(Ton dernier payout|Ton dernier challenge validé), avec cet habillage\.$|exemple/i.test(R.src||'')&&/prochains certificats : ceux déjà publiés gardent leur habillage/.test(R.n||''),'… « '+R.src+' » ; « '+R.n+' »');
ok(R.porte!=='k-pourpre'&&/Pourpre de Tyr/.test(R.lab||''),'rien n’est porté pour l’aperçu (et un lecteur d’écran sait ce que montre l’image)');
await shot('tresor_cert');
R=await p.evaluate(async()=>{const S=pscCertSource(), px=cv=>{const d=cv.getContext('2d').getImageData(0,0,1080,1350).data;let r=0,g=0,b=0;for(let i=0;i<d.length;i+=4*61){r+=d[i];g+=d[i+1];b+=d[i+2]}return [r,g,b]};
  const A=px(await vcDessiner(Object.assign({},S.C,{record:false,psK:'k-pourpre'}))), B=px(await vcDessiner(Object.assign({},S.C,{record:false,psK:'k-labyrinthe'})));
  const sA=window.a2Donnees, sV=window.vcChallenges;window.a2Donnees=function(){return {pays:[]}};window.vcChallenges=function(){return []};
  const E=pscCertSource();window.a2Donnees=sA;window.vcChallenges=sV;
  return {A,B,ex:E.ex===1&&E.C.firme==='Exemple'&&E.C.serie==='MT-EXEMPLE'&&E.C.record===false}});
ok(R.A[2]>R.B[2]&&R.A[1]<R.B[1],'l’habillage change le certificat : Pourpre de Tyr (plus bleu-violet, moins vert) ≠ Labyrinthe vert');
ok(R.ex,'sans payout ni challenge validé : un exemple, marqué « Exemple » (sur l’image et dans l’aperçu)');
await fermer();
await controle('le trésor en grand');

/* ── 12 quater. « Ma carte » (lot 3) : dix sections, l'avatar, la typographie, l'ambiance, les quatre chiffres, les insignes ── */
await p.evaluate(()=>{const P=psCalc().P;['a-lune','a-foudre','p-inscription','m-cnossos'].forEach(id=>P.inv[id]=1);P.ins['w1:'+psDec(psLundi(psAuj()),-7)]=Date.now();PS.ver++;PS.memo=null;
  ['a','p','m'].forEach(f=>delete P.eq[f]);delete P.eq.ch;delete P.eq.in;PSC.ouv='a';PSC.sv=null});
await ong('carte');await p.waitForTimeout(700);
R=await p.evaluate(()=>({tabs:[...document.querySelectorAll('#ps-tabs [role=tab]')].map(b=>b.id.slice(5)).join(','),rows:[...document.querySelectorAll('#ps .psc-it')].map(x=>x.dataset.f).join(','),
  carte:!!document.querySelector('#psc-carte .ps-tc'),sel:document.getElementById('ps-s-carte').getAttribute('aria-selected')+'/'+document.getElementById('ps-t-profil').getAttribute('aria-selected'),
  rg:(document.querySelector('#psc-o-a [role=radiogroup]')||{getAttribute(){}}).getAttribute('aria-label'),ops:[...document.querySelectorAll('#psc-o-a [role=radio]')].map(b=>b.dataset.id).join(','),
  ex:document.getElementById('psc-r-a').getAttribute('aria-expanded'),ps:(document.querySelector('#psc-r-pseudo .psc-row-v')||{}).textContent,
  psw:(v=>v?v.scrollWidth-v.clientWidth:-1)(document.querySelector('#psc-r-pseudo .psc-row-v')),
  // l'ordre attendu : « Ta photo », puis les avatars possédés (un coffre ouvert plus haut a pu en donner un autre), du plus rare au moins rare
  att:','+Object.keys(PS_OBJ).filter(id=>PS_OBJ[id].t==='avatar'&&psCalc().P.inv[id]).sort((a,b)=>PS_RARE[PS_OBJ[b].r].rang-PS_RARE[PS_OBJ[a].r].rang||(PS_OBJ[a].nom<PS_OBJ[b].nom?-1:1)).join(',')}));
ok(R.tabs==='saison,defis,collection,boutique,profil'&&R.sel==='true/true','cinq onglets (7 novembre 2026) : « Ma carte » dans le Profil, avec les Succès et le Grand Livre');
ok(R.rows==='pseudo,a,c,b,p,t,q,m,ch,in'&&R.carte,'Ma carte : dix sections (pseudo, avatar, cadre, bannière, typographie, titre, citation, ambiance, quatre chiffres, insignes) et ta carte en grand');
ok(R.ex==='true'&&R.ops===R.att&&/,a-foudre,.*a-lune,.*a-taureau/.test(R.ops)&&/avatar/.test(R.rg||''),'la section Avatar dépliée : « Ta photo », puis tes avatars du plus rare au moins rare ('+R.ops.slice(1)+')');
ok(R.ps==='TomJedusor','le pseudo, réglé dans Ta présence ('+R.ps+')');
ok(R.psw===0,'le pseudo s’affiche en entier (à 360 px, il n’était plus que « To… » ; '+R.psw+' px cachés)');
// La barre des huit onglets : aucun nom coupé ; elle tient dans la largeur, ou elle défile et l'onglet ouvert vient en vue (une
// adresse, une notification) ; au clavier, Fin puis Début.
{const barre=async()=>p.evaluate(()=>{const t=document.getElementById('ps-tabs'), rt=t.getBoundingClientRect(), on=t.querySelector('[aria-selected="true"]'), rb=on.getBoundingClientRect();
   return {coupe:[...t.querySelectorAll('[role=tab]')].filter(b=>{const s=b.querySelector('span');return b.scrollWidth>b.clientWidth+1||(s&&s.scrollWidth>s.clientWidth+1)}).map(b=>b.id).join(','),
     tient:t.scrollWidth<=t.clientWidth+1,vu:rb.left>=rt.left-1&&rb.right<=rt.right+1,on:on.id,
     sortie:document.documentElement.scrollWidth>document.documentElement.clientWidth+1}});
 await p.evaluate(()=>psOnglet('activite'));await p.waitForTimeout(500);
 let B=await barre();
 ok(!B.coupe&&!B.sortie&&B.on==='ps-t-profil'&&B.vu&&B.tient,'la barre des onglets ('+W+' px) : les cinq tiennent, aucun nom coupé'+(B.coupe?' — coupés : '+B.coupe:''));
 await p.evaluate(()=>psOnglet('saison'));await p.waitForTimeout(500);B=await barre();
 ok(B.on==='ps-t-saison'&&B.vu,'puis la Saison revient en vue');
 await p.focus('#ps-t-saison');await p.keyboard.press('End');await p.waitForTimeout(500);
 R=await p.evaluate(()=>({o:PSU.onglet,f:document.activeElement&&document.activeElement.id}));B=await barre();
 ok(/carte|succes|activite/.test(R.o)&&R.f==='ps-t-profil'&&B.vu,'Fin : le Profil, le focus et la vue suivent');
 await p.keyboard.press('Home');await p.waitForTimeout(500);
 R=await p.evaluate(()=>({o:PSU.onglet,f:document.activeElement&&document.activeElement.id}));B=await barre();
 ok(R.o==='saison'&&R.f==='ps-t-saison'&&B.vu,'Début : la Saison');
 await p.evaluate(()=>psOnglet('carte'));await p.waitForTimeout(500);}
R=await p.evaluate(()=>{const mm=window.matchMedia;let t='';
  window.matchMedia=q=>({matches:/hover:\s*none/.test(q)||(/max-width:\s*980px/.test(q)&&innerWidth<=980),media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});
  try{t=pscConsigne()}finally{window.matchMedia=mm}return {t,txt:(document.querySelector('#ps .psc-sec')||{}).textContent||''}});
ok(/^Touche un objet pour le porter : ta carte(, en haut,)? le montre\.$/.test(R.t)&&/Survole un objet pour le voir sur ta carte/.test(R.txt),'la consigne : à la souris « Survole… », au doigt « '+R.t+' »');
await shot('macarte');
await p.hover('#psc-op-a-a-lune');await p.waitForTimeout(300);
R=await p.evaluate(()=>({carte:!!document.querySelector('#psc-carte .ps-tc .ps-avt.ps-a-lune'),porte:psCalc().P.eq.a||'',note:(document.querySelector('#psc-carte .psc-sv-n')||{}).textContent}));
ok(R.carte&&!R.porte&&/un clic pour le porter/.test(R.note||''),'survoler un avatar le montre sur ta carte, sans le porter');
await p.click('#psc-op-a-a-lune');await p.waitForTimeout(700);
R=await p.evaluate(()=>({eq:psCalc().P.eq.a,pub:psPublic().eq.a,toast:(document.querySelector('#ps-toast.on')||{}).textContent,chk:(document.getElementById('psc-op-a-a-lune')||{getAttribute(){}}).getAttribute('aria-checked'),
  pp:psDefis().pp.find(e=>e.x.id==='pp-carte').fait,plq:!!document.querySelector('#ps-plq .ps-avt.ps-a-lune'),salle:!!document.querySelector('#ps-salle .ps-tc .ps-avt.ps-a-lune'),
  foc:document.activeElement&&document.activeElement.id,v:(document.querySelector('#psc-r-a .psc-row-v')||{}).textContent}));
ok(R.eq==='a-lune'&&R.pub==='a-lune'&&/Lune d’Artémis/.test(R.toast||'')&&R.chk==='true','un clic le porte : dans ton Pass publié (psPublic().eq.a = a-lune), un message le dit');
ok(R.plq&&R.salle&&R.v==='Lune d’Artémis','ton avatar sur ta plaque et sur ta carte du pupitre ; la section le dit');
ok(R.pp,'le premier pas « Personnalise ta carte » est fait');
ok(R.foc==='psc-op-a-a-lune','le focus reste sur l’option choisie');
// le message de « Porter » (relecture du 31 octobre 2026) : centré, à sa largeur (pas coincé dans la moitié droite de l'écran),
// trois lignes au plus
const message=async()=>p.evaluate(()=>{const t=document.querySelector('#ps-toast.on'), s=t&&t.querySelector('.ps-toast-t>span');if(!s)return null;
  const r=t.getBoundingClientRect();return {l:Math.round(s.getBoundingClientRect().height/parseFloat(getComputedStyle(s).lineHeight)),w:Math.round(r.width),g:Math.round(r.left),d:Math.round(innerWidth-r.right)}});
let M=await message();
ok(M&&M.l<=3&&Math.abs(M.g-M.d)<=2&&(!mobile||M.w>=300),'le message d’un avatar : '+(M&&M.l)+' ligne(s), centré, '+(M&&M.w)+' px');
if(mobile){
  await p.waitForFunction(()=>{const r=document.getElementById('psc-carte').getBoundingClientRect();return r.bottom>150&&r.top<innerHeight-80},null,{timeout:4000}).catch(()=>{});
  R=await p.evaluate(()=>{const r=document.getElementById('psc-carte').getBoundingClientRect();return {t:Math.round(r.top),b:Math.round(r.bottom)}});
  ok(R.b>150&&R.t<844-80,'au téléphone, porter ramène ta carte à l’écran ('+R.t+'…'+R.b+')');
}
// au clavier, la souris ailleurs (sinon la rangée qui défile sous elle la survole)
await p.mouse.move(4,500);await p.waitForTimeout(150);
const suiv=await p.evaluate(()=>{const L=[...document.querySelectorAll('#psc-o-a [role=radio]')], i=L.indexOf(document.activeElement);return L[i+1]?L[i+1].dataset.id:''});
await p.keyboard.press('ArrowRight');await p.waitForTimeout(250);
R=await p.evaluate(s=>({foc:document.activeElement&&document.activeElement.id,sv:PSC.sv&&PSC.sv.id,eq:psCalc().P.eq.a,carte:!!document.querySelector('#psc-carte .ps-avt.ps-'+s)}),suiv);
ok(!!suiv&&R.foc==='psc-op-a-'+suiv&&R.sv===suiv&&R.eq==='a-lune'&&R.carte,'au clavier : → passe à l’avatar suivant ('+suiv+') et le montre, sans le porter');
await p.keyboard.press('Home');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.activeElement.id==='psc-op-a-sans'&&!document.querySelector('#psc-carte .ps-avt')),'Début : « Ta photo » (la carte montre ta photo)');
await p.keyboard.press('End');await p.waitForTimeout(150);
const der=await p.evaluate(()=>document.activeElement&&document.activeElement.dataset.id);
await p.keyboard.press('Enter');await p.waitForTimeout(600);
ok(!!der&&await p.evaluate(d=>psCalc().P.eq.a===d,der),'Fin, puis Entrée porte l’avatar choisi au clavier ('+der+')');
await p.evaluate(()=>pscPorter('a','a-lune'));await p.waitForTimeout(400);
// « Trouver d'autres avatars › » : le marché des traders s'il est là (lot 4), sinon le trésor de ce genre
// (la rangée défile et s'aimante : on la mène au bout, comme un doigt, avant de toucher son dernier bouton)
await p.evaluate(()=>{const b=document.querySelector('#psc-o-a .psc-plus'), r=b.closest('.psc-opts');r.scrollLeft=r.scrollWidth;b.scrollIntoView({block:'center'})});await p.waitForTimeout(400);
await p.click('#psc-o-a .psc-plus');await p.waitForTimeout(700);
R=await p.evaluate(()=>({o:PSU.onglet,ag:PSU.ag2,g:typeof PSM!=='undefined'&&PSM.genre,q:typeof PSM!=='undefined'&&PSM.q,on:(document.querySelector('#psm-genres [aria-checked=true]')||{}).textContent,
  t:!!document.querySelector('#psm-t-marche[aria-selected=true]'),marche:typeof psmTrouver==='function',col:PSU.col,n:document.querySelectorAll('#ps .ps-ob[data-id]').length}));
ok(R.marche?R.o==='agora'&&R.ag==='marche'&&R.g==='avatar'&&R.q===''&&R.t&&R.on==='Avatars':R.o==='collection'&&R.col==='avatar'&&R.n===12,
  R.marche?'« Trouver d’autres avatars » ouvre le marché des traders, sur les avatars':'« Trouver d’autres avatars » ouvre le trésor des avatars (les trente, où les trouver)');
// sans le marché (pass-marche.js absent) : le trésor de ce genre
R=await p.evaluate(()=>{const f=window.psmTrouver;window.psmTrouver=undefined;try{pscTrouver('avatar')}finally{window.psmTrouver=f}
  return {o:PSU.onglet,col:PSU.col,n:document.querySelectorAll('#ps .ps-ob[data-id]').length,miens:PSU.miens}});
ok(R.o==='collection'&&R.col==='avatar'&&!R.miens&&R.n===30,'sans le marché : le trésor des avatars (les trente, où les trouver)');
if(await p.evaluate(()=>typeof PSM!=='undefined')){await p.evaluate(()=>{PSM.genre='tout';PSU.ag2='vitrine'})}
await ong('carte');await p.waitForTimeout(500);
// la typographie : ta carte et ta plaque, chargée à la demande
await p.click('#psc-r-p');await p.waitForTimeout(300);
await p.click('#psc-op-p-p-inscription');await p.waitForTimeout(900);
R=await p.evaluate(async()=>{try{await document.fonts.load('700 30px "Cinzel"')}catch(e){}const ps=document.querySelector('#psc-carte .ps-tc-ps'), q=document.querySelector('#ps-plq .ps-plq-ps');
  return {cls:ps&&ps.className,ff:ps&&getComputedStyle(ps).fontFamily,plq:q&&q.className,link:!!document.querySelector('link[data-ps-pol="p-inscription"]'),pub:psPublic().eq.p,
    ouv:document.getElementById('psc-r-p').getAttribute('aria-expanded'),a:document.getElementById('psc-r-a').getAttribute('aria-expanded')}});
ok(R.ouv==='true'&&R.a==='false','une section à la fois : Typographie s’ouvre, Avatar se replie');
ok(/ps-pol ps-p-inscription/.test(R.cls||'')&&/Cinzel/.test(R.ff||'')&&/ps-p-inscription/.test(R.plq||''),'une typographie : le pseudo de ta carte et de ta plaque (Cinzel)');
ok(R.link&&R.pub==='p-inscription','… chargée à la demande (Google Fonts, une balise), et dans ton Pass publié');
M=await message();
ok(M&&M.l<=3,'le message d’une typographie : '+(M&&M.l)+' ligne(s) (la vignette compacte)');
R=await p.evaluate(()=>{const e=document.querySelector('#ps-salle .ps-tc-ps'), cs=getComputedStyle(e);return {fs:parseFloat(cs.fontSize),k:parseFloat(cs.getPropertyValue('--pol-k'))||1}});
ok(Math.abs(R.fs-(mobile?22:26)*R.k)<.6,'le pseudo typographié de ta carte du pupitre : '+(mobile?22:26)+' px × '+R.k+' ('+R.fs+' px)');
// recliquer « Système » quand rien n'est choisi (Système porté d'office) : rien ne s'écrit ni ne se publie, aucun message
R=await p.evaluate(()=>{const P=psEtat(), av=P.eq.p;delete P.eq.p;PS.ver++;PS.memo=null;pscCorps();const t=document.getElementById('ps-toast');if(t)t.classList.remove('on');
  const b=document.getElementById('psc-op-p-p-systeme'), chk=b&&b.getAttribute('aria-checked'), v=PS.ver;if(b)b.click();
  const r={chk,eq:P.eq.p||'',v:PS.ver-v,toast:!!document.querySelector('#ps-toast.on')};P.eq.p=av;PS.ver++;PS.memo=null;pscCorps();return r});
ok(R.chk==='true'&&!R.eq&&R.v===0&&!R.toast,'recliquer « Système », déjà porté : rien ne s’écrit ni ne se publie, aucun message');
// l'ambiance : ta carte, le haut de ton Pass, ta plaque
await p.click('#psc-r-m');await p.waitForTimeout(300);
await p.click('#psc-op-m-m-cnossos');await p.waitForTimeout(600);
M=await message();
R=await p.evaluate(()=>{const s=document.getElementById('ps-salle'), q=document.getElementById('ps-plq'), tc=document.querySelector('#psc-carte .ps-tc'), bar=tc&&tc.querySelector('.ps-tc-xp-p>i');
  return {s:s.className,q:q.className,tc:tc&&tc.className,bar:bar&&getComputedStyle(bar).backgroundColor,op:parseFloat(getComputedStyle(s,'::before').opacity),
    // jamais le vert ni le rouge d'Apple, ni l'or de l'action (#F3DC8A, le texte et le fond de la capsule d'or) : à plus de 40 de chacun
    jamais:(()=>{const T=['48,209,88','255,69,58','243,220,138','241,219,148','222,186,82','212,175,55'].map(x=>x.split(',').map(Number));
      return Object.keys(PS_AMB).every(k=>['a','l','l2'].every(c=>{const v=PS_AMB[k][c];if(!v)return true;const q=v.split(',').map(Number);return T.every(t=>Math.hypot(q[0]-t[0],q[1]-t[1],q[2]-t[2])>40)}))})(),
    // les couleurs du CSS (.ps-m-…, l'écran) et de PS_AMB (les images) sont les mêmes
    meme:Object.keys(PS_AMB).every(k=>{const e=document.createElement('i');e.className='ps-'+k;document.body.appendChild(e);const cs=getComputedStyle(e), n=x=>x.replace(/\s/g,'');
      const r=n(cs.getPropertyValue('--amb-a'))===PS_AMB[k].a&&n(cs.getPropertyValue('--amb-l'))===PS_AMB[k].l;e.remove();return r}),
    ail:document.querySelectorAll('#ps-corps .ps-amb:not(.ps-tc):not(.ps-ap-ambiance)').length}});
ok(/ps-amb ps-m-cnossos/.test(R.s)&&/ps-amb ps-m-cnossos/.test(R.q)&&/ps-amb ps-m-cnossos/.test(R.tc||''),'une ambiance : ta carte, le haut de ton Pass et ta plaque');
ok(R.bar==='rgb(196, 214, 255)'&&Math.abs(R.op-(clair?.22:.55))<.01,'… l’accent de la barre d’alpha de ta carte (un bleu pâle et sobre depuis la vague 4 : le bleu électrique d’avant), la nappe du haut du Pass à '+R.op);
ok(R.jamais&&R.meme&&R.ail===0,'jamais le vert, le rouge ni l’or de l’action (à plus de 40 de chacun ; le CSS et PS_AMB disent les mêmes couleurs) ; rien d’autre ne prend l’ambiance');
ok(M&&M.l<=3,'le message d’une ambiance : '+(M&&M.l)+' ligne(s)');
await shot('macarte_porte');
// survoler une autre ambiance : ta carte dans sa nappe (celle du haut du Pass), la carte garde sa taille et sa place ; rien n'est porté
const c0=await p.evaluate(()=>{const r=document.querySelector('#psc-carte .ps-tc').getBoundingClientRect();return [Math.round(r.left),Math.round(r.width),Math.round(r.height)].join(',')});
await p.hover('#psc-op-m-m-olympe');await p.waitForTimeout(300);
R=await p.evaluate(()=>{const e=document.querySelector('#psc-carte>.psc-ap-amb.ps-m-olympe'), r=document.querySelector('#psc-carte .ps-tc').getBoundingClientRect();
  return {e:!!e,op:e?parseFloat(getComputedStyle(e,'::before').opacity):0,c:[Math.round(r.left),Math.round(r.width),Math.round(r.height)].join(','),eq:psCalc().P.eq.m}});
ok(R.e&&Math.abs(R.op-(clair?.22:.55))<.01&&R.c===c0&&R.eq==='m-cnossos','survoler une ambiance la montre dans sa nappe autour de ta carte ('+R.op+'), la carte garde sa taille ; rien n’est porté');
await p.mouse.move(4,500);await p.waitForTimeout(200);
// « Mes quatre chiffres » : quatre au plus, une au moins, dans l'ordre choisi. « Séances vérifiées » n'est qu'à qui a la synchro
// Tradovate (le compte de Hichem, 31 octobre 2026) : le membre des tests (tom@jedusor.fr) a sept bascules et trois chiffres de départ.
await p.click('#psc-r-ch');await p.waitForTimeout(300);
R=await p.evaluate(()=>({on:[...document.querySelectorAll('#ps .psc-chb.on')].map(b=>b.id.slice(7)).join(','),dis:document.querySelectorAll('#ps .psc-ch .psc-chb[aria-disabled="true"]').length,n:document.querySelectorAll('#ps .psc-ch .psc-chb').length,
  sv:!!document.getElementById('psc-ch-sv'),k3:!!document.querySelector('#psc-carte .ps-tc-k.k3'),sync:psSynchro()}));
ok(!R.sync&&R.n===9&&!R.sv&&R.on==='pay,chal,fil'&&R.dis===0&&R.k3,'Mes quatre chiffres : neuf au choix sans la synchro (dont les cartes du Codex et la série de l’Oracle) (ni « Séances vérifiées »), les trois de départ portés, la carte en trois chiffres');
await p.click('#psc-ch-su');await p.waitForTimeout(400);
R=await p.evaluate(()=>({ch:JSON.stringify(psCalc().P.eq.ch),dis:document.querySelectorAll('#ps .psc-ch .psc-chb[aria-disabled="true"]').length,
  tip:(document.querySelector('#psc-ch-dj')||{getAttribute(){}}).getAttribute('data-tip')}));
ok(R.ch==='["pay","chal","fil","su"]'&&R.dis===5&&R.tip==='Quatre au plus : retire-en un d’abord','un quatrième s’ajoute ; les autres attendent (« '+R.tip+' »)');
await p.click('#psc-ch-dj',{force:true});await p.waitForTimeout(300);
ok(await p.evaluate(()=>psCalc().P.eq.ch.length===4&&psCalc().P.eq.ch.indexOf('dj')<0),'un cinquième ne s’ajoute pas');
await p.click('#psc-ch-su');await p.waitForTimeout(400);await p.click('#psc-ch-dj');await p.waitForTimeout(500);
R=await p.evaluate(()=>({ch:JSON.stringify(psCalc().P.eq.ch),pub:JSON.stringify(psPublic().eq.ch),k:[...document.querySelectorAll('#psc-carte .ps-tc-k em')].map(e=>e.textContent).join('|'),
  foc:document.activeElement&&document.activeElement.id,o:(document.querySelector('#psc-ch-dj .psc-chb-o')||{}).textContent}));
ok(R.ch==='["pay","chal","fil","dj"]'&&R.pub===R.ch&&R.k==='Payouts certifiés|Challenges validés|Fils d’Ariane|Défis relevés','retirer « Paliers de succès », ajouter « Défis relevés » : la carte et le Pass publié suivent');
ok(R.foc==='psc-ch-dj'&&R.o==='4','le focus reste sur la bascule, son rang (4) se lit');
// Hichem (la synchro) : huit bascules, « Séances vérifiées » parmi les quatre de départ ; un « sv » porté ne se montre à personne d'autre.
R=await p.evaluate(()=>{const cu=currentUser, P=psEtat(), av=P.eq.ch;currentUser=Object.assign({},cu,{email:'hichemgff@gmail.com'});
  delete P.eq.ch;PS.ver++;PS.memo=null;pscCorps();
  const r={n:document.querySelectorAll('#ps .psc-ch .psc-chb').length,on:[...document.querySelectorAll('#ps .psc-chb.on')].map(b=>b.id.slice(7)).join(','),sv:/Séances vérifiées/.test(document.getElementById('psc-carte').textContent)};
  P.eq.ch=['sv','pay'];PS.ver++;PS.memo=null;r.cle=JSON.stringify(psChiffresCles(psEqPublic(P)));
  currentUser=cu;r.autre=JSON.stringify(psChiffresCles(psEqPublic(P)));r.carte=/Séances vérifiées/.test(psCarteDe(sfMoi()));
  P.eq.ch=av;PS.ver++;PS.memo=null;pscCorps();return r});
ok(R.n===10&&R.on==='pay,chal,fil,sv'&&R.sv&&R.cle==='["sv","pay"]','avec la synchro (Hichem) : dix bascules, les quatre de départ dont « Séances vérifiées »');
ok(R.autre==='["pay"]'&&!R.carte,'sans la synchro, un « sv » choisi ne se montre pas (« '+R.autre+' »)');
R=await p.evaluate(()=>{const P=psEtat(), av=P.eq.ch;P.eq.ch=['pay'];PS.ver++;PS.memo=null;pscCorps();const d=document.getElementById('psc-ch-pay').getAttribute('aria-disabled'), t=document.getElementById('psc-ch-pay').getAttribute('data-tip');
  pscChiffre('pay');const r={d,t,reste:JSON.stringify(P.eq.ch)};P.eq.ch=av;PS.ver++;PS.memo=null;pscCorps();return r});
ok(R.d==='true'&&R.t==='Garde au moins un chiffre'&&R.reste==='["pay"]','un chiffre au moins (« '+R.t+' »)');
// les insignes : trois au plus sur la carte
await p.click('#psc-r-in');await p.waitForTimeout(300);
await p.click('#psc-in-0');await p.waitForTimeout(500);
R=await p.evaluate(()=>({in:JSON.stringify(psCalc().P.eq.in),pub:JSON.stringify(psPublic().eq.in),carte:document.querySelectorAll('#psc-carte .ps-tc-in .ps-tc-ins').length,lab:(document.querySelector('#psc-carte .ps-tc-ins')||{getAttribute(){}}).getAttribute('aria-label')}));
ok(R.in===R.pub&&/^\["w1:/.test(R.in||'')&&R.carte===1&&/^Champion de la semaine du /.test(R.lab||''),'un insigne sur ta carte (« '+R.lab+' ») et dans ton Pass publié');
await controle('Ma carte');
// Le Fil : ton avatar à la place de ta photo ; jamais de typographie ni d'ambiance
await p.evaluate(()=>{soc.onglet='fil';renderCommu()});await p.waitForTimeout(1600);
R=await p.evaluate(()=>({av:document.querySelectorAll('#soc-host .ps-avt.ps-a-lune').length,pol:document.querySelectorAll('#soc-host .cm-post .ps-pol, #soc-host .cm-post [data-pol]').length,amb:document.querySelectorAll('#soc-host .ps-amb').length,
  photo:document.querySelectorAll('#soc-host img.cm-av').length}));
ok(R.av>0,'dans le Fil, ton avatar remplace ta photo ('+R.av+' fois)');
ok(R.pol===0&&R.amb===0,'jamais de typographie ni d’ambiance dans le Fil');
await shot('fil_avatar');
// Le profil d'un autre (QuantKid, passdemo) : son avatar, sa typographie dans l'en-tête, sa carte
await p.evaluate(()=>sfProfil('u6'));await p.waitForTimeout(1600);
R=await p.evaluate(async()=>{try{await document.fonts.load('400 30px "Monoton"')}catch(e){}const h=document.querySelector('.cm-ig-l1 h2');
  return {ff:h&&getComputedStyle(h).fontFamily,pol:(h&&h.querySelector('[data-pol]')||{getAttribute(){}}).getAttribute('data-pol'),av:!!document.querySelector('.cm-ig-av .ps-avt.ps-a-cyber'),
    lv:h&&h.querySelector('.ps-lv')&&getComputedStyle(h.querySelector('.ps-lv')).fontFamily}});
ok(/Monoton/.test(R.ff||'')&&R.pol==='p-cyber'&&!/Monoton/.test(R.lv||''),'le profil de QuantKid : son pseudo dans sa typographie (Monoton) — le sceau garde la sienne');
ok(R.av,'… et son avatar Cyber-Minotaure à la place de sa photo');
await p.evaluate(()=>{sf.svTab='trophees';renderCommu()});await p.waitForTimeout(1000);
R=await p.evaluate(()=>{const c=document.querySelector('.cm-ig-carte .ps-tc');return {cls:c&&c.className,ps:c&&c.querySelector('.ps-tc-ps').className,av:!!(c&&c.querySelector('.ps-avt.ps-a-cyber')),
  ff:c&&getComputedStyle(c.querySelector('.ps-tc-ps')).fontFamily,k:c?c.querySelectorAll('.ps-tc-k>span').length:0}});
ok(/ps-amb ps-m-cnossos/.test(R.cls||'')&&/ps-p-cyber/.test(R.ps||'')&&/Monoton/.test(R.ff||'')&&R.av,'sa carte (Trophées) : son avatar, sa typographie, son ambiance');
ok(R.k>=1&&R.k<=4,'quatre chiffres au plus sur sa carte ('+R.k+')');
await shot('profil_u6');
// La carte en image : avec l'avatar, la typographie et l'ambiance
R=await p.evaluate(async()=>{const c=await psCarteImage(sfMoi());if(!c)return null;const d=c.getContext('2d').getImageData(540,470,1,1).data;return {w:c.width,h:c.height,px:[d[0],d[1],d[2]]}});
ok(R&&R.w===1080&&R.h===1350,'la carte en image (1 080 × 1 350), avec ton avatar, ta typographie et ton ambiance');
await p.evaluate(()=>{sf.svTab='apercu';psOuvrir('carte')});await p.waitForTimeout(1200);

/* ── 13. Le clavier dans les onglets ── */
await p.click('#ps-t-saison');await p.waitForTimeout(500);
await p.focus('#ps-t-saison');await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);
R=await p.evaluate(()=>({o:PSU.onglet,foc:document.activeElement.id,sel:document.getElementById('ps-t-defis').getAttribute('aria-selected')}));
ok(/defis|quetes|oracle/.test(R.o)&&R.foc==='ps-t-defis'&&R.sel==='true','→ passe à l’onglet suivant, le focus suit');
await p.keyboard.press('End');await p.waitForTimeout(300);
ok(await p.evaluate(()=>psGroupeDe(PSU.onglet)[0]==='profil'),'Fin : le dernier onglet (le Profil)');

/* ── 14. Le Classement de l'alpha ── */
await p.evaluate(()=>{soc.onglet='classement';soc.clBoard='gloire';soc.periode='tout';soc.clQui='tous';renderCommu()});await p.waitForTimeout(2200);
R=await p.evaluate(()=>{const pod=[...document.querySelectorAll('#soc-host .cc-pod-c')];
  return {pod:pod.map(x=>x.className),ps:pod.map(x=>(x.querySelector('.cc-pod-ps')||{}).textContent),lg:document.querySelectorAll('#soc-host .cc-lg-c').length,
    moi:(document.querySelector('#soc-host .cc-lg-c.moi .cc-lg-t b')||{}).textContent,rows:[...document.querySelectorAll('#soc-host .cc-cl-tab .cc-cl-r, #soc-host .cc-cl-tab [data-uid]')].length,
    txt:document.getElementById('soc-host').innerText,ec:(document.querySelector('#soc-host .cc-moi-ec')||{}).textContent}});
ok(R.pod.length===3&&R.ps[0]==='QuantKid'&&/ps-b-minotaure/.test(R.pod[0]),'le podium : QuantKid champion, sur la bannière qu’il porte');
ok(await p.evaluate(()=>{const b=document.querySelector('#soc-host .cc-pod-c.r1 .cc-pod-ps');return !!b&&/ps-pol ps-p-cyber/.test(b.className)&&/Monoton/.test(getComputedStyle(b).fontFamily)}),
  'son pseudo sur le podium, dans sa typographie (Cyber-Minotaure, Monoton)');
ok(await p.evaluate(()=>!!document.querySelector('#soc-host .cc-pod-c.r1 .cc-pod-av .ps-avt.ps-a-cyber')),'… et son avatar à la place de sa photo');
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
// (depuis la Communauté « dans une autre sphère », la bannière est un bloc à part en tête du profil, .sph-ban)
R=await p.evaluate(()=>({ban:[(document.querySelector('.cm-ig-h')||{}).className,(document.querySelector('.cm-ig-h .sph-ban')||{}).className].join(' '),h2:(document.querySelector('.cm-ig-h h2 .ps-lv')||{}).textContent,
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
  await p.evaluate(()=>psCofChoisir(PS_COFFRES_ORDRE.find(k=>Number(psCalc().P.co[k])>0)));await p.waitForTimeout(200);
  ok(await p.evaluate(()=>{const h=document.getElementById('ps-cofd-v');return !PS3.vit&&!document.querySelector('canvas.ps3-vit')&&!!h.querySelector('.ps-co')
    &&!h.hasAttribute('tabindex')&&!h.hasAttribute('aria-describedby')&&!document.getElementById('ps-cofd-aide')&&!/en 3D/.test(h.getAttribute('aria-label')||'')}),'sans three : la vitrine montre le coffre en image, sans rien promettre (ni au clavier, ni « en 3D », ni l’aide)');
  await p.click('#ps-cofd-ouv');await p.waitForTimeout(300);
  R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv');return {joue:o.classList.contains('joue'),p3d:o.classList.contains('p3d'),cv:!!o.querySelector('canvas.ps3-cv'),an:getComputedStyle(o.querySelector('.ps-ouv-cof')).animationName}});
  ok(R.joue&&!R.p3d&&!R.cv&&/ps-co-pose/.test(R.an),'sans three : l’ouverture d’avant (le coffre en CSS se pose)');
  await p.keyboard.press('Escape');await p.waitForTimeout(300);
  // Échap tout de suite après « Ouvrir » (la fenêtre encore à son premier fondu) : le coffre se ferme, jamais la Communauté
  // (son clavier, sur window, passe avant celui du Pass : il la quittait et laissait la fenêtre ouverte, la page figée).
  const cmx0=await p.evaluate(()=>{const P=psEtat();P.co.bronze=(P.co.bronze||0)+1;PS.ver++;PS.memo=null;psOuvrir('coffres');psCofChoisir('bronze');return !!(typeof CMX!=='undefined'&&CMX.on)});await p.waitForTimeout(600);
  await p.click('#ps-cofd-ouv');await p.keyboard.press('Escape');await p.waitForTimeout(400);
  R=await p.evaluate(()=>({vue:currentView,cmx:!!(typeof CMX!=='undefined'&&CMX.on),on:document.getElementById('ps-ouv').classList.contains('on'),fige:document.documentElement.classList.contains('ps-ouv-on')}));
  ok(R.vue==='commu'&&R.cmx===cmx0&&!R.on&&!R.fige,'Échap tout de suite après « Ouvrir » : le coffre se ferme, la Communauté reste ('+R.vue+(cmx0?', en plein écran':'')+')');
  await p.evaluate(()=>{PS3.pret=window.__p3;PS3.ko=false});
 }}

/* ── 16. Le mouvement réduit : le coffre s'ouvre sans animation ── */
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');psOuvrir('coffres')});await p.waitForTimeout(1200);
const reste=await p.evaluate(()=>Object.values(psCalc().P.co).reduce((a,b)=>a+b,0));
if(reste>0){
  await p.evaluate(()=>psCofChoisir(PS_COFFRES_ORDRE.find(k=>Number(psCalc().P.co[k])>0)));await p.waitForTimeout(200);
  await p.click('#ps-cofd-ouv');await p.waitForTimeout(150);
  R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv');return {joue:o.classList.contains('joue'),an:getComputedStyle(o.querySelector('.ps-ouv-t')).animationName,foc:!!document.activeElement.closest('#ps-ouv')}});
  ok(!R.joue&&(R.an==='none'||!R.an)&&R.foc,'mouvement réduit : tout est posé tout de suite, le focus dans la fenêtre');
  await p.keyboard.press('Escape');await p.waitForTimeout(200);
}
await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));
ok(natives===0,'aucune boîte native');
console.log(errs.length?errs.join('\n'):'aucune erreur de la page');
if(errs.length)process.exitCode=1;
await fin();
