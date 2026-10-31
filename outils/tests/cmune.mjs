// Explorer → « À la une » : la séance du jour refaite (24 octobre 2026, capture de l'utilisateur : « il faut que tu me
// changes le design de ça »). La fiche à gauche (titre, trader, compte, quatre chiffres, Voir la séance, Rejouer, likes),
// l'écran à droite : le net en grand, les vraies bougies du contrat avec les entrées et les sorties, la courbe du P&L en
// marches, les heures de Paris ; la séance se rejoue une fois quand sa carte est montrée (le net suit, marche après marche ;
// depuis le 31 octobre 2026, au rythme de ses trades — jusqu'à 20 s — et chaque trade nommé : ses 31 trades), puis la souris
// lit le P&L à chaque instant. Sans bougies : la courbe en marches. Rien ne bouge en mouvement réduit.
//   node cmune.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8930+(W%11),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/cmune_'+n+'_'+W+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
// Le prix du contrat à chaque seconde (le même ici et dans la page : les trades tombent sur les bougies).
const PX='t=>21400+60*Math.sin(t/2400)+25*Math.sin(t/533)+9*Math.sin(t/97)';
const prix=eval(PX);
const bougies=[];let bougiesKo=false;
await p.route('**/api/bougies**',r=>{
  const u=new URL(r.request().url()), sym=u.searchParams.get('sym'); bougies.push(sym+' '+u.searchParams.get('tf'));
  if(sym==='XYZ'||bougiesKo){r.fulfill({status:500,contentType:'application/json',body:'{"erreur":"inconnu"}'});return}
  const tf=u.searchParams.get('tf'), pas={'1m':60,'5m':300,'15m':900,'1h':3600}[tf]||300;
  const de=Math.floor(+u.searchParams.get('de')/pas)*pas, a=+u.searchParams.get('a'), B=[];
  for(let t=de;t<=a;t+=pas){const L=[];for(let s=0;s<=pas;s+=pas/6)L.push(prix(t+s));const o=L[0],c=L[L.length-1];B.push([t,o,Math.max(...L)+1.5,Math.min(...L)-1.5,c])}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sym,tf,demande:tf,bougies:B})});
});
await empireGros(p);await communaute(p,{});
await p.evaluate(()=>{window.__rj=[];window.__rjMi=null;window.__rjK=new Set();
  new MutationObserver(()=>{const e=document.querySelector('.cm-une.k-seance .cm-unes-e');if(!e||!e.classList.contains('joue'))return;
    const n=e.querySelector('.cm-unes-n').textContent, r=e.querySelector('.cm-unes-r').textContent;
    if(__rj[__rj.length-1]!==n)__rj.push(n);
    // chaque trade nommé (31 octobre 2026 : « il faut notifier TOUS les trades »)
    const k=/Trade (\d+) sur 31/.exec(r);if(k)__rjK.add(+k[1]);
    if(!__rjMi&&/Trade (1\d) sur 31/.test(r))__rjMi={r,t:(e.querySelector('.cm-unes-tete b')||{}).textContent,clip:e.querySelector('.cm-unes-l.v').style.clipPath};
  }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']})});
const iso=await p.evaluate(PX=>{
  const prix=eval(PX), db=__db, now=Date.now(), d=new Date(Date.now()-864e5), iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  // 31 trades de 14:02 à 16:47 (heure de Paris), sur les bougies du MNQ : une séance qui monte, deux reculs.
  const hm=s=>String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  const T=[], q=v=>Math.round(v*4)/4;
  for(let i=0;i<31;i++){
    const e=14*3600+2*60+i*318, x=e+120+(i%4)*60, ue=sgUtc(iso,hm(e),'Europe/Paris'), ux=sgUtc(iso,hm(x),'Europe/Paris');
    const ent=q(prix(ue)), sor=q(prix(ux)), haut=sor>=ent, gagne=i%5!==2&&i!==17;
    const sens=gagne?(haut?'L':'S'):(haut?'S':'L'), qty=1+(i%3===0?1:0), net=Math.round((sens==='L'?sor-ent:ent-sor)*2*qty*100)/100;
    T.push([hm(e),hm(x),ent,sor,sens,qty,net,x-e].join('|'));
  }
  const nets=T.map(t=>+t.split('|')[6]), net=Math.round(nets.reduce((a,b)=>a+b,0)*100)/100;
  const likes={};['u2','u4','u5','u6','u7','u1','u8','u9'].forEach(u=>likes[u]={l:true});
  db['posts/p20']={uid:'u3',pseudo:'SniperNQ',texte:'Patience sur l’ouverture US, puis j’ai laissé courir les trades dans le sens du marché.',img:false,cree:now-30*6e4,votes:likes,nCom:4,cat:'seance',
    s:{iso,titre:'Séance du mercredi après-midi',n:31,net,win:Math.round(nets.filter(v=>v>0).length/31*100),best:Math.max(...nets),d0:14*3600+120,d1:14*3600+120+30*318+300,pts:[0],v:1},
    g:{iso,k:'APX',cpt:'Apex 50K',f:'Apex Trader Funding',sym:'MNQ',tz:'P',n:31,net,t:T,v:1}};
  window.__net20=net;
  switchView('commu');soc.onglet='explorer';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();
  return iso;
},PX);
await p.waitForTimeout(2600);
await p.evaluate(m=>{const s=document.querySelector('.cm-xp-une');if(s)s.scrollIntoView({block:m?'start':'center'})},mobile);
await p.mouse.move(2,2);
// ═══ 1. La carte : la fiche ═══
const C=await p.evaluate(()=>{const c=document.querySelector('.cm-une.k-seance');if(!c)return null;
  return {on:c.classList.contains('on'),pid:c.dataset.pid,h:c.querySelector('.cm-une-h').innerText,l:c.querySelector('.cm-une-l').innerText,
    nom:(c.querySelector('.cm-unes-nm .cm-nom')||{}).innerText,sous:(c.querySelector('.cm-une-qt>em')||{}).innerText,vrf:!!c.querySelector('.cm-unes-q .cm-vrf'),
    txt:(c.querySelector('.cm-unes-txt')||{}).innerText||'',k:[...c.querySelectorAll('.cm-unes-c')].map(x=>x.innerText.replace(/\s+/g,' ')),
    btn:[...c.querySelectorAll('.cm-une-a button')].map(b=>b.getAttribute('aria-label')||b.innerText),re:(c.querySelector('.cm-unes-re')||{}).getAttribute?c.querySelector('.cm-unes-re').getAttribute('aria-label'):'',
    sr:(c.querySelector('.cm-une-t .cm-sr')||{}).textContent||''}});
ok(C&&C.pid==='p20'&&C.on,'la séance du jour en tête d’« À la une » ('+(C&&C.pid)+')');
ok(C&&C.h==='Séance du mercredi après-midi'&&/La séance du jour/.test(C.l)&&C.nom==='SniperNQ'&&/Apex 50K · MNQ/.test(C.sous),'la fiche : le titre, le trader, son compte et son contrat ('+(C&&[C.l,C.sous].join(' | '))+')');
// Les séances vérifiées viennent de la synchro, qui n'est qu'au compte de Hichem (31 octobre 2026) : le membre du test
// (TomJedusor) ne voit « Vérifiée » nulle part ; la section 5 bis refait la fiche pour Hichem.
ok(C&&!C.vrf,'un membre : la fiche ne dit pas « Vérifiée » (la synchro n’est qu’au compte de Hichem)');
ok(C&&/^31 trades$/.test(C.k[0])&&/\d+ % réussite/.test(C.k[1])&&/^\+\$[\d,.k]+ meilleur trade$/.test(C.k[2])&&/durée$/.test(C.k[3]),'quatre chiffres : '+(C&&C.k.join(' · ')));
ok(C&&/Patience/.test(C.txt)&&C.btn.join('|')==='Voir la séance|Rejouer la séance'&&C.re==='8 likes, 4 commentaires'&&/Net de la séance : \+\$/.test(C.sr),'ce qu’il en dit, Voir la séance, Rejouer, ses likes ('+(C&&C.re)+'), le net pour un lecteur d’écran');
// ═══ 2. L'écran : les bougies, les trades, la courbe du P&L, les heures de Paris ; la séance se rejoue ═══
await p.waitForFunction(()=>{const e=document.querySelector('.cm-une.k-seance .cm-unes-e');return e&&e.classList.contains('pret')},null,{timeout:8000}).catch(()=>{});
const E0=await p.evaluate(()=>{const e=document.querySelector('.cm-une.k-seance .cm-unes-e'), v=e.querySelector('.cm-unes-l.v .cm-vg-s'), f=e.querySelector('.cm-unes-l.f .cm-vg-s');
  const d=(s,c)=>(s&&s.querySelector('.'+c)&&s.querySelector('.'+c).getAttribute('d'))||'';
  return {pret:e.classList.contains('pret'),joue:e.classList.contains('joue'),att:e.classList.contains('att'),k:(d(v,'cu')+d(v,'cd')).length,tr:d(v,'tk').length,tri:(d(v,'ab')+d(v,'ar')).length,bd:(d(v,'bg')+d(v,'br')).length,
    fk:(d(f,'cu')+d(f,'cd')).length,ax:[...e.querySelectorAll('.cm-unes-ax i')].map(i=>i.textContent),n:e.querySelector('.cm-unes-n').textContent,r:e.querySelector('.cm-unes-r').textContent}});

ok(E0.pret&&E0.k>200&&E0.tr>100&&E0.tri>100&&E0.bd>20&&E0.fk>200&&bougies.some(x=>/^MNQ /.test(x)),'l’écran : les bougies du MNQ, les trades (traits et triangles), la courbe du P&L, la séance en gris derrière ('+JSON.stringify({k:E0.k,tr:E0.tr,tri:E0.tri,bd:E0.bd})+')');
ok(E0.ax.length>=2&&E0.ax.every(x=>/^\d\d:\d\d$/.test(x))&&E0.ax.includes('15:00'),'les heures de Paris sous l’écran : '+E0.ax.join(' · '));
// la séance se rejoue : le net suit, marche après marche, puis revient à celui de la séance
await p.waitForFunction(()=>{const e=document.querySelector('.cm-une.k-seance .cm-unes-e');return window.__rjMi&&e&&!e.classList.contains('joue')},null,{timeout:30000}).catch(()=>{});
const RJ=await p.evaluate(()=>({n:__rj,mi:__rjMi,k:[...__rjK].sort((a,b)=>a-b)}));
ok(RJ.n.length>=6&&RJ.n[0]==='$0.00','la séance se rejoue : '+RJ.n.slice(0,7).join(' → ')+'… ('+RJ.n.length+' marches)');
ok(RJ.k.length===31&&RJ.k[0]===1&&RJ.k[30]===31,'chaque trade est nommé pendant le rejeu : '+RJ.k.length+' sur 31'+(RJ.k.length<31?' (manquent : '+Array.from({length:31},(_,i)=>i+1).filter(i=>!RJ.k.includes(i)).join(', ')+')':''));
const mi=RJ.mi;
ok(mi&&/inset\(/.test(mi.clip)&&/^\d\d:\d\d$/.test(mi.t)&&/Trade \d+ sur 31 · \d\d:\d\d/.test(mi.r),'pendant le rejeu : la tête de lecture et son heure ('+(mi&&mi.t)+'), « '+(mi&&mi.r)+' », la séance colorée derrière elle');
const E1=await p.evaluate(()=>{const e=document.querySelector('.cm-une.k-seance .cm-unes-e');return {j:e.classList.contains('joue'),att:e.classList.contains('att'),n:e.querySelector('.cm-unes-n').textContent,c:e.querySelector('.cm-unes-n').className,r:e.querySelector('.cm-unes-r').textContent,clip:e.querySelector('.cm-unes-l.v').style.clipPath}});
const fin20=await p.evaluate(()=>tvSigne(window.__net20));
ok(!E1.j&&!E1.att&&!E1.clip&&E1.n===fin20&&/hausse/.test(E1.c)&&/^31 trades · 14:02 → /.test(E1.r),'le rejeu fini : le net de la séance ('+E1.n+', vert), « '+E1.r+' »');
await shot('carte');
await p.locator('.cm-une.k-seance').screenshot({path:S+'shots/cmune_seule_'+W+'.png'});
// une seule fois par visite : redessiner Explorer ne la rejoue pas
await p.evaluate(()=>exRendre(document.querySelector('.cm-xp').parentNode));await p.waitForTimeout(900);
ok(await p.evaluate(()=>{const e=document.querySelector('.cm-une.k-seance .cm-unes-e');return !!e&&!e.classList.contains('joue')&&!e.classList.contains('att')}),'Explorer redessiné : la séance ne se rejoue pas une deuxième fois');
// ═══ 3. La souris lit le P&L à chaque instant ; Rejouer ═══
if(!mobile){
  const bx=await p.locator('.cm-une.k-seance .cm-unes-cv').boundingBox();
  await p.mouse.move(bx.x+bx.width*.45,bx.y+bx.height*.4);await p.waitForTimeout(150);

  const sc=await p.evaluate(()=>{const e=document.querySelector('.cm-une.k-seance .cm-unes-e');return {s:e.classList.contains('scrub'),n:e.querySelector('.cm-unes-n').textContent,r:e.querySelector('.cm-unes-r').textContent,t:getComputedStyle(e.querySelector('.cm-unes-tete')).opacity}});
  ok(sc.s&&sc.t==='1'&&/^À \d\d:\d\d · après \d+ trades?$/.test(sc.r)&&sc.n!==fin20,'la souris sur l’écran : le P&L à cet instant ('+sc.n+', « '+sc.r+' »)');
  await shot('survol');
  await p.mouse.move(bx.x+bx.width*.45,bx.y-60);await p.waitForTimeout(150);
  ok(await p.evaluate(f=>{const e=document.querySelector('.cm-une.k-seance .cm-unes-e');return !e.classList.contains('scrub')&&e.querySelector('.cm-unes-n').textContent===f},fin20),'en partant : le net de la séance revient');
}
await p.click('.cm-une.k-seance .cm-unes-rj');await p.waitForTimeout(1500);await shot('rejeu');
ok(await p.evaluate(()=>document.querySelector('.cm-une.k-seance .cm-unes-e').classList.contains('joue')),'« Rejouer la séance » : elle se rejoue');
await p.mouse.move(2,2);
await p.waitForFunction(()=>!document.querySelector('.cm-une.k-seance .cm-unes-e').classList.contains('joue'),null,{timeout:30000}).catch(()=>{});
ok(await p.evaluate(f=>{const e=document.querySelector('.cm-une.k-seance .cm-unes-e');return !e.classList.contains('joue')&&e.querySelector('.cm-unes-n').textContent===f},fin20),'puis le net de la séance revient');
// un clic sur l'écran ouvre la publication en grand
await p.click('.cm-une.k-seance .cm-unes-v');await p.waitForTimeout(1200);
ok(await p.evaluate(()=>!!document.querySelector('#cm-pv .cm-post')),'un clic sur l’écran : la publication en grand');
await p.keyboard.press('Escape');await p.waitForTimeout(700);
// ═══ 4. Sans bougies : la courbe de la séance en marches ═══
bougiesKo=true;
await p.evaluate(()=>{delete CM.vgM.p20;delete CM.vgAtt.p20;Object.keys(sgDonnees).forEach(k=>delete sgDonnees[k]);
  EX_UNE_RJ={};exRendre(document.querySelector('.cm-xp').parentNode)});
await p.waitForTimeout(2600);
const R=await p.evaluate(()=>{const e=document.querySelector('.cm-une.k-seance .cm-unes-e');return {sans:e.classList.contains('sans'),mc:!!e.querySelector('.cm-unes-l.v .cm-unes-mc .bg'),ax:[...e.querySelectorAll('.cm-unes-ax i')].map(i=>i.textContent),n:e.querySelector('.cm-unes-n').textContent}});
ok(R.sans&&R.mc&&R.ax.join('|').startsWith('14:02')&&R.n.length>2,'sans bougies : la courbe de la séance en marches, ses heures ('+R.ax.join(' → ')+')');
// ═══ 5. Mouvement réduit : rien ne se rejoue, la séance posée ═══
bougiesKo=false;
await p.evaluate(()=>{delete CM.vgM.p20;EX_UNE_RJ={};document.documentElement.classList.add('v2-calme');exRendre(document.querySelector('.cm-xp').parentNode)});
await p.waitForTimeout(2200);
const Q=await p.evaluate(()=>{const e=document.querySelector('.cm-une.k-seance .cm-unes-e');return {j:e.classList.contains('joue'),att:e.classList.contains('att'),k:!!e.querySelector('.cm-unes-l.v .cm-vg-s .cu')}});
ok(!Q.j&&!Q.att&&Q.k,'mouvement réduit : la séance posée, sans rejeu');
await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));
// ═══ 5 bis. Hichem : la fiche dit « Vérifiée » (la section 6 regarde sa carte, la pastille comprise) ═══
await p.evaluate(()=>{currentUser=Object.assign({},currentUser,{email:'hichemgff@gmail.com'});const d=getUserData();
  d.social=Object.assign({},d.social,{prive:false});delete CM.vgM.p20;EX_UNE_RJ={};exRendre(document.querySelector('.cm-xp').parentNode)});
await p.waitForTimeout(1600);
{const v=await p.evaluate(()=>{const c=document.querySelector('.cm-une.k-seance .cm-unes-q .cm-vrf');return c?(c.getAttribute('aria-label')||c.textContent||'').trim():''});
 ok(!!v,'Hichem : la fiche dit « Vérifiée » ('+v+')');}
// ═══ 6. Rien qui déborde, rien de natif, aucun title ═══
const D=await p.evaluate(mobile=>{const c=document.querySelector('.cm-une.k-seance'), r=c.getBoundingClientRect(), out=[];
  c.querySelectorAll('.cm-une-t *').forEach(x=>{const b=x.getBoundingClientRect();if(b.width&&(b.right>r.right+1||b.left<r.left-1))out.push(x.className||x.tagName)});
  const cel=[...c.querySelectorAll('.cm-unes-c>b')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent);
  return {out:out.slice(0,5),cel,title:document.querySelectorAll('.cm-xp [title]').length,dx:document.documentElement.scrollWidth-innerWidth,
    btn:mobile?[...c.querySelectorAll('.cm-une-a button')].map(b=>Math.round(b.getBoundingClientRect().height)):[]}},mobile);
ok(!D.out.length&&!D.cel.length&&D.dx<=0,'rien ne déborde de la carte ('+JSON.stringify(D)+')');
ok(!D.title&&natives===0,'aucun title, rien de natif');
if(mobile)ok(D.btn.every(h=>h>=40),'au doigt : des cibles de 40 px ('+D.btn.join(', ')+')');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
