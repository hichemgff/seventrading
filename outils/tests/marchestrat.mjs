// « Pour ta stratégie » dans Statistiques → Le marché (outils/stats/marche-strategie.*, 25 octobre 2026) : le marché lu avec ce
// que le trader a réglé dans Ma stratégie (sa stratégie, son marché, sa base, ses heures, ses annonces). Sur des séances et des
// bougies d'une heure fabriquées (marchefab.mjs : l'indice, 7 bougies par séance depuis 9:30 ; le future, 23 bougies sur
// l'heure), sans réseau :
//   le moteur recalculé à part ici — ta fenêtre (ouverture : les deux premières bougies de l'indice ; Silver Bullet : la bougie
//   de 10 h du future), sa base atteinte, la part de la journée, l'extrême du jour ; les retours (contrarien) ; la cassure de la
//   première heure (ORB) ; le balayage (Silver Bullet) ; le gap et son comblement ; la bougie de 8 h (annonces) — ;
//   la page : la partie juste après le bilan et son entrée au sommaire, le nom de la stratégie, ses réglages en pastilles, ce
//   qu'elle demande au marché, ta fenêtre (heure par heure, jour par jour), le bloc de sa famille ; le marché de ta stratégie
//   ouvert par défaut (et plus une fois un marché choisi) ; un autre marché qui renvoie au sien ; « Les heures » qui montrent ta
//   fenêtre ; la nature des séances qui dit ce que cherche ta stratégie ; une stratégie à toi (ses lectures font ses familles) ;
//   Ma stratégie ouverte depuis la partie, et la partie qui suit ce qui y a été réglé ; une source muette ; jamais un conseil,
//   aucune source nommée, rien de natif, aucun title, rien qui déborde, des cibles de 40 px au doigt. La refonte (31 octobre
//   2026, §10.3 et §10.4 du cahier) : les mots de tout le monde (tes heures, ton mouvement minimum, le prix revient d'au moins la
//   moitié) ; tes heures dites une seule fois — les habituelles dans la pastille, celles de cette semaine quand les changements
//   d'heure se décalent, les mêmes au pied —, aucune heure dans la réponse ni dans le titre de tes heures.
//   node marchestrat.mjs [1440 900]      (et 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import {fabSerie,fabHeures,fabFutur} from './marchefab.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),doigt=W<=860,mob=W<=640;
const {p,errs,fin}=await ouvrir(8739,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=async(n,sel)=>{try{if(sel){const e=await p.$(sel);if(e){await e.screenshot({path:S+'shots/marchestrat_'+n+'_'+W+'.png'});return}}await p.screenshot({path:S+'shots/marchestrat_'+n+'_'+W+'.png'})}catch(e){}};
const pause=async(ms=260)=>{await p.waitForTimeout(ms)};
const pres=(a,b,t=1e-9)=>a!=null&&b!=null&&Math.abs(a-b)<=t;

// ═══ Les séances et les heures fabriquées, servies comme api/serie.js ═══
const SER={},HH={},vus={h:{},hh:{}};let muet=null;
await p.route(/\/api\/serie\?/,async r=>{const u=new URL(r.request().url()),s=u.searchParams.get('s'),hh=u.searchParams.get('hh')==='1';
  (hh?vus.hh:vus.h)[s]=((hh?vus.hh:vus.h)[s]||0)+1;
  if(muet&&muet===s)return r.fulfill({status:502,contentType:'application/json',body:'{"err":"muet"}'});
  const d=hh?(HH[s]||(HH[s]=fabHeures(s)||fabFutur(s))):(SER[s]||(SER[s]=fabSerie(s)));
  if(!d)return r.fulfill({status:404,contentType:'application/json',body:'{}'});
  await new Promise(x=>setTimeout(x,40));r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(d)})});
await empireGros(p);
const profil=async(P,ST)=>p.evaluate(([P,ST])=>{const d=getUserData();d.eqProfil=P?Object.assign({v:1,maj:Date.now()},P):undefined;if(!P)delete d.eqProfil;
  if(ST)d.eqStrategies=ST;STM.stc={};STM.kAuto=0},[P,ST||null]);
await p.evaluate(()=>{try{localStorage.removeItem('jd-stm')}catch(e){};STM.vue='trades';STM.k='gc';STM.kc=0;STM.per='10';STM.calc={};STM.res={};STM.src={};STM.hh={};STM.hf={};STM.hcalc={};STM.stc={}});
const OUV={sessions:['ouverture'],perso:[]};
await profil({strat:'minotor',marche:'NQ',contrat:'micro',ampMin:60,heures:OUV,arbre:{challenge:1,funded:2,live:3},annonces:'reduis'});

// ═══ 1. Le moteur, recalculé ici ═══
const fP=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
const fN=new Intl.DateTimeFormat('en-GB',{timeZone:'America/New_York',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
const parts=(f,ms)=>{const o={};f.formatToParts(new Date(ms)).forEach(x=>o[x.type]=x.value);return o};
const bougies=R=>R.b.map(x=>{const ms=x[0]*1000,P=parts(fP,ms),N=parts(fN,ms);
  return {o:x[1],h:x[2],l:x[3],c:x[4],pd:P.year+'-'+P.month+'-'+P.day,pm:+P.hour*60+ +P.minute,nd:N.year+'-'+N.month+'-'+N.day,nm:+N.hour*60+ +N.minute}});
const parJour=(B,k)=>{const J={};B.forEach(b=>{(J[b[k]]=J[b[k]]||[]).push(b)});return J};
const hl=b=>({h:Math.max(...b.map(x=>x.h)),l:Math.min(...b.map(x=>x.l))});
const med=l=>{if(!l.length)return null;const s=[...l].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const part=(n,N)=>N?n/N:null;
const IDX=bougies(fabHeures('^NDX')),FUT=bougies(fabFutur('NQ=F'));
const JI=parJour(IDX,'pd'),JF=parJour(FUT,'pd'),JFN=parJour(FUT,'nd');
// Ta fenêtre « ouverture » : les deux premières bougies de la séance de l'indice (9:30 et 10:30 à New York).
const jours=Object.keys(JI).sort(),FE=jours.map(d=>{const D=JI[d],w=D.filter(b=>b.nm>=570&&b.nm<690),x=hl(w),y=hl(D),rg=x.h-x.l;
  return {rg,base:rg>=60,part:Math.min(1,rg/(y.h-y.l)),ext:w.some(b=>b.h>=y.h)||w.some(b=>b.l<=y.l),w}});
const EF={n:FE.length,base:part(FE.filter(x=>x.base).length,FE.length),rgMoy:FE.reduce((a,x)=>a+x.rg,0)/FE.length,
  part:FE.reduce((a,x)=>a+x.part,0)/FE.length,ext:part(FE.filter(x=>x.ext).length,FE.length)};
// Les retours : le chemin bougie par bougie, du premier extrême au second, ce qui en est repris avant la fin de la fenêtre.
const chemin=b=>{const p=[];b.forEach(x=>{p.push(x.o);if(x.c>=x.o)p.push(x.l,x.h);else p.push(x.h,x.l);p.push(x.c)});return p};
const RET=[];FE.forEach(f=>{const p=chemin(f.w);let iH=0,iL=0;p.forEach((v,i)=>{if(v>p[iH])iH=i;if(v<p[iL])iL=i});const rg=p[iH]-p[iL];if(rg<60)return;
  const up=iL<iH,k=Math.max(iH,iL),ex=p[k];let r=0;p.slice(k+1).forEach(v=>{const d=up?ex-v:v-ex;if(d>r)r=d});RET.push(Math.min(1,r/rg))});
const ER={nm:RET.length,ret50:part(RET.filter(v=>v>=.5).length,RET.length),med:med(RET)};
// La cassure de la première heure (ORB) : le range de la bougie de 9:30, les bougies d'après jusqu'à la clôture.
const OR=jours.map(d=>{const D=JI[d],R=D[0],A=D.slice(1),rh=R.h,rl=R.l;let dir=0;for(const x of A){if(!dir){if(x.h>rh&&x.l<rl)dir=x.c>=x.o?1:-1;else if(x.h>rh)dir=1;else if(x.l<rl)dir=-1}}
  const c=A[A.length-1].c;return {dir,fin:!dir?'aucune':dir>0?(c>rh?'suite':c<rl?'inverse':'retour'):(c<rl?'suite':c>rh?'inverse':'retour')}});
const ORc=OR.filter(x=>x.dir),EO={casse:part(ORc.length,OR.length),suite:part(ORc.filter(x=>x.fin==='suite').length,ORc.length),retour:part(ORc.filter(x=>x.fin==='retour').length,ORc.length)};
// Le gap : l'ouverture de la séance face à la clôture de la séance d'avant ; la bougie où le prix y revient.
const GP=[];jours.forEach((d,i)=>{if(!i)return;const av=JI[jours[i-1]],D=JI[d],pc=av[av.length-1].c,o=D[0].o,g=o/pc-1;if(Math.abs(g)<.001)return;
  const k=D.findIndex(x=>g>0?x.l<=pc:x.h>=pc);GP.push(k)});
const EG={n:GP.length,h1:part(GP.filter(k=>k===0).length,GP.length),jour:part(GP.filter(k=>k>=0).length,GP.length)};
// Silver Bullet : la bougie de 10 h (New York) du future, la journée d'avant elle depuis minuit à Paris.
const SB=Object.keys(JF).sort().map(d=>{const D=JF[d],w=D.filter(b=>b.nm>=600&&b.nm<660);if(w.length!==1)return null;const wk=new Date(d+'T12:00:00Z').getUTCDay();if(wk===0||wk===6)return null;
  const av=D.filter(b=>b.pd===d&&(b.nm<600&&b.nd===w[0].nd||b.nd<w[0].nd)),x=hl(av),bw=w[0];if(av.length<4)return {rg:bw.h-bw.l,ok:false};
  const sH=bw.h>x.h,sL=bw.l<x.l;return {rg:bw.h-bw.l,ok:true,bal:sH||sL,seul:(sH!==sL),rej:sH&&!sL?bw.c<x.h:sL&&!sH?bw.c>x.l:null}}).filter(Boolean);
const SBo=SB.filter(x=>x.ok),ES={n:SB.length,base:part(SB.filter(x=>x.rg>=45).length,SB.length),bal:part(SBo.filter(x=>x.bal).length,SBo.length),
  rej:part(SBo.filter(x=>x.bal&&x.seul&&x.rej).length,SBo.filter(x=>x.bal&&x.seul).length)};
// La bougie de 8 h (New York) du future face aux autres heures de la matinée.
const AN=Object.keys(JFN).map(d=>{const D=JFN[d],wk=new Date(d+'T12:00:00Z').getUTCDay();if(wk===0||wk===6)return null;const b8=D.find(b=>b.nm>=480&&b.nm<540);if(!b8)return null;
  const au=D.filter(b=>b!==b8&&b.nm>=420&&b.nm<720).map(b=>b.h-b.l);if(au.length<3)return null;return (b8.h-b8.l)/med(au)}).filter(v=>v!=null);
const EA={n:AN.length,ratio:med(AN)};

await p.evaluate(()=>{window.scrollTo(0,0);switchView('stats')});await pause(1800);
await p.click('#st2 [data-stm-vue="marche"]');
await p.waitForFunction(()=>!!document.querySelector('#stm #stm-bilan.stm-salle'),null,{timeout:20000});
// ═══ 2. Le marché de ta stratégie, ouvert par défaut ═══
const d0=await p.evaluate(()=>({k:STM.k,kc:STM.kc,sigle:(document.querySelector('#stm .stm-ib .stm-sig')||{}).textContent}));
ok(d0.k==='nq'&&d0.sigle==='NQ'&&!d0.kc,'le marché de ta stratégie (le Nasdaq 100) ouvert par défaut, à la place du dernier vu (l’or) tant que tu n’en as pas choisi un : '+d0.k);
await p.waitForFunction(()=>{const s=document.getElementById('stm-strat');return s&&!s.querySelector('[aria-busy]')&&s.querySelector('#stm-b-fen')},null,{timeout:20000}).catch(()=>{});await pause(500);

// ═══ 3. La partie : sa place, son sommaire, ses chiffres ═══
const pg=await p.evaluate(()=>({secs:[...document.querySelectorAll('#stm section[data-stm-sec]')].map(s=>s.id.slice(4)).join(','),
  nav:[...document.querySelectorAll('#stm [data-stm-nav]')].map(b=>b.getAttribute('data-stm-nav')).join(','),
  nom:(document.querySelector('#stm-strat .sts-n')||{}).textContent,pu:[...document.querySelectorAll('#stm-strat .sts-pu')].map(x=>x.textContent).join(' | '),
  rep:((document.querySelector('#stm-strat .stm-rep')||{}).textContent||'').replace(/[\u00a0\u202f]/g,' '),dem:[...document.querySelectorAll('#stm-strat .sts-dem-l')].map(x=>x.textContent).join(' | '),
  blocs:[...document.querySelectorAll('#stm-strat .stm-bl[id]')].map(x=>x.id.slice(6)).join(','),ouv:(document.querySelector('#stm-strat [data-stm-act="strat"]')||{}).textContent,
  hh:STM.hh.nq&&STM.hh.nq.HH?1:0,hf:Object.keys(STM.hf).join(),
  hab:(document.querySelector('#stm-strat .sts-pu-h')||{}).textContent||'',sem:(document.querySelector('#stm-strat .sts-pu-s')||{}).textContent||'',
  pied:[...document.querySelectorAll('#stm-strat .stm-note')].map(x=>x.textContent).pop()||'',titreH:(document.querySelector('#stm-b-fen h3')||{}).textContent||'',
  semAtt:(()=>{const cx=stsCtx(),a=eqHeuresFen(cx.h,cx.M,eqAuj()).t,y=eqAuj().slice(0,4),hb=eqHeuresFen(cx.h,cx.M,y+'-01-15').t;return {a,hb}})(),
  txt:document.getElementById('stm-strat').innerText}));
if(mob){await p.click('#stm .stm-dk-somm');await pause(250);pg.nav=await p.evaluate(()=>[...document.querySelectorAll('#stm-pop [data-stm-nav]')].map(b=>b.getAttribute('data-stm-nav')).join(','));await p.keyboard.press('Escape');await pause(150)}
ok(pg.secs.startsWith('bilan,strat,mois')&&pg.nav.startsWith('bilan,strat,'),'« Pour ta stratégie » juste après le bilan, et au sommaire'+(mob?' (la feuille du téléphone)':'')+' : '+pg.nav.slice(0,40));
ok(pg.nom==='Contrarien Minotor'&&/Nasdaq 100/.test(pg.pu)&&/→/.test(pg.pu)&&/Mouvement minimum 60 pts/.test(pg.pu)&&/réduis/.test(pg.pu)&&/Ouvrir Ma stratégie/.test(pg.ouv),'ta stratégie et ses réglages en pastilles : '+pg.nom+' · '+pg.pu);
// Tes heures dites une seule fois : les habituelles (15:30 → 17:30 à Paris pour l'ouverture de New York), et cette semaine si les
// changements d'heure de New York et de Paris se décalent ; le pied les redit avec les mêmes mots.
const decale=pg.semAtt.a!==pg.semAtt.hb;
ok(pg.hab.trim()==='15:30 → 17:30'&&pg.semAtt.hb==='15:30 → 17:30'&&(decale?pg.sem==='cette semaine : '+pg.semAtt.a:!pg.sem),'la pastille : tes heures habituelles ('+pg.hab.trim()+')'+(decale?' et « '+pg.sem+' » (les changements d’heure se décalent)':', sans heure de la semaine (pas de décalage aujourd’hui)'));
ok(pg.pied.includes('tes heures habituelles, 15:30 → 17:30 à Paris')&&(decale?pg.pied.includes('(cette semaine : '+pg.semAtt.a+')'):!/cette semaine/.test(pg.pied)),'le pied dit les mêmes heures, avec les mêmes mots : « '+pg.pied.replace(/^.*?; /,'').slice(0,90)+'… »');
ok(pg.titreH==='Tes heures'&&!/\d\d:\d\d/.test(pg.rep),'le titre de tes heures et la réponse ne redisent pas les heures');
const MOTS=[[/ta fenêtre/i,'ta fenêtre'],[/ta base/i,'ta base'],[/bougie/i,'bougie'],[/médian/i,'médiane'],[/\(Net\)|retours nets/i,'(Net)'],[/amplitude/i,'amplitude']].filter(x=>x[0].test(pg.txt)).map(x=>x[1]);
ok(!MOTS.length,'les mots de tout le monde : plus de « ta fenêtre », « ta base », « bougie », « médiane », « (Net) », « amplitude »'+(MOTS.length?' — encore : '+MOTS.join(', '):''));
ok(pg.hh===1&&pg.hf==='','ta fenêtre (l’ouverture, 9:30 → 11:30 à New York) lue sur les bougies de l’indice, sans le future');
const F=await p.evaluate(()=>{const cx=stsCtx(),H=stsCalcHeures(cx,stsFamilles(cx.st));return {src:H.src,fen:H.fen,ret:H.retour,lue:H.lue}});
ok(F.src==='idx'&&F.fen.n===EF.n&&pres(F.fen.base,EF.base,1e-12)&&pres(F.fen.rgMoy,EF.rgMoy,1e-6),'ta fenêtre recalculée à part : '+EF.n+' jours, ta base de 60 pts atteinte '+(EF.base*100).toFixed(1)+' % des jours, '+EF.rgMoy.toFixed(1)+' pts en moyenne');
ok(pres(F.fen.part,EF.part,1e-9)&&pres(F.fen.ext,EF.ext,1e-12),'la part de la journée qui s’y fait ('+(EF.part*100).toFixed(1)+' %), l’extrême du jour qui s’y forme ('+(EF.ext*100).toFixed(1)+' %)');
ok(F.ret&&F.ret.nm===ER.nm&&pres(F.ret.ret50,ER.ret50,1e-12)&&pres(F.ret.med,ER.med,1e-12),'les retours (contrarien) : '+ER.nm+' mouvements d’au moins ta base, repris de moitié '+(ER.ret50*100).toFixed(1)+' % du temps');
ok(/au moins ton mouvement minimum \(60 pts\)/.test(pg.rep)&&pg.rep.includes(Math.round(EF.base*100)+' %')&&/revenu d’au moins la moitié/.test(pg.rep),'la réponse : « '+pg.rep.slice(0,150)+'… »');
ok(/Ton mouvement minimum, dans tes heures/.test(pg.dem)&&/Le prix revient d’au moins la moitié/.test(pg.dem),'ce que ta stratégie demande au marché : '+pg.dem.slice(0,160));
ok(pg.blocs==='fen,retour','ta fenêtre et le bloc de sa famille (les retours) : '+pg.blocs);
const hrs=await p.evaluate(()=>({lib:[...document.querySelectorAll('#stm-b-fen .sts-hc-l')].map(x=>x.textContent).join(','),hc:document.querySelectorAll('#stm-b-fen .sts-hc').length,jc:document.querySelectorAll('#stm-b-fen .sts-jc').length,lec:(document.querySelector('#stm-b-fen .stm-lec')||{}).textContent}));
ok(hrs.hc===2&&hrs.lib==='15:30,16:30'&&hrs.jc===5&&/heure la plus vive/.test(hrs.lec),'tes heures, heure par heure à l’heure habituelle ('+hrs.lib+', '+hrs.hc+' heures) et jour par jour ('+hrs.jc+' jours) : '+hrs.lec.slice(0,120));
await shot('strat','#stm-strat');

// ═══ 4. Les autres parties de la page connaissent ta stratégie ═══
const nat=await p.evaluate(()=>(document.querySelector('#stm-nature .stm-rep')||{}).textContent);
ok(/Pour ta stratégie \(Contrarien\), les séances de retracement/.test(nat),'la nature des séances dit ce que cherche ta stratégie : « '+nat.slice(-70)+' »');
if(mob){await p.click('#stm .stm-dk-somm');await pause(250);await p.click('#stm-pop [data-stm-nav="heures"]')}else await p.click('#stm .stm-nav [data-stm-nav="heures"]');await pause(1200);
await p.waitForFunction(()=>document.querySelector('#stm-heures .stm-hr-c'),null,{timeout:15000}).catch(()=>{});await pause(400);
const hf=await p.evaluate(()=>({fen:[...document.querySelectorAll('#stm-heures .stm-hr-c.fen .stm-hr-l')].map(x=>x.textContent).join(','),leg:!!document.querySelector('#stm-heures .stm-hr-leg .fen')}));
ok(hf.fen==='15:30,16:30'&&hf.leg,'« Les heures » montrent ta fenêtre : '+hf.fen);
ok((vus.hh['^NDX']||0)===1,'les bougies d’une heure de l’indice lues une seule fois (ta fenêtre et les heures)');

// ═══ 5. ORB, la cassure de la première heure ═══
await profil({strat:'orb',marche:'NQ',ampMin:60,heures:OUV,annonces:'coupe'});
await p.evaluate(()=>stmRendre({garder:true}));
await p.waitForFunction(()=>{const s=document.getElementById('stm-strat');return s&&s.querySelector('#stm-b-cassure')},null,{timeout:15000}).catch(()=>{});await pause(300);
const O=await p.evaluate(()=>{const cx=stsCtx(),H=stsCalcHeures(cx,stsFamilles(cx.st));return {c:H.cassure,nom:document.querySelector('#stm-strat .sts-n').textContent,
  blocs:[...document.querySelectorAll('#stm-strat .stm-bl[id]')].map(x=>x.id.slice(6)).join(','),rep:document.querySelector('#stm-strat .stm-rep').textContent,
  nat:document.querySelector('#stm-nature .stm-rep').textContent,dem:[...document.querySelectorAll('#stm-strat .sts-dem-l')].map(x=>x.textContent).join(' | ')}});
ok(O.nom==='Opening Range Breakout'&&O.blocs==='fen,cassure','ORB : le bloc de la cassure ('+O.blocs+')');
ok(pres(O.c.casse,EO.casse,1e-12)&&pres(O.c.suite,EO.suite,1e-12)&&pres(O.c.retour,EO.retour,1e-12),'la cassure de la première heure recalculée : cassée '+(EO.casse*100).toFixed(1)+' %, la sortie tient '+(EO.suite*100).toFixed(1)+' %, retour '+(EO.retour*100).toFixed(1)+' %');
ok(/la sortie a tenu/.test(O.rep)&&/séances directionnelles/.test(O.nat)&&/ne reviennent pas/.test(O.dem),'la réponse, la nature et la demande suivent ORB (des mouvements qui ne reviennent pas)');

// ═══ 6. Silver Bullet : le future, le balayage ═══
await profil({strat:'silver',marche:'NQ',ampMin:45,heures:{sessions:['ny|10:00|11:00'],perso:[]},annonces:'coupe'});
await p.evaluate(()=>stmRendre({garder:true}));
await p.waitForFunction(()=>{const s=document.getElementById('stm-strat');return s&&s.querySelector('#stm-b-balayage')},null,{timeout:20000}).catch(()=>{});await pause(300);
const SBp=await p.evaluate(()=>{const cx=stsCtx(),H=stsCalcHeures(cx,stsFamilles(cx.st));return {src:H.src,fen:H.fen,b:H.balayage,lue:H.lue,hf:Object.keys(STM.hf).join(),
  blocs:[...document.querySelectorAll('#stm-strat .stm-bl[id]')].map(x=>x.id.slice(6)).join(',')}});
ok(SBp.src==='fut'&&SBp.hf==='NQ=F'&&SBp.lue==='16:00 → 17:00','Silver Bullet : sa fenêtre (10:00 → 11:00 à New York) lue sur le future, qui s’y cale à l’heure ('+SBp.lue+' à Paris)');
ok(SBp.fen.n===ES.n&&pres(SBp.fen.base,ES.base,1e-12),'sa fenêtre recalculée : '+ES.n+' jours, ta base de 45 pts atteinte '+(ES.base*100).toFixed(1)+' % des jours');
ok(SBp.blocs==='fen,balayage'&&pres(SBp.b.bal,ES.bal,1e-12)&&pres(SBp.b.rej,ES.rej,1e-12),'le balayage recalculé : un extrême balayé '+(ES.bal*100).toFixed(1)+' % des jours, rejeté '+(ES.rej*100).toFixed(1)+' %');

// ═══ 7. Le gap et les annonces ═══
await profil({strat:'gap',marche:'NQ',ampMin:60,heures:OUV,annonces:'coupe'});
await p.evaluate(()=>stmRendre({garder:true}));
await p.waitForFunction(()=>document.querySelector('#stm-strat #stm-b-gap'),null,{timeout:15000}).catch(()=>{});await pause(200);
const G=await p.evaluate(()=>{const cx=stsCtx(),H=stsCalcHeures(cx,stsFamilles(cx.st));return H.gap});
ok(G&&G.n===EG.n&&pres(G.h1,EG.h1,1e-12)&&pres(G.jour,EG.jour,1e-12),'le gap recalculé : '+EG.n+' gaps, comblés dans la première heure '+(EG.h1*100).toFixed(1)+' %, dans la séance '+(EG.jour*100).toFixed(1)+' %');
await profil({strat:'annonces',marche:'NQ',ampMin:75,heures:{sessions:['ny|08:25|09:30'],perso:[]},annonces:'trade'});
await p.evaluate(()=>stmRendre({garder:true}));
await p.waitForFunction(()=>document.querySelector('#stm-strat #stm-b-annonce'),null,{timeout:15000}).catch(()=>{});await pause(200);
const A=await p.evaluate(()=>{const cx=stsCtx(),H=stsCalcHeures(cx,stsFamilles(cx.st));return {a:H.annonce,dem:[...document.querySelectorAll('#stm-strat .sts-dem-l')].map(x=>x.textContent).join(' | ')}});
ok(A.a&&A.a.n===EA.n&&pres(A.a.ratio,EA.ratio,1e-9)&&/gros chiffre/.test(A.dem),'la bougie de 8 h recalculée : elle bouge '+EA.ratio.toFixed(2)+' fois plus que les autres heures du matin ; « des matins de gros chiffre » demandés');

// ═══ 8. Une stratégie à toi : ses lectures font ses familles ═══
await profil({strat:'pmoi01',marche:'NQ',ampMin:60,heures:{sessions:[],perso:[{de:'15:30',a:'17:00'}]},annonces:'reduis'},
  [{id:'pmoi01',nom:'Ma stratégie du matin',dit:'',style:'perso',p:{retracement:{r:'note',o:[0,1,2]},carnet:{r:'note',o:[2,0,1]}},entree:[],arbre:false,conseil:{heures:{sessions:['ouverture'],perso:[]},annonces:'reduis',amp:1}}]);
await p.evaluate(()=>stmRendre({garder:true}));
await p.waitForFunction(()=>{const s=document.querySelector('#stm-strat');return s&&s.querySelector('#stm-b-fen')},null,{timeout:15000}).catch(()=>{});await pause(200);
const MO=await p.evaluate(()=>({fam:stsFamilles(stsCtx().st).join(),nom:document.querySelector('#stm-strat .sts-n').textContent,blocs:[...document.querySelectorAll('#stm-strat .stm-bl[id]')].map(x=>x.id.slice(6)).join(',')}));
ok(MO.nom==='Ma stratégie du matin'&&MO.fam==='retour,tendance'&&MO.blocs==='fen,retour,tendance','une stratégie à toi : un retracement net et une tendance pour elle font ses blocs ('+MO.blocs+')');

// ═══ 9. Un autre marché : la partie renvoie au sien ═══
await profil({strat:'minotor',marche:'NQ',ampMin:60,heures:OUV,annonces:'reduis'});
await p.evaluate(()=>stmRendre({garder:true}));await pause(200);
await p.evaluate(()=>stmChoisir('gc',false));
await p.waitForFunction(()=>STM.k==='gc'&&document.querySelector('#stm-strat .sts-autre'),null,{timeout:20000}).catch(()=>{});await pause(200);
const au=await p.evaluate(()=>({k:STM.k,kc:STM.kc,cle:JSON.parse(localStorage.getItem('jd-stm')||'{}').kc,t:(document.querySelector('#stm-strat .sts-autre')||{}).textContent||'',
  b:(document.querySelector('#stm-strat .sts-autre [data-stm-k]')||{}).textContent,rep:(document.querySelector('#stm-strat .stm-rep')||{}).textContent}));
ok(au.k==='gc'&&au.kc===1&&au.cle===1&&/se trade sur le Nasdaq 100/.test(au.t)&&/Voir le Nasdaq 100/.test(au.b),'sur l’or, la partie dit où se trade ta stratégie et y mène ; le marché choisi est gardé (kc)');
await p.click('#stm-strat .sts-autre [data-stm-k="nq"]');
await p.waitForFunction(()=>STM.k==='nq'&&document.querySelector('#stm-strat #stm-b-fen'),null,{timeout:15000}).catch(()=>{});
ok(await p.evaluate(()=>STM.k==='nq'&&!!document.querySelector('#stm-strat #stm-b-fen')),'« Voir le Nasdaq 100 » : retour sur le marché de ta stratégie');
// Une fois un marché choisi, la page n'ouvre plus celui de ta stratégie d'elle-même.
await p.evaluate(()=>{stmChoisir('es',false)});await p.waitForFunction(()=>STM.k==='es',null,{timeout:15000}).catch(()=>{});
await p.evaluate(()=>{STM.kAuto=0;stmRendre({garder:true})});await pause(300);
ok(await p.evaluate(()=>STM.k==='es'),'un marché choisi reste (la stratégie ne le reprend plus)');
await p.evaluate(()=>stmChoisir('nq',false));await p.waitForFunction(()=>STM.k==='nq',null,{timeout:15000}).catch(()=>{});await pause(300);

// ═══ 10. Ouvrir Ma stratégie depuis la partie ; la partie suit ce qui y est réglé ═══
await p.evaluate(()=>document.getElementById('stm-strat').scrollIntoView());await pause(300);
await p.click('#stm-strat [data-stm-act="strat"]');
await p.waitForFunction(()=>document.getElementById('eq')&&document.getElementById('eq').classList.contains('on'),null,{timeout:10000}).catch(()=>{});
const eqv=await p.evaluate(()=>({on:!!(document.getElementById('eq')&&document.getElementById('eq').classList.contains('on')),t:((document.querySelector('#eq .eq-marque b')||{}).textContent||''),lab:(document.getElementById('eq')||{getAttribute(){}}).getAttribute('aria-label')}));
ok(eqv.on&&eqv.t==='Ma stratégie'&&eqv.lab==='Ma stratégie','« Ouvrir Ma stratégie » ouvre la page renommée « Ma stratégie » (titre et nom de la fenêtre)');
await p.evaluate(()=>{const d=getUserData();d.eqProfil.strat='pullback';});
await p.keyboard.press('Escape');await pause(300);
await p.evaluate(()=>{if(document.getElementById('eq').classList.contains('on'))fermerRituel()});
await p.waitForFunction(()=>{const n=document.querySelector('#stm-strat .sts-n');return n&&/Pullback/.test(n.textContent)},null,{timeout:10000}).catch(()=>{});
ok(await p.evaluate(()=>/Pullback/.test((document.querySelector('#stm-strat .sts-n')||{}).textContent||'')),'Ma stratégie fermée : la partie suit la stratégie réglée (Pullback)');
await p.waitForFunction(()=>document.querySelector('#stm-strat #stm-b-tendance'),null,{timeout:15000}).catch(()=>{});
ok(await p.evaluate(()=>!!document.querySelector('#stm-strat #stm-b-tendance')),'Pullback : le bloc de la tendance et de ses replis');

// ═══ 11. Pas encore de stratégie : la stratégie conseillée ═══
await profil(null);await p.evaluate(()=>stmRendre({garder:true}));await pause(400);
const df=await p.evaluate(()=>({k:(document.querySelector('#stm-strat .sts-k')||{}).textContent,b:(document.querySelector('#stm-strat [data-stm-act="strat"]')||{}).textContent}));
ok(/Stratégie conseillée/.test(df.k)&&/Régler Ma stratégie/.test(df.b),'sans Ma stratégie réglée : la stratégie conseillée, et « Régler Ma stratégie »');

// ═══ 12. Une source muette ═══
await profil({strat:'silver',marche:'NQ',ampMin:45,heures:{sessions:['ny|10:00|11:00'],perso:[]},annonces:'coupe'});
muet='NQ=F';await p.evaluate(()=>{STM.hf={};STM.stc={};stmRendre({garder:true})});
await p.waitForFunction(()=>{const s=document.getElementById('stm-strat');return s&&/n’arrivent pas/.test(s.textContent)},null,{timeout:15000}).catch(()=>{});
const mu=await p.evaluate(()=>({t:document.getElementById('stm-strat').textContent,b:!!document.querySelector('#stm-strat [data-stm-act="strat-hh"]'),bilan:!!document.querySelector('#stm-bilan .stm-s-perf')}));
ok(/n’arrivent pas/.test(mu.t)&&mu.b&&mu.bilan,'le future muet : la partie le dit, « Réessayer », le reste de la page tient');
muet=null;await p.click('#stm-strat [data-stm-act="strat-hh"]');
await p.waitForFunction(()=>document.querySelector('#stm-strat #stm-b-balayage'),null,{timeout:15000}).catch(()=>{});
ok(await p.evaluate(()=>!!document.querySelector('#stm-strat #stm-b-balayage')),'« Réessayer » relit le future : la partie revient');

// ═══ 13. Le reste ═══
const txt=await p.evaluate(()=>document.getElementById('stm-strat').textContent);
ok(!/\b(achète|achetez|vends|vendez|tu devrais|il faut acheter)\b/i.test(txt),'jamais un conseil d’achat ou de vente');
ok(!/yahoo|tradingview|forex factory|financialjuice/i.test(await p.evaluate(()=>document.getElementById('stm').innerHTML)),'aucune source nommée');
const deb=await p.evaluate(()=>{const W=document.documentElement.clientWidth,o=[];document.querySelectorAll('#stm-strat *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>W+1&&!e.closest('.sts-hr'))o.push(e.className&&e.className.baseVal==null?e.className:e.tagName)});return {o:o.slice(0,5),sx:document.documentElement.scrollWidth>W+1}});
ok(!deb.o.length&&!deb.sx,'rien ne déborde'+(deb.o.length?' : '+deb.o.join(','):''));
ok(await p.evaluate(()=>!document.querySelector('#stm-strat [title],#stm-strat select,#stm-strat input[type=checkbox]')),'rien de natif, aucun title');
if(doigt){const pt=await p.evaluate(()=>[...document.querySelectorAll('#stm-strat button')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect().height).filter(h=>h<39.5).length);ok(pt===0,'au doigt, les boutons font 40 px au moins');}
await shot('strat_silver','#stm-strat');
ok(!natives.length,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
