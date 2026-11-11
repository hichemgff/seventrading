// Les objets du Minotor Pass, dessinés (7 novembre 2026 ; outils/communaute/pass-cosmetiques.js et .css ; note communaute-pass-cosmetiques),
// sur le Firestore simulé (sfmock.mjs, passdemo.mjs) :
//  · aucun identifiant d'avant perdu (ni renommé, ni changé de genre ou de rareté) ; les nouveaux objets entrent dans les coffres, la
//    Néo-Agora et le marché (ni de départ ni de la piste), aux prix et aux chances de leur rareté, des identifiants que les règles du
//    marché acceptent et que psLirePublic relit ;
//  · chaque cadre a son dessin (un SVG valide, posé en fond de la bordure), lisible à 24 px (la bande de métal pleine, des couleurs
//    distinctes), net à 150 px ; chaque avatar sa pièce (son image se charge, ses deux tailles) ou sa médaille ; chaque bannière son
//    œuvre (ses deux tailles) ou son décor ; le registre des images (licence libre, musée, numéro, lien) ;
//  · « Ma carte » : des aperçus grands dans chaque rangée (avatars, cadres, bannières), la carte de trader (l'œuvre en haut, le cadre de
//    la carte selon la rareté de ce qu'on porte, le cabochon), ses insignes en médailles ; la carte en image (1 080 × 1 350) ; le Fil
//    (une photo encadrée) ; rien de natif, aucun title, rien qui déborde, aucune animation sur une œuvre, aucune erreur ; en clair, la
//    carte et ses objets restent sombres.
//   node passcos.mjs [largeur hauteur]   (1440 900 ; aussi 390 844 ; JD_CLAIR=1 ; JD_DPR=2 pour des captures nettes)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {passDemo} from './passdemo.mjs';
import fs from 'fs'; import path from 'path';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760,suf=(process.env.JD_CLAIR==='1'?'clair_':'')+W;
const RAC=path.resolve(S,'../../'), ART=path.join(RAC,'pass-art');
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
// Les objets d'avant le 7 novembre 2026 : des traders les possèdent, ils ne changent jamais d'identifiant, de genre ni de rareté.
const ANCIENS={cadre:{'c-verre':'commun','c-ardoise':'commun','c-nuit':'commun','c-acier':'peucommun','c-marbre':'peucommun','c-bronze':'peucommun','c-egee':'rare','c-meandre':'rare','c-fil':'rare','c-aurore':'epique','c-pourpre':'epique','c-obsidienne':'epique','c-labyrinthe':'legendaire','c-or':'legendaire','c-minotaure':'mythique','c-olympe':'mythique'},
  banniere:{'b-nuit':'commun','b-ardoise':'commun','b-sable':'commun','b-marbre':'peucommun','b-aube':'peucommun','b-egee':'rare','b-bougies':'rare','b-labyrinthe':'epique','b-meandre':'epique','b-aurore':'epique','b-pourpre':'legendaire','b-or':'legendaire','b-minotaure':'mythique','b-olympe':'mythique'},
  titre:{'t-apprenti':'commun','t-hoplite':'commun','t-scalpeur':'peucommun','t-veilleur':'peucommun','t-stoique':'peucommun','t-argonaute':'rare','t-gardien':'rare','t-stratege':'rare','t-patient':'rare','t-discipline':'epique','t-oracle':'epique','t-thesee':'legendaire','t-maitre':'legendaire','t-heros':'legendaire','t-minotaure':'mythique','t-heracles':'mythique'},
  citation:{'q-plan':'commun','q-trade':'commun','q-stop':'commun','q-ego':'peucommun','q-patience':'peucommun','q-fil':'rare','q-calme':'rare','q-process':'epique','q-temps':'epique','q-labyrinthe':'legendaire'},
  cert:{'k-labyrinthe':'commun','k-bronze':'peucommun','k-marbre':'rare','k-egee':'rare','k-obsidienne':'epique','k-pourpre':'epique','k-minotaure':'legendaire'},
  avatar:{'a-taureau':'commun','a-sablier':'commun','a-flamme':'commun','a-lune':'peucommun','a-soleil':'peucommun','a-boussole':'peucommun','a-oeil':'rare','a-foudre':'rare','a-egide':'epique','a-marteau':'epique','a-oracle':'legendaire','a-cyber':'mythique'},
  police:{'p-systeme':'commun','p-hoplite':'commun','p-terminal':'peucommun','p-inscription':'peucommun','p-quantique':'rare','p-neon':'rare','p-olympe':'epique','p-oracle':'legendaire','p-cyber':'mythique'}};
// Les ambiances, retirées du Pass le 8 novembre 2026 (« Enlève les ambiances, ça sert à rien ») : plus aucune au catalogue ni à l'écran.
const AMB_RETIREES=['m-olympe','m-eos','m-egee','m-marbre','m-forge','m-tyr','m-midas','m-cnossos','m-londres','m-newyork','m-asie','m-cloture','m-salle','m-ouranos'];
const EXCL_AVANT={'c-ardoise':'A10','c-acier':'A40','c-egee':'A80','c-fil':'B10','c-labyrinthe':'A50','c-minotaure':'A100','b-marbre':'A70','b-labyrinthe':'A25','b-meandre':'B30','b-or':'B70','b-minotaure':'B100'};

/* ── 1. Le registre des images (sans la page) : les objets dessinés (cos-…) ── */
const REG=JSON.parse(fs.readFileSync(path.join(ART,'registre.json'),'utf8')).oeuvres.filter(e=>/^cos-/.test(e.id));
ok(REG.length>=30,'le registre a les images des objets ('+REG.length+' : avatars et bannières)');
ok(REG.every(e=>/^(CC0|Public domain)/i.test(e.licence||'')&&e.musee&&e.titre&&e.lien&&/^https:\/\//.test(e.lien)&&(e.court!=='The Met'||(e.numero&&e.objet))),'chaque image : une licence libre, son musée, son numéro, son titre, son lien');
ok(REG.every(e=>(e.cartes||[]).every(c=>/^cos:[abcqtkmp]-[a-z0-9-]+$/.test(c))),'chaque image dit l’objet qu’elle illustre (cos:<id>)');
const gros=REG.flatMap(e=>e.fichiers).filter(f=>fs.statSync(path.join(RAC,f)).size>190000);
ok(!gros.length,'des fichiers légers (aucun au-delà de 190 Ko)'+(gros.length?' : '+gros.join(' '):''));
const av=REG.filter(e=>/^cos-a-/.test(e.id)), petits=av.map(e=>fs.statSync(path.join(RAC,e.fichiers[1])).size);
ok(av.length>=12&&Math.max(...petits)<12000,'un avatar en petit pèse quelques Ko (le plus lourd : '+Math.round(Math.max(...petits)/1024)+' Ko)');

/* ── 2. La page ── */
const {p,b,errs,fin}=await ouvrir(8620+(W%13),W,H,false);
const shot=(n,full)=>p.screenshot({path:S+'shots/passcos_'+n+'_'+suf+'.png',fullPage:!!full}).catch(e=>console.log('(capture '+n+' : '+String(e.message).split('\n')[0]+')'));
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const reqArt=[];p.on('response',r=>{if(/\/pass-art\//.test(r.url()))reqArt.push([r.url(),r.status()])});
await empireGros(p);await communaute(p,{dm:true});await passDemo(p);
await p.evaluate(()=>{window.JD_TACHES_AUTO=false;switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();});
await p.waitForTimeout(2400);
const deborde=async()=>p.evaluate(()=>{const W=document.documentElement.clientWidth;
  const coupe=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a).overflowX;if(o==='hidden'||o==='clip'||o==='auto'||o==='scroll'){const r=a.getBoundingClientRect();return r.left>=-1&&r.right<=W+1}}return false};
  return [...document.querySelectorAll('#ps *')].filter(e=>{if(e.closest('#ps-piste,.ps-tabs,.ps-seg,.ps-plq,.ps-cofr,.psc-opts,#psa-defs'))return false;const r=e.getBoundingClientRect();return r.width>0&&(r.right>W+1||r.left<-1)&&!coupe(e)})
    .slice(0,4).map(e=>e.tagName+'.'+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,30)).join(', ')});

/* ── 3. Le catalogue : rien de perdu, les nouveaux branchés là où on les gagne ── */
let R=await p.evaluate(A=>{const perdus=[];Object.keys(A).forEach(t=>Object.keys(A[t]).forEach(id=>{const o=PS_OBJ[id];if(!o||o.t!==t||o.r!==A[t][id])perdus.push(id)}));
  const anciens=new Set(Object.keys(A).flatMap(t=>Object.keys(A[t])));
  const nouv=Object.keys(PS_OBJ).filter(id=>!anciens.has(id)&&/^[cbatq]-/.test(id)&&!PS_OBJ[id].excl);
  const parGenre={};nouv.forEach(id=>{const t=PS_OBJ[id].t;parGenre[t]=(parGenre[t]||0)+1});
  const pool=nouv.filter(id=>!psCoffrePool(PS_OBJ[id].r).includes(id)), vend=typeof psmEchangeable==='function'?nouv.filter(id=>!psmEchangeable(id)):[];
  const idsKo=Object.keys(PS_OBJ).filter(id=>id.length>40||!/^[a-z0-9-]+$/.test(id));
  const rar={};nouv.forEach(id=>{rar[PS_OBJ[id].r]=(rar[PS_OBJ[id].r]||0)+1});
  return {perdus,nouv:nouv.length,parGenre,pool,vend,idsKo,rar,depart:nouv.filter(id=>PS_OBJ[id].depart),
    tir:PS_COFFRES_ORDRE.map(c=>Object.values(PS_COFFRES[c].tir).reduce((s,v)=>s+v,0)),prix:Object.keys(PS_RARE).map(r=>PS_RARE[r].prix).join(','),
    excl:Object.keys({'c-ardoise':1,'c-acier':1,'c-egee':1,'c-fil':1,'c-labyrinthe':1,'c-minotaure':1,'b-marbre':1,'b-labyrinthe':1,'b-meandre':1,'b-or':1,'b-minotaure':1}).map(id=>id+'='+PS_OBJ[id].excl).join(' ')}},ANCIENS);
ok(!R.perdus.length,'aucun objet d’avant perdu, renommé d’identifiant, changé de genre ou de rareté'+(R.perdus.length?' : '+R.perdus.join(' '):''));
ok(R.excl===Object.keys(EXCL_AVANT).map(id=>id+'='+EXCL_AVANT[id]).join(' '),'la piste de la saison n’a pas changé');
ok((R.parGenre.cadre|0)>=10&&(R.parGenre.banniere|0)>=10&&(R.parGenre.avatar|0)>=10,'au moins dix nouveaux cadres, bannières et avatars ('+JSON.stringify(R.parGenre)+')');
ok(Object.keys(R.rar).length===6,'les nouveaux objets sur les six raretés ('+JSON.stringify(R.rar)+')');
ok(!R.pool.length&&!R.vend.length&&!R.depart.length,'chaque nouvel objet est dans les coffres de sa rareté et s’échange au marché (ni de départ, ni de la piste)'+(R.pool.length?' — hors coffres : '+R.pool.join(' '):''));
ok(R.tir.every(v=>v===100)&&R.prix==='250,600,1500,4000,10000,20000','les chances des coffres (100 % chacun) et les prix des raretés inchangés');
ok(!R.idsKo.length,'des identifiants que la règle du marché accepte (une chaîne de 40 caractères au plus)');
R=await p.evaluate(()=>{const L=psLirePublic({s:psSaison().id,n:12,g:2000,eq:{c:'c-ouroboros',b:'b-dionysos',a:'a-cresus',t:'t-cresus',q:'q-cycles'}});const e=(L&&L.eq)||{};return [e.c,e.b,e.a,e.t,e.q].join(' ')});
ok(R==='c-ouroboros b-dionysos a-cresus t-cresus q-cycles','ce qu’un autre porte se relit (psLirePublic : '+R+')');
R=await p.evaluate(()=>{const P=psEtat();return {ag:psAgora().map?psAgora():null}}).catch(()=>({}));

/* ── 4. Les cadres : un dessin chacun, lisibles à 24 px, nets à 150 px ── */
R=await p.evaluate(async()=>{
  const ids=Object.keys(PS_OBJ).filter(id=>PS_OBJ[id].t==='cadre'), sans=ids.filter(id=>!PS_CAD[id]), ko=[];
  ids.forEach(id=>{const d=new DOMParser().parseFromString(psCadSVG(id),'image/svg+xml');if(d.querySelector('parsererror'))ko.push(id)});
  // posés sur une photo de 24 px et de 150 px (la police à un tiers de la taille, comme dans la Communauté)
  const hote=document.createElement('div');hote.style.cssText='position:fixed;left:0;top:0;z-index:99999;display:flex;gap:4px;background:#000';document.body.appendChild(hote);
  const mesure=(id,sz)=>{hote.innerHTML=psCadrerForce('<span class="cm-av jd-av" style="--h:200;width:'+sz+'px;height:'+sz+'px;font-size:'+(sz/3)+'px;display:inline-grid;border-radius:50%">TO</span>',id);
    const e=hote.firstElementChild, cs=getComputedStyle(e);return {bw:parseFloat(cs.borderTopWidth),bg:/data:image\/svg\+xml/.test(cs.backgroundImage)}};
  const m24=ids.map(id=>Object.assign({id},mesure(id,24))), m150=ids.map(id=>Object.assign({id},mesure(id,150)));hote.remove();
  // la bande de métal à 24 px : pleine et de couleurs distinctes d'un cadre à l'autre
  const couleurs=[], vides=[];
  for(const id of ids){const im=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=psCadUrl(id)});if(!im){vides.push(id);continue}
    const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.drawImage(im,0,0,48,48);const d=x.getImageData(0,0,48,48).data;
    let n=0,a=0,r=0,g=0,bb=0;for(let k=0;k<48;k++){const t=k/48*Math.PI*2, px=Math.round(24+22*Math.cos(t)), py=Math.round(24+22*Math.sin(t)), o=(py*48+px)*4;n++;a+=d[o+3];r+=d[o];g+=d[o+1];bb+=d[o+2]}
    if(a/n<200)vides.push(id);couleurs.push([Math.round(r/n/24),Math.round(g/n/24),Math.round(bb/n/24)].join(','))}
  return {n:ids.length,sans,ko,b24:m24.filter(m=>!(m.bw>=1.5&&m.bg)).map(m=>m.id),b150:m150.filter(m=>!(m.bw>=11&&m.bg)).map(m=>m.id),bw24:m24[0].bw,bw150:m150[0].bw,vides,distinctes:new Set(couleurs).size}});
ok(!R.sans.length&&!R.ko.length,'chaque cadre a son dessin, un SVG valide ('+R.n+' cadres)'+(R.sans.length||R.ko.length?' : '+R.sans.concat(R.ko).join(' '):''));
ok(!R.b24.length&&!R.b150.length,'posé sur la photo : '+R.bw24+' px de métal à 24 px, '+R.bw150+' px à 150 px'+(R.b24.length||R.b150.length?' — '+R.b24.concat(R.b150).join(' '):''));
ok(!R.vides.length&&R.distinctes>=R.n*.6,'lisibles à 24 px : la bande de métal pleine, '+R.distinctes+' teintes distinctes sur '+R.n+(R.vides.length?' — vides : '+R.vides.join(' '):''));

/* ── 5. Les avatars et les bannières : chaque objet son image, qui se charge ── */
R=await p.evaluate(async()=>{
  const charge=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth>0);i.onerror=()=>r(false);i.src=u});
  const avs=Object.keys(PS_OBJ).filter(id=>PS_OBJ[id].t==='avatar'), bans=Object.keys(PS_OBJ).filter(id=>PS_OBJ[id].t==='banniere');
  const avSans=avs.filter(id=>!PS_AV[id]), art=avs.filter(id=>PS_AV[id]&&PS_AV[id].art), med=avs.filter(id=>PS_AV[id]&&!PS_AV[id].art);
  const ko=[];
  for(const id of art){const e=PSA_R['cos:'+id];if(!e){ko.push(id+' (registre)');continue}if(!(await charge(psCosUrl(e[0])))||!(await charge(psCosUrl(e[0],true))))ko.push(id)}
  const medKo=med.filter(id=>{const h=psAvGlyphe(id);return !/ps-avt-m/.test(h)||!(/url\(#ps-cos-or\)/.test(h)||/<image /.test(h))});
  const banSans=bans.filter(id=>!PS_BAN[id]||!psBanFond(id));
  for(const id of bans){const e=psCosOeuvre(id);if(PS_BAN[id]&&PS_BAN[id].art&&!e){ko.push(id+' (registre)');continue}if(e&&(!(await charge(psCosUrl(e[0])))||!(await charge(psCosUrl(e[0],true)))))ko.push(id)}
  // la bannière posée : son œuvre dans --ps-bg
  const d=document.createElement('div');d.className='ps-ban ps-b-dionysos';document.body.appendChild(d);const v=getComputedStyle(d).getPropertyValue('--ps-bg');d.remove();
  return {avs:avs.length,art:art.length,med:med.length,avSans,medKo,bans:bans.length,banSans,ko,v:/cos-b-dionysos/.test(v)}});
ok(!R.avSans.length&&!R.medKo.length&&R.art>=12,'chaque avatar : sa pièce ou sa tête antique ('+R.art+') ou sa médaille guillochée en or ('+R.med+')'+(R.medKo.length?' — '+R.medKo.join(' '):''));
ok(!R.banSans.length&&R.v,'chaque bannière : son œuvre ou son décor gravé ('+R.bans+'), posée dans --ps-bg'+(R.banSans.length?' — sans : '+R.banSans.join(' '):''));
ok(!R.ko.length,'chaque image se charge, en grand et en petit'+(R.ko.length?' — ratées : '+R.ko.slice(0,4).join(' '):''));

/* ── 6. « Ma carte » : des aperçus grands, la carte de trader au niveau des cartes du Codex ── */
await p.evaluate(()=>{const P=psEtat();Object.keys(PS_OBJ).forEach(id=>{P.inv[id]=1});Object.assign(P.eq,{c:'c-olympe',b:'b-attelage',a:'a-alexandre',t:'t-maitre',q:'q-ego'});
  P.ins=P.ins||{};P.ins['w1:2026-10-19']=Date.now();P.ins['m3:2026-10']=Date.now();P.eq.in=['w1:2026-10-19','m3:2026-10'];psChange(true);psOuvrir('carte')});
await p.waitForTimeout(1500);
const rangee=async f=>{await p.evaluate(f=>{PSC.ouv=f;pscCorps('psc-r-'+f)},f);await p.waitForTimeout(900);
  return p.evaluate(f=>{const L=[...document.querySelectorAll('#psc-o-'+f+' .psc-op')];const t=f==='b'?'.ps-ap-banniere':'.cm-av';
    return {n:L.length,petits:L.filter(o=>{const e=o.querySelector(t);if(!e)return !o.classList.contains('sans');const r=e.getBoundingClientRect();return f==='b'?r.width<100:r.width<64}).map(o=>o.dataset.id),
      cad:f==='c'?L.filter(o=>o.dataset.id&&!/data:image\/svg/.test(getComputedStyle(o.querySelector('.cm-av')).backgroundImage)).map(o=>o.dataset.id):[]}},f)};
for(const f of ['a','c','b']){R=await rangee(f);
  ok(R.n>=10&&!R.petits.length&&!R.cad.length,'Ma carte, '+({a:'avatars',c:'cadres',b:'bannières'})[f]+' : '+R.n+' aperçus, chacun en grand'+(f==='c'?' et son anneau de métal':'')+(R.petits.length||R.cad.length?' — '+R.petits.concat(R.cad).join(' '):''))}
await p.evaluate(()=>{PSC.ouv='c';pscCorps('psc-r-c')});await p.waitForTimeout(1200);
await p.evaluate(()=>{const e=document.getElementById('psc');if(e)e.scrollIntoView({block:'start'});window.scrollBy(0,-120)});await p.waitForTimeout(1500);
await shot('ma-carte');
R=await p.evaluate(()=>{const c=document.querySelector('#psc-carte .ps-tc'), cs=c&&getComputedStyle(c), fr=c&&c.querySelector('.ps-tc-fr'), art=c&&c.querySelector('.ps-tc-art');
  const av=c&&c.querySelector('.ps-tc-av .cm-av'), ins=c?[...c.querySelectorAll('.ps-tc-ins')]:[];
  const ra=art&&art.getBoundingClientRect(), rc=c&&c.getBoundingClientRect(), ps=c&&c.querySelector('.ps-tc-ps').getBoundingClientRect();
  return {tc2:!!(c&&c.classList.contains('ps-tc2')),r:c&&c.dataset.r,rg:psCarteRang(psEtat().eq),fr:fr&&/data:image\/svg/.test(getComputedStyle(fr).borderImageSource),
    art:art&&/cos-b-attelage/.test(getComputedStyle(art).backgroundImage),artH:ra&&rc?Math.round(ra.height/rc.width*100):0,gem:!!(c&&c.querySelector('.ps-tc-gem svg')),pal:!!(c&&c.querySelector('.ps-tc-pal')),
    av:av&&/ps-avt-a/.test(av.className)&&/data:image\/svg/.test(getComputedStyle(av).backgroundImage),
    ins:ins.length,insMed:ins.filter(i=>/data:image\/svg/.test(getComputedStyle(i).backgroundImage)).length,insT:c?[...c.querySelectorAll('.ps-tc-iw-t b')].map(b=>b.textContent).join(' · '):'',
    bg:cs&&cs.backgroundColor,psDans:ps&&rc&&ps.right<=rc.right+1&&ps.left>=rc.left-1,
    anim:[...document.querySelectorAll('.ps-tc-art,.ps-avt-i,.ps-tc-fr')].reduce((n,e)=>n+e.getAnimations().length,0)}});
ok(R.tc2&&R.fr&&+R.r===R.rg&&R.rg===6&&!R.gem&&!R.pal,'la carte : le cadre de la rareté la plus haute de ce qu’on porte (Primordial : l’émail noir) ; ni cabochon ni palmette sur ses contours (11 novembre 2026)');
ok(R.art&&R.artH>=40&&R.artH<=60,'la carte : l’œuvre de la bannière en haut ('+R.artH+' % de sa largeur), le texte sur l’onyx ('+R.bg+')');
ok(R.av,'la carte : la pièce antique dans son anneau de métal gravé');
ok(R.ins===2&&R.insMed===2&&/Champion/.test(R.insT),'la carte : les insignes en médailles frappées, leur titre ('+R.insT+')');
ok(R.psDans&&R.anim===0,'rien ne sort de la carte, rien ne bouge sur une œuvre');
// la carte en image
R=await p.evaluate(async()=>{const c=await psCarteImage();let u='';try{u=c.toDataURL('image/png')}catch(e){u='souillée'}return {w:c.width,h:c.height,u:u.slice(0,22),n:u.length}});
ok(R.w===1080&&R.h===1350&&R.u==='data:image/png;base64,'&&R.n>200000,'la carte en image : 1 080 × 1 350, ses images dessinées sans souiller le canevas ('+Math.round(R.n/1024)+' Ko)');
// en clair : la carte reste une matière sombre
if(process.env.JD_CLAIR==='1'){R=await p.evaluate(()=>{const c=document.querySelector('#psc-carte .ps-tc');return getComputedStyle(c).backgroundColor});ok(/rgb\(8, 7, 6\)/.test(R),'en clair, la carte reste sombre ('+R+')')}

/* ── 7. Le Fil : une photo encadrée ── */
await p.evaluate(()=>{const P=psEtat();P.eq.a='';delete P.eq.a;psChange(true);soc.onglet='fil';renderCommu()});await p.waitForTimeout(1800);
// (dans l'anneau d'une story ou du direct, le cadre se tait : pass.css)
R=await p.evaluate(()=>{const L=[...document.querySelectorAll('#soc-host .ps-cad')].filter(e=>e.getBoundingClientRect().width>0&&!e.closest('.cm-ring,.cml-live,.cm-ig-av.story'));
  const bon=e=>{const cs=getComputedStyle(e);return parseFloat(cs.borderTopWidth)>=1.5&&/data:image\/svg/.test(cs.backgroundImage)};
  return {n:L.length,ok:L.filter(bon).length,ko:L.filter(e=>!bon(e)).slice(0,3).map(e=>e.className+' '+getComputedStyle(e).borderTopWidth+' '+getComputedStyle(e).fontSize)}});
ok(R.n>0&&R.ok===R.n,'le Fil : '+R.n+' photos encadrées, chacune son anneau de métal'+(R.ko&&R.ko.length?' — '+R.ko.join(' | '):''));

/* ── 7 bis. La vague 4 (8 novembre 2026) : le cadre en lunette fine, la pièce des Mint’or, les objets du trading (les ambiances en
   lumière et matière de la vague 4 sont parties le même jour : une ambiance portée ne teint plus rien) ── */
await p.evaluate(()=>{const P=psEtat();Object.assign(P.eq,{c:'c-laurion',b:'b-banque',m:'m-tyr'});['a','t','q','p','k'].forEach(f=>delete P.eq[f]);psChange(true);psOuvrir('carte')});
await p.waitForTimeout(1400);
R=await p.evaluate(()=>{const c=document.querySelector('#psc-carte .ps-tc'), cs=getComputedStyle(c), fr=c.querySelector('.ps-tc-fr'), fcs=getComputedStyle(fr), b4=getComputedStyle(fr,'::before');
  const gem=c.querySelector('.ps-tc-gem svg'), gp=gem&&gem.querySelector('ellipse[fill^="url"]');
  return {r:c.dataset.r,rad:parseFloat(cs.borderTopLeftRadius),tw:parseFloat(cs.getPropertyValue('--tc-w')),biw:parseFloat(fcs.borderImageWidth),rep:fcs.borderImageRepeat,
    grav:/data:image\/svg/.test(b4.borderImageSource),grep:b4.borderImageRepeat,gem:!!gp&&/ps-cos-gem-3/.test(gp.getAttribute('fill')),gemTrait:gem?getComputedStyle(gem).stroke:'',
    amb:/ps-amb|ps-m-/.test(c.className),apres:getComputedStyle(c,'::after').display,
    bar:getComputedStyle(c.querySelector('.ps-tc-xp-p>i')).backgroundColor}});
ok(+R.r===3&&R.rad===R.tw&&R.biw===R.tw&&(R.tw===28||R.tw===24)&&R.rep==='stretch','le cadre : une lunette aux coins des cartes du site ('+R.rad+' px), sa bande étirée d’un coin à l’autre');
ok(R.grav&&R.grep==='round'&&!R.gem,'le cadre : la grecque gravée le long des bords droits ; plus de cabochon (11 novembre 2026)');
ok(!R.amb&&R.apres==='none'&&R.bar==='rgb(242, 242, 247)','une ambiance portée (m-tyr, dans une sauvegarde d’avant) ne teint plus la carte : ni lueur ni matière, la barre d’alpha sobre ('+R.bar+')');
R=await p.evaluate(()=>{const s=psI('drachme'), h=document.createElement('div');h.innerHTML=s+psApercuHTML('a-ours','m');document.body.appendChild(h);
  const sv=h.querySelector('svg.ps-dr-ic'), med=h.querySelector('svg.ps-avt-m');
  const r={use:/href="#ps-mintor"/.test(s),sym:!!document.querySelector('#ps-mint-defs symbol#ps-mintor'),trait:getComputedStyle(sv).stroke,medTrait:med?getComputedStyle(med).stroke:'?',
    seul:!new DOMParser().parseFromString(psMintSVG(true,64),'image/svg+xml').querySelector('parsererror'),cmx:document.documentElement.classList.contains('cmx'),
    logo:!!document.querySelector('#ps-mint-defs symbol#ps-mintor use[href="#jd-seal"]'),logoSeul:/<image href="data:image\/webp/.test(psMintSVG(true,64))};h.remove();return r});
ok(R.use&&R.sym&&R.seul&&R.trait==='none'&&R.medTrait==='none','la pièce des Mint’or : un seul symbole frappé (#ps-mintor), sans trait hérité'+(R.cmx?' en plein écran':'')+', ni sur les médailles');
ok(R.logo&&R.logoSeul,'les Mint’or portent le logo de Minotor (11 novembre 2026) : le taureau d’or dans le symbole, et dans l’image seule');
R=await p.evaluate(()=>{const V=['c-ticker','c-corbeille','c-chandeliers','c-carnet','c-cloche','c-hausse','a-cloche','a-colonnes','a-chandeliers','a-ours','a-taureau-hausse','a-taureau-ours',
    't-cloche','t-carnet','t-spread','t-asie','t-volatilite','t-krach','q-tendance','q-rumeur','q-pertes','q-escalier','q-solvable','q-cloche'];
  const ko=V.filter(id=>{const o=PS_OBJ[id];return !o||o.excl||o.depart||!psCoffrePool(o.r).includes(id)||(typeof psmEchangeable==='function'&&!psmEchangeable(id))});
  const par={};V.forEach(id=>{const o=PS_OBJ[id];if(!o)return;par[o.t]=par[o.t]||new Set();par[o.t].add(o.r)});
  const svgKo=V.filter(id=>/^c-/.test(id)).filter(id=>new DOMParser().parseFromString(psCadSVG(id),'image/svg+xml').querySelector('parsererror'));
  const avKo=V.filter(id=>/^a-/.test(id)).filter(id=>!/url\(#ps-cos-or\)/.test(psAvGlyphe(id)));
  return {n:V.length,ko,six:Object.keys(par).every(t=>par[t].size===6),svgKo,avKo}});
ok(R.n===24&&!R.ko.length&&R.six&&!R.svgKo.length&&!R.avKo.length,'les objets du trading : '+R.n+' (cadres, avatars, titres, citations ; les six ambiances retirées), chaque genre sur les six raretés, dans les coffres et au marché, chacun son dessin'+(R.ko.length?' — '+R.ko.join(' '):''));

/* ── 7 ter. Les ambiances retirées (8 novembre 2026 : « Enlève les ambiances, ça sert à rien ») : plus aucune nulle part — le
   catalogue, « Ma carte », le Trésor, la Néo-Agora, les coffres, le marché, les clés secrètes ; une sauvegarde qui en garde (portée,
   au trésor, en vente, au Grand Livre) s'ouvre sans erreur et sans teinte ── */
const errAvant=errs.length, AMB_SRC='["\'(]('+AMB_RETIREES.join('|')+')\\b';
R=await p.evaluate(A=>{
  const catalogue=Object.keys(PS_OBJ).filter(id=>PS_OBJ[id].t==='ambiance'||/^m-/.test(id)).concat(A.filter(id=>psObjet(id)));
  const genres=[PS_TYPES,PS_AG_F,typeof PSM_GENRES!=='undefined'?PSM_GENRES:[]].some(L=>L.some(x=>x[0]==='ambiance'))||'ambiance' in PS_TYPE_NOM
    ||'m' in PS_EQ_T||'ambiance' in PS_SANS||PSC_SEC.some(x=>x.f==='m'||x.t==='ambiance')||PS_DEPART2.some(id=>/^m-/.test(id));
  const restes=['PS_AMB','PS_AMB_MAT','psAmbMatSVG','psCvAmbiance','psAmbDe','psAmbCls','psAmbClsId','pscAmbEnv','psAmbMaj'].filter(n=>typeof window[n]!=='undefined');
  const coffres=Object.keys(PS_RARE).flatMap(r=>psCoffrePool(r)).filter(id=>/^m-/.test(id));
  let ag=[];for(let i=0;i<90;i++){const V=psAgora(psDec(psAuj(),i));ag=ag.concat([V.une].concat(V.items).filter(id=>/^m-/.test(id)))}
  const marche=typeof psmEchangeable==='function'?A.filter(id=>psmEchangeable(id)||psmVisible({o:id,etat:'ouvert',exp:Date.now()+864e5,px:1000})).length:0;
  const cles=typeof pskObjetOk==='function'?A.filter(id=>pskObjetOk(id)).length:0;
  const pub=psLirePublic({s:psSaison().id,n:3,g:300,eq:{m:'m-tyr',a:'a-taureau'}});
  return {catalogue,genres,restes,coffres,ag,marche,cles,retire:A.every(id=>psRetire(id))&&!psRetire('c-verre')&&!psRetire('a-taureau'),lu:!('m' in pub.eq)&&pub.eq.a==='a-taureau'};
},AMB_RETIREES);
ok(!R.catalogue.length&&!R.genres&&!R.restes.length,'plus aucune ambiance au catalogue, dans les genres (Trésor, Néo-Agora, marché, Ma carte, objets de départ) ni dans le code'+(R.catalogue.length||R.restes.length?' — '+R.catalogue.concat(R.restes).join(' '):''));
ok(!R.coffres.length&&!R.ag.length&&!R.marche&&!R.cles&&R.retire,'les coffres, quatre-vingt-dix vitrines de la Néo-Agora, le marché et les clés secrètes : aucune ambiance (psRetire les reconnaît)');
ok(R.lu,'l’ambiance publiée d’un autre trader n’est pas relue (psLirePublic)');
// une sauvegarde d'avant : des ambiances au trésor, une portée, une en vente sans annonce, leurs lignes au Grand Livre
R=await p.evaluate(()=>{const P=psEtat();['m-olympe','m-tyr','m-cnossos','m-ouranos'].forEach(id=>P.inv[id]=1);P.eq.m='m-tyr';
  P.mk['essai-amb']={k:'v',o:'m-salle',px:4000,ts:Date.now(),e:'ouvert'};
  psTx(P,{k:'coffre',l:'Coffre de Midas ouvert',o:'m-midas',dr:0,co:'or'});psTx(P,{k:'depart2',l:'De nouveaux objets de départ : un avatar, une typographie, une ambiance'});
  psTx(P,{k:'achat',l:'Carnet d’Ouranos acheté à la Néo-Agora',o:'m-ouranos',dr:-20000});psTx(P,{k:'porte',l:'Pourpre de Tyr porté',o:'m-tyr'});
  psTx(P,{k:'mk-vente',l:'Salle des marchés orbitale mis en vente',o:'m-salle',px:4000});
  const n=psNbObjets(P), sans=Object.keys(P.inv).filter(id=>P.inv[id]&&!psRetire(id)).length;
  PS.ver++;PS.memo=null;PS.deMoi=null;const pub=psPublic();
  return {n:n===sans,m:!('m' in psEtat().eq),pub:!('m' in pub.eq),k:pub.k.no===sans}});
ok(R.n&&R.k,'une ambiance au trésor ou en vente ne compte pas parmi « Objets du trésor » (ni sur la carte publiée)');
ok(R.m&&R.pub,'une ambiance portée (eq.m) s’efface à la lecture et ne se publie pas');
const sansAmb=async(nom,ouvrirPage)=>{await p.evaluate(ouvrirPage);await p.waitForTimeout(900);
  const r=await p.evaluate(src=>{const ps=document.getElementById('ps'), h=ps?ps.innerHTML:'';return {cls:document.querySelectorAll('.ps-amb,[class*="ps-m-"],.psc-ap-amb,.ps-ap-ambiance').length,
    mot:/ambiance/i.test(ps?ps.textContent:''),id:new RegExp(src).test(h),s:(document.getElementById('ps-salle')||{}).className||'',q:(document.getElementById('ps-plq')||{}).className||''}},AMB_SRC);
  ok(!r.cls&&!r.mot&&!r.id&&!/amb/.test(r.s+' '+r.q),nom+' : aucune ambiance (ni teinte, ni mot, ni objet)');return r};
await sansAmb('le Trésor',()=>{PSU.col='ambiance';PSU.rar='tout';PSU.miens=false;PSU.vu='';psOuvrir('collection')});
ok(await p.evaluate(()=>PSU.col==='cadre'&&[...document.querySelectorAll('#ps-col-seg [role=radio]')].length===7),'le Trésor : sept genres, un genre « ambiance » gardé d’avant revient aux cadres');
await sansAmb('la Néo-Agora',()=>{PSU.ag='tout';PSU.ag2='vitrine';psOuvrir('agora')});
await sansAmb('les coffres',()=>psOuvrir('coffres'));
await sansAmb('le Grand Livre',()=>psOuvrir('activite'));
R=await p.evaluate(()=>{const t=document.getElementById('ps').textContent;return {coffre:/Coffre de Midas ouvert/.test(t),depart:/un avatar, une typographie/.test(t)}});
ok(R.coffre&&R.depart,'le Grand Livre : les lignes d’une ambiance (portée, achetée, mise en vente) se taisent, le coffre qui en avait donné une garde sa ligne sans son nom');
await sansAmb('Ma carte',()=>{PSC.ouv='';PSC.sv=null;psOuvrir('carte')});
R=await p.evaluate(()=>({rows:[...document.querySelectorAll('#ps .psc-it')].map(x=>x.dataset.f).join(','),
  bar:(b=>b?getComputedStyle(b).backgroundColor:'')(document.querySelector('#psc-carte .ps-tc .ps-tc-xp-p>i')),apres:(c=>c?getComputedStyle(c,'::after').display:'')(document.querySelector('#psc-carte .ps-tc'))}));
ok(R.rows==='pseudo,a,c,b,p,t,q,ch,in','Ma carte : neuf lignes, plus de ligne « Ambiance » ('+R.rows+')');
ok(R.bar==='rgb(242, 242, 247)'&&R.apres==='none','la carte de trader : l’onyx sans lumière d’ambiance, la barre d’alpha sobre ('+R.bar+')');
// les deux captures demandées (au téléphone, JD_DPR=2) : la liste de « Ma carte » sans la ligne Ambiance, la carte de trader
await p.evaluate(()=>{const l=document.querySelector('#psc .psc-list');if(l)l.scrollIntoView({block:'center'})});await p.waitForTimeout(700);
await p.locator('#psc .psc-list').screenshot({path:S+'shots/passcos_sansamb-liste_'+suf+'.png'}).catch(e=>console.log('(capture liste : '+String(e.message).split('\n')[0]+')'));
await p.evaluate(()=>{const c=document.querySelector('#psc-carte .ps-tc');if(c)c.scrollIntoView({block:'center'})});await p.waitForTimeout(900);
await p.locator('#psc-carte .ps-tc').screenshot({path:S+'shots/passcos_sansamb-carte_'+suf+'.png'}).catch(e=>console.log('(capture carte : '+String(e.message).split('\n')[0]+')'));
// l'image partagée : sur le noir (plus de nappe d'ambiance autour de la carte) ; le bilan de saison, la bannière
R=await p.evaluate(async()=>{const c=await psCarteImage();const d=c.getContext('2d').getImageData(8,8,1,1).data;
  const P=psEtat(), S=psSaison(), x=psSai(P,S), av=x.fin;x.fin={s:S.id,n:11,g:2400,l:'argent',f:6,r:0,nb:0,rem:{n:0},ins:[],ts:Date.now(),vu:1};
  let b=null;try{b=await psSaisonImage(S.id)}catch(e){b={err:String(e.message)}}if(av===undefined)delete x.fin;else x.fin=av;
  return {w:c.width,px:[d[0],d[1],d[2]].join(','),bw:b&&b.width,berr:b&&b.err}});
ok(R.w===1080&&R.px==='0,0,0','la carte en image : posée sur le noir, sans ambiance autour ('+R.px+')');
ok(R.bw===1080,'le bilan de saison en image : sa bannière (plus d’ambiance)'+(R.berr?' — '+R.berr:''));
ok(errs.length===errAvant,'une sauvegarde qui garde des ambiances s’ouvre sans erreur'+(errs.length>errAvant?' : '+errs.slice(errAvant,errAvant+3).join(' | '):''));

/* ── 8. Partout : rien de natif, aucun title, rien qui déborde ── */
await p.evaluate(()=>psOuvrir('carte'));await p.waitForTimeout(1200);
R=await p.evaluate(()=>({t:document.querySelectorAll('#ps [title]').length,nat:document.querySelectorAll('#ps select,#ps input[type=checkbox]:not([hidden])').length,hx:document.documentElement.scrollWidth-document.documentElement.clientWidth}));
ok(R.t===0&&R.nat===0&&R.hx<=1,'Ma carte : aucune bulle title, rien de natif, pas de défilement horizontal');
const d=await deborde();ok(!d,'rien ne sort de l’écran'+(d?' ('+d+')':''));
ok(natives===0,'aucune fenêtre native');
const ko=reqArt.filter(x=>x[1]>=400);ok(!ko.length,'aucune image refusée par le serveur ('+reqArt.length+' demandées)'+(ko.length?' : '+ko[0].join(' '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
