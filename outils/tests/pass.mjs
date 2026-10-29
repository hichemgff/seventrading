// Le Pass de la Communauté (outils/communaute/pass*.js ; 23 octobre 2026, « gamifier l'espace communauté comme l'a fait
// Lucid avec Prop Pass » ; dans un univers de trading et de finance depuis le 29 octobre 2026) : les points de la saison lus
// dans les données (recalculés à part), le niveau et la ligue (Micro cap → Blue chip), le bandeau des cotes de la Communauté,
// la carte de trader en fiche de cotation, la piste et ses voies évaluation et financée, réclamer et « Tout réclamer », les
// défis, les lots et leur exécution, la Bourse (la cote du jour, l'opportunité, l'indice), le portefeuille (sa valeur à la
// cote, porter, retirer, vendre au prix acheteur), les succès (jamais de points), l'historique (la courbe de la saison), la
// capsule de la barre, la notification d'un niveau, la carte en image (1080 × 1350), ce que portent les autres (le Fil, un
// profil), le Classement de la saison (podium, ligues, ta place, aucun montant), le clavier, le mouvement réduit, rien de
// natif ni qui déborde.
//   node pass.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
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
if(!mobile)ok(R.chip&&/niveau 11, ligue Small cap, 200 ticks, \d+ récompenses à réclamer/.test(R.chipLab||''),'la capsule de la barre : ton niveau et tes ticks ('+R.chipLab+')');
ok(new RegExp(R.rec+' récompenses à réclamer').test(R.tabLab||''),'l’onglet dit ce qui attend ('+R.tabLab+')');
if(!mobile){await p.click('#cmx-b-pass');}else{await p.evaluate(()=>psOuvrir())}
await p.waitForTimeout(1600);
R=await p.evaluate(()=>({o:soc.onglet,ps:!!document.getElementById('ps'),onglet:PSU.onglet}));
ok(R.o==='pass'&&R.ps&&R.onglet==='saison','la capsule ouvre le Pass, sur la saison');

/* ── 2. Les points de la saison, lus dans les données (recalculés à part) ── */
// octobre (jours de bourse du 1er au 22) : 16 bilans de Discipline × 40, 13 journées parfaites × 30 (les 5, 15 et 20 ne
// le sont pas), 8 équations posées × 30, 5 séances notées et commentées × 30, un challenge validé le 15 × 250, la visite
// d'aujourd'hui 20 → 1 690 ; niveau 11 (1 640 ≤ 1 690 < 1 848), ligue Small cap.
R=await p.evaluate(()=>{const C=psCalc();return {g:C.g,n:C.N.n,l:C.L.id,fils:C.fils,dr:C.P.dr,S:C.S.id,de:C.S.de,
  h2:document.querySelector('#ps .ps-niv-t h2').textContent,xp:document.querySelector('#ps .ps-xp-p').getAttribute('aria-valuenow'),
  lg:document.querySelector('#ps .ps-lg').textContent,ks:[...document.querySelectorAll('#ps .ps-k b')].map(x=>x.textContent)}});
ok(R.S==='S1'&&R.de==='2026-10-01'&&await p.evaluate(()=>psSaison().nom==='L’Ouverture'),'la saison 1, « L’Ouverture », a commencé le 1er octobre');
ok(R.g===1690,'les points de la saison : 1 690 ('+R.g+')');
ok(R.n===11&&R.l==='argent'&&/Niveau 11/.test(R.h2),'niveau 11, ligue Small cap');
ok(/Ligue Small cap · ligue Mid cap au niveau 25/.test(R.lg),'la ligue et la suivante ('+R.lg+')');
ok(+R.xp===Math.round((1690-1640)/(1848-1640)*100),'la barre vers le niveau 12 ('+R.xp+' %)');
ok(R.fils===16&&R.dr===200,'16 bilans tenus (la constance), 200 ticks de bienvenue');
// Le bandeau des cotes : les traders cotés cette saison (et toi), du plus haut cours au plus bas ; un clic ouvre le profil.
R=await p.evaluate(()=>{const L=[...document.querySelectorAll('#ps .ps-tape .ps-tp-i:not([aria-hidden])')];
  return {n:L.length,cache:document.querySelectorAll('#ps .ps-tape .ps-tp-i[aria-hidden="true"][tabindex="-1"]').length,t:L.map(x=>x.querySelector('b').textContent),
    moi:(document.querySelector('#ps .ps-tape .ps-tp-i.moi')||{}).textContent||'',lab:(L[0]||{}).getAttribute&&L[0].getAttribute('aria-label'),
    an:getComputedStyle(document.querySelector('#ps .ps-tp-r')).animationName}});
ok(R.n>=7&&R.cache===R.n&&R.t[0]==='$QUANTK'&&/\$TOMJED/.test(R.moi)&&/1\s690/.test(R.moi),'le bandeau des cotes : '+R.n+' traders cotés, QuantKid en tête, toi compris (« '+R.moi.replace(/\s+/g,' ')+' »), le ruban doublé pour défiler sans fin');
ok(/QuantKid : 25\s200 points, plus 310 aujourd’hui/.test(R.lab||'')&&R.an==='ps-tape','chaque cote se lit au lecteur d’écran ('+R.lab+'), le ruban défile');
// La carte de trader, en fiche de cotation : le symbole, le cours, sa variation du jour, la courbe des 30 jours.
R=await p.evaluate(()=>{const c=document.querySelector('#ps .ps-tc-moi');return {tk:(c.querySelector('.ps-tc-tk')||{}).textContent,px:(c.querySelector('.ps-tc-px b')||{}).textContent,
  vr:(c.querySelector('.ps-tc-var')||{}).textContent,sp:c.querySelectorAll('.ps-tc-sp polyline').length,pts:(c.querySelector('.ps-tc-sp polyline')||{}).getAttribute&&c.querySelector('.ps-tc-sp polyline').getAttribute('points').split(' ').length}});
ok(R.tk==='$TOMJED'&&/^1\s690$/.test(R.px||'')&&/\+20 · \+1,2 %/.test(R.vr||'')&&R.sp===1&&R.pts===31,'ta carte : $TOMJED, 1 690 pts, '+R.vr+', la courbe de tes 30 jours');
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

/* ── 4. Tout réclamer ── */
// Les défis de la semaine sont tirés au sort chaque lundi : les points attendus se lisent dans les défis faits, pas encore pris.
const avant=await p.evaluate(()=>{const D=psDefis(), gd=[].concat(D.jour.map(e=>[e,PS_DEF_R.jour.g]),D.sem.map(e=>[e,PS_DEF_R.sem.g]),[[D.mois,PS_DEF_R.mois.g]])
  .reduce((t,[e,g])=>t+(e.fait&&!e.pris?g:0),0);return {n:psAReclamer().n,g:psCalc().g,suc:psAReclamer().suc,gd}});
await p.click('#ps .ps-rec .ps-or');await p.waitForTimeout(800);
R=await p.evaluate(()=>({n:psAReclamer().n,g:psCalc().g,niv:psCalc().N.n,dr:psCalc().P.dr,co:psCalc().P.co,toast:(document.querySelector('#ps-toast.on')||{}).textContent}));
ok(R.n===0,'« Tout réclamer » : plus rien n’attend ('+avant.n+' réclamées)');
ok(R.g===avant.g+avant.gd,'les succès ne donnent pas de points : seuls les défis faits en donnent (+'+avant.gd+' → '+R.g+')');
ok(/réclamées/.test(R.toast||''),'un message résume ce qui est reçu');
const nCo=Object.values(R.co).reduce((a,b)=>a+b,0);
ok(nCo>0,'des lots à ouvrir ('+JSON.stringify(R.co)+')');
await shot('tout');

/* ── 5. Les lots : les ouvrir (un ordre qui s'exécute), les acheter ── */
await p.click('#ps-t-coffres');await p.waitForTimeout(700);
const inv0=await p.evaluate(()=>Object.keys(psCalc().P.inv).length);
const dr1=await p.evaluate(()=>psCalc().P.dr);
await p.click('#ps .ps-cof .ps-cof-a .ps-b:not(.off)');await p.waitForTimeout(400);
R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv');return {on:o&&o.classList.contains('on'),role:o&&o.getAttribute('role'),modal:o&&o.getAttribute('aria-modal'),lab:o&&o.getAttribute('aria-labelledby'),fig:document.documentElement.classList.contains('ps-ouv-on')}});
ok(R.on&&R.role==='dialog'&&R.modal==='true'&&R.lab==='ps-ouv-t'&&R.fig,'ouvrir un lot : une fenêtre (dialog modal), la page figée');
R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv');return {tk:(o.querySelector('.ps-tk')||{}).textContent||'',bar:getComputedStyle(o.querySelector('.ps-tk-bar>i')).animationName,att:getComputedStyle(o.querySelector('.ps-tk-st .att')).opacity}});
ok(/Ordre/.test(R.tk)&&/Achat1 × Lot (micro|mini|standard)|Achat1 × Bloc/.test(R.tk.replace(/\s+/g,''))||/1 × (Lot|Bloc)/.test(R.tk),'le ticket d’ordre se pose : « '+R.tk.replace(/\s+/g,' ').slice(0,60)+'… »');
ok(R.bar==='ps-tk-bar'&&+R.att>.5,'sa barre d’exécution se remplit, « En attente… »');
await shot('ouvre1');
await p.waitForTimeout(2200);
R=await p.evaluate(()=>({t:document.getElementById('ps-ouv-t').textContent,p:document.querySelector('#ps-ouv p').textContent,foc:document.activeElement&&document.activeElement.closest&&!!document.activeElement.closest('#ps-ouv'),
  inv:Object.keys(psCalc().P.inv).length,dr:psCalc().P.dr,vif:(document.getElementById('ps-vif')||{}).textContent}));
ok(R.t&&(R.inv===inv0+1||R.dr>dr1),'l’ordre exécuté livre un objet, ou des ticks pour un doublon ('+R.t+' · '+R.p+')');
ok(await p.evaluate(()=>{const o=document.getElementById('ps-ouv');return +getComputedStyle(o.querySelector('.ps-tk-st .att')).opacity<.1&&/Exécuté/.test(o.querySelector('.ps-tk-st .ok').textContent)}),'« En attente… » est devenu « Exécuté »');
ok(R.foc,'le focus est dans la fenêtre');
ok(/exécuté : /.test(R.vif||''),'un lecteur d’écran l’entend ('+R.vif+')');
await shot('ouvre2');
// Tab reste dans la fenêtre, Échap la ferme et rend le focus
for(let i=0;i<4;i++)await p.keyboard.press('Tab');
ok(await p.evaluate(()=>!!document.activeElement.closest('#ps-ouv')),'Tab reste dans la fenêtre');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
R=await p.evaluate(()=>({on:document.getElementById('ps-ouv').classList.contains('on'),fig:document.documentElement.classList.contains('ps-ouv-on'),foc:document.activeElement&&(document.activeElement.className||'')}));
ok(!R.on&&!R.fig,'Échap ferme la fenêtre');
// acheter un lot micro (300 ticks)
const dr2=await p.evaluate(()=>psCalc().P.dr), cb=await p.evaluate(()=>psCalc().P.co.bronze||0);
if(dr2>=300){await p.evaluate(()=>{const c=[...document.querySelectorAll('#ps .ps-cof')].find(x=>/Lot micro/.test(x.textContent));c.querySelector('.ps-cof-a .ps-b:last-child').click()});
  await p.waitForTimeout(500);
  R=await p.evaluate(()=>({dr:psCalc().P.dr,co:psCalc().P.co.bronze||0}));
  ok(R.dr===dr2-300&&R.co===cb+1,'acheter un lot micro : −300 ticks, un lot de plus');}
await controle('les lots');

/* ── 6. La Bourse : l'indice, l'opportunité du jour, la sélection à la cote ── */
await p.click('#ps-t-agora');await p.waitForTimeout(700);
R=await p.evaluate(()=>{const A=psAgora();return {une:A.une,prix:A.uneP,items:A.items.length,html:document.querySelectorAll('#ps .ps-agc').length,
  sp:(document.querySelector('#ps .ps-une .ps-px em')||{}).textContent}});
ok(R.une&&R.items===6&&R.html===6&&R.sp==='−20 %','la Bourse du jour : l’opportunité (−20 %), six autres valeurs');
R=await p.evaluate(()=>{const A=psAgora(), id=A.items[0], c=psCote(id), c1=psCote(id,psDec(psAuj(),-1)), L=psCoteSerie(id,30), b=PS_RARE[PS_OBJ[id].r].prix;
  const li=[...document.querySelectorAll('#ps .ps-wl>.ps-agc')].find(x=>x.querySelector('[onclick*="\''+id+'\'"]'));
  const tous=psCotes().every(k=>{for(let i=0;i<90;i++){const v=psCote(k,psDec(psAuj(),-i)), bb=PS_RARE[PS_OBJ[k].r].prix;if(v<bb*.77||v>bb*1.29)return false}return true});
  return {uneP:A.uneP,cU:psCote(A.une),c,c1,b,n:L.length,der:L[29],
    px:(li.querySelector('.ps-wl-p b')||{}).textContent,vr:(li.querySelector('.ps-vr')||{}).textContent,cb:li.querySelectorAll('.ps-wl-c polyline').length,
    ix:(document.querySelector('#ps .ps-ix-t>b')||{}).textContent,tous,rb:psRemb(id),meme:psCote(id)===c}});
const vAtt=(R.c-R.c1)/R.c1*100;
ok(R.uneP===Math.round(R.cU*.8)&&R.n===30&&R.der===R.c&&R.meme,'la cote du jour, la même à chaque lecture ; l’opportunité à 80 % de sa cote ('+R.cU+' → '+R.uneP+')');
ok(+R.px.replace(/\D/g,'')===R.c&&R.cb===1&&new RegExp((vAtt>0?'\\+':vAtt<0?'−':'')+Math.abs(Math.round(vAtt*10)/10).toLocaleString('fr-FR',{minimumFractionDigits:1})).test(R.vr),'une ligne de cotation : '+R.px+' ticks, '+R.vr+' (face à la veille), sa courbe des 30 jours');
ok(R.tous&&R.rb===Math.round(R.c*.4),'chaque cote reste dans ±25 % de sa notation sur 90 jours ; le prix acheteur, 40 % de la cote');
ok(/^1\s?\d{3},\d$|^\d{3},\d$/.test(R.ix||''),'l’indice de la Bourse ('+R.ix+')');
R=await p.evaluate(()=>{const A=psAgora(), P=psCalc().P;const it=A.items.find(id=>!P.inv[id]&&psPrixAgora(id)<=P.dr);return it?{id:it,p:psPrixAgora(it),dr:P.dr}:null});
if(R){await p.evaluate(id=>{const c=[...document.querySelectorAll('#ps .ps-agc')].find(x=>x.querySelector('[onclick*="\''+id+'\'"]'));c.querySelector('[onclick*="psAcheterClic"]').click()},R.id);
  await p.waitForTimeout(500);
  const Q=await p.evaluate(id=>({a:!!psCalc().P.inv[id],dr:psCalc().P.dr}),R.id);
  ok(Q.a&&Q.dr===R.dr-R.p,'acheter à la Bourse : l’objet est à toi, sa cote est payée ('+R.id+', '+R.p+')');}
else ok(true,'(rien d’abordable à la Bourse aujourd’hui)');
await shot('agora',true);

/* ── 7. Le portefeuille : sa valeur à la cote, porter, retirer, vendre au prix acheteur ── */
await p.click('#ps-t-collection');await p.waitForTimeout(700);
R=await p.evaluate(()=>{const P=psCalc().P;let v=0;Object.keys(P.inv).forEach(id=>{if(PS_OBJ[id])v+=psCote(id)});
  return {v,aff:(document.querySelector('#ps .ps-pfv .ps-ix-t>b')||{}).textContent||'',c:document.querySelectorAll('#ps .ps-pfv polyline').length,q:document.querySelectorAll('#ps .ps-ob .ps-ob-q').length}});
ok(+R.aff.replace(/\D/g,'')===R.v&&R.c===1&&R.q>=10,'la valeur du portefeuille à la cote du jour ('+R.aff+'), sa courbe, la cote de chaque objet');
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
  ok(!Q.a&&Q.dr===dv.dr+dv.rb,'vendu au prix acheteur : il quitte le portefeuille, 40 % de sa cote revient ('+aVendre+', +'+dv.rb+')');
}
await controle('le portefeuille');

/* ── 8. Les succès : des ticks et des lots, jamais de points ── */
await p.click('#ps-t-succes');await p.waitForTimeout(700);
R=await p.evaluate(()=>{const L=psSucces();return {n:L.length,pret:L.filter(e=>e.pret).length,txt:(document.querySelector('#ps .ps-suc-tot')||{}).textContent}});
ok(R.n===14,'14 succès, cinq paliers chacun');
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

/* ── 10. L'historique : la courbe de la saison, les points jour par jour, les mouvements ── */
await p.click('#ps-t-activite');await p.waitForTimeout(700);
R=await p.evaluate(()=>({j:document.querySelectorAll('#ps .ps-act>li').length,tx:[...document.querySelectorAll('#ps .ps-tx li b')].map(x=>x.textContent)}));
ok(R.j>=16,'tes points jour par jour depuis le 1er octobre ('+R.j+' jours)');
const Cb=await p.evaluate(()=>{const g=document.querySelector('#ps .ps-crb-g');return {lab:g&&g.getAttribute('aria-label'),role:g&&g.getAttribute('role'),bar:document.querySelectorAll('#ps .ps-crb-v rect').length,max:document.querySelectorAll('#ps .ps-crb-v rect.max').length,
  k:[...document.querySelectorAll('#ps .ps-crb-k b')].map(x=>x.textContent)}});
ok(Cb.role==='img'&&/^Ta saison : \d[\d\s]* points en \d+ jours actifs/.test(Cb.lab||'')&&Cb.bar>=16&&Cb.max===1,'la courbe de la saison : le cours et les points de chaque jour, le plus fort éclairé ('+(Cb.lab||'').slice(0,60)+'…)');
ok(R.tx.length>=10&&R.tx.some(t=>/^(Succès|Niveau|Défi|Premier pas)/.test(t)),'tes mouvements : ce que tu as réclamé ('+R.tx.filter(t=>!/^[+−-]/.test(t)).slice(0,3).join(' · ')+'…)');

/* ── 11. Un niveau de plus : la notification ── */
R=await p.evaluate(()=>{const P=psCalc().P;P.vu={s:'S1',n:9,g:1300};PS.dem=true;psVerifierNiveau();
  const N=notifEtat(getUserData()), x=(N.liste||[]).find(y=>y.t==='pass');return x?{n:x.n,de:x.de,c:ntfContenu(x)}:null});
ok(R&&R.n===11&&R.de===9&&/Niveau 11/.test(R.c.t+' '+R.c.b),'monter de niveau arrive dans la cloche ('+(R&&R.c.t)+')');

/* ── 12. La carte de trader : l'image ── */
R=await p.evaluate(async()=>{const c=await psCarteImage(sfMoi());return c?{w:c.width,h:c.height}:null});
ok(R&&R.w===1080&&R.h===1350,'la carte de trader en image : 1080 × 1350');

/* ── 13. Le clavier dans les onglets ── */
await p.click('#ps-t-saison');await p.waitForTimeout(500);
await p.focus('#ps-t-saison');await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);
R=await p.evaluate(()=>({o:PSU.onglet,foc:document.activeElement.id,sel:document.getElementById('ps-t-defis').getAttribute('aria-selected')}));
ok(R.o==='defis'&&R.foc==='ps-t-defis'&&R.sel==='true','→ passe à l’onglet suivant, le focus suit');
await p.keyboard.press('End');await p.waitForTimeout(300);
ok(await p.evaluate(()=>PSU.onglet==='activite'),'Fin : le dernier onglet');

/* ── 14. Le Classement de la saison (aux points) ── */
await p.evaluate(()=>{soc.onglet='classement';soc.clBoard='gloire';soc.periode='tout';soc.clQui='tous';renderCommu()});await p.waitForTimeout(2200);
R=await p.evaluate(()=>{const pod=[...document.querySelectorAll('#soc-host .cc-pod-c')];
  return {pod:pod.map(x=>x.className),ps:pod.map(x=>(x.querySelector('.cc-pod-ps')||{}).textContent),lg:document.querySelectorAll('#soc-host .cc-lg-c').length,
    moi:(document.querySelector('#soc-host .cc-lg-c.moi .cc-lg-t b')||{}).textContent,rows:[...document.querySelectorAll('#soc-host .cc-cl-tab .cc-cl-r, #soc-host .cc-cl-tab [data-uid]')].length,
    txt:document.getElementById('soc-host').innerText,ec:(document.querySelector('#soc-host .cc-moi-ec')||{}).textContent}});
ok(R.pod.length===3&&R.ps[0]==='QuantKid'&&/ps-b-minotaure/.test(R.pod[0]),'le podium : QuantKid champion, sur la bannière qu’il porte');
ok(R.ps[1]==='Marco.ES'&&R.ps[2]==='SniperNQ','puis Marco.ES et SniperNQ');
ok(R.lg===6&&R.moi==='Small cap','les six ligues (Micro cap → Blue chip), la tienne éclairée');
ok(/pts pour passer devant/.test(R.ec||''),'ta place dit ce qu’il te manque ('+(R.ec||'').trim()+')');
ok(!/\$\s?\d/.test(R.txt)&&/Classement de la saison/.test(R.txt),'aucun montant dans le Classement de la saison');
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

/* ── 16. Le mouvement réduit : le lot s'ouvre sans animation ── */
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
