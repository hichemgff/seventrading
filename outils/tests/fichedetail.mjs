// La fiche d'un compte sous le pupitre (outils/comptes/detail.js) : sommaire collant, courbe du compte,
// calendrier mois par mois, carnet de trades, journal des séances, réglages ; challenge et financé.
//   node fichedetail.mjs [1440 900]   (et 390 844)
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8471+W%11,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
// Un challenge avec un carnet complet (5 semaines), un financé avec un payout retiré.
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  let s=11;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  const hms=x=>[Math.floor(x/3600),Math.floor(x%3600/60),x%60].map(v=>String(v).padStart(2,'0')).join(':');
  const dates=[];for(let k=36;k>=1;k--){const d=j(k);const w=new Date(d+'T12:00:00').getDay();if(w===0||w===6)continue;if(rnd()<.55)dates.push(d)}
  const mk=(dts,bias,sfx)=>{const trades=[];
    dts.forEach((d,di)=>{let t=15*3600+31*60;let px=21500+di*20;const n=3+Math.floor(rnd()*9);const b=bias[di%bias.length];
      for(let i=0;i<n;i++){t+=60+Math.floor(rnd()*900);const sec=20+Math.floor(rnd()*1200);const sens=rnd()<.6?'L':'S';const q=1+Math.floor(rnd()*3);
        const pts=(rnd()<b?1:-1)*(2+Math.round(rnd()*40)/2);const ent=Math.round((px+(rnd()-.5)*30)*4)/4;const sor=sens==='L'?ent+pts:ent-pts;
        trades.push({id:sfx+d+i,sym:'MNQZ6',qty:q,sens,ent,sor,brut:Math.round(pts*2*q*100)/100,date:d,t0:hms(t),t1:hms(t+sec),sec});t+=sec;px+=(rnd()-.45)*12}});
    return trades};
  const T1=mk(dates,[.62,.55,.7,.4,.66],'c');
  const net=(l,dd)=>Math.round(l.filter(x=>x.date===dd).reduce((a,x)=>a+x.brut-x.qty*1.04,0));
  const jour=(dd,i,l)=>{const pl=net(l,dd);return Object.assign(emptyDay(),{date:dd,pl,status:pl>0?'validated':pl<0?'failed':'zero',validated:pl>0,score:i%3?[7,5,8,4,9,6][i%6]:0,
    notes:i%4===0?'Patience sur l’ouverture.':'',plages:i%2?[{de:'15:30',a:'17:15',clip:2}]:[],video:i===2?'https://youtu.be/hb0gBD3z1-c':''})};
  const acc={propFirm:'Apex Trader Funding',size:50000,phase:'challenge',state:'active',displayName:'Apex 50K',createdAt:dates[0],drawdown:2500,ddType:'eod',
    challenge:{target:3000,days:dates.map((d,i)=>jour(d,i,T1)),tv:{frais:1.04,trades:T1,fraisJour:{}}},funded:{target:250,days:[]}};
  const d2=dates.slice(-14), T2=mk(d2,[.7,.6,.65],'f');
  const fin={propFirm:'Take Profit Trader',size:50000,phase:'funded',state:'active',displayName:'TPT 50K',createdAt:d2[0],buffer:2000,
    challenge:{target:3000,days:[]},funded:{target:300,phaseTotal:3000,days:d2.map((d,i)=>jour(d,i,T2)),tv:{frais:1.04,trades:T2,fraisJour:{}},retraits:[{id:'r1',date:d2[8],montant:1200}]}};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{'APX-01-C':acc,'TPT-01-F':fin}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');openAccountPage('APX-01-C');window.scrollTo(0,0);
});
await p.waitForTimeout(1400);
const tous=async()=>p.evaluate(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=450){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,90))}window.scrollTo(0,0)});

// 1. L'ordre de la page et le sommaire
const ordre=await p.evaluate(()=>{const b=document.getElementById('modal-hero').closest('.modal-body');
  const id=e=>e.id||e.className.split(' ')[0];
  return [...b.children].filter(e=>e.offsetParent!==null&&e.getBoundingClientRect().height>4).map(id)});
const att=['modal-hero','modal-kpi','cpd-nav','cpd-courbe','cpt-fcal','tv-sec','cpd-t-seances','modal-days','modal-summary','cpd-t-reglages','cfg-grid','modal-remaining'];
ok(att.every((x,i)=>ordre.indexOf(x)>=0&&(i===0||ordre.indexOf(x)>ordre.indexOf(att[i-1]))),'ordre : '+ordre.join(' › '));
ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.modal-body>.chart-card')).display==='none'),'l’ancien graphique ne se montre plus');
const nav=await p.evaluate(()=>[...document.querySelectorAll('#cpd-nav .cpd-nav-in>button')].map(b=>b.getAttribute('data-cible')));
ok(nav.join()==='cpd-courbe,cpt-fcal,tv-sec,cpd-t-seances,cpd-t-reglages','sommaire du challenge : '+nav.join(', '));
await p.click('#cpd-nav button[data-cible="tv-sec"]');await p.waitForTimeout(1300);
const vise=await p.evaluate(()=>{const t=document.getElementById('tv-sec').getBoundingClientRect().top, n=document.getElementById('cpd-nav').getBoundingClientRect();
  return {t:Math.round(t),nb:Math.round(n.bottom),on:(document.querySelector('#cpd-nav button.on')||{}).getAttribute?.('data-cible')}});
ok(vise.t>=vise.nb-2&&vise.t<vise.nb+40&&vise.on==='tv-sec','« Carnet » mène au carnet, sous le sommaire collé ('+JSON.stringify(vise)+')');
await p.evaluate(()=>window.scrollTo(0,document.getElementById('cpd-t-seances').getBoundingClientRect().top+scrollY-200));await p.waitForTimeout(1200);
ok(await p.evaluate(()=>(document.querySelector('#cpd-nav button.on')||{}).getAttribute?.('data-cible')==='cpd-t-seances'),'le sommaire suit la lecture');
await tous();await p.waitForTimeout(500);

// 2. La courbe du compte
const crb=await p.evaluate(()=>({pts:document.querySelectorAll('#cpd-courbe .cpd-pt').length,bars:document.querySelectorAll('#cpd-courbe .cpd-bar').length,
  n:getUserData().accounts['APX-01-C'].challenge.days.length,obj:!!document.querySelector('#cpd-courbe .cpd-rp.obj'),boss:!!document.querySelector('#cpd-courbe .cpd-rp.boss'),
  der:(document.querySelector('#cpd-courbe .cpd-et.der')||{}).textContent,ks:[...document.querySelectorAll('#cpd-courbe .cpd-k em')].map(e=>e.textContent),
  // le cumul attendu, lu dans les données (les séances fictives suivent la date du jour : jamais un montant écrit en dur)
  att:cptS(getUserData().accounts['APX-01-C'].challenge.days.filter(cptFaite).reduce((s,d)=>s+(parseFloat(d.pl)||0),0))}));
ok(crb.pts===crb.n&&crb.bars===crb.n&&crb.obj&&crb.boss,'courbe : un point et une barre par séance, objectif et mode boss ('+crb.pts+'/'+crb.n+')');
ok((crb.der||'').trim()===crb.att&&crb.ks.join('|')==='Sommet|Plus gros recul|Séances vertes|Gain / perte moyens|Par séance','dernière valeur '+crb.der+' (attendu '+crb.att+') · '+crb.ks.join(', '));
await p.evaluate(()=>document.getElementById('cpd-courbe').scrollIntoView({block:'center'}));await p.waitForTimeout(400);
const pt=await p.evaluate(()=>{const c=document.querySelectorAll('#cpd-courbe .cpd-pt')[4].getBoundingClientRect();return {x:c.x+c.width/2,y:c.y+c.height/2}});
await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(250);
const tip=await p.evaluate(()=>{const t=document.querySelector('#cpd-courbe .cpd-tip');return t&&t.classList.contains('on')?t.textContent:''});
ok(/Séance 5/.test(tip)&&/Cumul/.test(tip)&&/trades/.test(tip),'survol : '+tip.slice(0,90));
await p.focus('#cpd-courbe .cpd-plot');await p.keyboard.press('Home');await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');await p.waitForTimeout(900);
ok(await p.evaluate(()=>document.getElementById('dc-1').classList.contains('open')),'au clavier : la deuxième séance s’ouvre');
await p.evaluate(()=>{jourPlis={};renderDays()});
await p.click('#cpd-courbe .cpd-bt');await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelectorAll('#cpd-courbe .cpd-tab tbody tr').length===getUserData().accounts['APX-01-C'].challenge.days.length),'« Tableau » : une ligne par séance');
await p.click('#cpd-courbe .cpd-bt');await p.waitForTimeout(200);

// 3. Le calendrier, mois par mois
const cal=await p.evaluate(()=>{const vis=[...document.querySelectorAll('#cpt-fcal .cpd-m-h>b')].map(e=>e.textContent);
  const M=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const cles=vis.map(v=>{const [m,y]=v.toLowerCase().split(' ');return y+'-'+String(M.indexOf(m)+1).padStart(2,'0')});
  const d=new Set(getUserData().accounts['APX-01-C'].challenge.days.map(x=>x.date).filter(x=>cles.includes(x.slice(0,7))));
  return {cases:document.querySelectorAll('#cpt-fcal button.cpd-j').length,jours:d.size,mois:vis,dj:document.querySelectorAll('#cpt-fcal .cpd-dj').length,sw:document.querySelectorAll('#cpt-fcal .cpd-sw').length}});
ok(cal.cases===cal.jours&&cal.mois.length===(W>=900?2:1)&&cal.dj>=5&&cal.sw>=4,'calendrier : '+JSON.stringify(cal));
const dern=await p.evaluate(()=>{const l=getUserData().accounts['APX-01-C'].challenge.days.map(x=>x.date).sort().pop();return new Date(l+'T00:00:00').toLocaleDateString('fr-FR',{month:'long'})});
ok(cal.mois[cal.mois.length-1].toLowerCase().startsWith(dern),'le dernier mois montré est celui de la dernière séance ('+dern+')');
// Une séance plus ancienne : un troisième mois, et les flèches
await p.evaluate(()=>{const a=getUserData().accounts['APX-01-C'];const t=parisNow();t.setDate(t.getDate()-80);a.challenge.days.unshift(Object.assign(emptyDay(),{date:isoDay(t),pl:120,status:'validated',validated:true}));renderDays();updateModalSummary()});
await p.waitForTimeout(500);
const fl=await p.evaluate(()=>({nav:!!document.querySelector('#cpt-fcal .cpd-cal-nav'),txt:(document.querySelector('#cpt-fcal .cpd-cal-nav em')||{}).textContent||''}));
ok(fl.nav&&/sur [34] mois/.test(fl.txt),'plus de mois que de place : les flèches ('+fl.txt+')');
const m0=await p.evaluate(()=>document.querySelector('#cpt-fcal .cpd-m-h>b').textContent);
await p.click('#cpt-fcal .cpd-rd[aria-label="Mois précédent"]');await p.waitForTimeout(600);
const m1=await p.evaluate(()=>document.querySelector('#cpt-fcal .cpd-m-h>b').textContent);
ok(m0!==m1,'‹ remonte d’un mois : '+m0+' → '+m1);
await p.evaluate(()=>{const a=getUserData().accounts['APX-01-C'];a.challenge.days.shift();renderDays();updateModalSummary()});await p.waitForTimeout(400);
await p.evaluate(()=>document.getElementById('cpt-fcal').scrollIntoView({block:'center'}));await p.waitForTimeout(400);
await p.click('#cpt-fcal button.cpd-j');await p.waitForTimeout(900);
ok(await p.evaluate(()=>!!document.querySelector('#modal-days .day-card.open')),'une case du calendrier ouvre sa séance');
await p.evaluate(()=>{jourPlis={};renderDays()});

// 4. Le carnet
const tv=await p.evaluate(()=>{const T=getUserData().accounts['APX-01-C'].challenge.tv.trades;const jours=new Set(T.map(t=>t.date)).size;
  return {net:!!document.querySelector('#tv-sec .cpd-tvn .cpd-casc-b'),an:document.querySelectorAll('#tv-sec .cpd-tvcs .ap-an').length,
    hits:document.querySelectorAll('#tv-sec .cpd-tvb .tv-bar').length,n:T.length,seances:document.querySelectorAll('#tv-sec .tv-seance').length,jours,
    titre:document.querySelector('#tv-sec .tv-hd h4').textContent,boutons:[...document.querySelectorAll('#tv-act .tv-b')].map(b=>b.textContent.trim())}});
ok(tv.net&&tv.an===1&&tv.hits===tv.n&&tv.seances===tv.jours,'carnet : cascade, anneau de réussite, '+tv.hits+' trades au graphique, '+tv.seances+' séances');
ok(tv.titre==='Le carnet de trades'&&tv.boutons.length===3,'en-tête du carnet : '+tv.titre+' · '+tv.boutons.join(' / '));
await p.evaluate(()=>document.querySelector('#tv-sec .cpd-tvb').scrollIntoView({block:'center'}));await p.waitForTimeout(300);
const bar=await p.evaluate(()=>{const r=document.querySelectorAll('#tv-sec .cpd-tvb .tv-bar')[10].getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
await p.mouse.move(bar.x,bar.y);await p.waitForTimeout(200);
// serrées (390 px : 1,9 px par trade), la colonne sous le pointeur peut être la voisine : la bulle doit être la sienne
const sous=await p.evaluate(b=>{const L=[...document.querySelectorAll('#tv-sec .cpd-tvb .tv-bar')];const e=document.elementFromPoint(b.x,b.y);return L.indexOf(e&&e.closest('.tv-bar'))+1},bar);
ok(sous>0&&await p.evaluate(n=>{const t=document.getElementById('tv-tip');if(!t||!t.classList.contains('on'))return false;return [...t.querySelectorAll('b,u')].some(x=>x.textContent.trim()==='Trade n°'+n||x.textContent.trim().startsWith('Trade n°'+n+' '))},sous),'survol d’un trade : sa bulle (trade n°'+sous+')');
await p.click('#tv-sec .tv-seance .tv-s-h');await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.querySelector('#tv-sec .tv-seance').classList.contains('plie')&&getComputedStyle(document.querySelector('#tv-sec .tv-seance .tv-s-b')).display!=='none'),'une séance du carnet se déplie');

// 5. Le journal des séances
const js=await p.evaluate(()=>({n:[...document.querySelectorAll('#modal-days .dc-n')].map(e=>e.textContent),mc:document.querySelectorAll('#modal-days .cpd-ds .cpd-sp').length,
  sc:document.querySelectorAll('#modal-days .cpd-sc .ap-jg').length,cum:(document.querySelector('#modal-days .day-card:last-child .cpd-ds-r small')||{}).textContent,
  titres:document.querySelectorAll('#account-page-host [title]').length,
  att:cptS(getUserData().accounts['APX-01-C'].challenge.days.filter(cptFaite).reduce((s,d)=>s+(parseFloat(d.pl)||0),0))}));
ok(js.n[0]==='S1'&&js.n.length>10&&js.mc===js.n.length&&js.sc>0,'journal : '+js.n.length+' séances, petite courbe des trades sur chacune, notes en jauge');
ok((js.cum||'').indexOf('cumul '+js.att)>=0,'la dernière séance porte le cumul : '+js.cum+' (attendu '+js.att+')');
ok(js.titres===0,'aucune bulle title dans la fiche ('+js.titres+')');
await p.evaluate(()=>jourBascule(2));await p.waitForTimeout(500);
ok(await p.evaluate(()=>document.querySelectorAll('#dc-2 .cpd-fi').length>=4),'une séance dépliée : ses champs à icône');
const so=await p.evaluate(()=>{const c=document.getElementById('dc-2');const cap=c.querySelector('.shot-zone,.shot-vue');
  return {haut:c.querySelectorAll('.cpd-sb-haut>.cpd-sbt').length,pl:!!c.querySelector('.k-res .cpd-sb-mt input'),etat:!!c.querySelector('.k-res .day-status-group'),
    cap:cap?getComputedStyle(cap.closest('.cpd-sbt')).display:'absent',yt:c.querySelectorAll('.cpd-yt').length,ytRes:!!document.querySelector('#dc-2 .cpd-ds .dm.yt .cpd-yt'),
    wf:c.querySelectorAll('.tvj .cpd-wf-c').length,tr:c.querySelectorAll('.tvj .cpd-tr').length,
    n:getUserData().accounts['APX-01-C'].challenge.tv.trades.filter(x=>x.date===getUserData().accounts['APX-01-C'].challenge.days[2].date).length}});
ok(so.haut===3&&so.pl&&so.etat,'séance dépliée : résultat (P&L en grand et état), date et relevé, note en jauge');
ok(so.cap==='none','la capture du graphique n’est plus proposée');
ok(so.yt>=2&&so.ytRes,'le vrai logo YouTube : sur la vidéo et dans la ligne de la séance ('+so.yt+')');
await p.evaluate(()=>{tvJourPlis[currentAccount+'|'+currentPhase+'|j2']=true;jourPlis[jourCle+':2']=true;renderDays()});await p.waitForTimeout(500);
const so2=await p.evaluate(()=>({wf:document.querySelectorAll('#dc-2 .tvj .cpd-wf-c').length,tr:document.querySelectorAll('#dc-2 .tvj .cpd-tr').length}));
ok(so2.wf===so.n&&so2.tr===so.n,'la séance, trade par trade : une barre et une carte par trade ('+so2.wf+'/'+so.n+')');
await p.screenshot({path:S+'shots/fichedetail_'+W+'.png',fullPage:false});

// 6. Le financé : payouts dans le sommaire, la courbe redescend au payout, le recul ne le compte pas
await p.evaluate(()=>{openPhase('funded');openAccountPage('TPT-01-F');window.scrollTo(0,0)});await p.waitForTimeout(1400);
await tous();await p.waitForTimeout(400);
const fi=await p.evaluate(()=>({nav:[...document.querySelectorAll('#cpd-nav .cpd-nav-in>button')].map(b=>b.getAttribute('data-cible')),po:document.querySelectorAll('#cpd-courbe .cpd-po').length,
  rp:[...document.querySelectorAll('#cpd-courbe .cpd-et.rp')].map(e=>e.textContent),rec:(document.querySelectorAll('#cpd-courbe .cpd-k b')[1]||{}).textContent,
  ordre:(()=>{const b=document.getElementById('modal-hero').closest('.modal-body');const l=[...b.children].map(e=>e.id);return l.indexOf('acc-jauge')>l.indexOf('cpd-courbe')&&l.indexOf('acc-jauge')<l.indexOf('cpt-fcal')})()}));
ok(fi.nav[1]==='acc-jauge'&&fi.ordre,'financé : « Payouts » après la courbe');
ok(fi.po===1&&fi.rp.some(t=>/Buffer/.test(t))&&fi.rp.some(t=>/Payout n°2/.test(t)),'financé : le payout sur la courbe, buffer et payout n°2 ('+fi.rp.join(' · ')+')');
const recul=await p.evaluate(()=>{const P=cpdPoints(cptEtat('TPT-01-F',getUserData(),'funded'));let pic=0,r=0;P.forEach(x=>{pic=Math.max(pic,x.cum);r=Math.max(r,pic-x.cum)});return Math.round(r)});
ok(fi.rec&&Math.abs(parseFloat(fi.rec.replace(/[^0-9.]/g,''))-recul)<=1,'le recul suit le trading, pas le payout : '+fi.rec+' (attendu '+recul+')');
await p.screenshot({path:S+'shots/fichedetail_fin_'+W+'.png',fullPage:false});

// 7. Partout : rien ne déborde, rien de natif, aucune erreur
const deb=await p.evaluate(()=>{const b=document.getElementById('modal-hero').closest('.modal-body').getBoundingClientRect();
  return [...document.querySelectorAll('.cpd,.cpd *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>b.right+2||r.left<b.left-2)&&!e.closest('.cpd-nav-in,.cpd-tab,.tv-s-b,.cpd-dec')}).slice(0,6).map(e=>e.className.baseVal!==undefined?e.className.baseVal:e.className)});
ok(!deb.length,'rien ne sort des plaques '+deb.join(' ; '));
ok(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'pas de défilement horizontal');
ok(natives===0,'aucune fenêtre native');
ok(!errs.length,'aucune erreur '+errs.slice(0,3).join(' ; '));
await fin();
