// Le rythme des rejeux de la Communauté (31 octobre 2026, demande de l'utilisateur : « le replay est trop rapide, le faire plus
// lent ; et le problème des chiffres sur le replay : ça le notifie qu'une seule fois, il faut notifier TOUS les trades »).
// Le moteur commun cmRythme (publier.js) sur neuf scénarios et les trois réglages (le lecteur des Replays, le Fil, Explorer) :
// chaque trade nommé, le temps de la séance qui ne recule jamais, chaque événement à son instant, les durées bornées, chaque
// sortie lisible. Puis les trois rejeux dans la page : le lecteur des Replays (la carte du trade et ses pastilles, la durée,
// la vitesse ×0,5 · ×1 · ×2 gardée sur l'appareil, le clavier, la pause dite en entier, la liste des trades pour un lecteur
// d'écran, le mouvement réduit, l'en-tête à 390 et 360 px) ; le Fil (le récit ré-animé à chaque trade, dans l'ordre, la bulle du
// résultat, la pause hors de l'écran et sous la souris, la fin, la vue en grand qui montre le récit au téléphone) ; Explorer
// (la séance du jour : ses 31 trades nommés sans arrêt en route, l'écran de hauteur constante, la bulle, le carrousel qui
// attend). Rien de natif, aucun title, aucune erreur.
//   node cmrythme.mjs [largeur hauteur]   (1440 900 ; aussi 390 844 ; JD_CLAIR=1 : les bulles aux variantes accessibles)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760,clair=process.env.JD_CLAIR==='1';
const {p,errs,fin}=await ouvrir(8380+(W%11),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/cmry_'+n+(clair?'_clair':'')+'_'+W+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
// Le prix du contrat à chaque seconde (le même ici et dans la page : les trades tombent sur les bougies, comme cmune.mjs).
const PX='t=>21400+60*Math.sin(t/2400)+25*Math.sin(t/533)+9*Math.sin(t/97)';
const prix=eval(PX);
await p.route('**/api/bougies**',r=>{
  const u=new URL(r.request().url()), sym=u.searchParams.get('sym');
  const tf=u.searchParams.get('tf'), pas={'1m':60,'5m':300,'15m':900,'1h':3600}[tf]||300;
  const de=Math.floor(+u.searchParams.get('de')/pas)*pas, a=+u.searchParams.get('a'), B=[];
  for(let t=de;t<=a;t+=pas){const L=[];for(let s=0;s<=pas;s+=pas/6)L.push(prix(t+s));const o=L[0],c=L[L.length-1];B.push([t,o,Math.max(...L)+1.5,Math.min(...L)-1.5,c])}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sym,tf,demande:tf,bougies:B})});
});
await empireGros(p);await communaute(p,{});
// exUneStop compté dès le départ : pendant un rejeu (la classe joue), il ne doit l'être qu'une fois, à la fin
await p.evaluate(()=>{window.__stops=[];const o=window.exUneStop;window.exUneStop=function(e){if(e&&e.classList&&e.classList.contains('joue'))__stops.push(performance.now());return o.apply(this,arguments)};
  try{localStorage.removeItem('jd-cmr-vitesse')}catch(_){}CMR.vit=1});

/* ═══ 1. Le moteur, sur neuf scénarios et les trois réglages ═══ */
const M1=await p.evaluate(()=>{
  const RY={lecteur:CMR_RY,fil:CM_RJ,explorer:EX_UNE_RY}, h=(H,M,S=0)=>H*3600+M*60+S, out=[];
  const sc={
    '7 trades (2 h 14)':[[h(9,35),240],[h(9,52),420],[h(10,10),180],[h(10,31),540],[h(10,58),300],[h(11,20),360],[h(11,41),480]],
    '31 trades (2 h 45)':Array.from({length:31},(_,i)=>[h(14,2)+i*318,120+(i%4)*60]),
    'rafale 6 + 1':[[h(15,30),80],[h(15,32,30),70],[h(15,35),95],[h(15,37,30),60],[h(15,40),110],[h(15,43),75],[h(16,40),300]],
    '3 trades (25 min)':[[h(15,31),120],[h(15,40),200],[h(15,52),90]],
    '80 trades (5 h)':Array.from({length:80},(_,i)=>[h(14,0)+i*225,60+(i%5)*20]),
    '12 trades sans durée':Array.from({length:12},(_,i)=>[h(15,30)+i*400,0]),
    '1 trade':[[h(15,31),300]],
    '4 trades à la même seconde':[[h(15,31),120],[h(15,31),120],[h(15,31),120],[h(15,31),120]],
    'trades qui se chevauchent':[[h(15,31),600],[h(15,33),120],[h(15,50),60]]};
  Object.keys(sc).forEach(nom=>{
    const T=sc[nom].map(([e,d],i)=>({e,x:e+d,net:i%3?40:-25,k:i+1}));
    const de=Math.min(...T.map(t=>t.e)), a=Math.max(...T.map(t=>t.x)), sp=Math.max(600,a-de);
    Object.keys(RY).forEach(s=>{
      const o=s==='fil'?Object.assign({},RY[s],{min:cmGRjDuree(T.length),max:cmGRjDuree(T.length)}):RY[s], m=s==='lecteur'?.07:.4, L=de-sp*m, R=a+sp*m, P=cmRythme(T,Object.assign({L,R},o));
      const nommes=new Set();for(let t=0;t<=P.D+1e-9;t+=1/120){const st=P.etat(t);if(st.ev&&st.ev.q==='x')(st.ev.ks||[st.ev.k]).forEach(k=>nommes.add(k))}
      let mono=true,pu=-Infinity;for(let t=0;t<=P.D+.5;t+=.005){const u=P.u(t);if(u<pu-1e-6)mono=false;pu=u}
      const bornes=Math.abs(P.u(0)-L)<1e-6&&Math.abs(P.u(P.D)-R)<1e-6;
      const instants=P.ev.every(v=>Math.abs(P.u(v.tau)-v.u)<1e-6);
      const lis=P.ev.map((v,i)=>v.q==='x'?((P.ev[i+1]?P.ev[i+1].tau:P.D)-v.tau):null).filter(v=>v!=null), lisMin=Math.min(...lis);
      const grp=P.ev.reduce((g,v)=>Math.max(g,v.ks?v.ks.length:1),1);
      out.push({nom,s,n:T.length,D:P.D,min:o.min,max:o.max,ps:o.plancherS,mode:P.mode,grp,nommes:nommes.size,mono,bornes,instants,lisMin});
    });
  });
  return out;
});
{
  const ko=M1.filter(r=>r.nommes!==r.n||!r.mono||!r.bornes||!r.instants||r.D>r.max+1e-6||r.D<r.min-1e-6||r.lisMin<r.ps-1e-9);
  ok(M1.length===27&&!ko.length,'le moteur, 9 scénarios × 3 réglages : chaque trade nommé, le temps de la séance qui ne recule jamais, u(0) = L, u(D) = R, chaque événement à son instant, la durée bornée, chaque sortie lisible au moins son plancher'+(ko.length?' — '+ko.map(r=>r.nom+' / '+r.s+' '+JSON.stringify(r)).join(' | '):''));
  const d=(nom,s)=>M1.find(r=>r.nom===nom&&r.s===s);
  // le Fil au rythme d'avant le 31 octobre (2 novembre 2026, « reviens à avant quand ça allait plus vite ») : 2,9 s, 0,12 s de
  // plus par trade au-delà du sixième, 4,2 s au plus ; chaque trade toujours nommé (plus haut)
  const fils=M1.filter(r=>r.s==='fil'), avant=n=>Math.min(4.2,2.9+Math.max(0,n-6)*.12), loin=fils.filter(r=>Math.abs(r.D-avant(r.n))>.02);
  ok(!loin.length,'le Fil à la vitesse d’avant : '+fils.map(r=>r.n+' trade'+(r.n>1?'s':'')+' '+r.D.toFixed(2)+' s').join(', ')+(loin.length?' — écarts : '+loin.map(r=>r.nom).join(', '):''));
  const r7=d('7 trades (2 h 14)','lecteur'), unL=d('1 trade','lecteur');
  ok(r7.D+5>=15&&r7.D+5<=45&&unL.D+5>=15-1e-6,'le lecteur des Replays inchangé : 15 s au moins (7 trades : '+(r7.D+5).toFixed(1)+' s ; un trade : '+(unL.D+5).toFixed(1)+' s)');
}
// Les mots : des trades regroupés, le ton d'un résultat
{const R=await p.evaluate(()=>[cmRjGroupe([41,42]),cmRjGroupe([43,41,42]),cmRjGroupe([41,43,44]),cmRjTon(12),cmRjTon(-3),cmRjTon(0)]);
 ok(R.join('|')==='Trades 41 et 42|Trades 41 à 43|Trades 41, 43 et 44|hausse|baisse|egal','les trades regroupés et le ton d’un résultat ('+R.join(' · ')+')');}

/* ═══ Les séances publiées hier : r7 (7 trades étalés), r3c (une rafale de 6 trades puis 1), r31, r80 ═══ */
const iso=await p.evaluate(PX=>{
  const prix=eval(PX), db=__db, now=Date.now(), d=new Date(Date.now()-864e5), iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const hm=s=>String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  const q=v=>Math.round(v*4)/4, h=(H,M,S=0)=>H*3600+M*60+S;
  const mk=(E,gagne)=>E.map(([e,dur],i)=>{const x=e+dur, ue=sgUtc(iso,hm(e),'Europe/Paris'), ux=sgUtc(iso,hm(x),'Europe/Paris');
    const ent=q(prix(ue)), sor=q(prix(ux)), haut=sor>=ent, g=gagne(i), sens=g?(haut?'L':'S'):(haut?'S':'L'), qty=1+(i%3===0?1:0), net=Math.round((sens==='L'?sor-ent:ent-sor)*2*qty*100)/100;
    return [hm(e),hm(x),ent,sor,sens,qty,net,dur].join('|')});
  const tot=T=>Math.round(T.reduce((s,t)=>s+(+t.split('|')[6]),0)*100)/100;
  const T7=mk([[h(9,35),240],[h(9,52),420],[h(10,10),180],[h(10,31),540],[h(10,58),300],[h(11,20),360],[h(11,41),480]],i=>i!==1&&i!==4);
  const T3=mk([[h(15,30),80],[h(15,32,30),70],[h(15,35),95],[h(15,37,30),60],[h(15,40),110],[h(15,43),75],[h(16,40),300]],i=>i!==2);
  const T31=mk(Array.from({length:31},(_,i)=>[h(14,2)+i*318,120+(i%4)*60]),i=>i%5!==2&&i!==17);
  const T80=mk(Array.from({length:80},(_,i)=>[h(14,0)+i*225,60+(i%5)*20]),i=>i%4!==1);
  const likes={};['u2','u4','u5','u6','u7','u1','u8','u9'].forEach(u=>likes[u]={l:true});
  const post=(id,uid,ps,T,min,o)=>{db['posts/'+id]=Object.assign({uid,pseudo:ps,texte:'',img:false,cree:now-min*6e4,votes:{},nCom:0,cat:'seance',
    g:{iso,k:'APX',cpt:'Apex 50K',f:'Apex',sym:'MNQ',tz:'P',n:T.length,net:tot(T),t:T}},o||{})};
  post('r7','u3','SniperNQ',T7,2,{texte:'Matinée propre : sept trades au retest du VWAP.',s:{titre:'Séance du vendredi matin',prs:[]}});
  post('r3c','u5','Marco.ES',T3,6,{texte:'Six trades en rafale sur l’annonce, puis un dernier.'});
  post('r31','u4','LeaScalp',T31,40,{votes:likes,nCom:4,s:{iso,titre:'Séance du vendredi après-midi',n:31,net:tot(T31),win:70,best:200,d0:h(14,2),d1:h(14,2)+30*318+300,pts:[0],v:1}});
  post('r80','u6','QuantKid',T80,80);
  window.__net={r7:tot(T7),r3c:tot(T3),r31:tot(T31)};
  switchView('commu');soc.onglet='fil';sf.sec='tout';sf.filtre='tous';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();
  return iso;
},PX);
await p.waitForTimeout(2600);

/* ═══ 2. Le lecteur des Replays (r3c : une rafale de 6 trades en 15 min, puis 1 une heure après) ═══ */
await p.evaluate(()=>cmrOuvrir('r3c','fil'));
await p.waitForFunction(()=>{const s=document.querySelector('#cm-rl .cmr-s.on');return s&&s.classList.contains('pret')&&s.dataset.pid==='r3c'&&CMR.M.r3c},null,{timeout:12000}).catch(()=>{});
let R=await p.evaluate(()=>{const M=CMR.M.r3c,D=cmrDuree(M),b=document.querySelector('#cm-rl .cmr-s.on .cmr-bar');
  return {D,max:b.getAttribute('aria-valuemax'),n:M.T.length,ev:cmrRythme(M).ev.length,mode:cmrRythme(M).mode}});
ok(R.D>=15&&R.D<=45&&R.max===String(Math.round(R.D)),'le lecteur : la rafale se rejoue en '+R.D.toFixed(1)+' s (15 à 45 s), aria-valuemax '+R.max+' ('+R.n+' trades, '+R.ev+' événements, '+R.mode+')');
// Le balayage, en pause : à chaque événement, la carte du trade à la place du titre (y 222 → 444) — « Trade k sur 7 », puis
// « Entrée » ou le résultat en grand.
R=await p.evaluate(async()=>{
  CMR.pause=true;cmrEtat(document.querySelector('#cm-rl .cmr-s.on'));
  const M=CMR.M.r3c, Ry=cmrRythme(M), cv=document.querySelector('#cm-rl .cmr-s.on .cmr-c'), x=cv.getContext('2d'), f0=x.fillText, log=[];
  // y dans le dessin de 1080 × 1920 (le résultat est dessiné translaté puis mis à l'échelle : la matrice du moment)
  x.fillText=function(s,a,b){const m=x.getTransform(), k=cv.width/STY_W;log.push({s:String(s),y:(m.b*a+m.d*b+m.f)/k,font:x.font});return f0.apply(this,arguments)};
  const cadre=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const res=[];
  for(const v of Ry.ev){
    log.length=0;CMR.t=cmrIntro()+v.tau+.3;CMR.force=true;await cadre();await cadre();
    const dans=e=>e.y>=222&&e.y<=444, lib='Trade '+v.k+' sur 7';
    const a=log.some(e=>e.s===lib&&dans(e));
    const b=v.q==='e'?log.some(e=>e.s==='Entrée'&&dans(e)):log.some(e=>e.s===styUsd(v.net)&&/^(800|bold) 88px/.test(e.font)&&dans(e));
    res.push({k:v.q+v.k,a,b});
  }
  x.fillText=f0;
  return {res,vus:Object.keys(CMR.vus||{}).sort()};
});
{const ko=R.res.filter(r=>!r.a||!r.b);
 ok(R.res.length>=7&&!ko.length,'la carte du trade, à chaque événement : « Trade k sur 7 », puis « Entrée » ou le résultat en grand, à la place du titre ('+R.res.map(r=>r.k).join(' ')+(ko.length?' ; ÉCHEC : '+ko.map(r=>r.k).join(','):'')+')');
 ok(['x1','x2','x3','x4','x5','x6','x7'].every(k=>R.vus.includes(k)),'chaque sortie a été dessinée (CMR.vus : '+R.vus.join(' ')+')');}
// des captures : une entrée et une sortie
{const ev=await p.evaluate(()=>cmrRythme(CMR.M.r3c).ev.map(v=>({q:v.q,k:v.k,tau:v.tau})));
 const e3=ev.find(v=>v.q==='e'&&v.k===3), x3=ev.find(v=>v.q==='x'&&v.k===3);
 await p.evaluate(t=>{CMR.t=t;CMR.force=true},cmrI(e3.tau+.35));await p.waitForTimeout(250);await shot('lecteur_entree');
 await p.evaluate(t=>{CMR.t=t;CMR.force=true},cmrI(x3.tau+.6));await p.waitForTimeout(250);await shot('lecteur_sortie');
 // la pause se dit en entier
 await p.evaluate(t=>{CMR.t=t;CMR.pause=false;cmrEtat(document.querySelector('#cm-rl .cmr-s.on'))},cmrI(x3.tau+.3));
 await p.evaluate(()=>cmrBasculer());await p.waitForTimeout(200);
 const vif=await p.evaluate(()=>document.getElementById('cmr-vif').textContent);
 ok(/^En pause · Trade 3 sur 7 : (long|short) \d+, sorti à \d\d:\d\d, [+−-]\$[\d,]+$/.test(vif),'la pause se dit en entier : « '+vif+' »');}
function cmrI(t){return .8+t}
// la liste des trades pour un lecteur d'écran, aux heures de Paris
R=await p.evaluate(()=>{const s=document.querySelector('#cm-rl .cmr-s.on'),c=s.querySelector('.cmr-c'),id=c.getAttribute('aria-describedby'),ol=id&&document.getElementById(id);
  return {id,li:ol?[...ol.querySelectorAll('li')].map(l=>l.textContent):[],dans:!!(ol&&s.contains(ol)),vis:ol?ol.getBoundingClientRect().width<=1:false}});
ok(R.li.length===7&&R.dans&&R.vis&&R.li.every(t=>/^Trade \d : (long|short) \d+, entrée à \d\d:\d\d, sortie à \d\d:\d\d, [+-]\$[\d,.]+$/.test(t))&&/entrée à 15:30, sortie à 15:31/.test(R.li[0]),
  'l’image décrite trade par trade (aria-describedby '+R.id+', '+R.li.length+' trades, aux heures de Paris : « '+R.li[0]+' »)');
// La vitesse : ×2, gardée sur l'appareil ; au clavier, les flèches la changent sans déplacer le temps
await p.click('#cm-rl .cmr-vit [data-v="2"]');await p.waitForTimeout(150);
R=await p.evaluate(()=>({v:CMR.vit,ls:localStorage.getItem('jd-cmr-vitesse'),ch:[...document.querySelectorAll('#cm-rl .cmr-vit button')].map(b=>b.getAttribute('aria-checked')+b.tabIndex).join(' ')}));
ok(R.v===2&&R.ls==='2'&&R.ch==='false-1 false-1 true0','×2 : la vitesse choisie et gardée sur l’appareil ('+R.ch+')');
await p.evaluate(()=>{CMR.t=1;CMR.pause=false;cmrEtat(document.querySelector('#cm-rl .cmr-s.on'))});
// la vitesse, mesurée image par image (des instants posés à la main : sous charge, le navigateur espace ses images et
// une image ne compte jamais plus de 0,25 s) ; puis le replay qui avance pour de vrai
{const v=await p.evaluate(()=>{cmrArret();const t0=CMR.t;CMR.der=1000;cmrTic(1100);const a=CMR.t-t0;cmrArret();
   CMR.vit=1;const t1=CMR.t;CMR.der=2000;cmrTic(2100);const b=CMR.t-t1;cmrArret();CMR.vit=2;cmrDemarrer();return {a,b}});
 ok(Math.abs(v.a-.2)<1e-6&&Math.abs(v.b-.1)<1e-6,'à ×2, le replay avance deux fois plus vite (0,1 s d’horloge : '+v.a.toFixed(3)+' s à ×2, '+v.b.toFixed(3)+' s à ×1)');
 const t1=await p.evaluate(()=>CMR.t);await p.waitForTimeout(1200);const t2=await p.evaluate(()=>CMR.t);
 ok(t2-t1>.4,'… et il avance pour de vrai ('+(t2-t1).toFixed(2)+' s en 1,2 s)');}
await p.evaluate(()=>{CMR.pause=true;cmrEtat(document.querySelector('#cm-rl .cmr-s.on'))});
await p.focus('#cm-rl .cmr-vit [data-v="2"]');
{const t0=await p.evaluate(()=>CMR.t);await p.keyboard.press('ArrowLeft');await p.waitForTimeout(120);
 R=await p.evaluate(()=>({v:CMR.vit,t:CMR.t,f:document.activeElement&&document.activeElement.dataset.v}));
 ok(R.v===1&&Math.abs(R.t-t0)<1e-6&&R.f==='1','← dans le sélecteur : ×1, le focus suit, le temps ne bouge pas');
 await p.keyboard.press('Home');await p.waitForTimeout(100);
 R=await p.evaluate(()=>({v:CMR.vit,t:CMR.t}));
 ok(R.v===.5&&Math.abs(R.t-t0)<1e-6,'Début : ×0,5, le temps ne bouge pas');}
await p.keyboard.press('Escape');await p.waitForTimeout(400);
await p.evaluate(()=>cmrOuvrir('r7','fil'));await p.waitForTimeout(900);
R=await p.evaluate(()=>({v:CMR.vit,on:(document.querySelector('#cm-rl .cmr-vit [aria-checked="true"]')||{}).textContent}));
ok(R.v===.5&&R.on==='×0,5','la vitesse est gardée en rouvrant le lecteur ('+R.on+')');
await p.click('#cm-rl .cmr-vit [data-v="1"]');await p.waitForTimeout(100);
ok(await p.evaluate(()=>CMR.vit===1&&localStorage.getItem('jd-cmr-vitesse')==='1'),'×1 à nouveau');
// Tab : les vitesses non choisies se joignent par les flèches, pas par Tab
{const f=[];for(let i=0;i<16;i++){await p.keyboard.press('Tab');f.push(await p.evaluate(()=>{const a=document.activeElement;return a&&a.closest('.cmr-vit')?a.dataset.v:a&&a.closest('#cm-rl')?'in':'out'}))}
 ok(!f.includes('out')&&!f.includes('0.5')&&!f.includes('2')&&f.includes('1'),'Tab reste dans le lecteur et ne passe que par la vitesse choisie');}
// l'en-tête : rien ne déborde, des cibles de 40 px au doigt (et à 360 px)
const tete=async(l)=>{const D=await p.evaluate(mob=>{const t=document.querySelector('#cm-rl .cmr-tete'),r=t.getBoundingClientRect(),vw=document.documentElement.clientWidth,out=[];
    const els=[...t.children].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!=='none');
    els.forEach(e=>{const b=e.getBoundingClientRect();if(b.right>vw+.5||b.left<-.5)out.push(e.className+' hors')});
    for(let i=1;i<els.length;i++){const a=els[i-1].getBoundingClientRect(),b=els[i].getBoundingClientRect();if(b.left<a.right-.5)out.push(els[i-1].className+' / '+els[i].className)}
    const bt=[...t.querySelectorAll('.cmr-vit button,.cmr-x')].map(b=>{const r=b.getBoundingClientRect();return {w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10}});
    return {out,bt:bt.map(b=>b.w+'×'+b.h),petit:mob?bt.filter(b=>b.h<39.5||b.w<39.5):[]}},mobile);
  ok(!D.out.length&&!D.petit.length,'l’en-tête du lecteur'+l+' : rien ne déborde ni ne se chevauche, la vitesse et la croix'+(mobile?' de 40 px au doigt':'')+' ('+D.bt.join(', ')+' px)'+(D.out.length?' '+D.out.join(' | '):''));};
await tete(' à '+W+' px');
if(mobile){await p.setViewportSize({width:360,height:740});await p.waitForTimeout(400);await tete(' à 360 px');await p.setViewportSize({width:W,height:H});await p.waitForTimeout(400)}
await p.keyboard.press('Escape');await p.waitForTimeout(400);
// Le mouvement réduit : ouvert en pause sur l'image du résultat (1,9 s avant la fin), « Lire » le rejoue depuis le début
await p.emulateMedia({reducedMotion:'reduce'});
await p.evaluate(()=>cmrOuvrir('r3c','fil'));
await p.waitForFunction(()=>{const s=document.querySelector('#cm-rl .cmr-s.on');return s&&s.classList.contains('pret')&&CMR.t>1},null,{timeout:8000}).catch(()=>{});
R=await p.evaluate(()=>({p:CMR.pause,t:CMR.t,D:cmrDuree(CMR.M.r3c)}));
ok(R.p&&Math.abs(R.t-(R.D-1.9))<.05,'mouvement réduit : en pause sur l’image du résultat ('+R.t.toFixed(2)+' s sur '+R.D.toFixed(2)+' s)');
await p.evaluate(()=>cmrBasculer());await p.waitForTimeout(700);
R=await p.evaluate(()=>({p:CMR.pause,t:CMR.t}));
ok(!R.p&&R.t<1.5,'« Lire » le rejoue depuis le début ('+R.t.toFixed(2)+' s)');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.emulateMedia({reducedMotion:'no-preference'});
if(clair)ok(await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,50));cmrOuvrir('r7','fil');await new Promise(r=>setTimeout(r,500));const v=/dark/.test(getComputedStyle(document.getElementById('cm-rl')).colorScheme);cmrFermer(true);return v}),'en clair, le lecteur reste sombre');

/* ═══ 3. Le Fil (r7) : chaque trade notifié, dans l'ordre, au rythme de ses trades ═══ */
await p.evaluate(()=>{window.__ev=[];const m=document.querySelector('#sf-p-r7 .cm-g-mo');
  new MutationObserver(rs=>rs.forEach(r=>r.addedNodes.forEach(n=>{if(n.classList&&n.classList.contains('cm-g-ev'))__ev.push({t:performance.now(),x:n.textContent,c:n.className})}))).observe(m,{childList:true})});
await p.evaluate(()=>document.querySelector('#sf-p-r7 .cm-g').scrollIntoView({block:'center'}));
await p.mouse.move(2,2);
await p.waitForFunction(()=>{const el=document.querySelector('#sf-p-r7 .sg[data-cmg]');return el&&el._cmG&&el._cmG.rj&&el._cmG.rj.P},null,{timeout:15000}).catch(()=>{});
// pendant le rejeu, une capture à la sortie du trade 3
{const P=await p.evaluate(()=>{const G=document.querySelector('#sf-p-r7 .sg[data-cmg]')._cmG;return G.rj.P.ev.map(v=>({q:v.q,k:v.k,tau:v.tau}))});
 const x3=P.find(v=>v.q==='x'&&v.k===3);
 await p.waitForFunction(t=>{const G=document.querySelector('#sf-p-r7 .sg[data-cmg]')._cmG;return G.rj.tau>=t},x3.tau+.25,{timeout:20000}).catch(()=>{});
 R=await p.evaluate(()=>{const G=document.querySelector('#sf-p-r7 .sg[data-cmg]')._cmG,b=G.tete.bulleEtat();return {b,net:G.T[2].net,court:cmCourt(G.T[2].net)}});
 ok(R.b&&R.b.k===3&&R.b.txt===R.court,'la bulle du résultat à la sortie du trade 3 (« '+(R.b&&R.b.txt)+' »)');
 const box=await p.evaluate(()=>{const r=document.querySelector('#sf-p-r7 .cm-g').getBoundingClientRect();return {x:Math.max(0,r.left),y:Math.max(0,r.top),width:Math.min(innerWidth,r.width),height:Math.min(innerHeight-Math.max(0,r.top),r.height)}});
 await p.screenshot({path:S+'shots/cmry_fil_sortie3'+(clair?'_clair':'')+'_'+W+'.png',clip:box});
 if(clair){
   // en clair, la bulle verte prend la variante accessible d'Apple (#248A3D) : le blanc y garde 4,5:1
   const v=await p.evaluate(()=>{const G=document.querySelector('#sf-p-r7 .sg[data-cmg]')._cmG,b=G.tete.bulleEtat();if(!b||b.v<=0)return null;
     let n=0;document.querySelectorAll('#sf-p-r7 .sg-c canvas').forEach(c=>{try{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-36)<6&&Math.abs(d[i+1]-138)<6&&Math.abs(d[i+2]-61)<6)n++}catch(_){}});return n});
   if(v!==null)ok(v>20,'en clair, la bulle d’un gain au vert accessible #248A3D ('+v+' points)');
 }}
await p.waitForFunction(()=>/rj-fin/.test(document.querySelector('#sf-p-r7 .cm-g').className),null,{timeout:30000}).catch(()=>{});
R=await p.evaluate(()=>{const G=document.querySelector('#sf-p-r7 .sg[data-cmg]')._cmG;return {vus:G.rjVus,bu:G.rjBulles,ev:__ev,D:G.rj.P.D,
  net:document.querySelector('#sf-p-r7 .cm-g-net').textContent,fin:tvSigne(cmGStats(G.g).net),cm:CM.rjVus.r7}});
{const attendu=[];for(let k=1;k<=7;k++)attendu.push('e'+k,'x'+k);
 ok(R.vus.join(',')===attendu.join(','),'le Fil : chaque entrée et chaque sortie, dans l’ordre ('+R.vus.join(',')+'), en '+R.D.toFixed(1)+' s');
 ok(R.ev.length>=14,'le récit se ré-anime à chaque trade : '+R.ev.length+' nœuds neufs');
 const xs=R.ev.map((e,i)=>({e,d:(R.ev[i+1]?R.ev[i+1].t:Infinity)-e.t})).filter(o=>/\bx\b/.test(o.e.c));
 const court=xs.filter(o=>o.d<90);
 ok(xs.length===7&&!court.length,'chaque sortie a son instant, au rythme d’avant ('+xs.map(o=>isFinite(o.d)?Math.round(o.d):'fin').join(', ')+' ms)');
 const fe=R.ev.filter(e=>/\be\b/.test(e.c)).map(e=>e.x), fx=R.ev.filter(e=>/\bx\b/.test(e.c)).map(e=>e.x);
 ok(fe.length===7&&fe.every(t=>/^\d\d:\d\d Trade \d sur 7 · entrée (long|short) \d$/.test(t)),'une entrée : « '+fe[0]+' »');
 ok(fx.length===7&&fx.every(t=>/^\d\d:\d\d Trade \d sur 7 · [+-]\$[\d,.]+$/.test(t)),'une sortie : « '+fx[0]+' »');
 ok(R.bu.length===7&&R.bu.join(',')==='1,2,3,4,5,6,7','une bulle à chaque sortie ('+R.bu.join(',')+')');
 ok(R.net===R.fin&&R.cm==='fin','la fin : le net de la séance ('+R.net+'), joué pour la visite ('+R.cm+')');}
await p.waitForTimeout(2600);
ok(await p.evaluate(()=>document.querySelector('#sf-p-r7 .cm-g-mo').textContent===''&&!document.querySelector('#sf-p-r7 .sg[data-cmg]')._cmG.tete.bulleEtat()),'le récit et la bulle s’effacent 1,6 s après la fin');
// hors de l'écran, le rejeu attend ; de retour, il repart
await p.evaluate(()=>{window.__ev=[];cmGRejouerBtn(document.querySelector('#sf-p-r7 .cm-g-rj'))});
await p.waitForTimeout(1500);
const defiler=async(loin)=>p.evaluate(loin=>{const el=document.querySelector('#sf-p-r7 .cm-g');
  if(!loin){el.scrollIntoView({block:'center'});return}
  let a=el.parentElement;while(a&&a!==document.body){const s=getComputedStyle(a);if(/(auto|scroll)/.test(s.overflowY)&&a.scrollHeight>a.clientHeight+10)break;a=a.parentElement}
  const sc=a&&a!==document.body?a:document.scrollingElement, r=el.getBoundingClientRect();sc.scrollTop+=r.bottom+300},loin);
await defiler(true);await p.waitForTimeout(400);
{const t1=await p.evaluate(()=>document.querySelector('#sf-p-r7 .sg[data-cmg]')._cmG.rj.tau);await p.waitForTimeout(1000);
 const t2=await p.evaluate(()=>document.querySelector('#sf-p-r7 .sg[data-cmg]')._cmG.rj.tau);
 ok(t1>0&&Math.abs(t2-t1)<1e-6,'hors de l’écran, le rejeu attend ('+t1.toFixed(2)+' s → '+t2.toFixed(2)+' s en 1 s)');
 await defiler(false);await p.waitForTimeout(1000);
 const t3=await p.evaluate(()=>document.querySelector('#sf-p-r7 .sg[data-cmg]')._cmG.rj.tau);
 ok(t3>t2+.4,'de retour à l’écran, il repart ('+t3.toFixed(2)+' s)');}
// sous la souris, le rejeu attend et le survol lit le P&L (un rejeu relancé : le précédent est fini, il ne dure que 3 s)
if(!mobile){
  await p.evaluate(()=>cmGRejouerBtn(document.querySelector('#sf-p-r7 .cm-g-rj')));await p.waitForTimeout(500);
  const z=await p.evaluate(()=>{const r=document.querySelector('#sf-p-r7 .sg-zone').getBoundingClientRect();return {x:r.left+r.width*.5,y:r.top+r.height*.35}});
  await p.mouse.move(z.x-30,z.y);await p.mouse.move(z.x,z.y,{steps:4});await p.waitForTimeout(300);
  const a=await p.evaluate(()=>({t:document.querySelector('#sf-p-r7 .sg[data-cmg]')._cmG.rj.tau,m:document.querySelector('#sf-p-r7 .cm-g-mo').textContent}));
  await p.waitForTimeout(800);
  const b=await p.evaluate(()=>document.querySelector('#sf-p-r7 .sg[data-cmg]')._cmG.rj.tau);
  ok(Math.abs(b-a.t)<1e-6&&/^à \d\d:\d\d (après \d+ trades?|avant le premier trade)$/.test(a.m),'sous la souris, le rejeu attend ('+a.t.toFixed(2)+' s) et le survol lit le P&L : « '+a.m+' »');
  await p.mouse.move(2,2);await p.waitForTimeout(900);
  const c=await p.evaluate(()=>({t:document.querySelector('#sf-p-r7 .sg[data-cmg]')._cmG.rj.tau,m:document.querySelector('#sf-p-r7 .cm-g-mo').textContent}));
  ok(c.t>b+.3&&/Trade \d sur 7/.test(c.m),'la souris partie, il reprend (« '+c.m+' »)');
}
await p.waitForFunction(()=>/rj-fin/.test(document.querySelector('#sf-p-r7 .cm-g').className),null,{timeout:30000}).catch(()=>{});
// redessiné, le Fil ne rejoue pas la séance
await p.evaluate(()=>renderCommu());await p.waitForTimeout(2200);
R=await p.evaluate(()=>{const g=document.querySelector('#sf-p-r7 .cm-g');return {c:g.className,n:g.querySelector('.cm-g-net').textContent,f:tvSigne(__net.r7)}});
ok(!/rj-joue|rj-att/.test(R.c)&&R.n===R.f,'le Fil redessiné ne rejoue pas la séance ('+R.n+')');
// la vue en grand : « Rejouer la séance », le récit (au téléphone, sous l'en-tête)
await p.evaluate(()=>cmGOuvrir('r7'));
await p.waitForFunction(()=>{const el=document.querySelector('#cm-gv .sg[data-cmg]');return el&&el._cmG},null,{timeout:12000}).catch(()=>{});
await p.click('#cm-gv .cm-gv-rj');await p.waitForTimeout(2300);
await p.evaluate(()=>{const c=document.querySelector('#cm-gv .cm-gv-c');if(c)c.scrollTop=0});await p.waitForTimeout(300);
R=await p.evaluate(()=>{const m=document.querySelector('#cm-gv .cm-gv-h>.cm-g-mo'),r=m.getBoundingClientRect(),h=document.querySelector('#cm-gv .cm-gv-h').getBoundingClientRect();
  // l'en-tête garde sa ligne (la photo, le titre, le net, la croix) ; au téléphone, le récit passe dessous
  const mid=s=>{const b=document.querySelector('#cm-gv .cm-gv-h>'+s).getBoundingClientRect();return b.top+b.height/2};
  const ligne=[mid('.cm-av'),mid('.cm-gv-ti'),mid('.cm-gv-net'),mid('.cm-rond')], net=document.querySelector('#cm-gv .cm-gv-net').getBoundingClientRect();
  const ev=m.firstElementChild, vu=!!ev&&+getComputedStyle(m).opacity>.9&&r.top>=0&&r.bottom<=innerHeight;
  return {d:getComputedStyle(m).display,h:r.height,w:r.width,t:m.textContent,dans:r.right<=h.right+1&&r.left>=h.left-1,vu,
    uneLigne:Math.max(...ligne)-Math.min(...ligne)<8,dessous:r.top>=net.bottom-2}});
await shot('vue_grand');
ok(R.d!=='none'&&R.h>0&&R.w>40&&R.vu&&/Trade \d sur 7/.test(R.t)&&R.dans&&R.uneLigne&&(!mobile||R.dessous),'la vue en grand rejoue la séance, son récit visible'+(mobile?' sous l’en-tête, qui garde sa ligne':'')+' (« '+R.t+' »)');
await p.keyboard.press('Escape');await p.waitForTimeout(400);

/* ═══ 4. Explorer : la séance du jour (r31), ses 31 trades nommés sans arrêt en route ═══ */
await p.evaluate(()=>{window.__stops=[];soc.onglet='explorer';renderCommu()});
await p.waitForTimeout(2600);
await p.evaluate(m=>{const s=document.querySelector('.cm-xp-une');if(s)s.scrollIntoView({block:m?'start':'center'})},mobile);
await p.mouse.move(2,2);
await p.waitForFunction(()=>{const e=document.querySelector('.cm-une.k-seance.on .cm-unes-e');return e&&e._rj},null,{timeout:15000}).catch(()=>{});
R=await p.evaluate(()=>{const c=document.querySelector('.cm-une.k-seance.on'),e=c&&c.querySelector('.cm-unes-e');return {pid:c&&c.dataset.pid,D:e&&e._rj?e._rj.P.D:0,mode:e&&e._rj?e._rj.P.mode:''}});
ok(R.pid==='r31'&&R.D>=3&&R.D<=20.01,'la séance du jour se rejoue en '+R.D.toFixed(1)+' s ('+R.mode+')');
{const hs=[], mi={};const t0=Date.now();let vu=false;
 while(Date.now()-t0<32000){
   const s=await p.evaluate(()=>{const e=document.querySelector('.cm-une.k-seance.on .cm-unes-e'),S=document.querySelector('.cm-xp-une'),pt=S&&S.querySelector('.cm-xp-une-pt.on>i');
     return {j:e.classList.contains('joue'),h:Math.round(e.querySelector('.cm-unes-cv').getBoundingClientRect().height),rj:S.classList.contains('rejoue'),auto:S.classList.contains('auto'),
       ps:pt?getComputedStyle(pt).animationPlayState:'',bu:!!e.querySelector('.cm-unes-bu'),r:e.querySelector('.cm-unes-r').textContent}});
   if(!s.j)break;
   hs.push(s.h);
   if(!vu&&s.bu&&/Trade 1\d sur 31/.test(s.r)){vu=true;Object.assign(mi,s);await p.locator('.cm-une.k-seance.on').screenshot({path:S+'shots/cmry_explorer'+(clair?'_clair':'')+'_'+W+'.png'})}
   await p.waitForTimeout(300);
 }
 ok(hs.length>5&&new Set(hs).size===1,'l’écran garde sa hauteur pendant tout le rejeu ('+[...new Set(hs)].join(', ')+' px, '+hs.length+' lectures)');
 ok(mi.rj&&(!mi.auto||mi.ps==='paused'),'le carrousel attend la fin du rejeu (.rejoue'+(mi.auto?', le point figé : '+mi.ps:'')+')');
 ok(mi.bu,'la bulle du résultat pendant le rejeu (« '+mi.r+' »)');}
R=await p.evaluate(()=>{const e=document.querySelector('.cm-une.k-seance.on .cm-unes-e'),S=document.querySelector('.cm-xp-une');
  return {vus:e._rjVus||[],j:e.classList.contains('joue'),r:e.querySelector('.cm-unes-r').textContent,bu:!!e.querySelector('.cm-unes-bu'),rj:S.classList.contains('rejoue'),stops:__stops.length,rjNull:!e._rj}});
{const xs=new Set((R.vus||[]).filter(v=>/^x/.test(v)).map(v=>+v.slice(1)));
 ok(!R.j&&xs.size===31,'chaque trade est nommé : '+xs.size+' sorties sur 31, sans arrêt en route');
 ok(R.stops===1,'le rejeu ne s’arrête qu’une fois, à la fin ('+R.stops+')');
 ok(!R.bu&&!R.rj&&R.rjNull&&/^31 trades · 14:02 → /.test(R.r),'la fin : la bulle partie, le carrousel reprend, « '+R.r+' »');}
// la bulle d'un gain : le vert plein en sombre, la variante accessible en clair
R=await p.evaluate(()=>{const s=document.createElement('span');s.className='cm-unes-bu hausse';document.querySelector('.cm-une.k-seance .cm-unes-cv').appendChild(s);
  const v={bg:getComputedStyle(s).backgroundColor,c:getComputedStyle(s).color};s.remove();return v});
ok(R.bg===(clair?'rgb(36, 138, 61)':'rgb(48, 209, 88)')&&R.c==='rgb(255, 255, 255)','la bulle d’un gain : '+R.bg+', le texte blanc');

/* ═══ 5. Rien de natif, aucun title, aucune erreur ═══ */
R=await p.evaluate(()=>document.querySelectorAll('.cm-xp [title],.cm-fil [title],#cm-rl [title],#cm-gv [title]').length);
ok(!R&&!natives,'aucun title, rien de natif');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
