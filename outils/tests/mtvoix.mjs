// Ta voix au moment du trade (outils/trading/voix.js ; le bonus du débrief, 18 octobre 2026 : « un bouton dans le Mode
// Trading pour dire cinq secondes au moment d'un trade : au replay, ta voix est posée à l'instant exact ») : le bouton
// « Dire » de la barre ; la plaque (5 s, l'anneau, le niveau, ce que tu dis écrit en direct) ; la voix posée sur le compte
// de ta position (la synchro), la séance du jour créée, le texte dans ses notes, le son dans la réserve et sa copie ; sans
// position, « Sur quel compte ? » (un groupe linké d'un choix) ; Annuler, Échap (la salle reste ouverte), le micro refusé ;
// sur le graphique de la séance, le repère à l'instant exact (entre l'entrée et la sortie du trade), l'écouter ; « Rejouer
// avec ta voix » (la séance se rejoue, s'arrête à ta voix, la fait entendre, reprend, finit sur toute la séance) ; une
// autre unité de temps ; la liste des vocaux de la séance ; aucun title, rien de natif.
//   node mtvoix.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8515+(W<700?1:0),W,H,false,['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const att=ms=>p.waitForTimeout(ms);
const shot=n=>p.screenshot({path:S+'shots/mtv_'+n+'_'+W+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await p.route(/\/api\/(?!agenda|bougies)/,r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));
await p.route('**/api/bougies**',r=>{
  const u=new URL(r.request().url());
  const tf=u.searchParams.get('tf'), pas={'1m':60,'2m':120,'5m':300,'15m':900,'30m':1800,'1h':3600}[tf]||60;
  const de=Math.floor(+u.searchParams.get('de')/pas)*pas, a=+u.searchParams.get('a'), b=[];
  let g=7;const rnd=()=>{g=(g*16807)%2147483647;return g/2147483647};let c0=21000;
  for(let t=de;t<=a;t+=pas){const o=c0,c=o+(rnd()-.5)*12,h=Math.max(o,c)+rnd()*4,l=Math.min(o,c)-rnd()*4;b.push([t,o,h,l,c]);c0=c}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sym:u.searchParams.get('sym'),tf,demande:tf,bougies:b})});
});
// La retranscription simulée : « je rentre long sur la cassure ».
await p.evaluate(()=>{
  window.SpeechRecognition=window.webkitSpeechRecognition=class{
    constructor(){this.lang=''}
    _ev(l,i){return {resultIndex:i,results:l.map(([t,f])=>Object.assign([{transcript:t}],{isFinal:f}))}}
    start(){this._t=[setTimeout(()=>this.onresult&&this.onresult(this._ev([['je rentre long',false]],0)),300),
      setTimeout(()=>this.onresult&&this.onresult(this._ev([['je rentre long sur la cassure',true]],0)),700)]}
    stop(){this._t.forEach(clearTimeout);setTimeout(()=>{this.onend&&this.onend()},100)}
    abort(){this._t.forEach(clearTimeout);setTimeout(()=>this.onend&&this.onend(),30)}
  };
});
await p.evaluate(()=>{
  // (la synchro — et la position qu'elle remet — n'est qu'au compte de Hichem, tvxAutorise : la section 9 refait le tour sans)
  window._fs={};window.fbDb={};currentUser={uid:'u-mtv',email:'hichemgff@gmail.com'};
  window.fbFns=Object.assign({},window.fbFns||{},{doc:(db,c,id)=>({c,id}),setDoc:async(r,d)=>{window._fs[r.c+'/'+r.id]=1},getDoc:async r=>({exists:()=>false,data:()=>({})}),deleteDoc:async()=>{}});
  window.saveUserData=async d=>{userDataCache=d};
  const j=(date,pl)=>Object.assign(emptyDay(),{date,pl,status:pl>0?'validated':'failed',validated:pl>0});
  const mk=(firm,disp,days)=>({propFirm:firm,size:50000,phase:'challenge',state:'active',displayName:disp,createdAt:'2026-09-01',challenge:{target:3000,days},funded:{target:250,days:[]}});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
    accounts:{A:mk('Apex','Apex seul',[j('2026-10-08',420)]),B:mk('TradeDay','Tradeday 06',[j('2026-10-07',200)]),C:mk('TradeDay','Tradeday 07',[j('2026-10-07',190)]),D:mk('Apex','Apex 2',[j('2026-10-08',90)])},
    liens:[{id:'g1',nom:'Tradeday × 2',comptes:['B','C']}],tvFuseau:'Europe/Paris'}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  try{localStorage.removeItem('jd-mt');localStorage.removeItem('jd-tvx-on')}catch(e){}
  tvxDemarrer();
  window.postMessage({source:'minotor-tvx-ext',type:'hello'},location.origin);
  window.postMessage({source:'minotor-tvx-ext',type:'comptes',liste:[{cle:'demo|91',env:'demo',id:91,nom:'APEX-91'}]},location.origin);
  switchView('home');
});
await att(400);
await p.evaluate(()=>tvxLierCle('demo|91','A'));await att(300);
const auj=await p.evaluate(()=>todayISO());
await p.evaluate(()=>mtOuvrir());await att(1500);

// ── 1. Le bouton de la barre ──
{const b=await p.evaluate(()=>{const x=document.querySelector('#mt-barre .mt-voix-b'),pz=document.querySelector('#mt-barre .mt-pause-b');
   return x?{txt:x.textContent.trim(),lbl:x.getAttribute('aria-label'),tip:x.getAttribute('data-tip'),avant:!!pz&&x.nextElementSibling===pz,title:x.hasAttribute('title'),sf:!!x.querySelector('svg.jd-sfi'),h:Math.round(x.getBoundingClientRect().height)}:null});
 ok(b&&(b.txt==='Dire'||mobile)&&/5 secondes de ta voix, posées sur le graphique de ta séance à l’instant exact/.test(b.lbl)&&!b.title,'« Dire » dans la barre du Mode Trading : '+(b&&b.lbl));
 ok(b&&b.avant&&b.sf,'… juste avant « Pause », au symbole du micro');}

// ── 2. En position (la synchro) : la voix va sur ce compte ──
const t0=await p.evaluate(()=>Date.now());
await p.evaluate(t=>window.postMessage({source:'minotor-tvx-ext',type:'positions',positions:{'demo|91':{at:Date.now(),liste:[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:2,px:21010,vpp:2,t0:t-60000}]}}},location.origin),t0);
await att(400);
const clic=await p.evaluate(()=>{const b=document.querySelector('#mt-barre .mt-voix-b');b.click();return Date.now()});
await att(1500);
const plaque=()=>p.evaluate(()=>{const e=document.getElementById('mt-voix');if(!e)return null;const r=e.getBoundingClientRect();
  return {cls:e.className,t:(e.querySelector('.mtv-t>b')||{}).textContent||'',tx:(e.querySelector('.mtv-tx')||{}).textContent||'',sm:(e.querySelector('.mtv-t>small')||{}).textContent||'',
    em:(e.querySelector('.mtv-t>em')||{}).textContent||'',arc:+(((e.querySelector('.mtv-arc')||{getAttribute:()=>'0'}).getAttribute('stroke-dasharray')||'0').split(' ')[0]),
    bt:[...e.querySelectorAll('button')].map(x=>x.textContent.trim()),hb:[...e.querySelectorAll('button')].map(x=>Math.round(x.getBoundingClientRect().height)),
    dans:r.left>=-1&&r.right<=innerWidth+1&&r.top>=0,titres:e.querySelectorAll('[title]').length,
    sousBarre:r.top>=document.getElementById('mt-barre').getBoundingClientRect().bottom-1,pressed:(document.querySelector('.mt-voix-b')||{getAttribute:()=>''}).getAttribute('aria-pressed')}});
let P=await plaque();
ok(P&&/^Ta voix 0:0[3-4]$/.test(P.t.trim())&&P.arc>10,'la plaque : « '+(P&&P.t)+' », l’anneau se remplit');
ok(P&&/je rentre long/.test(P.tx),'ce que tu dis s’écrit en direct : « '+(P&&P.tx)+' »');
ok(P&&new RegExp('^Posée à \\d\\d:\\d\\d:\\d\\d · Apex seul$').test(P.sm),'posée à l’instant du clic, sur le compte de ta position : « '+(P&&P.sm)+' »');
ok(P&&P.bt.join('|')==='Annuler|Terminer'&&P.dans&&P.sousBarre&&!P.titres&&P.pressed==='true','« Annuler » et « Terminer », sous la barre, dans l’écran, aucun title ; « Dire » enfoncé');
if(mobile)ok(P&&P.hb.every(h=>h>=40),'au téléphone, des boutons de 40 px ('+(P&&P.hb.join(', '))+')');
await shot('rec');
await att(4600);
const V=()=>p.evaluate(()=>{const out={};Object.keys(getUserData().accounts).forEach(k=>{const pd=getUserData().accounts[k].challenge;const d=(pd.days||[]).find(x=>String(x.date).slice(0,10)===todayISO());
   if(d)out[k]={n:pd.days.length,i:pd.days.indexOf(d),notes:d.notes,v:(d.vocaux||[]).map(v=>({id:v.id,ts:v.ts,ms:v.ms,mt:v.mt,txt:v.txt,tx:v.tx,at:v.at,pk:(v.pk||'').length}))}});return out});
let D=await V();
const v1=D.A&&D.A.v[0];
ok(v1&&v1.mt===1&&Math.abs(v1.ts-clic)<300&&v1.ms>=4500&&v1.ms<=5000&&v1.pk===40,'au bout de 5 s, la voix est gardée : la séance du jour d’Apex seul, à l’instant du clic (écart '+(v1&&Math.abs(v1.ts-clic))+' ms), '+(v1&&v1.ms)+' ms');
ok(v1&&v1.txt==='Je rentre long sur la cassure.'&&v1.tx===1,'… ce que tu as dit, avec elle : « '+(v1&&v1.txt)+' »');
ok(D.A&&/^\d\d:\d\d:\d\d · Je rentre long sur la cassure\.$/.test(D.A.notes),'… et dans les notes de la séance : « '+(D.A&&D.A.notes)+' »');
ok(!D.B&&!D.C&&!D.D,'aucun autre compte ne la reçoit');
ok(await p.evaluate(id=>vxExiste(id),v1&&v1.id)&&await p.evaluate(()=>Object.keys(window._fs).some(k=>/^vocaux\//.test(k))),'le son est dans la réserve de l’appareil, sa copie dans Firestore');
P=await plaque();
ok(P&&/^Ta voix est posée à \d\d:\d\d:\d\d · Apex seul$/.test(P.t)&&/« Je rentre long sur la cassure\. »/.test(P.em),'la plaque le dit : « '+(P&&P.t)+' »');
ok(/Ta voix est posée/.test(await p.evaluate(()=>document.getElementById('mt-vif-p').textContent)),'… et un lecteur d’écran l’entend');
await shot('fait');
await att(4800);ok(!(await plaque()),'la plaque s’en va d’elle-même');

// ── 3. Sans position : « Sur quel compte ? » ──
await p.evaluate(()=>{window.postMessage({source:'minotor-tvx-ext',type:'positions',positions:{'demo|91':{at:Date.now(),liste:[]}}},location.origin)});await att(300);
await p.evaluate(()=>{MTV.dernier=null});
await p.click('#mt-barre .mt-voix-b');await att(1500);
await p.click('#mt-voix .mtv-b.or');await att(2500);
P=await plaque();
{const ch=await p.evaluate(()=>[...document.querySelectorAll('#mt-voix .mtv-c')].map(c=>c.innerText.replace(/\s+/g,' ').trim()));
 ok(P&&/Sur quel compte/.test(P.t)&&ch[0]==='Tradeday × 2 2 comptes'&&ch.includes('Apex seul')&&ch.includes('Apex 2'),'sans position, la plaque demande : « Sur quel compte ? » ('+ch.join(' | ')+')');
 ok(await p.evaluate(()=>!!document.activeElement&&document.activeElement.classList.contains('mtv-c')),'… le focus sur le premier choix');}
await shot('choix');
await p.click('#mt-voix .mtv-c >> nth=0');await att(900);
D=await V();
ok(D.B&&D.C&&D.B.v.length===1&&D.C.v.length===1&&D.B.v[0].id===D.C.v[0].id&&D.B.v[0].ms<3000,'un groupe linké d’un choix : la voix sur ses deux comptes (Terminer plus tôt : '+(D.B&&D.B.v[0].ms)+' ms)');
ok(D.A.v.length===1,'… pas sur les autres');
await att(4800);

// ── 4. Annuler, Échap, le micro refusé ──
await p.click('#mt-barre .mt-voix-b');await att(1200);
await p.click('#mt-voix .mtv-b:not(.or)');await att(800);
D=await V();ok(D.A.v.length===1&&D.B.v.length===1&&!(await plaque()),'« Annuler » : rien n’est gardé, la plaque s’en va');
await p.click('#mt-barre .mt-voix-b');await att(1200);
await p.keyboard.press('Escape');await att(800);
ok(!(await plaque())&&await p.evaluate(()=>MT.ouvert),'Échap pendant ta voix : elle s’annule, le Mode Trading reste ouvert');
await p.click('#mt-barre .mt-voix-b');await att(1000);await p.click('#mt-voix .mtv-b.or');await att(2400);
await p.keyboard.press('Escape');await att(500);
ok(!(await plaque())&&await p.evaluate(()=>MT.ouvert),'Échap sur « Sur quel compte ? » : « Ne pas garder », la salle reste');
await p.evaluate(()=>{window.__gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=()=>Promise.reject(Object.assign(new Error('non'),{name:'NotAllowedError'}))});
await p.click('#mt-barre .mt-voix-b');await att(700);
{const a=await p.evaluate(()=>{const o=[...document.querySelectorAll('.jda-ov')].find(x=>x.getClientRects().length);return o?o.innerText:''});
 ok(/Micro refusé/.test(a)&&!(await plaque()),'le micro refusé : une fenêtre de l’app le dit, pas de plaque');}
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-ov button')].pop();if(b)b.click();navigator.mediaDevices.getUserMedia=window.__gum});await att(400);

// ── 5. Sur le graphique de la séance : ta voix à l'instant exact ──
await p.evaluate(()=>mtFermer());await att(500);
// Le trade de ce moment-là, au carnet d'Apex seul : entré 2 min avant ta voix, sorti 1 min après.
await p.evaluate(v=>{const hms=x=>new Date(x).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const pd=getUserData().accounts.A.challenge;pd.tv={frais:1.3,fraisJour:{},trades:[{id:'1-2',sym:'MNQZ6',qty:2,sens:'L',ent:21000,sor:21012,brut:48,date:todayISO(),t0:hms(v.ts-120000),t1:hms(v.ts+60000),sec:180}]};
  openPhase('challenge');openAccountPage('A')},v1);
await att(900);
await p.evaluate(i=>{const c=document.querySelector('#dc-'+i+' .dc-sum');if(c)c.click()},D.A.i);
await p.waitForSelector('#dc-'+D.A.i+' .mtv-m',{timeout:8000}).catch(()=>{});await att(700);
const repere=()=>p.evaluate(i=>{const el=document.querySelector('#dc-'+i+' .sg[data-sg]');if(!el)return null;const G=sgGraphes[el.dataset.sg];const m=el.querySelector('.mtv-m');if(!G||!m)return {G:!!G,m:!!m};
  const T=G.T[0],xe=mtvX(G,T.e),xx=mtvX(G,T.x),x=parseFloat(m.style.left),b=m.querySelector('.mtv-mb');
  return {vu:!m.hidden,x,xe,xx,lbl:b.getAttribute('aria-label'),tip:b.getAttribute('data-tip'),titre:b.hasAttribute('title'),rj:(el.querySelector('.mtv-rb')||{}).textContent||'',cle:el.dataset.sg,
    n:G.serie.data().length,N:G.barres.length}},D.A.i);
let M=await repere();
ok(M&&M.vu&&M.x>M.xe&&M.x<M.xx,'sur le graphique de la séance, le repère de ta voix entre l’entrée et la sortie du trade (x '+(M&&Math.round(M.xe))+' < '+(M&&Math.round(M.x))+' < '+(M&&Math.round(M.xx))+')');
ok(M&&/^Écouter ta voix de \d\d:\d\d:\d\d : « Je rentre long sur la cassure\. »$/.test(M.lbl)&&!M.titre,'… un bouton : « '+(M&&M.lbl)+' »');
ok(M&&M.rj==='Rejouer avec ta voix','« Rejouer avec ta voix » au pied du graphique');
await p.evaluate(i=>document.querySelector('#dc-'+i+' .sg').scrollIntoView({block:'center'}),D.A.i);await att(400);
await shot('graphe');
// L'écouter
await p.click('#dc-'+D.A.i+' .mtv-mb');await att(700);
ok(await p.evaluate(id=>!!VX.lect&&VX.lect.id===id&&!!document.querySelector('.mtv-m.joue'),v1.id),'un clic sur le repère : ta voix se fait entendre, le repère s’allume');
await att(5200);
ok(await p.evaluate(()=>!VX.lect&&!document.querySelector('.mtv-m.joue')),'… puis s’éteint');

// ── 6. « Rejouer avec ta voix » ──
await p.click('#dc-'+D.A.i+' .mtv-rb');await att(1200);
M=await repere();
// Le graphique s'ouvre en 5 min : la séance du test, toute récente, peut tenir dans la dernière bougie (selon l'heure). On
// vérifie donc que le rejeu montre exactement les bougies déjà commencées à son instant, et rien de ce qui vient après.
{const R=await p.evaluate(c=>{const E=MTV.rejeu[c],G=sgGraphes[c];if(!E)return null;
   return {timer:!!E.timer,avant:E.t<E.fin,n:G.serie.data().length,N:G.barres.length,
     att:Math.max(1,G.barres.filter(b=>b.time-G.off<=E.t).length),apres:G.barres.filter(b=>b.time-G.off>E.t).length}},M.cle);
 ok(R&&R.timer&&R.avant&&R.n===R.att&&(R.apres===0||R.n<R.N),'le rejeu : les bougies arrivent à mesure ('+(R&&R.n)+' sur '+(R&&R.N)+', '+(R&&R.apres)+' encore à venir)');}
const parle=await (async()=>{for(let k=0;k<60;k++){const r=await p.evaluate(c=>{const E=MTV.rejeu[c];return E&&E.parle?{id:E.parle,lect:VX.lect&&VX.lect.id,dit:!!document.querySelector('.mtv-m.dit'),h:(document.querySelector('.mtv-rh')||{}).textContent}:null},M.cle);if(r)return r;await att(200)}return null})();
ok(parle&&parle.id===v1.id&&parle.lect===v1.id&&parle.dit,'arrivé à l’instant de ta voix, le rejeu s’arrête et ta voix se fait entendre ('+(parle&&parle.h)+')');
{const a=await p.evaluate(c=>{const G=sgGraphes[c];return G.serie.data().length},M.cle);await att(1500);const b=await p.evaluate(c=>sgGraphes[c].serie.data().length,M.cle);
 ok(a===b,'… la séance attend qu’elle ait fini ('+a+' bougies)');}
const fini=await (async()=>{for(let k=0;k<80;k++){const r=await p.evaluate(c=>{const E=MTV.rejeu[c];return E&&E.fini},M.cle);if(r)return true;await att(250)}return false})();
M=await repere();
ok(fini&&M.n===M.N&&M.rj==='Rejouer avec ta voix','puis elle reprend et finit : toute la séance de nouveau ('+M.n+' bougies), « Rejouer avec ta voix »');
// Pause au milieu
await p.click('#dc-'+D.A.i+' .mtv-rb');await att(500);
await p.click('#dc-'+D.A.i+' .mtv-rb');await att(300);
{const r=await p.evaluate(c=>{const E=MTV.rejeu[c];const b=document.querySelector('.mtv-rb');return {timer:!!(E&&E.timer),t:b.textContent,pr:b.getAttribute('aria-pressed')}},M.cle);
 ok(!r.timer&&r.t==='Reprendre'&&r.pr==='false','un second clic le met en pause (« Reprendre »)');}

// ── 7. Une autre unité de temps : le repère revient ──
await p.evaluate(c=>sgUnite(c,'1m'),M.cle);await att(1500);
M=await repere();
ok(M&&M.vu&&M.x>M.xe&&M.x<M.xx&&M.n===M.N,'en 1 min (le graphique s’ouvre en 5 min), le graphique refait : le repère à sa place, toute la séance');

// ── 8. La liste des vocaux de la séance ──
ok(await p.evaluate(a=>!!document.querySelector('#dc-'+a.i+' .vx-i[data-vx="'+a.id+'"]'),{i:D.A.i,id:v1.id}),'la voix est aussi dans la liste des vocaux de la séance (le lecteur maison)');

// ── 9. La synchro n'est qu'au compte de Hichem (31 octobre 2026) : pour un autre membre, puis une adresse voisine de celle d'un admin (l'autre admin a la synchro depuis le 8 novembre 2026), la voix ne suit
// aucune position (elle va au compte en séance s'il est seul, sinon elle se choisit) ──
for(const em of ['t@e.fr','eyniss.bouzned@outlook.fr']){
  const qui=em==='t@e.fr'?'un membre':'l’adresse voisine d’un admin';
  await p.evaluate(e=>{currentUser=Object.assign({},currentUser,{email:e});tvxDemarrer();MTV.dernier=null;
    window.postMessage({source:'minotor-tvx-ext',type:'positions',positions:{'demo|91':{at:Date.now(),liste:[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:2,px:21010,vpp:2,t0:Date.now()-60000}]}}},location.origin)},em);
  await att(400);
  const c=await p.evaluate(()=>{const x=mtvCible();return {src:x&&x.src||'',g:mtvGroupesPos().length,d:!!MTV.dernier}});
  ok(c.src!=='position'&&!c.g&&!c.d,qui+' : la voix ne suit aucune position de la synchro ('+JSON.stringify(c)+')');
}

ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
