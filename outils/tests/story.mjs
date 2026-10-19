// Ta séance en story (outils/comptes/story.js ; une des idées de la synchro Tradovate, 18 octobre 2026 : « À la fin de la
// séance, Minotor fabrique une vidéo verticale de 15 secondes : les bougies défilent, tes entrées et tes sorties
// apparaissent, la courbe se trace, et le net s'affiche à la fin si tu le veux, signé minotortrading.com ») : « Ta story » au
// pied du débrief ; la feuille (l'aperçu qui se joue, les interrupteurs, le focus) ; le dessin à chaque instant (la marque,
// le titre, les bougies et les trades jusqu'au curseur, la courbe, le résultat, la fin signée minotortrading.com ; sans le
// net, aucun montant ; avec, le net en grand) ; « Fabriquer la vidéo » : une vraie vidéo verticale 1080 × 1920 de 15 s,
// « Télécharger » (son nom) ; Échap rend le focus ; une séance sans trades ; aucun title, rien de natif.
//   node story.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8525+(W<700?1:0),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const att=ms=>p.waitForTimeout(ms);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await p.route('**/api/bougies**',r=>{
  const u=new URL(r.request().url());
  const tf=u.searchParams.get('tf'), pas={'1m':60,'5m':300,'15m':900,'1h':3600}[tf]||60;
  const de=Math.floor(+u.searchParams.get('de')/pas)*pas, a=+u.searchParams.get('a'), b=[];
  let g=11;const rnd=()=>{g=(g*16807)%2147483647;return g/2147483647};let c0=21000;
  for(let t=de;t<=a;t+=pas){const o=c0,c=o+(rnd()-.5)*14,h=Math.max(o,c)+rnd()*5,l=Math.min(o,c)-rnd()*5;b.push([t,o,h,l,c]);c0=c}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sym:u.searchParams.get('sym'),tf,demande:tf,bougies:b})});
});
const D=await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const auj=todayISO(),hier=(()=>{const d=new Date(auj+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)})();
  const hms=s=>[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(x=>String(x).padStart(2,'0')).join(':');
  const sec=h=>{const q=h.split(':').map(Number);return q[0]*3600+q[1]*60+(q[2]||0)};
  let n=0;const tr=(date,t0,dur,qty,brut,sens)=>({id:'f'+(++n)+'-g'+n,sym:'MNQZ6',qty,sens:sens||'L',ent:21000,sor:21000+(sens==='S'?-1:1)*brut/(2*qty),brut,date,t0,t1:hms(sec(t0)+dur),sec:dur});
  const trades=[['15:31:00',90,2,60],['15:40:00',300,2,-40,'S'],['15:52:00',120,2,84],['16:05:00',240,2,-30],['16:20:00',60,2,50,'S'],['16:31:00',180,2,72],['16:48:00',60,2,-24]].map(x=>tr(hier,x[0],x[1],x[2],x[3],x[4]));
  const j=(date,pl)=>({date,pl,status:pl>0?'validated':'failed',validated:pl>0,score:0,notes:'',sessions:[],plages:[]});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
    social:{pseudo:'ThomasNQ'},tvFuseau:'Europe/Paris',
    accounts:{A:{propFirm:'Apex',size:50000,phase:'challenge',state:'active',displayName:'Apex 50K',createdAt:'2026-09-01',challenge:{target:3000,days:[j(hier,160),j(auj,0)],tv:{trades}},funded:{target:250,days:[]}}}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  switchView('home');openPhase('challenge');openAccountPage('A');
  return {hier,i:0};
});
await att(900);
await p.evaluate(D=>cptAllerSeance(D.i),D);await att(1100);

// ── 1. « Ta story » au pied du débrief ──
const bt=await p.evaluate(D=>{const b=document.querySelector('#dc-'+D.i+' .dbf .sty-ouv');return b?{t:b.textContent.trim(),l:b.getAttribute('aria-label'),pied:!!b.closest('.dbf-f'),title:b.hasAttribute('title'),h:Math.round(b.getBoundingClientRect().height)}:null},D);
ok(bt&&bt.t==='Ta story'&&bt.pied&&!bt.title&&/ta séance en vidéo de 15 secondes/.test(bt.l),'« Ta story » au pied du débrief : '+(bt&&bt.l));
await p.evaluate(D=>{const b=document.querySelector('#dc-'+D.i+' .dbf .sty-ouv');b.scrollIntoView({block:'center'});b.focus()},D);
await p.keyboard.press('Enter');
await p.waitForSelector('#sty .sty-cv',{timeout:8000}).catch(()=>{});await att(700);

// ── 2. La feuille ──
const feuille=()=>p.evaluate(()=>{const ov=document.getElementById('sty');if(!ov||!ov.classList.contains('on'))return null;const f=ov.querySelector('.sty-f'),r=f.getBoundingClientRect();
  return {titre:(ov.querySelector('#sty-t')||{}).textContent,sous:(ov.querySelector('.sty-tete em')||{}).textContent,dlg:f.getAttribute('role')+'|'+f.getAttribute('aria-modal'),
    sw:[...ov.querySelectorAll('.sty-li')].map(b=>b.querySelector('b').textContent+':'+b.getAttribute('aria-checked')),
    bt:[...ov.querySelectorAll('.sty-act button')].map(b=>b.textContent.trim()),focus:document.activeElement&&document.activeElement.className,
    cv:(ov.querySelector('.sty-cv')||{getAttribute:()=>''}).getAttribute('aria-label'),titres:ov.querySelectorAll('[title]').length,
    dans:r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hb:[...ov.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>Math.round(b.getBoundingClientRect().height)),bas:Math.round(innerHeight-r.bottom)}});
let F=await feuille();
ok(F&&F.titre==='Ta story'&&/^15 secondes · format vertical · .+/.test(F.sous)&&F.dlg==='dialog|true','la feuille : « Ta story », '+(F&&F.sous)+' (dialogue modal)');
ok(F&&F.sw.join('|')==='Montrer le net:false|Montrer le compte:true|Montrer ton pseudo:true','trois interrupteurs : le net éteint par défaut, le compte, ton pseudo');
ok(F&&F.bt.join('|')==='Fabriquer la vidéo'&&/sty-go/.test(F.focus),'« Fabriquer la vidéo », le focus dessus');
ok(F&&/^Aperçu de ta story : 7 trades, 57 % gagnants\.$/.test(F.cv),'l’aperçu se lit : « '+(F&&F.cv)+' »');
ok(F&&!F.titres&&F.dans,'aucun title, la feuille dans l’écran');
if(mobile)ok(F&&F.bas===0&&F.hb.every(h=>h>=40),'au téléphone : une feuille en bas, des cibles de 40 px ('+(F&&F.hb.join(', '))+')');
await p.screenshot({path:S+'shots/story_feuille_'+W+'.png'});
// L'aperçu se joue
{const a=await p.evaluate(()=>{const c=document.querySelector('#sty .sty-cv');return c.toDataURL().length});await att(1500);
 const b=await p.evaluate(()=>{const c=document.querySelector('#sty .sty-cv');return c.toDataURL().length});
 ok(a!==b,'l’aperçu se joue (l’image change)');}

// ── 3. Le dessin, instant par instant ──
const dessin=(t,o)=>p.evaluate(a=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');STY.journal=[];
  styDessiner(x,a.t,STY.M,Object.assign({},STY.o,a.o||{}));const J=STY.journal.slice();STY.journal=null;
  const d=x.getImageData(60,460,960,840).data;let v=0,r=0;for(let i=0;i<d.length;i+=4){if(d[i]<80&&d[i+1]>180&&d[i+2]<120)v++;if(d[i]>220&&d[i+1]<100&&d[i+2]<90)r++}
  return {J,v,r}},{t,o});
let Z=await dessin(1.0);
ok(Z.J.includes('MINOTOR')&&Z.J.includes('TRADING')&&Z.J.includes('Ma séance')&&Z.J.includes('minotortrading.com'),'la marque, « Ma séance », signée minotortrading.com');
ok(Z.J.includes('@ThomasNQ · Apex · 50K · MNQ · 7 trades'),'ton pseudo, le compte, le contrat, les trades : « @ThomasNQ · Apex · 50K · MNQ · 7 trades »');
const Z1=Z;Z=await dessin(6.0);
ok(Z.v+Z.r>Z1.v+Z1.r&&Z.v>200&&Z.r>200,'les bougies défilent : plus de bougies vertes et rouges à 6 s qu’à 1 s ('+(Z1.v+Z1.r)+' → '+(Z.v+Z.r)+' pixels)');
ok(Z.J.some(s=>/^Trade \d \/ 7$/.test(s))&&Z.J.some(s=>/^\d\d:\d\d$/.test(s)),'le trade en cours et l’heure de la séance rejouée ('+Z.J.filter(s=>/^Trade|^\d\d:\d\d$/.test(s)).join(', ')+')');
ok(!Z.J.some(s=>/\$/.test(s))&&Z.J.includes('−7.5 pts')&&Z.J.includes('+18.5 pts'),'sans le net : aucun montant, les trades en points par contrat ('+Z.J.filter(s=>/pts$/.test(s)).join(', ')+')');
Z=await dessin(12.2);
ok(Z.J.includes('7 trades')&&Z.J.includes('57 % gagnants')&&!Z.J.some(s=>/\$/.test(s)),'le résultat, sans le net : « 7 trades », « 57 % gagnants », aucun montant');
Z=await dessin(12.2,{net:true});
const NET=await p.evaluate(()=>styUsd(STY.M.net));
ok(NET==='+$158'&&Z.J.includes(NET)&&Z.J.includes('Net de la séance'),'le résultat, avec le net (après les frais du barème) : « '+NET+' » en grand');
Z=await dessin(12.2,{pseudo:false,compte:false});
ok(Z.J.includes('MNQ · 7 trades')&&!Z.J.some(s=>/ThomasNQ|Apex/.test(s)),'sans pseudo ni compte : « MNQ · 7 trades »');
Z=await dessin(14.8);
ok(Z.J.includes('Le cockpit des traders de prop firms')&&Z.J.includes('minotortrading.com'),'la fin : le taureau, MINOTOR TRADING, minotortrading.com');

// Quatre images de la story, pour la revoir (shots/story_t*.png)
for(const [t,o] of [[3,{}],[7,{}],[12.2,{net:true}],[14.8,{}]]){
  const b64=await p.evaluate(a=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;styDessiner(c.getContext('2d'),a.t,STY.M,Object.assign({},STY.o,a.o));return c.toDataURL('image/png').split(',')[1]},{t,o});
  (await import('fs')).writeFileSync(S+'shots/story_t'+String(t).replace('.','_')+'_'+W+'.png',Buffer.from(b64,'base64'));
}
// ── 4. Les interrupteurs ──
await p.click('#sty .sty-li >> nth=0');await att(300);
F=await feuille();
ok(F&&F.sw[0]==='Montrer le net:true'&&/\+\$158 net\.$/.test(F.cv),'« Montrer le net » s’allume : l’aperçu le dit ('+(F&&F.cv)+')');

// ── 5. Fabriquer la vidéo ──
await p.click('#sty .sty-go');await att(1500);
{const e=await p.evaluate(()=>{const s=document.querySelector('#sty .sty-enr');return s?{t:s.textContent,r:s.getAttribute('role')}:null});
 ok(e&&/^Fabrication · 1[0-4] s$/.test(e.t)&&e.r==='status','la fabrication se joue sur l’aperçu : « '+(e&&e.t)+' »');
 const d=await p.evaluate(()=>[...document.querySelectorAll('#sty .sty-li')].every(b=>b.disabled));ok(d,'… les réglages attendent');}
await p.waitForFunction(()=>STY.blob,null,{timeout:30000}).catch(()=>{});await att(300);
const V=await p.evaluate(async()=>{const b=STY.blob;if(!b)return null;const v=document.createElement('video');v.muted=true;v.src=URL.createObjectURL(b);
  await new Promise(r=>{v.onloadedmetadata=r;v.onerror=r;setTimeout(r,5000)});
  let dur=v.duration;if(!isFinite(dur)){v.currentTime=1e9;await new Promise(r=>{v.ontimeupdate=r;setTimeout(r,4000)});dur=v.duration}
  return {type:b.type,size:b.size,w:v.videoWidth,h:v.videoHeight,dur,ext:STY.ext}});
ok(V&&/^video\/(mp4|webm)$/.test(V.type)&&V.size>20000,'une vraie vidéo : '+(V&&V.type)+', '+(V&&Math.round(V.size/1024))+' Ko');
ok(V&&V.w===1080&&V.h===1920,'verticale, 1080 × 1920');
ok(V&&V.dur>13.5&&V.dur<17,'de 15 secondes ('+(V&&V.dur&&V.dur.toFixed(2))+' s)');
F=await feuille();
ok(F&&F.bt[0]==='Télécharger'&&F.bt[F.bt.length-1]==='Refaire'&&/sty-dl/.test(F.focus),'prête : « Télécharger » (le focus dessus) et « Refaire » ('+(F&&F.bt.join(' | '))+')');
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),p.click('#sty .sty-dl')]);
ok(dl&&dl.suggestedFilename()==='Minotor-seance-'+D.hier+'.'+V.ext,'« Télécharger » : '+(dl&&dl.suggestedFilename()));
await p.screenshot({path:S+'shots/story_prete_'+W+'.png'});

// ── 6. Échap rend le focus ; une séance sans trades ──
await p.keyboard.press('Escape');await att(300);
ok(!(await feuille())&&await p.evaluate(()=>!!document.activeElement&&document.activeElement.classList.contains('sty-ouv')),'Échap ferme la feuille, le focus revient à « Ta story »');
await p.evaluate(()=>styOuvrir(1,'A','challenge'));await att(800);
ok(/Cette séance n’a pas de trades/.test(await p.evaluate(()=>document.querySelector('#sty').innerText)),'une séance sans trades : la feuille le dit');
await p.evaluate(()=>styFermer());

ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
