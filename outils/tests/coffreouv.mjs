// L'ouverture d'un coffre du Minotor Pass (outils/communaute/pass-3d.js, refaite le 8 novembre 2026 d'après le storyboard validé par
// l'utilisateur ; note communaute-pass-ouverture) sur le Firestore simulé (sfmock.mjs, passdemo.mjs) :
//   · pour chaque rareté (Mortel → Primordial) et pour un doublon : le minutage est celui du tableau validé (PS3_PH, la fin d'un doublon
//     1,0 s), et chaque phase a lieu au bon moment (± 0,15 s) — son signe lu dans la scène, rejouée par pas de 1/60 s comme PS3.tFixe :
//     A le faisceau et la chute, B l'impact (le coffre posé, les éclats), C les anneaux, D le disque d'Hélios, E les stèles, F le nom (Titan
//     et au-dessus) et le couvercle qui s'ouvre, la couleur qui paraît, G la rareté (la colonne, les paliers de Mortel jusqu'à la rareté
//     tirée, la sphère), H la sphère qui grossit, I la carte (son animation CSS part au début de I), X la pièce d'un doublon ; plus la rareté
//     est haute, plus il y a d'étapes ; ni relique ni rayons ;
//   · la carte et les boutons arrivent à la fin (le texte n'est pas là au début de I, il l'est à la fin) ; le doublon : la carte plus petite,
//     « Déjà à toi · +N Mint’or », la pièce ;
//   · aucun vert plein écran ni or en aplat (des images rendues : la fin de chaque rareté, la sphère qui remplit l'écran) ;
//   · « Passer » (la capsule de verre, après 0,4 s) va droit à la sphère puis à la carte ; Échap ferme et arrête la scène ;
//   · le mouvement réduit : ni 3D ni mouvement, la carte sur son champ, le nom du coffre et la rareté posés, le texte tout de suite ;
//   · rien de natif, aucun title, aucune erreur.
//   node coffreouv.mjs [largeur hauteur]   (1440 900 ; aussi 390 844 ; JD_DPR=2 pour des captures nettes, shots/coffreouv_*)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {passDemo} from './passdemo.mjs';
import {PNG} from 'pngjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const {p,errs,fin}=await ouvrir(9760+(W%13),W,H,true);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const shot=(n)=>p.screenshot({path:S+'shots/coffreouv_'+n+'_'+W+'.png'}).catch(e=>console.log('(capture '+n+' : '+String(e.message).split('\n')[0]+')'));
await p.evaluate(()=>{window.JD_TACHES_AUTO=false});
await empireGros(p);await communaute(p,{dm:true});await passDemo(p);
// (la carte du Codex qui se retourne après une ouverture passerait par-dessus la suivante : coupée le temps du test)
await p.evaluate(()=>{switchView('commu');window.__rv=window.psCartesReveler;window.psCartesReveler=function(){};psOuvrir('coffres')});
await p.waitForFunction(()=>window.PS3&&(PS3.pret||PS3.ko),null,{timeout:60000}).catch(()=>{});
const sans3d=await p.evaluate(()=>!PS3.pret||!!PS3.ko);
if(sans3d){console.log('(la 3D n’est pas là dans ce navigateur : le test s’arrête)');ok(false,'la 3D se prépare (three, le bloom)');await fin();process.exit()}
console.log('(la 3D : '+await p.evaluate(()=>PS3.logiciel?'rendu logiciel':'carte graphique')+')');

// Une image rendue : les parts de vert d'Apple, d'or (proches de l'or de la marque, des métaux et du Divin), du noir, et l'écart de
// luminance (un champ qui va du centre vers le noir n'est jamais un aplat).
const lire=async()=>{const Z=await p.evaluate(()=>[...document.querySelectorAll('#ps-ouv :is(.ps-ouv-obj,.ps-ouv-t,.ps-ouv-a)')].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}).filter(r=>r[2]>r[0]));
  const png=PNG.sync.read(await p.screenshot());const {width:w,height:h,data:d}=png, k=w/W, hors=(x,y)=>!Z.some(r=>x>=r[0]*k&&x<=r[2]*k&&y>=r[1]*k&&y<=r[3]*k);
  const dist=(r,g,b,c)=>Math.hypot(r-c[0],g-c[1],b-c[2]);
  const VERT=[48,209,88], ORS=[[255,201,60],[243,220,138],[241,219,148],[227,170,60],[217,164,65]];
  let n=0,vert=0,or=0,noir=0;const L=[];const coins=[];const Q={};
  for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){if(!hors(x,y))continue;const i=(y*w+x)*4, r=d[i],g=d[i+1],b=d[i+2];n++;
    if(dist(r,g,b,VERT)<60)vert++;if(ORS.some(c=>dist(r,g,b,c)<45))or++;const l=.2126*r+.7152*g+.0722*b;L.push(l);if(l<14)noir++;
    else{const q=(r>>3)+'.'+(g>>3)+'.'+(b>>3);Q[q]=(Q[q]||0)+1}
    if((x<w*.06||x>w*.94)&&(y<h*.05||y>h*.95))coins.push(l)}
  L.sort((a,b)=>a-b);const q=k=>L[Math.floor(k*(L.length-1))];
  return {vert:vert/n,or:or/n,noir:noir/n,p10:q(.1),p50:q(.5),p90:q(.9),plage:Math.max(0,...Object.values(Q))/n,coins:coins.reduce((a,b)=>a+b,0)/Math.max(1,coins.length)}};
// Une ouverture forcée : la rareté tirée, un objet neuf (ou déjà à soi : un doublon) ; la scène attend au temps 0 (PS3.tFixe).
const ouvrirCoffre=async(rar,cof,dbl)=>{
  await p.evaluate(([rar,cof,dbl])=>{const P=psEtat();P.co[cof]=(P.co[cof]||0)+1;window.__tir=window.__tir||psTirRarete;window.__h=window.__h||psHasard;psTirRarete=()=>rar;
    const pool=psCoffrePool(rar), id=dbl?pool[0]:(pool.find(i=>!psPossede(P,i))||pool[0]);if(dbl)P.inv[id]=1;
    psHasard=()=>(pool.indexOf(id)+.5)/pool.length;PS.ver++;PS.memo=null;psCofChoisir(cof)},[rar,cof,dbl]);
  await p.waitForTimeout(350);
  await p.evaluate(()=>{PS3.tFixe=0;document.getElementById('ps-cofd-ouv').click()});
  await p.waitForFunction(()=>PS3.S||PS3.ko,null,{timeout:60000}).catch(()=>{});
};
// Le temps figé à t, une image rendue (la scène et la page calées au même instant).
const figer=async t=>{await p.evaluate(t=>{PS3.tFixe=t},t);await p.waitForFunction(t=>PS3.S&&PS3.S.fixe===t&&PS3.S.rendu===t,t,{timeout:180000,polling:100}).catch(()=>{});await p.waitForTimeout(40)};
const fermer=async()=>{await p.evaluate(()=>{PS3.tFixe=null});await p.keyboard.press('Escape');await p.waitForTimeout(350)};

/* ── 1. Chaque rareté, et un doublon : le minutage, les phases, la carte, les couleurs ── */
const CAS=[['commun','bronze',0],['peucommun','argent',0],['rare','argent',0],['epique','or',0],['legendaire','minotaure',0],['mythique','minotaure',0],['legendaire','or',1]];
for(const [rar,cof,dbl] of CAS){
  const nom=rar+(dbl?' (doublon)':'');
  await ouvrirCoffre(rar,cof,dbl);
  let R=await p.evaluate(()=>{const S=PS3.S;return S?{ph:S.ph,ri:S.ri,dbl:S.doublon,tab:PS3_PH[S.rar],rel:!!S.rel,ray:!!S.rayons,runes:!!S.runes,nb:S.anneaux.length,ste:S.steles.length,nom:!!S.nom,np:S.paliers.length}:null});
  ok(!!R,nom+' : la scène 3D se joue');if(!R)continue;
  // le minutage validé
  const K='ABCDEFGHI', d=k=>R.ph[k][1]-R.ph[k][0];
  const att=R.tab.map((x,i)=>R.dbl&&(K[i]==='H'||K[i]==='I')?0:x), tot=att.reduce((a,b)=>a+b,0)+(R.dbl?1:0);
  ok(K.split('').every((k,i)=>Math.abs(d(k)-att[i])<1e-6)&&Math.abs(R.ph.fin-tot)<1e-6&&(!R.dbl||Math.abs(d('X')-1)<1e-6),
    nom+' : le minutage du tableau validé ('+K.split('').map((k,i)=>k+' '+att[i]).join(', ')+(R.dbl?', fin du doublon 1':'')+' → '+tot.toFixed(2)+' s)');
  ok(!R.rel&&!R.ray&&!R.runes,nom+' : ni relique, ni rayons qui tournent, ni cercle des runes');
  ok(R.nb===[0,1,2,3,4,6][R.ri]&&R.ste===(R.ri>=3?3:0)&&R.nom===(R.ri>=2)&&R.np===R.ri+1,nom+' : '+R.nb+' anneau(x), '+R.ste+' stèles, '+(R.nom?'le nom':'pas de nom en grand')+', '+R.np+' palier(s)');
  // La scène rejouée de 0 à la fin par pas de 1/60 s (comme PS3.tFixe, sans dessiner) : les signes de chaque phase.
  const T=await p.evaluate(()=>{const S=PS3.S, P=S.ph, L=[];ps3Remettre(S);let tf=0;
    const fin=P.fin+.3;while(tf<fin){tf=Math.min(fin,tf+1/60);ps3Image(S,tf,1/60);const O=S.obs;L.push([+tf.toFixed(4),S.phase,O.y,O.eclats||0,O.ann||0,O.hel||0,O.ste||0,O.nom||0,O.couv||0,O.sat||0,O.pal,O.col||0,O.sph||0,O.piece||0,O.kf||0])}
    ps3Remettre(S);S.tf=0;S.fixe=null;return L});
  const premier=(f,apres=0)=>{const x=T.find(r=>r[0]>=apres&&f(r));return x?x[0]:null};
  const P=R.ph, tol=.15, proche=(a,b)=>a!=null&&Math.abs(a-b)<=tol, f2=x=>x==null?'—':x.toFixed(2);
  const sig=[];
  // A : le faisceau s'allume tout de suite, le coffre tombe (il est en l'air)
  const tA=premier(r=>r[14]>.5), enAir=T.filter(r=>r[0]<P.A[1]-.05).every(r=>r[2]>.05);
  sig.push(['A',proche(tA,P.A[0])&&enAir,'le faisceau à '+f2(tA)+' s, le coffre en l’air']);
  // B : le coffre touche le socle, les éclats partent
  const tB=premier(r=>r[2]<.05&&r[0]>.05), tE=premier(r=>r[3]>0);
  sig.push(['B',proche(tB,P.B[0])&&proche(tE,P.B[0]),'posé à '+f2(tB)+' s, les éclats à '+f2(tE)+' s']);
  if(d('C')>0){const t=premier(r=>r[4]>.05,P.C[0]-.3);sig.push(['C',proche(t,P.C[0]),'le premier anneau à '+f2(t)+' s'])}
  else sig.push(['C',!T.some(r=>r[4]>0),'pas d’anneau']);
  if(d('D')>0){const t=premier(r=>r[5]>.05,P.D[0]-.3);sig.push(['D',proche(t,P.D[0]),'Hélios à '+f2(t)+' s'])}
  else sig.push(['D',!T.some(r=>r[5]>0),'pas d’Hélios']);
  if(d('E')>0){const t=premier(r=>r[6]>.05,P.E[0]-.3);sig.push(['E',proche(t,P.E[0]),'les stèles à '+f2(t)+' s'])}
  else sig.push(['E',!T.some(r=>r[6]>0),'pas de stèle']);
  { const tc=premier(r=>r[8]>.25&&r[0]>=P.F[0]-.3), ts=premier(r=>r[9]>.02), tn=premier(r=>r[7]>.02);
    const okN=R.nom?proche(tn,P.F[0]):tn==null;
    sig.push(['F',proche(tc,P.F[0])&&proche(ts,P.F[0])&&okN,'le couvercle s’ouvre à '+f2(tc)+' s, la couleur à '+f2(ts)+' s'+(R.nom?', le nom à '+f2(tn)+' s':'')]);
    // jusque-là, le noir et blanc (seul l'or du métal)
    sig.push(['F',T.filter(r=>r[0]<P.F[0]-.01).every(r=>r[9]===0),'noir et blanc avant F']); }
  { const tg=premier(r=>r[11]>.05), pals=[...new Set(T.filter(r=>r[10]>=0).map(r=>r[10]))], tS=premier(r=>r[12]>0);
    sig.push(['G',proche(tg,P.G[0])&&pals.length===R.np&&pals.every((v,i)=>v===i)&&tS!=null&&tS>=P.G[0]&&tS<=P.G[1],'la rareté à '+f2(tg)+' s, les paliers '+pals.join(' → ')+', la sphère à '+f2(tS)+' s']); }
  if(!R.dbl){const s0=T.find(r=>r[0]>=P.H[0]-.02)[12], t=premier(r=>r[12]>s0*1.5,P.H[0]-.02), sMax=Math.max(...T.map(r=>r[12]));
    sig.push(['H',proche(t,P.H[0])&&sMax>s0*8,'la sphère grossit à '+f2(t)+' s (×'+(sMax/s0).toFixed(0)+')'])}
  else{const s0=T.find(r=>r[0]>=P.X[0]-.02)[12], t=premier(r=>r[12]<s0*.7,P.X[0]-.02), tp=premier(r=>r[13]>0);
    sig.push(['X',proche(t,P.X[0])&&tp!=null&&tp<=P.X[0]+.35,'la sphère se condense à '+f2(t)+' s, la pièce à '+f2(tp)+' s'])}
  for(const [k,c,m] of sig)ok(c,nom+' : '+k+' — '+m);
  // I : la carte (son animation CSS part au début de I ; un doublon, 0,32 s après le début de sa fin), le texte à la fin
  R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv'), cs=e=>getComputedStyle(o.querySelector(e));
    return {an:cs('.ps-ouv-obj').animationName,del:parseFloat(cs('.ps-ouv-obj').animationDelay),champ:parseFloat(cs('.ps-ouv-champ').animationDelay),txt:parseFloat(cs('.ps-ouv-t').animationDelay),
      p:o.querySelector('.ps-ouv-t p').textContent,dbl:o.classList.contains('dbl'),sc:cs('.ps-ouv-face').scale}});
  const rev=dbl?P.X[0]+.32:P.I[0];
  ok(R.an==='ps3-obj'&&Math.abs(R.del-rev)<.02&&Math.abs(R.champ-(rev-.06))<.02,nom+' : la carte paraît sur son champ à '+R.del.toFixed(2)+' s (I : '+rev.toFixed(2)+' s)');
  ok(Math.abs(R.txt+.42-P.fin)<.03,nom+' : le texte et les boutons arrivent à la fin ('+(R.txt+.42).toFixed(2)+' s sur '+P.fin.toFixed(2)+')');
  if(dbl)ok(R.dbl&&/^Déjà à toi · \+[\d\u00a0\u202f ]+ Mint’or$/.test(R.p)&&String(R.sc)==='0.8',nom+' : la carte plus petite, « '+R.p+' »');
  else ok(!R.dbl&&/Nouveau/.test(R.p),nom+' : « '+R.p+' »');
  // des images rendues : le début de I (la carte et le champ), la fin (le texte posé) ; la sphère qui remplit l'écran
  await figer(+(rev+.02).toFixed(2));
  R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv'), op=e=>+getComputedStyle(o.querySelector(e)).opacity;return {t:op('.ps-ouv-t'),a:op('.ps-ouv-a')}});
  ok(R.t<.05&&R.a<.05,nom+' : au début de I, le texte et les boutons ne sont pas encore là');
  if(!dbl){await figer(+(P.H[1]-.01).toFixed(2));const V=await lire();
    ok(V.vert<.01&&V.plage<.3&&V.p90-V.p10>30,nom+' : la sphère remplit l’écran, une lumière et jamais un aplat ('+Math.round(V.p10)+' → '+Math.round(V.p90)+' de luminance, la plus grande plage d’une couleur '+(V.plage*100).toFixed(0)+' %, vert '+(V.vert*100).toFixed(2)+' %)')}
  await figer(+(P.fin+.05).toFixed(2));
  R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv'), op=e=>+getComputedStyle(o.querySelector(e)).opacity;return {t:op('.ps-ouv-t'),a:op('.ps-ouv-a'),o:op('.ps-ouv-obj'),c:op('.ps-ouv-champ'),
    b:[...o.querySelectorAll('.ps-ouv-a .ps-b')].map(b=>b.textContent),pa:o.querySelector('.ps-ouv-passer').hidden}});
  ok(R.t>.95&&R.a>.95&&R.o>.95&&R.c>.95&&R.b.includes('Fermer')&&R.pa,nom+' : à la fin, la carte, le texte et les boutons ('+R.b.join(', ')+'), « Passer » parti');
  const V=await lire();
  ok(V.vert<.01,nom+' : aucun vert plein écran ('+(V.vert*100).toFixed(2)+' %)');
  ok(V.or<.06&&V.plage<.3&&(dbl?V.noir>.4:V.coins<24&&V.p90-V.p10>14),nom+' : '+(dbl?'sur le noir, une lueur douce':'un champ qui part du centre et se fond dans le noir')+', jamais un aplat (coins '+Math.round(V.coins)+', '+Math.round(V.p10)+' → '+Math.round(V.p90)+', or '+(V.or*100).toFixed(1)+' %, la plus grande plage d’une couleur '+(V.plage*100).toFixed(0)+' %)');
  await shot(rar+(dbl?'-doublon':''));
  ok(await p.evaluate(()=>document.querySelectorAll('#ps-ouv [title]').length===0),nom+' : aucune bulle title');
  await fermer();
}
ok(await p.evaluate(()=>!PS3.S&&!PS3.raf&&!document.querySelector('canvas.ps3-cv')),'Échap ferme : la scène s’arrête et quitte la page');

/* ── 2. « Passer » : la capsule de verre (après 0,4 s) va droit à la sphère, puis à la carte ── */
// (le geste, dans la même tâche que l'horloge posée à 1 s : en rendu logiciel, une image dure parfois plus d'une seconde, et un clic de
// Playwright arriverait après la sphère, quand il n'y a plus rien à passer)
// (un objet neuf, jamais tiré au hasard : un Primordial déjà à soi serait un doublon, qui passe à la pièce et non à la sphère)
await p.evaluate(()=>{const P=psEtat();P.co.minotaure=(P.co.minotaure||0)+1;psTirRarete=()=>'mythique';
  const pool=psCoffrePool('mythique'), id=pool.find(i=>!psPossede(P,i))||pool[0];if(psPossede(P,id))delete P.inv[id];
  psHasard=()=>(pool.indexOf(id)+.5)/pool.length;PS.ver++;PS.memo=null;psCofChoisir('minotaure')});await p.waitForTimeout(350);
await p.evaluate(()=>document.getElementById('ps-cofd-ouv').click());
await p.waitForFunction(()=>PS3.S,null,{timeout:60000}).catch(()=>{});
let R=await p.evaluate(()=>{const b=document.querySelector('.ps-ouv-passer'), cs=getComputedStyle(b);return {h:b.hidden,an:b.getAnimations().map(a=>a.animationName+'@'+a.effect.getTiming().delay).join(','),t:b.getAttribute('title'),tip:b.getAttribute('data-tip'),txt:b.textContent,tag:b.tagName}});
ok(!R.h&&/ps3-pas-in@400/.test(R.an)&&R.txt==='Passer'&&R.tag==='BUTTON'&&R.t==null,'« Passer » : une capsule (un bouton), qui paraît après 0,4 s ('+R.an+')');
await p.waitForFunction(()=>{const b=document.querySelector('.ps-ouv-passer');return b&&+getComputedStyle(b).opacity>.9},null,{timeout:20000}).catch(()=>{});
R=await p.evaluate(()=>{const S=PS3.S, o=document.getElementById('ps-ouv');S.t0=performance.now()-1000;o.querySelector('.ps-ouv-passer').click();
  return {vit:S.vit,te:(performance.now()-S.t0)/1000,H:S.ph.H,rev:S.tRev,cl:o.classList.contains('p3d-vite'),on:o.classList.contains('on'),ph:ps3PhaseDe(S,(performance.now()-S.t0)/1000)}});
ok(R.vit&&R.cl&&R.on&&Math.abs(R.H[1]-R.H[0]-.3)<1e-6&&R.te>=R.H[0]-.05&&R.te<R.H[1]&&R.ph==='H','« Passer » (à 1 s, Primordial) : droit à la sphère (H, 0,3 s ; '+R.te.toFixed(2)+' s, phase '+R.ph+'), la fenêtre reste ouverte');
// (en rendu logiciel, une image de la sphère qui remplit l'écran peut durer plus d'une seconde : on attend que tout soit posé)
await p.waitForFunction(()=>{const o=document.getElementById('ps-ouv'), a=document.activeElement;return +getComputedStyle(o.querySelector('.ps-ouv-t')).opacity>.95&&!!a&&!!a.closest('.ps-ouv-a')},null,{timeout:20000,polling:200}).catch(()=>{});
R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv'), op=e=>+getComputedStyle(o.querySelector(e)).opacity;return {an:getComputedStyle(o.querySelector('.ps-ouv-obj')).animationName,o:op('.ps-ouv-obj'),t:op('.ps-ouv-t'),c:op('.ps-ouv-champ'),
  foc:!!document.activeElement&&!!document.activeElement.closest('.ps-ouv-a'),pa:o.querySelector('.ps-ouv-passer').hidden}});
{const c=R.an==='ps3-obj-v'&&R.o>.95&&R.t>.95&&R.c>.95&&R.foc&&R.pa;ok(c,'puis la carte sur son champ, le texte, le focus au premier bouton'+(c?'':' '+JSON.stringify(R)))}
await p.keyboard.press('Escape');await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.getElementById('ps-ouv').classList.contains('on')&&!PS3.S),'Échap ferme la fenêtre');

/* ── 3. Le mouvement réduit : ni 3D ni mouvement, la carte sur son champ, le nom du coffre et la rareté posés, tout de suite ── */
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');const P=psEtat();P.co.minotaure=(P.co.minotaure||0)+1;psTirRarete=()=>'legendaire';PS.ver++;PS.memo=null;psCofChoisir('minotaure')});
await p.waitForTimeout(300);
await p.evaluate(()=>document.getElementById('ps-cofd-ouv').click());await p.waitForTimeout(450);
R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv'), cs=e=>getComputedStyle(o.querySelector(e));
  return {cv:!!o.querySelector('canvas.ps3-cv'),s:!!PS3.S,joue:o.classList.contains('joue'),calme:o.classList.contains('calme'),an:[...o.querySelectorAll('*')].filter(e=>getComputedStyle(e).animationName!=='none').length,
    champ:+cs('.ps-ouv-champ').opacity,bg:cs('.ps-ouv-champ').backgroundImage,nom:o.querySelector('.ps-ouv-nom').textContent,nomVu:cs('.ps-ouv-nom').display!=='none',font:cs('.ps-ouv-nom b').fontFamily,
    geant:o.querySelector('.ps-ouv-geant').textContent,cof:cs('.ps-ouv-cof').display,obj:+cs('.ps-ouv-obj').opacity,t:+cs('.ps-ouv-t').opacity,pa:cs('.ps-ouv-passer').display,
    foc:!!document.activeElement&&!!document.activeElement.closest('#ps-ouv'),tr:getComputedStyle(o).transitionDuration}});
ok(!R.cv&&!R.s&&!R.joue&&R.calme&&R.an===0,'mouvement réduit : ni 3D, ni animation');
ok(R.champ===1&&/radial-gradient/.test(R.bg)&&R.obj===1&&R.t===1&&R.foc,'mouvement réduit : la carte sur son champ (du centre vers le noir), le texte et le focus tout de suite');
ok(R.nomVu&&/COFFRE DU\s*MINOTAURE/.test(R.nom)&&/Cinzel/.test(R.font)&&R.geant==='DIVIN'&&R.cof==='none'&&R.pa==='none','mouvement réduit : le nom du coffre en Cinzel (« '+R.nom.replace(/\s+/g,' ')+' ») et la rareté (« '+R.geant+' ») posés ; ni coffre en CSS, ni « Passer »');
ok(/0\.3s/.test(R.tr),'mouvement réduit : un fondu de 0,3 s ('+R.tr+')');
const Vc=await lire();ok(Vc.vert<.01&&Vc.or<.06&&Vc.coins<24,'mouvement réduit : le champ du Divin reste une lumière (coins '+Math.round(Vc.coins)+', or '+(Vc.or*100).toFixed(1)+' %)');
await shot('calme');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));

/* ── 4. Sans three : l'ouverture d'avant en CSS, habillée du champ et du nom ── */
await p.evaluate(()=>{window.__p3=PS3.pret;PS3.pret=false;PS3.ko=true;const P=psEtat();P.co.bronze=(P.co.bronze||0)+1;psTirRarete=()=>'rare';PS.ver++;PS.memo=null;psCofChoisir('bronze')});await p.waitForTimeout(300);
await p.evaluate(()=>document.getElementById('ps-cofd-ouv').click());await p.waitForTimeout(2600);
// (sur une machine chargée, on attend que le texte soit posé : l'ouverture en CSS dure 2,3 s)
await p.waitForFunction(()=>+getComputedStyle(document.querySelector('#ps-ouv .ps-ouv-t')).opacity>.95,null,{timeout:20000,polling:200}).catch(()=>{});
R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv'), cs=e=>getComputedStyle(o.querySelector(e));return {p3d:o.classList.contains('p3d'),joue:o.classList.contains('joue'),cof:cs('.ps-ouv-cof').animationName,
  champ:+cs('.ps-ouv-champ').opacity,nom:cs('.ps-ouv-nom').display,pa:cs('.ps-ouv-passer').display,t:+cs('.ps-ouv-t').opacity}});
{const c=!R.p3d&&R.joue&&/ps-co-pose/.test(R.cof)&&R.champ>.95&&R.nom!=='none'&&R.pa==='none'&&R.t>.95;ok(c,'sans three : le coffre en CSS se pose, puis le champ, le nom et la carte ; pas de « Passer »'+(c?'':' '+JSON.stringify(R)))}
await shot('css');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.evaluate(()=>{PS3.pret=window.__p3;PS3.ko=false;psTirRarete=window.__tir;psHasard=window.__h});

/* ── 5. La carte du Codex tirée par le coffre ne se retourne pas par-dessus l'ouverture (bug du 9 novembre 2026 : la page la voyait
   juste avant que la fenêtre se pose et lançait son retournement au milieu de l'écran) ; une carte qui se retournait déjà s'efface ── */
await p.evaluate(()=>{window.psCartesReveler=window.__rv;const P=psEtat();P.co.or=(P.co.or||0)+2;psTirRarete=()=>'epique';psHasard=window.__h;PS.ver++;PS.memo=null;psCofChoisir('or')});
await p.waitForTimeout(400);
// une carte gagnée juste avant (une tâche, l'Oracle) qui se retourne encore quand on ouvre
const avant=await p.evaluate(()=>{const id=Object.keys(psEtat().cx||{})[0]||'zeus';psCartesReveler([id]);return !!document.querySelector('.ps-rv')});
await p.waitForTimeout(250);
await p.evaluate(()=>document.getElementById('ps-cofd-ouv').click());
let rvVu=0;for(let i=0;i<12;i++){await p.waitForTimeout(150);if(await p.evaluate(()=>!!document.querySelector('.ps-rv')))rvVu++}
R=await p.evaluate(()=>({on:document.getElementById('ps-ouv').classList.contains('on'),cx:!!document.querySelector('#ps-ouv .ps-ouv-cx'),file:(PSU.rvFile||[]).length}));
ok(avant&&R.on&&rvVu===0&&R.file===0,'une carte du Codex ne se retourne jamais par-dessus l’ouverture (la carte d’avant effacée, celle du coffre dans la fenêtre'+(R.cx?'':' — ABSENTE')+' ; vue '+rvVu+' fois)');
await p.keyboard.press('Escape');await p.waitForTimeout(900);
ok(await p.evaluate(()=>!document.querySelector('.ps-rv')),'la fenêtre fermée, la carte du coffre ne se retourne pas après coup (la fenêtre l’a montrée)');
await p.evaluate(()=>{window.psCartesReveler=function(){};psTirRarete=window.__tir;psHasard=window.__h});

ok(natives===0,'rien de natif (aucune fenêtre du navigateur)');
ok(await p.evaluate(()=>document.querySelectorAll('#ps-ouv select,#ps-ouv input[type=checkbox]').length===0),'aucun contrôle natif dans la fenêtre');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
