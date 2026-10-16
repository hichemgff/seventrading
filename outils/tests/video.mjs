// La vidéo d'une séance, lue sur le site (outils/comptes/video.js) : les liens reconnus (YouTube sous toutes ses
// formes, Vimeo, Twitch), l'affiche puis le lecteur dans la séance dépliée, l'aperçu qui suit la saisie, le lien
// enregistré, un lien qui ne se lit pas ici, la vidéo qui continue quand la séance se redessine, la pause d'une séance
// repliée, la feuille « Saisir ma séance » (champ, aperçu, enregistrement, lien refusé), le lecteur direct au doigt.
//   node video.mjs [1440 900]   (et 390 844)
import {ouvrir,S} from './base.mjs';
import fs from 'fs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8491+W%13,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
// L'image de YouTube et ses lecteurs, servis sans réseau (l'image de partage du site fait une affiche de 1200 px).
const OG=fs.readFileSync(S+'../../og.png');
await p.route(/i\.ytimg\.com/,r=>r.fulfill({status:200,contentType:'image/png',body:OG}));
await p.route(/(youtube-nocookie\.com|player\.vimeo\.com|twitch\.tv)/,r=>r.fulfill({status:200,contentType:'text/html',
  body:'<!doctype html><body style="margin:0;background:#111;color:#fff;font:16px sans-serif;display:grid;place-items:center;height:100vh">lecteur</body>'}));

// 1. Les liens reconnus
const lus=await p.evaluate(()=>{
  const L=['https://youtu.be/hb0gBD3z1-c','https://www.youtube.com/watch?v=hb0gBD3z1-c&t=1m30s','https://m.youtube.com/watch?v=hb0gBD3z1-c',
    'https://youtube.com/shorts/hb0gBD3z1-c?si=abc','https://www.youtube.com/live/hb0gBD3z1-c?si=x','https://www.youtube.com/embed/hb0gBD3z1-c?start=42',
    'https://music.youtube.com/watch?v=hb0gBD3z1-c','https://youtu.be/hb0gBD3z1-c?t=90','https://vimeo.com/123456789','https://vimeo.com/123456789/abcdef1234',
    'https://player.vimeo.com/video/123456789?h=abc123def0','https://www.twitch.tv/videos/987654321','https://clips.twitch.tv/HappyClipName-abc',
    'https://www.twitch.tv/chaine/clip/HappyClipName-abc','https://example.com/video.mp4','youtu.be/hb0gBD3z1-c','https://www.youtube.com/watch?v=court',
    'https://www.youtube.com/@chaine','https://www.twitch.tv/chaine','  https://youtu.be/hb0gBD3z1-c  '];
  return L.map(u=>{const i=vdoInfo(u);return i?[i.p,i.id,i.t,i.src]:null});
});
ok(lus.slice(0,8).every(x=>x&&x[0]==='yt'&&x[1]==='hb0gBD3z1-c'),'YouTube sous toutes ses formes : youtu.be, watch, m., shorts, live, embed, music.');
ok(lus[1][2]===90&&lus[5][2]===42&&lus[7][2]===90&&lus[0][2]===0,'l\'instant du lien : t=1m30s, start=42, t=90');
ok(lus[0][3].startsWith('https://www.youtube-nocookie.com/embed/hb0gBD3z1-c?')&&/enablejsapi=1/.test(lus[0][3]),'YouTube en confidentialité renforcée (youtube-nocookie.com)');
ok(lus[8]&&lus[8][0]==='vimeo'&&lus[9]&&/h=abcdef1234/.test(lus[9][3])&&lus[10]&&/h=abc123def0/.test(lus[10][3]),'Vimeo : public, non répertorié, lecteur');
ok(lus[11]&&lus[11][0]==='twitch'&&/video=v987654321/.test(lus[11][3])&&/parent=/.test(lus[11][3])&&lus[12]&&lus[13]&&lus[12][1]===lus[13][1],'Twitch : une vidéo, un clip');
ok(lus.slice(14,19).every(x=>x===null),'un lien qui n\'est pas une vidéo lisible ici : rien (fichier, sans https, identifiant court, chaîne)');
ok(lus[19]&&lus[19][1]==='hb0gBD3z1-c','un lien collé avec des espaces');

// Un challenge : trois séances, la troisième filmée
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  const dts=[];for(let k=12;k>=1&&dts.length<4;k--){const d=j(k);const w=new Date(d+'T12:00:00').getDay();if(w!==0&&w!==6)dts.push(d)}
  const jour=(d,i)=>Object.assign(emptyDay(),{date:d,pl:[220,-140,310,0][i],status:['validated','failed','validated','zero'][i],validated:i%2===0,score:[7,4,8,0][i],
    notes:'',video:i===2?'https://youtu.be/hb0gBD3z1-c':i===1?'https://example.com/ma-video':''});
  const acc={propFirm:'Apex Trader Funding',size:50000,phase:'challenge',state:'active',displayName:'Apex 50K',createdAt:dts[0],drawdown:2500,ddType:'eod',
    challenge:{target:3000,days:dts.map(jour)},funded:{target:250,days:[]}};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{'APX-01-C':acc}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');openAccountPage('APX-01-C');window.scrollTo(0,0);
});
await p.waitForTimeout(1300);
const ouvrirSeance=async i=>{await p.evaluate(i=>{const c=document.getElementById('dc-'+i);if(c&&!c.classList.contains('open'))jourBascule(i);c&&c.scrollIntoView({block:'start'})},i);await p.waitForTimeout(500)};
await ouvrirSeance(2);

// 2. La séance filmée : l'affiche, puis le lecteur
const aff=await p.evaluate(()=>{
  const c=document.getElementById('dc-2'), f=c.querySelector('.k-vid'), v=f&&f.querySelector('.vdo'), img=v&&v.querySelector('.vdo-img'), a=f&&f.querySelector('.day-vid');
  const sortants=[...c.querySelectorAll('a[target=_blank]')].filter(x=>/youtu/.test(x.href)&&x.getClientRects().length);
  return {v:!!v,k:v&&v.getAttribute('data-k'),img:img&&img.getAttribute('src'),hd:img&&img.naturalWidth,lien:a?a.hidden:null,sortants:sortants.length,
    bouton:v&&v.querySelector('.vdo-l')&&v.querySelector('.vdo-l').getAttribute('aria-label'),large:f&&f.classList.contains('a-vdo'),
    w:v&&Math.round(v.getBoundingClientRect().width),h:v&&Math.round(v.getBoundingClientRect().height),fw:f&&Math.round(f.clientWidth-parseFloat(getComputedStyle(f).paddingLeft)-parseFloat(getComputedStyle(f).paddingRight)),titres:c.querySelectorAll('[title]').length};
});
ok(aff.v&&/i\.ytimg\.com\/vi\/hb0gBD3z1-c\//.test(aff.img||''),'la séance filmée montre l\'affiche de sa vidéo ('+(aff.img||'—')+')');
ok(aff.lien===true&&aff.sortants===0,'plus de lien qui sort du site pour une vidéo YouTube');
ok(/^Lire la vidéo de la séance \(YouTube\)/.test(aff.bouton||''),'le bouton dit ce qu\'il fait ('+aff.bouton+')');
ok(aff.large&&aff.w>=Math.min(980,aff.fw)-2&&Math.abs(aff.h-aff.w*9/16)<3,'au format 16:9, sur toute la largeur de la séance ('+aff.w+' × '+aff.h+', champ de '+aff.fw+' px)');
await p.waitForTimeout(500);
ok(await p.evaluate(()=>/maxresdefault/.test(document.querySelector('#dc-2 .vdo-img').getAttribute('src'))),'l\'image en grand quand YouTube l\'a (maxresdefault)');
ok(aff.titres===0,'aucune bulle title dans la séance');
await p.locator('#dc-2 .k-vid').screenshot({path:S+'shots/video-affiche-'+W+'.png'});
await p.click('#dc-2 .vdo-l');await p.waitForTimeout(700);
const lect=await p.evaluate(()=>{const f=document.querySelector('#dc-2 .vdo.joue iframe');
  return f?{src:f.getAttribute('src'),lib:f.getAttribute('aria-label'),titre:f.hasAttribute('title'),allow:f.getAttribute('allow'),ref:f.getAttribute('referrerpolicy'),
    plein:f.hasAttribute('allowfullscreen'),focus:document.activeElement===f}:null});
ok(lect&&/^https:\/\/www\.youtube-nocookie\.com\/embed\/hb0gBD3z1-c\?.*autoplay=1/.test(lect.src),'un clic : le lecteur YouTube dans la séance, qui démarre');
ok(lect&&lect.lib&&!lect.titre&&/autoplay/.test(lect.allow)&&lect.plein&&lect.ref==='strict-origin-when-cross-origin','le lecteur : nommé (aria-label), plein écran permis, l\'origine envoyée à YouTube');
ok(lect&&lect.focus,'le lecteur prend le focus (ses touches répondent)');
await p.locator('#dc-2 .k-vid').screenshot({path:S+'shots/video-lecteur-'+W+'.png'});

// 3. La séance redessinée (une note) : la même vidéo continue, sans être rechargée
await p.evaluate(()=>{document.querySelector('#dc-2 .vdo.joue iframe')._marque=1;setScore(2,9)});await p.waitForTimeout(400);
const garde=await p.evaluate(()=>{const f=document.querySelector('#dc-2 .vdo.joue iframe');return {meme:!!(f&&f._marque),parque:document.querySelectorAll('.vdo-parque').length,n:document.querySelectorAll('#dc-2 .vdo').length,
  note:getUserData().accounts['APX-01-C'].challenge.days[2].score}});
ok(garde.meme&&garde.parque===0&&garde.n===1&&garde.note===9,'une note posée pendant la vidéo : la séance se redessine, la vidéo continue (le même lecteur)');
// Sans déplacement possible (Safari) : elle reprend à son instant
await p.evaluate(()=>{const v=document.querySelector('#dc-2 .vdo.joue');VDO.temps[v.getAttribute('data-k')]=75.4;VDO.etat[v.getAttribute('data-k')]=2;
  window._mb=Element.prototype.moveBefore;delete Element.prototype.moveBefore;setScore(2,8);Element.prototype.moveBefore=window._mb});
await p.waitForTimeout(400);
const rep=await p.evaluate(()=>{const f=document.querySelector('#dc-2 .vdo.joue iframe');return f?f.getAttribute('src'):''});
ok(/start=75/.test(rep)&&!/autoplay=1/.test(rep),'sans déplacement possible : le lecteur reprend à 1:15, en pause comme il l\'était');

// 4. Un autre lien collé : l'aperçu suit tout de suite, l'enregistrement au changement
const inp='#dc-2 .k-vid input[type=url]';
await p.fill(inp,'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=2m5s');await p.waitForTimeout(400);
const ap=await p.evaluate(()=>{const v=document.querySelector('#dc-2 .k-vid .vdo');return {id:v&&v.getAttribute('data-id'),t:v&&v.getAttribute('data-t'),
  mq:v&&v.querySelector('.vdo-mq')&&v.querySelector('.vdo-mq').textContent,enr:getUserData().accounts['APX-01-C'].challenge.days[2].video}});
ok(ap.id==='dQw4w9WgXcQ'&&ap.t==='125'&&/à 2:05/.test(ap.mq||''),'le lien collé : l\'affiche de la nouvelle vidéo paraît aussitôt, à 2:05 ('+ap.mq+')');
ok(/hb0gBD3z1-c/.test(ap.enr),'pas encore enregistré tant que le champ n\'a pas changé');
await p.press(inp,'Tab');await p.waitForTimeout(500);
ok(await p.evaluate(()=>/dQw4w9WgXcQ/.test(getUserData().accounts['APX-01-C'].challenge.days[2].video)&&document.querySelector('#dc-2 .k-vid .vdo[data-id="dQw4w9WgXcQ"]')!==null),'au changement : le lien enregistré, la séance redessinée avec sa vidéo');
const lg=await p.evaluate(()=>{const m=document.querySelector('#dc-2 .dc-sum .dm.vid');return m?m.getAttribute('data-tip'):''});
ok(/YouTube/.test(lg),'la ligne de la séance garde le logo YouTube ('+lg+')');

// 5. Un lien qui ne se lit pas ici : il le dit, et reste un lien
await ouvrirSeance(1);
const autre=await p.evaluate(()=>{const f=document.querySelector('#dc-1 .k-vid');const a=f&&f.querySelector('.day-vid');
  return {vdo:!!(f&&f.querySelector('.vdo')),aide:f&&f.querySelector('.vdo-aide')&&f.querySelector('.vdo-aide').textContent,lien:a&&!a.hidden&&a.getClientRects().length>0,txt:a&&a.textContent.trim()}});
ok(!autre.vdo&&/ne se lit pas ici/.test(autre.aide||'')&&autre.lien&&autre.txt==='Ouvrir le lien','un autre lien : « ne se lit pas ici », et « Ouvrir le lien » reste');
await p.fill('#dc-1 .k-vid input[type=url]','mon enregistrement');await p.waitForTimeout(350);
ok(await p.evaluate(()=>/https:\/\//.test(document.querySelector('#dc-1 .k-vid .vdo-aide').textContent)),'du texte qui n\'est pas une adresse : il demande l\'adresse complète');
await p.fill('#dc-1 .k-vid input[type=url]','');await p.waitForTimeout(350);
ok(await p.evaluate(()=>!document.querySelector('#dc-1 .k-vid .vdo-z').textContent.trim()),'champ vidé : plus rien sous le champ');

// 6. La séance repliée pendant la vidéo : elle se met en pause
await p.evaluate(()=>document.activeElement&&document.activeElement.blur());await p.waitForTimeout(400);
await ouvrirSeance(2);await p.click('#dc-2 .vdo-l');await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!document.querySelector('#dc-2 .vdo.joue iframe')),'la vidéo relancée');
await p.evaluate(()=>jourBascule(2));await p.waitForTimeout(1500);
ok(await p.evaluate(()=>document.querySelector('#dc-2 .vdo.joue').dataset.pause==='1'),'séance repliée : sa vidéo se met en pause');
await p.evaluate(()=>jourBascule(2));await p.waitForTimeout(1400);
ok(await p.evaluate(()=>!document.querySelector('#dc-2 .vdo.joue').dataset.pause),'rouverte : elle attend qu\'on la relance');

// 7. La feuille « Saisir ma séance »
await p.evaluate(()=>sjOuvrir('main'));await p.waitForTimeout(500);
const f0=await p.evaluate(()=>{const i=document.getElementById('sj-video');return i?{ph:i.getAttribute('placeholder'),lib:i.getAttribute('aria-label'),vide:!document.getElementById('sj-vdo').innerHTML}:null});
ok(f0&&f0.lib&&f0.vide,'la feuille : un champ « Vidéo de la séance », vide au départ');
await p.fill('#sj-video','https://youtu.be/hb0gBD3z1-c?t=90');await p.waitForTimeout(400);
ok(await p.evaluate(()=>{const v=document.querySelector('#sj-vdo .vdo');return !!v&&v.getAttribute('data-id')==='hb0gBD3z1-c'&&/à 1:30/.test(v.textContent)}),'le lien collé : la vidéo paraît dans la feuille, à 1:30');
await p.click('#sj-vdo .vdo-l');await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('#sj-vdo iframe')._marque=1);
await p.click('.sj-res [data-res="validated"]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const f=document.querySelector('#sj-vdo iframe');return !!(f&&f._marque)}),'la feuille redessinée (un résultat choisi) : la vidéo continue');
await p.fill('#sj-montant','180');
await p.locator('#sj .sj').screenshot({path:S+'shots/video-feuille-'+W+'.png'});
const jour=await p.evaluate(()=>SJ.date);
await p.click('#sj [data-a="ok"]');await p.waitForTimeout(700);
const enr=await p.evaluate(iso=>{const l=getUserData().accounts['APX-01-C'].challenge.days;const d=l.find(x=>x.date===iso);return d?{v:d.video,pl:d.pl}:null},jour);
ok(enr&&enr.v==='https://youtu.be/hb0gBD3z1-c?t=90'&&enr.pl===180,'enregistrée : la séance garde le lien de sa vidéo');
await p.waitForTimeout(400);
ok(await p.evaluate(iso=>{const l=getUserData().accounts['APX-01-C'].challenge.days;const i=l.findIndex(x=>x.date===iso);const c=document.getElementById('dc-'+i);
  return !!(c&&c.classList.contains('open')&&c.querySelector('.k-vid .vdo[data-id="hb0gBD3z1-c"]'))},jour),'la séance s\'ouvre avec sa vidéo');
await p.evaluate(()=>sjOuvrir('main'));await p.waitForTimeout(500);
ok(await p.evaluate(()=>document.getElementById('sj-video').value==='https://youtu.be/hb0gBD3z1-c?t=90'&&!!document.querySelector('#sj-vdo .vdo')),'rouverte sur ce jour : le lien et sa vidéo sont là');
await p.fill('#sj-video','ma vidéo');await p.click('#sj [data-a="ok"]');await p.waitForTimeout(400);
const ref=await p.evaluate(iso=>({msg:document.getElementById('sj-msgv')&&document.getElementById('sj-msgv').textContent,inv:document.getElementById('sj-video').getAttribute('aria-invalid'),
  foc:document.activeElement&&document.activeElement.id,v:getUserData().accounts['APX-01-C'].challenge.days.find(x=>x.date===iso).video,ouverte:!!document.getElementById('sj')}),jour);
ok(ref.ouverte&&/adresse/.test(ref.msg||'')&&ref.inv==='true'&&ref.foc==='sj-video'&&/hb0gBD3z1-c/.test(ref.v),'un texte qui n\'est pas une adresse : refusé, dit, le champ reprend le focus, rien n\'est écrit');
await p.fill('#sj-video','');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('sj-msgv')),'le message s\'efface dès qu\'on corrige');
await p.click('#sj [data-a="ok"]');await p.waitForTimeout(500);
ok(await p.evaluate(iso=>getUserData().accounts['APX-01-C'].challenge.days.find(x=>x.date===iso).video==='',jour),'le lien vidé : la séance n\'a plus de vidéo');

// 8. Au doigt : le lecteur tout de suite (un seul geste pour lire)
await p.evaluate(()=>{document.querySelectorAll('.vdo.joue').forEach(vdoArreter);window._vd=window.vdoDoigt;window.vdoDoigt=()=>true;renderDays()});await p.waitForTimeout(300);
await ouvrirSeance(2);
const doigt=await p.evaluate(()=>{const v=document.querySelector('#dc-2 .k-vid .vdo');const f=v&&v.querySelector('iframe');
  return {joue:v&&v.classList.contains('joue'),lazy:f&&f.getAttribute('loading'),src:f&&f.getAttribute('src'),bouton:!!(v&&v.querySelector('.vdo-l'))}});
ok(doigt.joue&&doigt.lazy==='lazy'&&!/autoplay=1/.test(doigt.src||'')&&!doigt.bouton,'au doigt : le lecteur directement, chargé quand on le voit, sans démarrer seul');
await p.evaluate(()=>{window.vdoDoigt=window._vd;renderDays()});

ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
