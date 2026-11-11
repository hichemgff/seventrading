// Les œuvres du Minotor Pass (7 novembre 2026, outils/communaute/pass-art.*, pass-art/) sur le Firestore simulé (sfmock.mjs, passdemo.mjs) :
// le registre couvre chaque image (une licence libre : CC0 ou domaine public ; le musée, le numéro, le titre, la date, le lien), chaque
// œuvre branchée existe et se charge (ses deux tailles, servies à /pass-art/ comme par Vercel), les cadres changent avec la rareté (la
// grecque, les coins, les perles, l'émail), l'album, la fiche et la ligne de l'œuvre, « Ce jour », le boss et sa bannière, les quêtes,
// la saison, les familles, la vitrine d'un trader (psArtVitrineHTML), les crédits de Mon profil ; les coffres 3D se dessinent sans
// erreur (la vitrine, les portraits, l'ouverture), nets (multiéchantillonnage ou suréchantillonnage) ; rien de natif, aucun title,
// rien qui déborde ; au téléphone (390, 360), en clair (JD_CLAIR=1). JD_SANS3D=1 : sans la partie 3D (plus rapide).
//   node passart.mjs [largeur hauteur]   (1440 900 ; aussi 390 844 ; JD_DPR=2 pour des captures nettes)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {passDemo} from './passdemo.mjs';
import fs from 'fs'; import path from 'path';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760,suf=(process.env.JD_CLAIR==='1'?'clair_':'')+W;
const RAC=path.resolve(S,'../../'), ART=path.join(RAC,'pass-art');
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};

/* ── 1. Le registre (sans la page) : chaque image a sa source et une licence libre ; aucune image sans entrée ── */
const REG=JSON.parse(fs.readFileSync(path.join(ART,'registre.json'),'utf8')).oeuvres;
const fichiers=fs.readdirSync(ART).filter(f=>/\.webp$/.test(f));
const couverts=new Set();REG.forEach(e=>(e.fichiers||[]).concat(e.fichiers_l||[]).forEach(f=>couverts.add(path.basename(f))));   // fichiers_l : la version large d'une bannière
ok(REG.length>0&&fichiers.every(f=>couverts.has(f)),'le registre couvre chaque image de pass-art/ ('+fichiers.length+' fichiers, '+REG.length+' œuvres)'+(fichiers.filter(f=>!couverts.has(f)).slice(0,3).join(' ')));
ok(REG.every(e=>(e.fichiers||[]).length===2&&e.fichiers.every(f=>fs.existsSync(path.join(RAC,f)))),'chaque œuvre a ses deux tailles sur le disque');
// la version large d'une bannière du Pass (l'en-tête d'un profil, 9 novembre 2026) : ses deux fichiers (-l, -l-p), légers (150 et 50 Ko au
// plus), la part de la zone du sujet dite (zone_l) ; chaque bannière qui a son œuvre en a une
const larges=REG.filter(e=>e.fichiers_l), banOeuvres=REG.filter(e=>/^cos-b-/.test(e.id));
const lKo=larges.filter(e=>!(e.fichiers_l.length===2&&/-l\.webp$/.test(e.fichiers_l[0])&&/-l-p\.webp$/.test(e.fichiers_l[1])&&e.fichiers_l.every(f=>fs.existsSync(path.join(RAC,f)))
  &&fs.statSync(path.join(RAC,e.fichiers_l[0])).size<=150000&&fs.statSync(path.join(RAC,e.fichiers_l[1])).size<=50000&&e.zone_l>0.15&&e.zone_l<0.6)).map(e=>e.id);
const lPoids=larges.reduce((t,e)=>t+e.fichiers_l.reduce((u,f)=>u+fs.statSync(path.join(RAC,f)).size,0),0);
ok(banOeuvres.length>0&&larges.length===banOeuvres.length&&!lKo.length,'chaque bannière a sa version large ('+larges.length+' sur '+banOeuvres.length+', '+Math.round(lPoids/1024)+' Ko en tout), légère, sa zone dite'+(lKo.length?' — '+lKo.join(' '):''));
const libre=l=>/^(CC0|Public domain)/i.test(l||'');
ok(REG.every(e=>libre(e.licence)),'chaque licence est libre (CC0 ou domaine public)'+(REG.filter(e=>!libre(e.licence)).map(e=>' '+e.id+' : '+e.licence).join('')));
ok(REG.every(e=>e.musee&&e.titre&&e.titre_source&&e.lien&&/^https:\/\//.test(e.lien)&&(e.court!=='The Met'||(e.numero&&e.objet))),'chaque entrée dit son musée, son titre, sa source et son lien (le numéro d’objet du Met)');
const poids=fichiers.reduce((s,f)=>s+fs.statSync(path.join(ART,f)).size,0), gros=fichiers.filter(f=>fs.statSync(path.join(ART,f)).size>190000);
ok(!gros.length,'des fichiers légers (aucun au-delà de 190 Ko ; '+Math.round(poids/1024)+' Ko en tout)'+(gros.length?' : '+gros.join(' '):''));
const vj=JSON.parse(fs.readFileSync(path.join(RAC,'vercel.json'),'utf8'));
const iFs=vj.routes.findIndex(r=>r.handle==='filesystem'), bloque=vj.routes.slice(0,iFs).filter(r=>r.dest&&new RegExp('^'+r.src+'$').test('/pass-art/zeus.webp'));
ok(iFs>=0&&!bloque.length&&!fs.readFileSync(path.join(RAC,'.vercelignore'),'utf8').split('\n').some(l=>/^\/?pass-art/.test(l.trim())),'Vercel sert /pass-art/ (le système de fichiers, rien ne le détourne ni ne l’écarte)');

/* ── 2. La page ── */
const {p,b,errs,fin}=await ouvrir(8540+(W%13),W,H,!process.env.JD_SANS3D);
const shot=(n,full)=>p.screenshot({path:S+'shots/passart_'+n+'_'+suf+'.png',fullPage:!!full}).catch(e=>console.log('(capture '+n+' : '+String(e.message).split('\n')[0]+')'));
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const reqArt=[];p.on('response',r=>{if(/\/pass-art\//.test(r.url()))reqArt.push([r.url(),r.status()])});
await empireGros(p);await communaute(p,{dm:true});await passDemo(p);
// des cartes de toutes les raretés dans le Codex (avec et sans œuvre)
await p.evaluate(()=>{const P=psEtat();P.cx=P.cx||{};const t=Date.now();
  ['zeus','athena','minotaure','sphinx','heracles','polypheme','chaos','livermore','jeudinoir','stonks','flashcrash','toison','hydre','typhon','chimere'].forEach((id,i)=>{if(pcdCarte(id))P.cx[id]=t-i*864e5});});
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();});
await p.waitForTimeout(2200);
const deborde=async()=>p.evaluate(()=>{const W=document.documentElement.clientWidth;
  const coupe=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a).overflowX;if(o==='hidden'||o==='clip'){const r=a.getBoundingClientRect();return r.left>=-1&&r.right<=W+1}}return false};
  return [...document.querySelectorAll('#ps *,#pcd-f *')].filter(e=>{if(e.closest('#ps-piste,.ps-tabs,.ps-seg,.ps-plq,.ps-cofr,.psc-opts,#psa-defs'))return false;const r=e.getBoundingClientRect();return r.width>0&&(r.right>W+1||r.left<-1)&&!coupe(e)})
    .slice(0,4).map(e=>e.tagName+'.'+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,30)).join(', ')});
const controle=async(nom)=>{
  const R=await p.evaluate(()=>({t:document.querySelectorAll('#ps [title],#pcd-f [title]').length,hx:document.documentElement.scrollWidth-document.documentElement.clientWidth,
    nat:document.querySelectorAll('#ps select,#ps input[type=checkbox]:not([hidden]),#pcd-f select').length}));
  ok(R.t===0&&R.nat===0,nom+' : aucune bulle title, rien de natif');
  ok(R.hx<=1,nom+' : pas de défilement horizontal ('+R.hx+')');
  const d=await deborde();ok(!d,nom+' : rien ne sort de l’écran'+(d?' ('+d+')':''));
};
// les images d'une zone : chargées (décodées) une fois en vue
const charger=async(sel)=>{await p.evaluate(async s=>{for(const i of document.querySelectorAll(s+' img.psa-i')){i.loading='eager';i.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,30))}},sel);
  await p.waitForFunction(s=>[...document.querySelectorAll(s+' img.psa-i')].every(i=>i.complete),sel,{timeout:20000}).catch(()=>{});
  return p.evaluate(s=>{const L=[...document.querySelectorAll(s+' img.psa-i')];return {n:L.length,ok:L.filter(i=>i.naturalWidth>0).length,ko:L.filter(i=>!(i.naturalWidth>0)).map(i=>i.currentSrc||i.src).slice(0,3)}},sel)};

/* ── 3. Chaque œuvre du registre de la page existe et se charge (ses deux tailles) ── */
let R=await p.evaluate(async()=>{const L=Object.keys(PSA_R).map(k=>PSA_R[k][0]).filter((x,i,a)=>a.indexOf(x)===i), ko=[];
  await Promise.all(L.flatMap(f=>[psaUrl(f),psaUrl(f,true)]).map(u=>new Promise(r=>{const i=new Image();i.onload=()=>{if(!(i.naturalWidth>0))ko.push(u);r()};i.onerror=()=>{ko.push(u);r()};i.src=u})));
  const cartes=Object.keys(PSA_R).filter(k=>!/^L:/.test(k)&&!/^cos:/.test(k)), inconnues=cartes.filter(k=>!pcdCarte(k)).concat(Object.keys(PSA_R).filter(k=>/^(L:)?cos:/.test(k)&&!PS_OBJ[k.replace(/^(L:)?cos:/,'')]));   // cos:<objet> : les objets du Pass (passcos.mjs)
  return {n:L.length,cartes:cartes.length,ko,inconnues,fam:PCD_FAM.map(f=>f[0]+' '+cartes.filter(k=>pcdCarte(k)&&pcdCarte(k).f===f[0]).length).join(', ')}});
ok(R.n>0&&!R.ko.length,'les '+R.n+' œuvres du registre se chargent, en grand et en petit'+(R.ko.length?' — ratées : '+R.ko.slice(0,3).join(' '):''));
ok(!R.inconnues.length,'chaque œuvre illustre une carte du Codex qui existe ('+R.cartes+' cartes)'+(R.inconnues.length?' — inconnues : '+R.inconnues.join(' '):''));
console.log('     (par famille : '+R.fam+')');
// le registre de la page et celui du dépôt disent la même chose
R=await p.evaluate(()=>Object.keys(PSA_R).map(k=>PSA_R[k][0]));
ok(R.every(f=>fichiers.includes(f+'.webp')&&fichiers.includes(f+'-p.webp')),'chaque œuvre de la page a ses fichiers dans pass-art/');
// les versions larges : la page dit la même zone que le dépôt, et chaque image se charge à sa taille (2 640 × 440, 1 320 × 220)
R=await p.evaluate(async()=>{const L=Object.keys(PSA_R).filter(k=>/^L:cos:b-/.test(k)), r={n:0,zones:{},ko:[]};
  for(const k of L){const e=PSA_R[k];if(e.length<7)continue;r.n++;r.zones[e[0]]=e[6];
    for(const [u,w,h] of [[psaUrl(e[0]+'-l'),2640,440],[psaUrl(e[0]+'-l',true),1320,220]]){
      const t=await new Promise(q=>{const i=new Image();i.onload=()=>q(i.naturalWidth+'x'+i.naturalHeight);i.onerror=()=>q('');i.src=u});
      if(t!==w+'x'+h||!/\?v=/.test(u))r.ko.push(u+' '+t)}}
  return r});
ok(R.n===larges.length&&larges.every(e=>R.zones[e.id]===e.zone_l)&&!R.ko.length,'les '+R.n+' versions larges de la page : la même zone qu’au dépôt, chacune se charge à sa taille'+(R.ko.length?' — '+R.ko.slice(0,3).join(' '):''));

/* ── 4. Les cadres selon la rareté ── */
R=await p.evaluate(()=>{const rk=['commun','peucommun','rare','epique','legendaire','mythique'];
  const ids=rk.map(r=>PCD_L.find(c=>c.rk===r).id), h=ids.map(id=>psArtHTML(id,'carte'));
  const use=h.map(x=>(x.match(/href="#(psa-c-\d)"/)||[])[1]);
  const sy=use.map(u=>document.getElementById(u)), m=sy.map(s=>s?s.innerHTML:'');
  return {use,existe:sy.every(Boolean),diff:new Set(m).size,meandre:m.map(x=>/url\(#psa-me?-c-/.test(x)),perles:m.map(x=>(x.match(/<circle/g)||[]).length),
    email:/psa-me-c-/.test(m[5]),metal:m.map(x=>(x.match(/url\(#psa-g-(\w+)\)/)||[])[1]),
    vide:psArtHTML('nexistepas','carte')===''&&psArtHTML('boss:RIEN','boss')===''&&psArtHTML('saison:Rien','saison')==='',
    rangs:['commun','mythique'].map(r=>{const c=PCD_L.find(x=>x.rk===r);return psArtHTML(c.id,'vignette').match(/psa-o-(\d)/)[1]})}});
ok(R.existe&&R.use.join(' ')==='psa-c-1 psa-c-2 psa-c-3 psa-c-4 psa-c-5 psa-c-6'&&R.diff===6,'un cadre par rareté, six dessins différents ('+R.use.join(' ')+')');
ok(!R.meandre[0]&&R.meandre.slice(1).every(Boolean),'la grecque gravée dès Héroïque (Mortel : deux sillons)');
ok(R.metal.join(' ')==='fer bronze argent or or or2','du fer au bronze, à l’argent, à l’or ('+R.metal.join(', ')+')');
ok(R.perles[4]>R.perles[3]+20&&R.perles[5]>R.perles[3]+20&&R.email,'Divin et Primordial : les perles ; Primordial : la grecque d’or sur l’émail noir');
ok(R.perles.slice(0,4).every(n=>n===0)&&R.metal.length===6,'ni rosace aux coins, ni palmette, ni cabochon sur les contours (11 novembre 2026) : '+R.perles.join(', ')+' cercles par cadre');
ok(R.vide,'un id inconnu : une chaîne vide');
ok(R.rangs.join(' ')==='1 6','la vignette ronde suit aussi la rareté');
// sans reflet holographique ni animation qui balaie le cadre
R=await p.evaluate(()=>{const css=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules]}catch(e){return []}}).map(r=>r.cssText).filter(t=>/\.psa/.test(t)).join('\n');
  return {holo:/holo|iridescen|conic-gradient|hue-rotate|@keyframes/i.test(css),anim:/animation\s*:/.test(css)}});
ok(!R.holo&&!R.anim,'aucun reflet holographique, aucune animation sur les œuvres');

/* ── 5. La saison : « Aujourd'hui dans le Minotor Pass » et sa bannière ── */
await p.evaluate(()=>psOuvrir('saison'));await p.waitForTimeout(1400);
R=await p.evaluate(()=>{const b=document.querySelector('#ps .ps-hub-ch .psa-l.t-saison'), t=b&&b.querySelector('.psa-l-t b'), boss=document.querySelector('#ps .ps-hub .psa-o');
  return {b:!!b,t:t&&t.textContent,f:t&&getComputedStyle(t).fontFamily,boss:!!boss,cj:!!document.querySelector('#ps .pcd-hj-c .psa-o')}});
ok(R.b&&/Labyrinthe|Toison|Odyssée|Olympe|Travaux|Argo|Pythie|Cnossos/.test(R.t||''),'la bannière de la saison en tête du chapitre ('+R.t+')');
ok(/Cinzel/.test(R.f||''),'le nom de la saison dans la police gravée');
ok(R.boss&&R.cj,'le boss du jour et « Ce jour » montrent leur œuvre (vignette ronde)');
let im=await charger('#ps .ps-sec-hub');ok(im.n===im.ok,'les œuvres du jour se chargent ('+im.ok+'/'+im.n+')'+(im.ko.length?' '+im.ko.join(' '):''));
await p.evaluate(()=>document.querySelector('#ps .ps-sec-hub').scrollIntoView({block:'start'}));await p.waitForTimeout(400);
await shot('saison');await controle('la saison');

/* ── 6. Les quêtes : le boss en bannière, chaque quête son héros, le fil de la saison ── */
await p.evaluate(()=>psOuvrir('quetes'));await p.waitForTimeout(1200);
R=await p.evaluate(()=>{const b=document.querySelector('#ps .pqt-boss .psa-l.t-boss'), q=document.querySelectorAll('#ps .pqt-q>header>.psa-o'), h4=document.querySelector('#ps .pqt-boss-t h4');
  return {b:!!b,lab:b&&b.getAttribute('aria-label'),q:q.length,nq:PQT_QUETES.length,f:h4&&getComputedStyle(h4).fontFamily,fil:!!document.querySelector('#ps .psa-saison-q .psa-l')}});
ok(R.b,'le boss de la semaine : sa bannière dans son cadre'+(R.lab?' ('+R.lab+')':''));
ok(R.q===R.nq,'chaque quête montre son héros ('+R.q+'/'+R.nq+')');
ok(/Cinzel/.test(R.f||''),'le nom du boss dans la police gravée');
ok(R.fil,'le fil de la saison : sa bannière');
im=await charger('#ps .pqt-sec-b');ok(im.n>0&&im.n===im.ok,'l’œuvre du boss se charge ('+im.ok+'/'+im.n+')');
await p.evaluate(()=>document.querySelector('#ps .pqt-sec-b').scrollIntoView({block:'start'}));await p.waitForTimeout(400);
await shot('boss');await controle('les quêtes');
await p.evaluate(()=>document.querySelector('#ps .pqt-sec-q').scrollIntoView({block:'start'}));await p.waitForTimeout(300);await shot('quetes');

/* ── 7. Le Codex : les familles, l'album, la fiche ── */
await p.evaluate(()=>{PCD_U.g='tout';PCD_U.f='';PCD_U.r='tout';PCD_U.miens=false;psOuvrir('codex')});await p.waitForTimeout(1200);
R=await p.evaluate(()=>({fm:document.querySelectorAll('#ps .pcd-fm>.psa-o').length,n:document.querySelectorAll('#ps .pcd-fm').length}));
ok(R.fm>=8,'les familles de l’album montrent l’œuvre de leur carte emblème ('+R.fm+'/'+R.n+')');
await p.evaluate(()=>document.querySelector('#ps .pcd-fams').scrollIntoView({block:'start'}));await p.waitForTimeout(400);await shot('familles');
await p.evaluate(()=>pcdChoisir('f','oly'));await p.waitForTimeout(900);
R=await p.evaluate(()=>{const L=[...document.querySelectorAll('#ps .pcd-c')], z=document.getElementById('pcd-c-zeus'), n=L.find(x=>x.classList.contains('non')&&x.querySelector('.psa-i'));
  return {n:L.length,psa:L.filter(x=>x.querySelector(':scope>.psa-c')).length,zeus:!!(z&&z.querySelector('.psa-c img.psa-i')),
    f:z&&getComputedStyle(z.querySelector('b')).fontFamily,non:n?getComputedStyle(n.querySelector('.psa-i')).filter:'',ratio:z?(()=>{const r=z.querySelector('.psa-c').getBoundingClientRect();return r.height/r.width})():0}});
ok(R.n>0&&R.psa===R.n,'l’album : chaque carte dans son cadre ('+R.psa+'/'+R.n+')');
ok(R.zeus&&Math.abs(R.ratio-4/3)<.02,'Zeus : son œuvre, au format de la carte (3:4)');
ok(/Cinzel/.test(R.f||''),'le nom des cartes dans la police gravée');
ok(/grayscale/.test(R.non),'une carte pas encore à toi : son œuvre dans l’ombre');
im=await charger('#ps .pcd-gr');ok(im.n===im.ok,'les œuvres de l’album se chargent ('+im.ok+'/'+im.n+')');
await p.evaluate(()=>document.querySelector('#ps .pcd-gr').scrollIntoView({block:'start'}));await p.waitForTimeout(500);await shot('album');await controle('l’album');
// une carte sans œuvre : sa médaille guillochée (jamais une image inventée). Depuis le 9 novembre 2026, toutes les cartes du
// trading ont leur œuvre (le Flash Crash : un éclair de la NASA) : le contrôle retire le temps du rendu l'œuvre du Flash Crash du
// registre court, comme une carte qui n'en aurait pas, puis la remet et vérifie qu'elle revient
const flashArt=await p.evaluate(()=>{const e=PSA_R.flashcrash;window.__psaFlash=e;delete PSA_R.flashcrash;return !!e});
await p.evaluate(()=>pcdChoisir('f','evt'));await p.waitForTimeout(800);
R=await p.evaluate(()=>{const c=document.getElementById('pcd-c-flashcrash'), cp=c&&c.querySelector('.psa-cp'), j=document.getElementById('pcd-c-jeudinoir');
  return {cp:!!cp,an:cp&&(cp.querySelector('.psa-cp-a')||{}).textContent,img:!!(c&&c.querySelector('img')),j:!!(j&&j.querySelector('img.psa-i'))===!!PSA_R.jeudinoir}});
ok(R.cp&&R.an==='2010'&&!R.img,'une carte sans œuvre au registre (le Flash Crash, son œuvre retirée le temps du contrôle) : la médaille guillochée et son année, jamais une image inventée');
ok(R.j,'le Jeudi noir : sa photographie d’archives du domaine public, s’il en a une au registre');
await p.evaluate(()=>{if(window.__psaFlash)PSA_R.flashcrash=window.__psaFlash;delete window.__psaFlash;pcdChoisir('f','oly');pcdChoisir('f','evt')});await p.waitForTimeout(800);
R=await p.evaluate(()=>{const c=document.getElementById('pcd-c-flashcrash');return {img:!!(c&&c.querySelector('img.psa-i')),cp:!!(c&&c.querySelector('.psa-cp'))}});
ok(flashArt&&R.img&&!R.cp,'le Flash Crash retrouve son œuvre (l’éclair de la NASA) dès qu’elle revient au registre');
await p.evaluate(()=>document.querySelector('#ps .pcd-gr').scrollIntoView({block:'start'}));await p.waitForTimeout(300);await shot('evenements');
// la fiche de Zeus : la carte en grand, la ligne de l'œuvre
await p.evaluate(()=>pcdChoisir('f','oly'));await p.waitForTimeout(600);
await p.evaluate(()=>pcdFicheOuvrir('zeus'));await p.waitForTimeout(900);
R=await p.evaluate(()=>{const f=document.getElementById('pcd-f'), c=f&&f.querySelector('.psa-c.t-fiche'), cr=f&&f.querySelector('.psa-cr');
  return {c:!!c,lab:c&&c.getAttribute('aria-label'),cr:cr&&cr.textContent,h2:getComputedStyle(f.querySelector('h2')).fontFamily,w:c&&c.getBoundingClientRect().width}});
ok(R.c&&/Met/.test(R.lab||''),'la fiche : la carte en grand, décrite pour un lecteur d’écran ('+R.lab+')');
ok(/^Œuvre : .+ · The Met$/.test(R.cr||''),'la ligne discrète de l’œuvre ('+R.cr+')');
ok(/Cinzel/.test(R.h2),'le nom de la fiche dans la police gravée');
im=await charger('#pcd-f');ok(im.n===im.ok&&im.n>0,'l’œuvre de la fiche se charge');
await p.waitForTimeout(300);await shot('fiche');await controle('la fiche');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.querySelector('#pcd-f.on')),'Échap ferme la fiche');

/* ── 8. La vitrine d'un trader et ce qui est publié ── */
R=await p.evaluate(()=>{const h=psArtVitrineHTML('moi',6), d=document.createElement('div');d.innerHTML=h;
  const o=psPublic(), L=psLirePublic(Object.assign({},o,{vx:['zeus','zeus','xxx','minotaure',{}]})), v2=psArtVitrineHTML({vx:['minotaure','athena']},4), v3=psArtVitrineHTML({pass:{vx:['sphinx']}},2);
  return {n:d.querySelectorAll('.psa-vit-c').length,r:[...d.querySelectorAll('.psa')].map(x=>+x.className.match(/\br(\d)\b/)[1]),pub:o&&o.vx,lu:L&&L.vx,v2:(v2.match(/psa-vit-c/g)||[]).length,v3:(v3.match(/psa-vit-c/g)||[]).length,vide:psArtVitrineHTML({vx:[]},3)}});
ok(R.n>0&&R.n<=6&&R.r.every((x,i,a)=>!i||a[i-1]>=x),'ma vitrine : mes plus belles cartes, la plus rare d’abord ('+R.r.join(' ')+')');
ok(Array.isArray(R.pub)&&R.pub.length<=6&&JSON.stringify(R.lu)==='["zeus","minotaure"]','publiées : six cartes au plus ; relues sans doublon ni inconnue');
ok(R.v2===2&&R.v3===1&&R.vide==='','psArtVitrineHTML lit des données publiques ({vx} ou {pass:{vx}}) ; rien : une chaîne vide');

/* ── 9. Les crédits de Mon profil → Mes données ── */
R=await p.evaluate(async()=>{try{if(typeof openSettings==='function')openSettings();else if(typeof profilOuvrir==='function')profilOuvrir()}catch(e){}
  await new Promise(r=>setTimeout(r,700));try{if(typeof profilRendre==='function')profilRendre()}catch(e){}
  const s=document.querySelector('#pf-corps .pf-credits .psa-pf-cr');return {s:!!s,t:s&&s.textContent,n:document.querySelectorAll('#pf-corps .psa-pf-cr').length}});
ok(R.s&&R.n===1&&/Metropolitan Museum of Art/.test(R.t)&&/CC0/.test(R.t),'Mon profil → Mes données : la ligne des œuvres dans les crédits, une fois');
await p.evaluate(()=>{try{if(typeof closeSettings==='function')closeSettings()}catch(e){}});await p.waitForTimeout(300);

/* ── 10. Les coffres 3D : ils se dessinent sans erreur, nets ── */
if(!process.env.JD_SANS3D){
  await p.evaluate(()=>{switchView('commu');psOuvrir('coffres')});
  await p.waitForFunction(()=>window.PS3&&(PS3.pret||PS3.ko),null,{timeout:30000}).catch(()=>{});
  const k3=await p.evaluate(()=>!!PS3.ko);
  if(k3)console.log('(la 3D n’est pas là dans ce navigateur : la partie des coffres est passée)');
  else{
    await p.waitForFunction(()=>PS3.ko||(PS3.vit&&PS3.vit.n>0),null,{timeout:180000,polling:500}).catch(()=>{});
    R=await p.evaluate(()=>{const V=PS3.vit, c=document.querySelector('canvas.ps3-vit'), E=PS3.vr;
      return {n:V&&V.n,cv:!!c,w:c&&c.width,cw:c&&c.clientWidth,ss:E&&E.ss,aa:E&&E.r.getContextAttributes().antialias,mat:E&&E.mat,log:!!PS3.logiciel}});
    ok(R.n>0&&R.cv,'la vitrine des coffres se dessine (le coffre d’Hermès)');
    ok(R.aa||(R.w>=R.cw*1.9),'la vitrine est nette : multiéchantillonnage, sinon dessinée au double et réduite ('+(R.aa?'MSAA':R.w+' px pour '+R.cw)+')');
    ok(R.mat&&/toile/.test(R.mat)&&/cuir/.test(R.mat)&&!/sans textures/.test(R.mat),'des matières réalistes : '+R.mat);
    // les quatre coffres (8 novembre 2026 : la malle, la mallette d'aluminium, la mallette de Midas, la caisse blindée) : leurs matières
    // dites, dessinées (des textures sur au moins trois matières), le studio des coffres sur chacune, les pièces que l'ouverture anime
    R=await p.evaluate(()=>{const T=THREE, o={};
      ['bronze','argent','or','minotaure'].forEach(t=>{const K=ps3Coffre(T,PS3_COF[t],new T.Color(1,1,1));let tx=0,env=0,std=0,tri=0;
        K.cof.traverse(x=>{if(x.geometry){const n=x.geometry.index?x.geometry.index.count:x.geometry.attributes.position.count;tri+=n/3*(x.isInstancedMesh?x.count:1)}
          const m=x.material;if(!m||!m.isMeshStandardMaterial)return;std++;if(m.map||m.bumpMap||m.roughnessMap)tx++;if(m.envMap)env++});
        // l'encombrement, instance par instance (Box3.setFromObject ne lit que la géométrie d'un InstancedMesh, à son origine)
        K.cof.updateMatrixWorld(true);const B=new T.Box3(), b=new T.Box3(), m=new T.Matrix4();
        K.cof.traverse(x=>{if(!x.geometry)return;x.geometry.computeBoundingBox();
          if(x.isInstancedMesh)for(let i=0;i<x.count;i++){x.getMatrixAt(i,m);B.union(b.copy(x.geometry.boundingBox).applyMatrix4(m).applyMatrix4(x.matrixWorld))}
          else B.union(b.copy(x.geometry.boundingBox).applyMatrix4(x.matrixWorld))});
        o[t]={mat:K.mat,tx,std,env,tri:Math.round(tri),pieces:!!(K.cof&&K.piv&&K.filet&&K.fond&&K.fuite&&K.piv.parent===K.cof),
          l:+(B.max.x-B.min.x).toFixed(2),h:+(B.max.y-B.min.y).toFixed(2),pz:+K.piv.position.z.toFixed(3),py:+K.piv.position.y.toFixed(3),yF:K.yF};
        K.cof.traverse(x=>{if(x.geometry)x.geometry.dispose()})});
      return o});
    // Ploutos, le Trésor (9 novembre 2026) : le marbre veiné, l'argent poli et brossé, la frise niellée, les pièces d'or ; un temple de
    // l'encombrement des autres (2,4 à 2,7 de large, 1,4 à 1,8 de haut), son toit (le couvercle) accroché à l'arrière, à la hauteur de la fente
    const ATT={bronze:[/toile monogramm/,/cuir/,/bronze/],argent:[/marbre veiné/,/argent poli/,/frise niellée/,/pièces/],or:[/laque/,/or martel/],minotaure:[/titane/,/blindage/,/obsidienne/]};
    for(const t in ATT){const r=R[t];
      ok(r&&r.pieces&&ATT[t].every(x=>x.test(r.mat))&&!/sans textures/.test(r.mat)&&r.tx>=3&&r.env===r.std&&r.tri<40000,
        'le coffre '+t+' : '+(r&&r.mat)+' ('+(r&&r.tx)+' matières dessinées sur '+(r&&r.std)+', le studio sur '+(r&&r.env)+', '+(r&&r.tri)+' triangles, les pièces animées)')}
    {const r=R.argent;ok(r&&!/mallette|aluminium|autocollant/.test(r.mat)&&r.l>=2.4&&r.l<=2.7&&r.h>=1.4&&r.h<=1.8&&r.pz<0&&r.py===r.yF&&r.tx>=6,
      'le Trésor de Ploutos : '+(r&&r.l)+' × '+(r&&r.h)+' (l’encombrement des autres), le toit accroché à l’arrière (z '+(r&&r.pz)+') à la fente ('+(r&&r.py)+'), '+(r&&r.tx)+' matières dessinées')}
    await p.evaluate(()=>{const h=document.getElementById('ps-cofd-v');if(h)h.scrollIntoView({block:'center'})});await p.waitForTimeout(600);
    await shot('vitrine');
    await p.waitForFunction(()=>PS3.ko||PS3.pko||(!PS3.pf&&PS3_PORTRAITS.every(t=>PS3.portraits&&PS3.portraits[t]&&typeof PS3.portraits[t]==='object')),null,{timeout:300000,polling:1000}).catch(()=>{});
    R=await p.evaluate(()=>({pko:!!PS3.pko,t:PS3_PORTRAITS.length,n:PS3_PORTRAITS.filter(t=>PS3.portraits&&PS3.portraits[t]&&PS3.portraits[t].url).length}));
    ok(!R.pko&&R.n===R.t,'les portraits des coffres se font ('+R.n+'/'+R.t+')');
    await p.evaluate(()=>{const r=document.getElementById('ps-cofr');if(r)r.scrollIntoView({block:'center'})});await p.waitForTimeout(500);await shot('portraits');
    // l'ouverture : la scène se dessine (le temps figé), le rendu est multiéchantillonné ou adouci, sans erreur
    const e0=errs.length;
    await p.evaluate(()=>{const P=psEtat();P.co=P.co||{};P.co.or=(P.co.or||0)+1;psCofChoisir('or')});await p.waitForTimeout(400);
    // (le geste qui ouvre prépare la scène 3D : un click() dans la page, comme pass.mjs)
    await p.evaluate(()=>document.getElementById('ps-cofd-ouv').click());
    await p.waitForFunction(()=>PS3.S||PS3.ko,null,{timeout:60000}).catch(()=>{});
    R=await p.evaluate(()=>({s:!!PS3.S,ms:!!PS3.ms,fxaa:!!PS3.fxaa}));
    ok(R.s&&(R.ms||R.fxaa),'l’ouverture en 3D : la scène, adoucie ('+(R.ms?'multiéchantillonnée':'FXAA')+')');
    if(R.s){await p.evaluate(()=>{PS3.tFixe=2.2});await p.waitForTimeout(2500);await shot('ouverture');await p.evaluate(()=>{PS3.tFixe=null})}
    ok(errs.length===e0,'aucune erreur pendant l’ouverture'+(errs.length>e0?' : '+errs.slice(e0,e0+2).join(' | '):''));
    await p.keyboard.press('Escape');await p.waitForTimeout(500);
  }
}

ok(natives===0,'aucune fenêtre native');
const ko=reqArt.filter(x=>x[1]>=400);ok(!ko.length,'aucune image refusée par le serveur ('+reqArt.length+' demandées)'+(ko.length?' : '+ko[0].join(' '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
