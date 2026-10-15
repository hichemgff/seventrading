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

// 1. L'ordre de la page et le sommaire (l'épuration : séances, analyse en onglets, « Le compte » replié)
await p.evaluate(()=>{cpdAnaChoisir('courbe');cpdCompteBasculer(false)});await p.waitForTimeout(300);
const visibles=()=>p.evaluate(()=>{const b=document.getElementById('modal-hero').closest('.modal-body');
  const id=e=>e.id||e.className.split(' ')[0];
  return [...b.children].filter(e=>e.offsetParent!==null&&e.getBoundingClientRect().height>4).map(id)});
const ordre=await visibles();
const att=['modal-hero','cpd-nav','cpd-t-seances','modal-days','cpd-ana','cpd-courbe','cpd-compte'];
ok(att.join()===ordre.join(),'ordre : '+ordre.join(' › '));
ok(['modal-kpi','modal-summary','modal-remaining','cpt-fcal','tv-sec','cfg-grid','cpd-t-reglages','acc-dd','cpd-vie'].every(x=>ordre.indexOf(x)<0),'ni bande des chiffres, ni total réalisé, ni reste à faire ; calendrier et trades attendent leur onglet, « Le compte » replié');
ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.modal-body>.chart-card')).display==='none'),'l’ancien graphique ne se montre plus');
const nav=await p.evaluate(()=>[...document.querySelectorAll('#cpd-nav .cpd-nav-in>button')].map(b=>b.getAttribute('data-cible')));
ok(nav.join()==='cpd-t-seances,cpd-ana,cpd-compte','sommaire du challenge : '+nav.join(', '));
await p.click('#cpd-nav button[data-cible="cpd-ana"]');await p.waitForTimeout(1300);
const vise=await p.evaluate(()=>{const t=document.getElementById('cpd-ana').getBoundingClientRect().top, n=document.getElementById('cpd-nav').getBoundingClientRect();
  return {t:Math.round(t),nb:Math.round(n.bottom),on:(document.querySelector('#cpd-nav button.on')||{}).getAttribute?.('data-cible')}});
ok(vise.t>=vise.nb-2&&vise.t<vise.nb+40&&vise.on==='cpd-ana','« Analyse » mène à l’analyse, sous le sommaire collé ('+JSON.stringify(vise)+')');
// Les onglets de l'analyse : un à la fois, à la souris et au clavier, et le choix se garde
await p.click('#cpd-ana-trades');await p.waitForTimeout(500);
let ana=await visibles();
ok(ana.indexOf('tv-sec')>ana.indexOf('cpd-ana')&&ana.indexOf('cpd-courbe')<0&&ana.indexOf('cpt-fcal')<0&&await p.evaluate(()=>document.getElementById('cpd-ana-trades').getAttribute('aria-selected')==='true'),'onglet « Trades » : le carnet seul');
await p.focus('#cpd-ana-trades');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(500);
ana=await visibles();
ok(ana.indexOf('cpt-fcal')>0&&ana.indexOf('tv-sec')<0&&await p.evaluate(()=>document.activeElement&&document.activeElement.id==='cpd-ana-cal'&&localStorage.getItem('jd-cpd-ana')==='cal'),'au clavier, ← : le calendrier (le choix se garde)');
await p.keyboard.press('Home');await p.waitForTimeout(400);
ok(await p.evaluate(()=>document.getElementById('cpd-courbe').offsetParent!==null&&document.activeElement.id==='cpd-ana-courbe'),'Début : la courbe');
// « Le compte » : il s'ouvre et se referme ; le sommaire y mène et l'ouvre
await p.click('#cpd-compte');await p.waitForTimeout(500);
const cpt=await visibles();
const attC=['cpd-compte','cpd-vie','cpd-t-reglages','cfg-grid','acc-dd'];
ok(attC.every((x,i)=>cpt.indexOf(x)>=0&&(i===0||cpt.indexOf(x)>cpt.indexOf(attC[i-1])))&&await p.evaluate(()=>document.getElementById('cpd-compte').getAttribute('aria-expanded')==='true'),'« Le compte » ouvert : '+cpt.slice(cpt.indexOf('cpd-compte')).join(' › '));
ok(await p.evaluate(()=>!!document.querySelector('#cpd-vie .cpd-vie-c .cpt-vie')),'la vie du compte est descendue dans « Le compte »');
await p.click('#cpd-compte');await p.waitForTimeout(400);
ok((await visibles()).indexOf('cfg-grid')<0,'« Le compte » se replie');
await p.click('#cpd-nav button[data-cible="cpd-compte"]');await p.waitForTimeout(1300);
ok((await visibles()).indexOf('cfg-grid')>0,'le sommaire ouvre « Le compte »');
// La ligne « Buffer et payout (Apex) » ne se montre plus (bug du 15 octobre 2026 : sur un TPT, un challenge, avec les valeurs
// par défaut 1 100 / 2 100) : les réglages ne gardent que l'objectif, le nom et la prop firm.
const lignes=await p.evaluate(()=>[...document.querySelectorAll('.cfg-grid>.target-config')].filter(e=>e.offsetParent!==null).map(e=>e.querySelector('.target-config-label').textContent.trim()));
ok(lignes.join('|')==='Objectif global|Nom affiché|Prop Firm','réglages d’un challenge : '+lignes.join(', '));
await p.evaluate(()=>cpdCompteBasculer(false));
await p.evaluate(()=>window.scrollTo(0,document.getElementById('modal-days').getBoundingClientRect().top+scrollY-200));await p.waitForTimeout(1200);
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

// 3. Le calendrier, mois par mois (son onglet de l'analyse)
await p.evaluate(()=>cpdAnaChoisir('cal'));await p.waitForTimeout(600);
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

// 4. Le carnet (l'onglet « Trades » ; plus de liste séance par séance : le journal la donne)
await p.evaluate(()=>cpdAnaChoisir('trades'));await p.waitForTimeout(600);
const tv=await p.evaluate(()=>{const T=getUserData().accounts['APX-01-C'].challenge.tv.trades;const jours=new Set(T.map(t=>t.date)).size;
  return {net:!!document.querySelector('#tv-sec .cpd-tvn .cpd-casc-b'),an:document.querySelectorAll('#tv-sec .cpd-tvcs .ap-an').length,
    hits:document.querySelectorAll('#tv-sec .cpd-tvb .tv-bar').length,n:T.length,seances:document.querySelectorAll('#tv-sec .tv-seance').length,jours,
    titre:document.querySelector('#tv-sec .tv-hd h4').textContent,boutons:[...document.querySelectorAll('#tv-act .tv-b')].map(b=>b.textContent.trim())}});
ok(tv.net&&tv.an===1&&tv.hits===tv.n&&tv.seances===0,'carnet : cascade, anneau de réussite, '+tv.hits+' trades au graphique, plus de liste des séances ('+tv.seances+')');
ok(await p.evaluate(()=>/Profit factor des trades/.test(document.getElementById('tv-sec').textContent)),'les mesures du carnet disent qu’elles comptent des trades');
ok(tv.titre==='Le carnet de trades'&&tv.boutons.length===3,'en-tête du carnet : '+tv.titre+' · '+tv.boutons.join(' / '));
await p.evaluate(()=>document.querySelector('#tv-sec .cpd-tvb').scrollIntoView({block:'center'}));await p.waitForTimeout(300);
const bar=await p.evaluate(()=>{const r=document.querySelectorAll('#tv-sec .cpd-tvb .tv-bar')[10].getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
await p.mouse.move(bar.x,bar.y);await p.waitForTimeout(200);
// serrées (390 px : 1,9 px par trade), la colonne sous le pointeur peut être la voisine : la bulle doit être la sienne
const sous=await p.evaluate(b=>{const L=[...document.querySelectorAll('#tv-sec .cpd-tvb .tv-bar')];const e=document.elementFromPoint(b.x,b.y);return L.indexOf(e&&e.closest('.tv-bar'))+1},bar);
ok(sous>0&&await p.evaluate(n=>{const t=document.getElementById('tv-tip');if(!t||!t.classList.contains('on'))return false;return [...t.querySelectorAll('b,u')].some(x=>x.textContent.trim()==='Trade n°'+n||x.textContent.trim().startsWith('Trade n°'+n+' '))},sous),'survol d’un trade : sa bulle (trade n°'+sous+')');

// 5. Le journal des séances : la plus récente en haut, les dix dernières, puis « Voir les N plus anciennes »
await p.evaluate(()=>document.getElementById('cpd-t-seances').scrollIntoView({block:'start'}));await p.waitForTimeout(400);
const js=await p.evaluate(()=>{const C=[...document.querySelectorAll('#modal-days>.day-card')];return {n:C.map(c=>(c.querySelector('.dc-n')||{}).textContent),
  vis:C.filter(c=>c.offsetParent!==null).length,mc:document.querySelectorAll('#modal-days .cpd-ds .cpd-sp').length,
  sc:document.querySelectorAll('#modal-days .cpd-sc .ap-jg').length,cum:(document.querySelector('#modal-days>.day-card .cpd-ds-r small')||{}).textContent,
  bt:(document.querySelector('#modal-days>.cpd-jv')||{}).textContent||'',titres:document.querySelectorAll('#account-page-host [title]').length,
  att:cptS(getUserData().accounts['APX-01-C'].challenge.days.filter(cptFaite).reduce((s,d)=>s+(parseFloat(d.pl)||0),0))}});
ok(js.n.length>10&&js.n[0]==='S'+js.n.length&&js.n[js.n.length-1]==='S1'&&js.mc===js.n.length&&js.sc>0,'journal : '+js.n.length+' séances, la plus récente en haut ('+js.n.slice(0,3).join(', ')+'…), petite courbe des trades sur chacune, notes en jauge');
ok(js.vis===10&&new RegExp('Voir les '+(js.n.length-10)+' séances? plus anciennes?').test(js.bt),'les dix dernières, puis « '+js.bt.trim()+' »');
ok((js.cum||'').indexOf('cumul '+js.att)>=0,'la séance du haut porte le cumul : '+js.cum+' (attendu '+js.att+')');
ok(js.titres===0,'aucune bulle title dans la fiche ('+js.titres+')');
await p.click('#modal-days>.cpd-jv');await p.waitForTimeout(400);
ok(await p.evaluate(()=>[...document.querySelectorAll('#modal-days>.day-card')].every(c=>c.offsetParent!==null)&&/10 dernières/.test(document.querySelector('#modal-days>.cpd-jv').textContent)),'« Voir les autres » : toutes les séances');
await p.click('#modal-days>.cpd-jv');await p.waitForTimeout(400);
ok(await p.evaluate(()=>[...document.querySelectorAll('#modal-days>.day-card')].filter(c=>c.offsetParent!==null).length===10),'puis de nouveau les dix dernières');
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
// La séance ne montre plus l'équation du risque (choix de l'utilisateur, 15 octobre 2026), même quand l'équation y a
// reporté ses textes : ni section dans la séance, ni losange dans sa ligne ; le report reste dans les données.
const eqS=await p.evaluate(()=>{const pd=getUserData().accounts['APX-01-C'].challenge;pd.days[2].risk={amplitude:'Franche · 65 pts',heure:'Prime time · 15:30 → 17:30'};renderDays();
  const c=document.getElementById('dc-2');return {sec:document.querySelectorAll('#modal-days .drisk').length,mot:/Équation du risque/.test(c.textContent),
    los:document.querySelectorAll('#modal-days .dm.eq').length,donnee:dayRiskCount(pd.days[2])}});
ok(!eqS.sec&&!eqS.mot&&!eqS.los&&eqS.donnee===2,'la séance ne montre plus l’équation du risque (ni section, ni losange), son report reste écrit ('+eqS.donnee+' textes)');

// 6. Le financé : « Payouts » sous les séances (un seul reste, la règle repliée), la courbe redescend au payout, le recul ne le compte pas
await p.evaluate(()=>{openPhase('funded');openAccountPage('TPT-01-F');cpdAnaChoisir('courbe');window.scrollTo(0,0)});await p.waitForTimeout(1400);
await tous();await p.waitForTimeout(400);
const fi=await p.evaluate(()=>({nav:[...document.querySelectorAll('#cpd-nav .cpd-nav-in>button')].map(b=>b.getAttribute('data-cible')),po:document.querySelectorAll('#cpd-courbe .cpd-po').length,
  rp:[...document.querySelectorAll('#cpd-courbe .cpd-et.rp')].map(e=>e.textContent),rec:(document.querySelectorAll('#cpd-courbe .cpd-k b')[1]||{}).textContent,
  ordre:(()=>{const b=document.getElementById('modal-hero').closest('.modal-body');const l=[...b.children].filter(e=>e.offsetParent!==null).map(e=>e.id);return l.indexOf('acc-dd')>l.indexOf('modal-days')&&l.indexOf('acc-dd')<l.indexOf('cpd-ana')})(),
  jauge:!!document.querySelector('#acc-jauge')&&document.getElementById('acc-jauge').offsetParent===null,
  pp:document.querySelectorAll('#acc-dd .cpd-pp').length,regle:(document.querySelector('#acc-dd .cpd-prb')||{}).getAttribute?.('aria-expanded'),
  zone:(()=>{const z=document.querySelector('#acc-dd .cpd-prz');return z?z.offsetParent!==null:null})()}));
ok(fi.nav.join()==='cpd-t-seances,acc-dd,cpd-ana,cpd-compte'&&fi.ordre&&fi.jauge,'financé : « Payouts » sous les séances, avant l’analyse ('+fi.nav.join(', ')+')');
ok(fi.pp===1&&fi.regle==='false'&&fi.zone===false,'la plaque Payouts : le prochain payout une fois, la règle de payout repliée');
await p.evaluate(()=>document.querySelector('#acc-dd .cpd-prb').scrollIntoView({block:'center'}));await p.waitForTimeout(300);
await p.click('#acc-dd .cpd-prb');await p.waitForTimeout(400);
ok(await p.evaluate(()=>document.querySelector('#acc-dd .cpd-prb').getAttribute('aria-expanded')==='true'&&document.querySelector('#acc-dd .cpd-prz').offsetParent!==null&&/Buffer/.test(document.querySelector('#acc-dd .cpd-prz').textContent)),'la règle se déplie : buffer, plafond…');
await p.click('#acc-dd .cpd-prb');await p.waitForTimeout(300);
// Un financé Apex non plus : son buffer se règle dans la plaque Payouts, comme pour toutes les firmes.
const bufApex=await p.evaluate(async()=>{const d=getUserData(), k='APX-09-F';
  d.accounts[k]=Object.assign(JSON.parse(JSON.stringify(d.accounts['TPT-01-F'])),{propFirm:'Apex Trader Funding',displayName:'Apex 50K PA',cpf:{f:'apex',p:'eod',t:50000,type:'fin'}});
  openAccountPage(k);await new Promise(r=>setTimeout(r,900));cpdCompteBasculer(true);await new Promise(r=>setTimeout(r,300));
  const o={k,ligne:getComputedStyle(document.getElementById('modal-buffer-config')).display,champ:!!document.querySelector('#acc-dd input[aria-label="Buffer"]')};
  cpdCompteBasculer(false);delete d.accounts[k];openAccountPage('TPT-01-F');await new Promise(r=>setTimeout(r,900));return o});
ok(!!bufApex.k&&bufApex.ligne==='none'&&bufApex.champ,'un financé Apex : pas de ligne « Buffer et payout (Apex) », le buffer se règle dans Payouts ('+JSON.stringify(bufApex)+')');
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
