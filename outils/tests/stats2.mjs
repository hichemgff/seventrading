// Statistiques « le cockpit », au style d'Apple (outils/stats/) : le pupitre (net, écart à la jumelle, courbe,
// code-barres, instruments, l'anneau d'Activité), les plaques (ni liseré, ni lueur, ni mot géant, ni matière
// certificat), le sommaire qui suit la lecture, période et période jumelle, dédoublonnage des comptes linkés,
// heure de Paris, coach et Discipline, états vides, la palette, rien qui déborde, cibles de 40 px au doigt,
// mouvement réduit.
//   node stats2.mjs [1440 900]   puis   node stats2.mjs 390 844
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8447,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const cap=async(nom,sel)=>{
  if(sel){await p.evaluate(s=>{const e=document.querySelector(s);if(e){e.scrollIntoView({block:'start'});window.scrollBy(0,-(innerWidth<=640?70:140))}},sel);await p.waitForTimeout(350)}
  await p.screenshot({path:S+'shots/stats2_'+nom+'_'+W+'.png'});
};
await empireGros(p);
// Les données du test : des trades relevés en heure de Chicago, un groupe linké, un compte Live.
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  try{localStorage.removeItem('jd-st2');localStorage.removeItem('jd-stats-mois')}catch(e){}
  const d=getUserData();
  const j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  let s=11;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  const hms=x=>[Math.floor(x/3600),Math.floor(x%3600/60),x%60].map(v=>String(v).padStart(2,'0')).join(':');
  let nRev=0;
  const fab=(dates,pref,sym,nmin,nmax)=>{const tr=[];dates.forEach(dt=>{let t=8*3600+31*60;let px=21500;const n=nmin+Math.floor(rnd()*(nmax-nmin+1));let perdu=false;
    for(let i=0;i<n;i++){
      const rev=perdu&&rnd()<.45;if(rev)nRev++;
      t+=rev?10+Math.floor(rnd()*40):60+Math.floor(rnd()*600);
      if(i===n-1&&rnd()<.5)t=Math.max(t,10*3600+30*60+Math.floor(rnd()*3600));   // trades tardifs : 17:30-18:30 à Paris
      const sec=8+Math.floor(rnd()*400);const sens=rnd()<.55?'L':'S';const q=1+Math.floor(rnd()*4);
      const pts=(rnd()<.52?1:-1.3)*(1+Math.round(rnd()*14)/2);const ent=Math.round((px+(rnd()-.5)*30)*4)/4;const sor=sens==='L'?ent+pts:ent-pts;
      const brut=Math.round(pts*2*q*100)/100;perdu=brut<0;
      tr.push({id:pref+dt+'-'+i,sym,qty:q,sens,ent,sor,brut,date:dt,t0:hms(t),t1:hms(t+sec),sec});t+=sec;px+=(rnd()-.45)*12}});return tr};
  const jours=(k0,n,pas)=>{const l=[];let k=k0;while(l.length<n){const iso=j(k);const w=new Date(iso+'T12:00:00').getDay();if(w!==0&&w!==6)l.push(iso);k+=pas}return l};
  const dA=jours(1,25,1);
  const tA=fab(dA,'A','MNQZ6',3,9).concat(fab([j(40),j(45)],'A0','MNQZ6',4,6));
  const dB=jours(1,12,1);
  const tB=fab(dB,'B','MNQZ6',3,7);
  const tD=fab(jours(3,6,4),'D','MESZ6',3,6);
  const jrs=tr=>{const by={};tr.forEach(t=>{(by[t.date]=by[t.date]||[]).push(t)});return Object.keys(by).sort().map(dt=>Object.assign(emptyDay(),{date:dt,pl:Math.round(by[dt].reduce((a,t)=>a+t.brut-1.3*t.qty,0)*100)/100,status:'validated',validated:true,score:2+Math.floor(rnd()*8)}))};
  const mk=(f,ph,tr,live)=>({propFirm:f,size:50000,phase:ph,state:'active',displayName:f+' 50K',createdAt:j(60),live:!!live,
    challenge:{target:3000,days:ph==='challenge'?jrs(tr):[],tv:ph==='challenge'?{frais:1.3,trades:tr,fraisJour:{}}:undefined},
    funded:{target:250,days:ph==='funded'?jrs(tr):[],tv:ph==='funded'?{frais:1.3,trades:tr,fraisJour:{}}:undefined}});
  d.accounts['ST-A-C']=mk('Apex','challenge',tA);
  d.accounts['ST-B-F']=mk('Topstep','funded',tB);
  d.accounts['ST-C-F']=mk('Topstep','funded',tB.map(t=>Object.assign({},t)));    // les mêmes trades, mêmes id
  d.accounts['ST-D-F']=mk('Take Profit Trader','funded',tD,true);                 // Live, seconde racine (MES)
  d.liens=[{id:'lkT',nom:'Duo',comptes:['ST-B-F','ST-C-F']}];
  d.tvFuseau='America/Chicago';
  ensureAccountingShape(d);ensureRiskShape(d);
  // Discipline : 6 jours avec un bilan, dont 3 parfaits.
  d.risk.regles=[{id:'r1',label:'Stop posé avant d’entrer',desc:'',accounts:[],jours:[]}];
  dA.slice(0,6).forEach((iso,i)=>{d.risk.days[iso]=i<3?{checks:{'rule:r1':true},conclusion:'',verdict:'ok',vAuto:true}:{checks:{},conclusion:'Journée moyenne',verdict:'',vAuto:true}});
  window.__copies=tB.length;window.__rev=nRev;
  userDataCache=d;
});
const allerStats=async()=>{await p.evaluate(()=>{window.scrollTo(0,0);switchView('stats')});await p.waitForTimeout(2800)};
await allerStats();

// 1. Les retraits
ok(await p.evaluate(()=>!document.querySelector('#stats-mv,#stats-cst,#stats-mur,#stats-host,.mur-c,.cst,#mv-c')),'multivers, constellation, mur, ancien hôte : absents');
ok(await p.evaluate(()=>!document.querySelector('#view-stats canvas,#view-stats textarea,#view-stats input,#view-stats select,#view-stats [title]')),'aucun canvas, champ natif, select ni title dans la vue');
ok(await p.evaluate(()=>['mvHTML','cstHTML','murHTML','autopsieOuvrir','statsMoisSet'].every(f=>typeof window[f]==='undefined')),'fonctions retirées (mvHTML, cstHTML, murHTML, autopsieOuvrir, statsMoisSet)');

// 2. Un seul hôte, l'ordre des sections, le sommaire, l'accessibilité
ok(await p.evaluate(()=>!!document.querySelector('#view-stats #st2[data-casse="non"]')),'hôte #st2[data-casse=non]');
const secs=await p.evaluate(()=>[...document.querySelectorAll('#st2>section')].map(s=>s.id));
const ordre=['st2-verdict','st2-coach','st2-courbe','st2-edge','st2-semaine','st2-horaires','st2-maniere','st2-trades','st2-comptes'];
ok(JSON.stringify(secs)===JSON.stringify(ordre),'sections dans l’ordre : '+secs.join(', '));
ok(await p.evaluate(()=>document.querySelectorAll('#st2 .st2-nav button').length===document.querySelectorAll('#st2>section').length),'le sommaire a une pastille par section');
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2 section')].every(s=>{const t=document.getElementById(s.getAttribute('aria-labelledby'));return t&&t.tagName==='H2'})&&document.querySelectorAll('#view-stats h1').length===1),'chaque section a son h2 (aria-labelledby), un seul h1');
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2 .a2-rail')].every(r=>r.getAttribute('role')==='tablist'&&[...r.querySelectorAll('[role=tab]')].every(b=>b.hasAttribute('aria-selected')))),'rails en tablist / tab avec aria-selected');
// Les plaques au style Apple : ni liseré du haut, ni lueur, ni sol, ni mot géant (un seul mot géant : celui du pupitre).
ok(await p.evaluate(()=>{const P=[...document.querySelectorAll('#st2 .st2-pl')];
  return P.length>0&&!document.querySelector('#st2 .st2-pl-dec,#st2 .st2-pl .mot')&&document.querySelectorAll('#st2 .st2-s-mot').length===1
    &&P.every(s=>{const b=getComputedStyle(s,'::before');return b.content==='none'||b.display==='none'})}),'plaques au style Apple : ni liseré, ni lueur, ni mot géant (un seul, celui du pupitre)');
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2 [data-st]')].every(e=>e.tabIndex>=0&&!e.hasAttribute('data-tip'))),'tout élément à bulle est focusable, jamais data-tip et data-st ensemble');

// 3. La période
ok(await p.evaluate(()=>(document.querySelector('.st2-barre .a2-rail .on')||{}).textContent==='30 jours'),'période par défaut : 30 jours');
await cap('verdict','#st2-verdict');

// 3 bis. Le pupitre : le verre du site et son mot géant (le seul de la page), le net, l'écart à la jumelle, la courbe
// et le code-barres ; plus de sol, de halo, de faisceau ni de point « en direct » (le style Apple) ; les journées vertes
// dans l'anneau d'Activité (apAnneau : des parts pleines, sans cran ni ligne).
const pu=await p.evaluate(()=>{const v=document.getElementById('st2-verdict'),D=window._st2D,E=D.EJ,E0=D.EJ0,Sr=D._sr;
  const net=v.querySelector('.st2-net'),chip=v.querySelector('.st2-s-cmp'),c=getComputedStyle(net).color;
  const cb=[...v.querySelectorAll('.st2-cb i')],tr=cb.filter(i=>/\b(g|p|z)\b/.test(i.className));
  const d=E.net-E0.net;
  const an=v.querySelector('.st2-k-an.ap-an'), arcs=an?[...an.querySelectorAll('circle.ap-an-v')]:[];
  return {salle:v.classList.contains('st2-salle'),decor:!!v.querySelector('.st2-s-fond,.st2-s-live,.sol,.halo,.rayon'),
    anneau:!!an&&!an.querySelector('line')&&arcs.length>=1&&arcs.every(a=>/ap-t-(pos|neg|ora)/.test(a.getAttribute('class'))),
    parts:arcs.map(a=>(a.getAttribute('class').match(/ap-t-(\w+)/)||[])[1]).join('+'),
    mot:(v.querySelector('.st2-s-mot')||{}).textContent,net:+net.dataset.v,E:E.net,coul:c,
    chip:chip?chip.textContent:'',chipCl:chip?chip.className:'',d,attendu:ST2_F.usd(d),
    verdict:(v.querySelector('h2.st2-ve-v')||{}).textContent,
    cols:Sr.cols.length,cb:cb.length,tr:tr.length,jours:Sr.cols.filter(o=>o.n>0).length,J:D.J.length,
    ligne:!!v.querySelector('.st2-sc svg path.ligne'),gh:!!v.querySelector('.st2-sc svg path.gh'),J0:(D.J0||[]).length,
    ks:v.querySelectorAll('dl.st2-ks>.st2-k').length,
    ks5:['Journées vertes','Profit factor','Espérance par journée','Plus gros recul','Journées'].every(t=>[...v.querySelectorAll('dl.st2-ks dt')].some(x=>x.textContent.trim()===t))}});
ok(pu.salle&&!pu.decor,'pupitre au style Apple : le verre du site, ni sol, ni halo, ni faisceau, ni point « en direct »');
ok(pu.anneau,'journées vertes : l’anneau d’Activité, en parts pleines ('+pu.parts+'), sans cran');
ok(pu.mot==='30 jours','le mot géant de la période : « '+pu.mot+' »');
ok(Math.abs(pu.net-pu.E)<0.005,'net du pupitre = D.EJ.net ('+pu.net+')');
ok(pu.E>0?/48, 209, 88/.test(pu.coul):pu.E<0?/255, 69, 58/.test(pu.coul):/255, 182, 107/.test(pu.coul),'net en '+(pu.E>0?'vert':pu.E<0?'rouge':'orange')+' ('+pu.coul+')');
ok(pu.chip.includes(pu.attendu)&&(Math.abs(pu.d)<50||(pu.d>0?/mieux/:/moins/).test(pu.chipCl))&&/(▲|▼)/.test(pu.chip),'écart à la jumelle : '+pu.chip.trim()+' (net − net d’avant = '+pu.attendu+')');
ok(/^Tu (progresses|recules|tiens ton niveau)\.$/.test(pu.verdict)||/Première|trop courte/.test(pu.verdict),'la phrase du verdict : « '+pu.verdict+' »');
ok(pu.cb===pu.cols&&pu.tr===pu.jours&&pu.jours===pu.J,'code-barres : '+pu.cb+' colonnes, '+pu.tr+' journées tradées (= '+pu.J+')');
ok(pu.ligne&&(pu.J0?pu.gh:!pu.gh),'courbe du cumul et fantôme de la période d’avant ('+pu.J0+' journées avant)');
ok(pu.ks===5&&pu.ks5,'cinq instruments : réussite, profit factor, espérance, recul, journées');
// Survoler une barre du code-barres allume le même jour sur la courbe ; le viseur dit le cumul et la date.
const lien=await p.evaluate(async()=>{const v=document.getElementById('st2-verdict');v.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,250));
  const b=[...v.querySelectorAll('.st2-cb i[data-iso]')].filter(i=>/\b(g|p)\b/.test(i.className)).pop();const k=b.getAttribute('data-iso');
  b.dispatchEvent(new PointerEvent('pointerenter',{bubbles:false,pointerType:'mouse'}));await new Promise(r=>setTimeout(r,80));
  const pt=v.querySelector('.st2-sc-pt[data-iso="'+k+'"]');const r={k,pt:!!pt&&pt.classList.contains('lie'),on:v.classList.contains('lie-on'),vise:v.querySelector('.st2-sc').classList.contains('vise')};
  b.dispatchEvent(new PointerEvent('pointerleave',{bubbles:false,pointerType:'mouse'}));await new Promise(r=>setTimeout(r,50));
  r.apres=!v.classList.contains('lie-on');return r});
ok(lien.pt&&lien.on&&lien.vise&&lien.apres,'une barre survolée allume son jour sur la courbe ('+lien.k+'), puis s’éteint');
const vz=await p.evaluate(()=>{const r=document.querySelector('#st2-verdict .st2-sc').getBoundingClientRect();return {x:r.left+r.width*.6,y:r.top+r.height/2}});
await p.mouse.move(vz.x,vz.y);await p.waitForTimeout(150);
ok(await p.evaluate(()=>{const t=document.querySelector('#st2-tt.on');return !!t&&/Cumul/.test(t.textContent)&&/\d{4}/.test(t.textContent)}),'viseur du pupitre : « Cumul » et une date');
await p.mouse.move(2,H-2);await p.waitForTimeout(100);
const cov30=await p.evaluate(()=>document.querySelector('#st2-verdict .st2-cov').textContent);
await p.click('.st2-barre [data-per="tout"]');await p.waitForTimeout(1500);
const tt=await p.evaluate(()=>{const b=document.querySelector('#st2-verdict .st2-net');const S=statsCalc();const auj=todayISO();
  return {v:+b.dataset.v,s:Object.keys(S.parJour).filter(k=>k<=auj).reduce((a,k)=>a+S.parJour[k].net,0),per:JSON.parse(localStorage['jd-st2']).per,
    mot:(document.querySelector('#st2-verdict .st2-s-mot')||{}).textContent}});
ok(Math.abs(tt.v-tt.s)<0.01&&tt.per==='tout','Depuis le début : net du pupitre '+tt.v+' = Σ parJour '+tt.s.toFixed(2)+', per gardé « tout »');
ok(tt.mot==='Tout','Depuis le début : le mot géant dit « '+tt.mot+' »');
// Les logos des firmes (toute l'histoire : toutes les firmes)
const lg=await p.evaluate(()=>{const l=[...document.querySelectorAll('#st2-comptes .st2-pf-r .jd-flogo img')];
  return {n:l.length,etires:[...document.querySelectorAll('#st2-comptes .st2-pf-r .jd-flogo')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&Math.abs(r.width-r.height)>1}).length}});
ok(lg.n>=4&&lg.etires===0,'Par prop firm : '+lg.n+' logos, aucun étiré');
await p.click('.st2-barre [data-per="mois"]');await p.waitForTimeout(1200);
const covM=await p.evaluate(()=>document.querySelector('#st2-verdict .st2-cov').textContent);
await p.click('.st2-barre [data-per="30j"]');await p.waitForTimeout(1200);
const cov30b=await p.evaluate(()=>document.querySelector('#st2-verdict .st2-cov').textContent);
ok(covM!==cov30&&cov30b===cov30,'« Ce mois » puis « 30 jours » : la couverture change et revient');

// 4. L'Empire n'hérite plus du filtre
const emp=await p.evaluate(()=>{const d=getUserData();let n=0;Object.values(d.accounts).forEach(a=>['challenge','funded'].forEach(ph=>((a[ph]&&a[ph].days)||[]).forEach(j=>{if(j.date||(parseFloat(j.pl)||0)!==0||(j.status||'')!=='')n++})));
  return {a:statsCalc().seances,n,p:st2Donnees(getUserData()).S.seances,u:typeof statsMois}});
ok(emp.a===emp.n&&emp.p<emp.a&&emp.u==='undefined','statsCalc() sans argument : toute l’histoire ('+emp.a+' séances, '+emp.p+' sur 30 jours)');

// 5. « Un mois »
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(200);
await p.click('.st2-un');await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!document.querySelector('.st2-pop[role=dialog].jd-cf-pop')),'« Un mois » ouvre la fenêtre maison');
ok(await p.evaluate(()=>{const l=[...document.querySelectorAll('.st2-pop .st2-mo')];const dispo=new Set(statsMoisDispos());return l.some(b=>b.disabled)&&l.every(b=>b.disabled===!(dispo.has(b.dataset.k)&&b.dataset.k<=todayISO().slice(0,7)))}),'les mois sans données sont désactivés');
await cap('mois');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!document.querySelector('.st2-pop')&&document.activeElement&&document.activeElement.classList.contains('st2-un')),'Échap ferme et rend le focus au bouton');
await p.click('.st2-un');await p.waitForTimeout(200);
const moisK=await p.evaluate(()=>{const b=[...document.querySelectorAll('.st2-pop .st2-mo:not([disabled])')].find(x=>x.dataset.k<todayISO().slice(0,7));b.click();return b.dataset.k});
await p.waitForTimeout(800);
const pm=await p.evaluate(()=>({t:(document.querySelector('.st2-barre .a2-rail .on')||{}).textContent,per:JSON.parse(localStorage['jd-st2']).per}));
ok(pm.per===moisK&&/^[a-zéû]+\.? \d{4}$/.test(pm.t),'mois choisi : pilule « '+pm.t+' », per '+pm.per);
await p.click('.st2-barre [data-per="30j"]');await p.waitForTimeout(1500);

// 6. Les deltas
const ddl=await p.evaluate(()=>document.querySelectorAll('#st2-verdict .st2-k i.st2-up,#st2-verdict .st2-k i.st2-dn,#st2-verdict .st2-k i.st2-eg').length);
ok(ddl>=3,'deltas des instruments du pupitre contre la période d’avant ('+ddl+')');

// 7. Le dédoublonnage des comptes linkés
const dd=await p.evaluate(()=>{const d=getUserData(),D=st2Donnees(d),de=D.B.de,a=D.B.a;let net=0;
  Object.values(d.accounts).forEach(acc=>['challenge','funded'].forEach(ph=>{const pd=acc[ph];const L=pd&&pd.tv&&pd.tv.trades;if(!L)return;const tx=tvTauxFn(pd,acc);
    L.forEach(t=>{if(t.date&&t.date>=de&&t.date<=a)net+=tvNet(t,tx(t))})}));
  return {T:D.T.length,Tc:D.Tc.length,cop:D.cov.copies,net:D.R.net,attendu:net,n:+document.querySelector('#st2-trades .a2-n').textContent,c:window.__copies}});
ok(dd.T<dd.Tc&&dd.Tc-dd.T===dd.c&&dd.cop===dd.c,'dédoublonnage dans le groupe linké : '+dd.Tc+' copies → '+dd.T+' décisions ('+dd.c+' trades copiés)');
ok(dd.n===dd.T,'la pastille de la synthèse vaut D.T.length ('+dd.n+')');
ok(Math.abs(dd.net-dd.attendu)<0.01,'net de la cascade = Σ tvNet de toutes les copies ('+dd.net.toFixed(2)+')');
ok(await p.evaluate(()=>{const A=getUserData().accounts;A['ST-X']=JSON.parse(JSON.stringify(A['ST-A-C']));const D=st2Donnees(getUserData());const r=D.Tc.length-D.T.length;delete A['ST-X'];return r===window.__copies+0&&D.T.filter(t=>t.cle==='ST-X').length>0}),'des comptes non linkés ne sont jamais réunis');

// 8. L'heure de Paris
const par=await p.evaluate(()=>[st2Paris('2026-10-06','09:30:00'),st2Paris('2026-10-06','18:30:00'),Object.keys(ST2_OFF).length,
  st2Paris('2026-11-02','09:30:00'),st2Paris('2026-10-26','09:30:00')]);
ok(par[0].s===16*3600+1800&&par[0].d==='2026-10-06','Chicago 09:30 → Paris 16:30');
ok(par[1].s===3600+1800&&par[1].d==='2026-10-07','Chicago 18:30 → Paris 01:30 le lendemain');
ok(par[3].s===16*3600+1800&&par[4].s===15*3600+1800,'passages à l’heure d’hiver : 16:30 le 2 nov., 15:30 la semaine où seule l’Europe a changé');
ok(par[2]<60,'cache ST2_OFF : '+par[2]+' clés (pas d’Intl par trade)');
ok(await p.evaluate(()=>/Chicago/.test(document.querySelector('#st2-horaires .st2-tz').textContent)),'pastille « relevé en heure de Chicago »');

// 9. Les bulles
const zone=await p.evaluate(()=>{const z=[...document.querySelectorAll('#st2-verdict .st2-cb i[data-st]')].pop();z.scrollIntoView({block:'center'});return 1});
await p.waitForTimeout(250);
const bz=await p.evaluate(()=>{const z=[...document.querySelectorAll('#st2-verdict .st2-cb i[data-st]')].pop().getBoundingClientRect();return {x:z.left+z.width/2,y:z.top+z.height/2}});
await p.mouse.move(bz.x,bz.y);await p.waitForTimeout(150);
ok(await p.evaluate(()=>{const t=document.querySelector('body>.a2-tt.on');return !!t&&/\$/.test(t.textContent)}),'bulle d’une barre du code-barres (montant)');
await p.evaluate(()=>document.querySelector('#st2-edge .st2-ja').scrollIntoView({block:'center'}));await p.waitForTimeout(250);
const bj=await p.evaluate(()=>{const z=document.querySelector('#st2-edge .st2-ja').getBoundingClientRect();return {x:z.left+z.width/2,y:z.top+z.height/2}});
await p.mouse.move(bj.x,bj.y);await p.waitForTimeout(150);
ok(await p.evaluate(()=>{const t=document.querySelector('.a2-tt.on');return !!t&&/équilibre/i.test(t.textContent)}),'bulle d’une jauge de l’edge (équilibre)');
await cap('edge','#st2-edge');
await p.evaluate(()=>document.querySelector('#st2-edge .st2-ja').focus());await p.waitForTimeout(100);
ok(await p.evaluate(()=>!!document.querySelector('.a2-tt.on')),'la bulle s’ouvre aussi au clavier (focus)');
ok(await p.evaluate(()=>!document.getElementById('coach-tip')&&!document.getElementById('cst-tip')&&document.querySelectorAll('#st2-tt').length===1),'une seule bulle #st2-tt, ni coach-tip ni cst-tip');

// 10. Le viseur de la courbe
await p.evaluate(()=>document.querySelector('.st2-co-gr').scrollIntoView({block:'center'}));await p.waitForTimeout(300);
const g=await p.evaluate(()=>{const r=document.querySelector('.st2-co-gr').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
await p.mouse.move(g.x,g.y);await p.waitForTimeout(150);
ok(await p.evaluate(()=>{const t=document.querySelector('.a2-tt.on');return !!t&&/Cumul/.test(t.textContent)&&/\d{4}/.test(t.textContent)}),'viseur de la courbe : « Cumul » et une date');
await cap('courbe','#st2-courbe');
await p.mouse.move(2,H-2);

// 11. La semaine : seule sa plaque se redessine
ok(await p.evaluate(()=>document.querySelector('#st2-semaine [aria-label="Semaine suivante"]').disabled),'« Semaine suivante » désactivé sur la semaine en cours');
const s0=await p.evaluate(()=>{document.getElementById('st2-courbe').dataset.x='1';return document.querySelector('#st2-semaine .st2-pl-h').textContent});
await p.click('#st2-semaine [aria-label="Semaine précédente"]');await p.waitForTimeout(250);
const s1=await p.evaluate(()=>({h:document.querySelector('#st2-semaine .st2-pl-h').textContent,x:document.getElementById('st2-courbe').dataset.x,nav:document.querySelectorAll('#st2 .st2-nav button').length,
  f:document.activeElement&&document.activeElement.getAttribute('aria-label')}));
ok(s1.h!==s0&&s1.x==='1'&&s1.nav===9,'semaine précédente : l’en-tête change, la courbe n’est pas redessinée');
ok(s1.f==='Semaine précédente','le focus reste sur la flèche');
await p.click('#st2-semaine [aria-label="Semaine suivante"]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>rapSem===0&&document.querySelector('#st2-semaine [aria-label="Semaine suivante"]').disabled),'retour à la semaine en cours');
await cap('semaine','#st2-semaine');

// Les horaires, la manière, le profil, la synthèse
const innerW=W;
const ho=await p.evaluate(()=>({b:document.querySelectorAll('#st2-horaires .st2-ho-gr .st2-dg-c:not(.vide)').length,jw:document.querySelectorAll('#st2-horaires .st2-jw').length,
  ann:!!document.querySelector('#st2-horaires .st2-ann'),aria:document.querySelector('#st2-horaires .st2-ho-gr').getAttribute('aria-label')}));
ok(ho.b>0&&ho.jw>=5&&/^P&L par tranche (de 15 minutes|d’une heure) \(heure de Paris\)(, meilleure \d\d:\d\d – \d\d:\d\d, \+\$)?/.test(ho.aria)&&(innerW>640?/15 minutes/:/une heure/).test(ho.aria),'horloge en heure de Paris ('+ho.b+' tranches, '+ho.aria+'), '+ho.jw+' jours'+(ho.ann?', jours d’annonce':''));
const hP=await p.evaluate(()=>{const D=window._st2D;const T=D.T;return {ok:T.every(t=>t.pSec===((coachSec(t.t0)+7*3600)%86400)),min:Math.min(...T.map(t=>t.pSec))}});
ok(hP.ok&&hP.min>=15*3600,'chaque trade est placé à l’heure de Paris (+7 h depuis Chicago)');
await cap('horaires','#st2-horaires');
// 8b. Les graphiques divergents (horloge, jours de la semaine) : zéro net, graduations, toutes les heures,
// barres à l'échelle (3 px au moins), arrondies loin du zéro (les 4 px de Swift Charts), aucun cercle autour de la
// meilleure ni de la pire colonne (le style Apple).
const dg=await p.evaluate(()=>{
  // Les barres se mesurent posées (l'entrée de leur plaque jouée).
  document.querySelectorAll('#st2 .st2-pl').forEach(e=>e.classList.add('vu','fini'));
  const out={};
  ['#st2-horaires .st2-ho-gr','#st2-horaires .st2-jw-gr','#st2-semaine .st2-se-gr'].forEach(sel=>{
    const g=document.querySelector(sel);if(!g){out[sel]=null;return}
    const z=g.querySelector('.st2-dg-0'), zr=z&&z.getBoundingClientRect();
    const ys=[...g.querySelectorAll('.st2-dg-y span')].map(e=>e.textContent);
    const bars=[...g.querySelectorAll('.st2-dg-c>i.p,.st2-dg-c>i.n')];
    const petites=bars.filter(b=>b.getBoundingClientRect().height<2.9).length;
    const arr=bars.every(b=>{const c=getComputedStyle(b),p=b.classList.contains('p');
      const loin=parseFloat(p?c.borderTopLeftRadius:c.borderBottomLeftRadius), pres=parseFloat(p?c.borderBottomLeftRadius:c.borderTopLeftRadius);return loin>=3.5&&loin<=4.5&&pres<=1.5});
    // Les barres positives finissent sur le zéro par le bas, les négatives en partent par le haut.
    const cale=bars.every(b=>{const r=b.getBoundingClientRect();return b.classList.contains('p')?Math.abs(r.bottom-zr.top)<2.5:Math.abs(r.top-zr.top)<2.5});
    const top=g.querySelector('.st2-dg-c>i.top'), pire=g.querySelector('.st2-dg-c>i.pire');
    out[sel]={pos:g.querySelectorAll('.st2-dg-c>i.p').length,neg:g.querySelectorAll('.st2-dg-c>i.n').length,zero:!!z&&parseFloat(getComputedStyle(z).borderTopWidth)>=1,ys,petites,arr,cale,
      top:top?getComputedStyle(top).outlineStyle+' '+getComputedStyle(top).outlineColor:'',pire:pire?getComputedStyle(pire).outlineStyle:'',
      vides:g.querySelectorAll('.st2-dg-c.vide').length};
  });
  const ax=[...document.querySelectorAll('#st2-horaires .st2-ho-ax span:not(.mi)')].map(e=>e.textContent);
  const D=window._st2D, Q=(innerWidth<=640||ST2.horl==='60')?3600:900;
  const ks=D.T.map(t=>Math.floor(t.pSec/Q)*Q), h0=Math.floor(Math.min(...ks)/3600), h1=Math.ceil((Math.max(...ks)+Q)/3600);
  out.ax=ax;out.heures=h1-h0+1;return out});
const H1=dg['#st2-horaires .st2-ho-gr'], J1=dg['#st2-horaires .st2-jw-gr'], S1=dg['#st2-semaine .st2-se-gr'];
ok(H1&&H1.zero&&H1.ys.includes('$0')&&H1.ys.length>=3,'horloge : ligne du zéro nette et graduations ('+(H1&&H1.ys.join(' '))+')');
ok(dg.ax.length===dg.heures||(innerW<=640&&dg.ax.length>=Math.ceil(dg.heures/2)),'horloge : les heures sur l’axe ('+dg.ax.join(' ')+')');
ok(H1&&!H1.petites&&H1.arr&&H1.cale,'horloge : barres à l’échelle (3 px au moins), arrondies loin du zéro, posées sur le zéro');
ok(H1&&!/solid|dashed|dotted|double/.test(H1.top)&&!/solid|dashed|dotted|double/.test(H1.pire),'horloge : ni cercle d’or sur la meilleure tranche, ni cercle rouge sur la pire ('+(H1?(H1.top||'—')+' · '+(H1.pire||'—'):'')+')');
ok(J1&&J1.zero&&J1.ys.includes('$0')&&!J1.petites&&J1.arr&&J1.cale,'jours de la semaine : même langage (zéro, graduations, barres)'+(J1?' '+JSON.stringify({z:J1.zero,ys:J1.ys,p:J1.petites,a:J1.arr,c:J1.cale}):''));
ok(S1&&S1.zero&&S1.arr&&S1.cale,'rapport de la semaine : même langage');
const ma=await p.evaluate(()=>[...document.querySelectorAll('#st2-maniere .st2-mp h3')].map(h=>h.textContent));
ok(['Long ou short','Par instrument','Combien de temps tu tiens','Le rang du trade dans la séance','Après une perte','Quand tu tiens tes règles'].every(t=>ma.includes(t)),'Ta manière : '+ma.join(' · '));
ok(await p.evaluate(()=>!document.getElementById('st2-profil')&&!/Ton profil|radar/i.test(document.getElementById('st2').textContent)),'plus de section « Ton profil » (choix de l’utilisateur)');
ok(await p.evaluate(()=>document.querySelectorAll('#st2-trades .st2-k9>div').length===9&&!!document.querySelector('#st2-trades .st2-cas')),'synthèse : cascade et 9 tuiles');
await cap('trades','#st2-trades');

// 12. Les comptes
const cp=await p.evaluate(()=>({r:[...document.querySelectorAll('#st2-comptes .st2-ring .st2-ring-l')].map(e=>e.textContent),pf:document.querySelectorAll('#st2-comptes .st2-pf-r').length}));
ok(cp.r.length===3&&/Challenge/.test(cp.r[0])&&/Financé/.test(cp.r[1])&&/Live/.test(cp.r[2]),'3 anneaux : '+cp.r.join(' · '));
ok(cp.pf>=3,'une ligne par prop firm ('+cp.pf+')');
// Les anneaux d'issue : l'anneau d'Activité d'Apple (apAnneau), sans pointillés ; leur cœur (le pourcentage, « N en
// cours », « Aucun … ») tient dans le disque libre sous l'arc.
const anx=await p.evaluate(()=>[...document.querySelectorAll('#st2-comptes .st2-ring')].map(r=>{
  const a=r.querySelector('.ap-an'), c=a&&a.querySelector('.ap-an-c');if(!a)return {ok:false,n:'sans anneau d’Activité'};
  const q=a.getBoundingClientRect(), cx=q.left+q.width/2, cy=q.top+q.height/2, cir=a.querySelector('circle.ap-an-p');
  const ep=+(cir&&cir.getAttribute('stroke-width'))||12, rin=(50-ep)/50*q.width/2;
  const pointilles=[...a.querySelectorAll('circle.ap-an-p')].some(x=>{const d=getComputedStyle(x).strokeDasharray;return d&&d!=='none'});
  let loin=0;if(c)[...c.children].forEach(e=>{const b=e.getBoundingClientRect();[[b.left,b.top],[b.right,b.top],[b.left,b.bottom],[b.right,b.bottom]].forEach(([x,y])=>{loin=Math.max(loin,Math.hypot(x-cx,y-cy))})});
  return {ok:!pointilles&&!!c&&loin<=rin+1,n:((r.querySelector('.st2-ring-l')||{}).textContent||'').split(' ')[0],loin:Math.round(loin),rin:Math.round(rin)}}));
ok(anx.length===3&&anx.every(x=>x.ok),'anneaux d’issue : l’anneau d’Activité, sans pointillés, le cœur dans le disque sous l’arc ('+anx.map(x=>x.n+' '+x.loin+' / '+x.rin+' px').join(' · ')+')');
await cap('comptes','#st2-comptes');

// 20. La lisibilité, période par période : le français, le cœur du cadran, aucun texte coupé.
const lisible=await p.evaluate(async()=>{
  const out=[];
  const pers=['30j','mois','3m','an','tout'];
  const mk=statsMoisDispos().filter(k=>k<todayISO().slice(0,7)).sort().pop();if(mk)pers.push(mk);
  for(const per of pers){
    st2Per(per);await new Promise(r=>setTimeout(r,60));
    const h=document.getElementById('st2');
    // Le français : jamais « à les », « sur depuis le début »… ni dans la page ni dans les bulles.
    const txt=h.innerText+' '+ST2_TIPS.join(' ').replace(/<[^>]+>/g,' ');
    const faute=(txt.match(/(?:\bà les |sur depuis|dans depuis|de depuis|\b1 (?:trade|journée) font|[0-9] -[0-9]|-\$)/g)||[]);
    // Le pupitre se lit : le net et la phrase tiennent dans leur colonne, la courbe ne passe pas dessous.
    let pire=0;const g=h.querySelector('#st2-verdict .st2-s-g'),dr=h.querySelector('#st2-verdict .st2-s-d');
    if(g&&dr){const G=g.getBoundingClientRect(),R=dr.getBoundingClientRect();
      g.querySelectorAll('.st2-net,h2,.st2-s-cmp,.st2-ve-p').forEach(e=>{const r=e.getBoundingClientRect();if(r.width)pire=Math.max(pire,r.right-G.right-1,G.left-r.left-1)});
      const ix=Math.min(G.right,R.right)-Math.max(G.left,R.left),iy=Math.min(G.bottom,R.bottom)-Math.max(G.top,R.top);if(ix>1&&iy>1)pire=Math.max(pire,Math.min(ix,iy))}
    // Rien de coupé par des points de suspension ou une coupe à deux lignes.
    const coupes=[...h.querySelectorAll('*')].filter(e=>{if(e.closest('.st2-nav,.a2-rail,[data-st2-rail],svg'))return false;const c=getComputedStyle(e);if(!e.clientWidth)return false;
      return (c.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1)||(c.webkitLineClamp!=='none'&&c.webkitLineClamp&&e.scrollHeight>e.clientHeight+2)}).map(e=>e.textContent.trim().slice(0,40));
    out.push({per,faute,pire:Math.round(pire*10)/10,coupes,mot:(h.querySelector('#st2-verdict .st2-s-mot')||{}).textContent,B:window._st2D.B.code});
  }
  st2Per('30j');return out;
});
await p.waitForTimeout(1500);
ok(lisible.every(o=>o.mot&&(o.per==='30j'?o.mot==='30 jours':o.per==='3m'?o.mot==='3 mois':o.per==='tout'?o.mot==='Tout':o.per==='an'?/^\d{4}$/.test(o.mot):/^[A-ZÉÛ][a-zéû]+( \d{4})?$/.test(o.mot))),'le mot géant suit la période : '+lisible.map(o=>o.per+' → '+o.mot).join(' · '));
lisible.forEach(o=>{
  ok(!o.faute.length,'français ('+o.per+')'+(o.faute.length?' : '+o.faute.slice(0,4).join(' | '):''));
  ok(o.pire<=0,'pupitre lisible ('+o.per+') : net et phrase dans leur colonne, rien sous la courbe'+(o.pire>0?' : dépasse de '+o.pire+' px':''));
  ok(!o.coupes.length,'aucun texte coupé ('+o.per+')'+(o.coupes.length?' : '+o.coupes.slice(0,6).join(' | '):''));
});

console.log('constats :',await p.evaluate(()=>window._st2D.cts.tous.map(c=>c.id+':'+c.type+':'+(c.regle||'-')+':'+Math.round(c.impact||0)).join(' | ')));
// 13. Le coach et « Ajouter à ma Discipline »
ok(await p.evaluate(()=>!!document.querySelector('#st2-coach .st2-ct.fuite:not(.vide)')),'le coach montre une fuite chiffrée');
await cap('coach','#st2-coach');
// 13b. Le gros chiffre d'un constat dit la même chose que son titre ; un seul vocabulaire (journées parfaites).
const coh=await p.evaluate(()=>{const bad=[];const m=x=>{const r=String(x).match(/\$[\d,.]+/);return r?r[0]:null};
  window._st2D.cts.tous.forEach(c=>{const t=m(c.titre);if(!c.fig){if(c.impact)bad.push(c.id+' sans chiffre');return}const f=m(c.fig.v);if(t&&f&&t!==f)bad.push(c.id+' : '+t+' ≠ '+f)});
  document.querySelectorAll('#st2-coach .st2-ct:not(.compact)').forEach(a=>{const h=a.querySelector('h3'),b=a.querySelector('.st2-ct-m b');if(!h||!b)return;const t=m(h.textContent),f=m(b.textContent);if(t&&f&&t!==f)bad.push('carte : '+t+' ≠ '+f)});
  const txt=document.getElementById('st2').innerText+' '+ST2_TIPS.join(' ');
  const hs=[...document.querySelectorAll('#st2-coach .st2-ct-g>.st2-ct')].map(a=>a.getBoundingClientRect().height);
  const faire=document.querySelector('#st2-coach .st2-ct.faire');
  return {bad,disc:/jours disciplinés/i.test(txt),hs,src:!!(faire&&faire.querySelector('.st2-ct-src')),f2:!!(faire&&faire.querySelector('.st2-ct-2'))}});
ok(!coh.bad.length,'coach : titre et gros chiffre disent la même chose'+(coh.bad.length?' : '+coh.bad.join(' | '):''));
ok(!coh.disc,'coach : « journées parfaites », jamais « jours disciplinés »');
ok(coh.src&&coh.f2,'« À faire » : la fuite visée, son montant et l’échantillon, puis un second geste');
ok(coh.hs.length===3&&(innerW<=1180||Math.max(...coh.hs)-Math.min(...coh.hs)<2),'les trois cartes du coach ont la même hauteur ('+coh.hs.map(Math.round).join(' / ')+')');
const lab=await p.evaluate(()=>{const b=document.querySelector('#st2-coach .st2-ct .st2-or');if(!b)return null;const i=+b.getAttribute("onclick").match(/\((\d+)/)[1];b.click();return window._st2D.cts.tous[i].regle});
if(lab){
  await p.waitForTimeout(400);
  ok(await p.evaluate(()=>[...document.querySelectorAll('.modal-overlay,.jdc-ov,[class*="jdc"],[class*="jda"]')].some(e=>e.offsetParent!==null)||[...document.querySelectorAll('button')].some(b=>b.offsetParent&&b.textContent.trim()==='Ajouter')),'« Ajouter à ma Discipline » ouvre la fenêtre maison');
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.textContent.trim()==='Ajouter');b&&b.click()});await p.waitForTimeout(500);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/Compris/.test(x.textContent));b&&b.click()});await p.waitForTimeout(300);
  const n=await p.evaluate(l=>(getUserData().risk.regles||[]).filter(x=>x.label===l).length,lab);
  ok(n===1,'la règle « '+lab+' » est dans risk.regles, une seule fois');
  await p.evaluate(()=>renderStats());await p.waitForTimeout(100);
  ok(await p.evaluate(()=>{const b=[...document.querySelectorAll('#st2-coach button')].find(x=>/Dans tes règles/.test(x.textContent));return !!b&&b.disabled}),'le bouton devient « ✓ Dans tes règles », désactivé');
  ok(await p.evaluate(l=>dscRegles().some(r=>r.label===l),lab),'Discipline relit la règle (dscRegles)');
}else ok(false,'aucun bouton « Ajouter à ma Discipline »');

// 21. La flèche suit le sens de l'écart : ▲ vert = mieux et plus haut, ▼ rouge = moins et plus bas (pire descente comprise).
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2-verdict .st2-k i.st2-up')].every(i=>/^▲/.test(i.textContent))&&[...document.querySelectorAll('#st2-verdict .st2-k i.st2-dn')].every(i=>/^▼/.test(i.textContent))),'pupitre : ▲ va avec le vert, ▼ avec le rouge');

// 22. La mémoire des trades : des frais corrigés (même longueur) ou un compte renommé se voient tout de suite.
const mem=await p.evaluate(()=>{const d=getUserData(),a=d.accounts['ST-A-C'],tv=a.challenge.tv;const iso=tv.trades[0].date;
  tv.fraisJour=tv.fraisJour||{};tv.fraisJour[iso]=12.5;window._st2T=null;let D=st2Donnees(getUserData());const f0=D.R.frais;
  tv.fraisJour[iso]=48.3;D=st2Donnees(getUserData());const f1=D.R.frais;
  a.displayName='Apex Renommé';D=st2Donnees(getUserData());const nom=D.T.filter(t=>t.cle==='ST-A-C').every(t=>t.nom==='Apex Renommé');
  delete tv.fraisJour[iso];a.displayName='Apex 50K';window._st2T=null;renderStats();return {f0,f1,nom}});
ok(Math.abs((mem.f1-mem.f0)-(48.3-12.5))<0.01&&mem.nom,'mémoire des trades : frais corrigés ('+mem.f0.toFixed(2)+' → '+mem.f1.toFixed(2)+'), nom du compte à jour');

// 23. Double clic sur « Ajouter à ma Discipline » : une seule fenêtre, une seule règle.
const dbl=await p.evaluate(async()=>{if(!ST2.cts)st2CtsBascule();const b=[...document.querySelectorAll('#st2-coach .st2-or,#st2-coach .st2-cts button[onclick^="st2Regle"]')].find(x=>!x.disabled);if(!b)return null;
  const i=+b.getAttribute('onclick').match(/\((\d+)/)[1], lab=window._st2D.cts.tous[i].regle;b.click();b.click();await new Promise(r=>setTimeout(r,400));
  const n=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.trim()==='Ajouter').length;
  [...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.trim()==='Ajouter').forEach(x=>x.click());await new Promise(r=>setTimeout(r,500));
  [...document.querySelectorAll('button')].filter(x=>x.offsetParent&&/Compris/.test(x.textContent)).forEach(x=>x.click());await new Promise(r=>setTimeout(r,300));
  return {n,lab,c:(getUserData().risk.regles||[]).filter(r=>r.label===lab).length}});
await p.evaluate(()=>{if(ST2.cts)st2CtsBascule()});
ok(!!dbl&&dbl.n===1&&dbl.c===1,'double clic : '+(dbl?dbl.n+' fenêtre, « '+dbl.lab+' » ajoutée '+dbl.c+' fois':'aucun bouton à tester'));

// 24. Mouvement réduit : les tracés sont là d'emblée (pas de trait caché le temps d'une animation).
const calme=await p.evaluate(async()=>{document.documentElement.classList.add('v2-calme');window.stEntree=1;renderStats();st2Per('3m');await new Promise(r=>setTimeout(r,200));
  const h=document.getElementById('st2'),v=document.querySelector('#st2-verdict .st2-sc .ligne'), l=document.querySelector('#st2 .st2-co-l');
  const an=document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest('#st2')&&a.playState==='running'});
  const caches=[...h.querySelectorAll('.st2-pl')].filter(e=>+getComputedStyle(e).opacity<1).length;
  const r={cls:h.className,v:v?getComputedStyle(v).strokeDashoffset:'',va:v?getComputedStyle(v).strokeDasharray:'',l:l?getComputedStyle(l).strokeDasharray:'',an:an.length,
    noms:[...new Set(an.map(a=>a.animationName||a.transitionProperty||'?'))].slice(0,6).join(','),caches};
  document.documentElement.classList.remove('v2-calme');return r});
ok(!/st2-entree|st2-trace/.test(calme.cls)&&(calme.v===''||calme.v==='0px')&&(calme.va===''||calme.va==='none')&&(calme.l===''||calme.l==='none'),'mouvement réduit : courbes du pupitre et de la plaque visibles tout de suite ('+calme.v+', '+calme.l+')');
ok(calme.an===0&&calme.caches===0,'mouvement réduit : aucune animation dans la page ('+calme.an+(calme.noms?' : '+calme.noms:'')+'), toutes les plaques là ('+calme.caches+' cachée)');
// prefers-reduced-motion : la même chose, sans la classe de l'app.
await p.emulateMedia({reducedMotion:'reduce'});
const pr2=await p.evaluate(async()=>{window.stEntree=1;renderStats();await new Promise(r=>setTimeout(r,200));
  return {an:document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest('#st2')&&a.playState==='running'}).length,
    caches:[...document.querySelectorAll('#st2 .st2-pl')].filter(e=>+getComputedStyle(e).opacity<1).length}});
await p.emulateMedia({reducedMotion:'no-preference'});
ok(pr2.an===0&&pr2.caches===0,'prefers-reduced-motion : aucune animation, toutes les plaques là ('+pr2.an+', '+pr2.caches+')');
await p.evaluate(()=>{st2Per('30j')});await p.waitForTimeout(400);

// 25. Le focus clavier survit au changement de période.
await p.evaluate(()=>{window.scrollTo(0,0);document.querySelector('.st2-barre [data-per="30j"]').focus()});
await p.keyboard.press('Enter');await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const a=document.activeElement;return !!a&&a.getAttribute('data-per')==='30j'&&a.closest('#st2')}),'le focus reste sur la pilule de période après le rendu');

// 26. « Un mois » et le panneau du jour du calendrier ne suivent pas dans une autre vue.
await p.click('.st2-un');await p.waitForTimeout(200);
const vues=await p.evaluate(async()=>{switchView('home');await new Promise(r=>setTimeout(r,100));const pop=!!document.querySelector('.st2-pop');
  kalDepuisAccueil(todayISO());await new Promise(r=>setTimeout(r,300));const ouvert=!!document.querySelector('#kal-p.on');
  switchView('stats');await new Promise(r=>setTimeout(r,300));return {pop,ouvert,apres:!!document.querySelector('#kal-p.on')}});
ok(!vues.pop,'« Un mois » se ferme quand on quitte la vue');
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(200);
if(W>640){await p.click('.st2-un');await p.waitForTimeout(200);const o1=await p.evaluate(()=>!!document.querySelector('.st2-pop'));
  await p.mouse.move(W/2,H-60);await p.mouse.wheel(0,300);await p.waitForTimeout(400);
  const o2=await p.evaluate(()=>({pop:!!document.querySelector('.st2-pop'),y:scrollY}));
  ok(o1&&!o2.pop,'sur ordinateur, « Un mois » se ferme au défilement de la page (ouverte : '+o1+', défilement '+o2.y+')');
  await p.evaluate(()=>st2MoisFermer(true));}
ok(!vues.apres,'le panneau du jour du calendrier se ferme en revenant aux statistiques'+(vues.ouvert?'':' (il ne s’était pas ouvert)'));
await p.waitForTimeout(2600);

// 27. Au doigt : la bulle s'ouvre au-dessus de l'élément ; un premier toucher sur une journée la montre, le second ouvre le calendrier.
const doigt=await p.evaluate(async()=>{
  const z=[...document.querySelectorAll('#st2-verdict .st2-cb i[data-kal]')].pop();if(!z)return null;
  z.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,200));
  const tape=()=>{const r=z.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    z.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',clientX:x,clientY:y}));
    z.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x,clientY:y}))};
  tape();await new Promise(r=>setTimeout(r,120));
  const t=document.getElementById('st2-tt'), tr=t.getBoundingClientRect(), zr=z.getBoundingClientRect();
  const un={vue:currentView,on:t.classList.contains('on'),dessus:tr.bottom<=zr.top+2,txt:/Touche encore/.test(t.textContent)};
  tape();await new Promise(r=>setTimeout(r,300));
  const deux=currentView;switchView('stats');await new Promise(r=>setTimeout(r,300));
  return {un,deux}});
if(doigt){
  ok(doigt.un.vue==='stats'&&doigt.un.on&&doigt.un.txt,'au doigt, un premier toucher sur une journée montre sa bulle sans quitter la page');
  ok(doigt.un.dessus,'au doigt, la bulle s’ouvre au-dessus de l’élément');
  ok(doigt.deux==='calendar','le second toucher ouvre la journée dans le calendrier');
}
await p.waitForTimeout(2600);

// 14. Pas d'animation sur saveUserData, défilement gardé
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d;st2Planifier()};window.scrollTo(0,600)});await p.waitForTimeout(300);
const y0=await p.evaluate(()=>scrollY);
await p.evaluate(()=>saveUserData(getUserData()));await p.waitForTimeout(100);
const an=await p.evaluate(()=>({c:document.getElementById('st2').className,y:scrollY}));
ok(!/st2-entree|st2-trace/.test(an.c)&&an.y===y0,'saveUserData : un rendu sans animation, scrollY gardé ('+an.y+')');

// 17. La barre collante et le sommaire
await p.evaluate(()=>window.scrollTo(0,1500));await p.waitForTimeout(800);
const bt=await p.evaluate(()=>({t:document.querySelector('.st2-barre').getBoundingClientRect().top,on:[...document.querySelectorAll('#st2 .st2-nav button.on')].map(b=>b.textContent)}));
ok(bt.t>=40&&bt.t<=140,'barre collante (haut à '+Math.round(bt.t)+' px)');
ok(bt.on.length>0,'le sommaire suit la section visible ('+bt.on.join(',')+')');

// 17b. En défilant, aucun texte ne se lit entre la bande défilante et la barre, ni autour de ses coins :
// le dock colle exactement sous la bande et son voile opaque couvre la bande, l'écart et les coins.
for(const y of [700,1650,3200]){
  await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(450);
  const v=await p.evaluate(()=>{const h=document.getElementById('st2'),d=h.querySelector('.st2-dock'),b=h.querySelector('.st2-barre'),t=document.querySelector('.v2-tick');
    const dr=d.getBoundingClientRect(),br=b.getBoundingClientRect(),tr=t?t.getBoundingClientRect():{top:0,bottom:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h'))||64};
    const c=getComputedStyle(d,'::before'),px=x=>parseFloat(x)||0;
    const vt=dr.top+px(c.top),vb=dr.bottom-px(c.bottom),vl=dr.left+px(c.left),vr=dr.right-px(c.right);
    const fond=c.backgroundImage.match(/rgba?\([^)]*\)/);const a=fond?(fond[0].split(',')[3]?parseFloat(fond[0].split(',')[3]):1):0;
    return {colle:h.classList.contains('st2-colle'),dTop:dr.top,tBas:tr.bottom,op:+c.opacity,a,
      couvre:vt<=tr.top+1&&vb>=br.bottom+8&&vl<=br.left-8&&vr>=br.right-8,ecart:br.top-tr.bottom}});
  ok(v.colle&&Math.abs(v.dTop-v.tBas)<1.5&&v.op===1&&v.a>=0.99&&v.couvre,'barre collée à '+y+' px : dock sous la bande ('+Math.round(v.dTop)+' / '+Math.round(v.tBas)+'), voile opaque sur la bande, l’écart de '+Math.round(v.ecart)+' px et les coins');
  await p.screenshot({path:S+'shots/stats2_colle_'+y+'_'+W+'.png',clip:{x:0,y:0,width:W,height:W>640?280:220}});
}
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.getElementById('st2').classList.contains('st2-colle')),'en haut de page, la barre n’est pas collée (pas de voile)');
// Les ancres : une section atteinte par le sommaire s'arrête sous la barre et son fondu.
await p.evaluate(()=>document.querySelector('#st2 .st2-nav [data-aller="st2-edge"]').click());
// Le défilement est doux : on attend qu'il se pose (le moteur de rendu des tests est lent).
await p.waitForTimeout(600);for(let i=0,y0=-1;i<24;i++){const y=await p.evaluate(()=>scrollY);if(y===y0)break;y0=y;await p.waitForTimeout(250)}
const anc=await p.evaluate(()=>{const s=document.getElementById('st2-edge').getBoundingClientRect(),b=document.querySelector('.st2-barre').getBoundingClientRect();return {s:s.top,b:b.bottom}});
ok(anc.s>=anc.b+12&&anc.s<=anc.b+60,'ancre : la section s’arrête sous la barre ('+Math.round(anc.s)+' px, barre jusqu’à '+Math.round(anc.b)+' px)');

// 17c. Le sommaire suit la lecture, section par section, et sa pastille se pose sous le bouton choisi.
const suivi=await p.evaluate(async()=>{const out=[];const ids=[...document.querySelectorAll('#st2>section')].map(s=>s.id);
  for(const id of ids){const s=document.getElementById(id);
    const y=s.getBoundingClientRect().top+scrollY-st2DockBas()-30;window.scrollTo(0,Math.max(0,y));
    await new Promise(r=>setTimeout(r,1000));st2NavSuivre(true);await new Promise(r=>setTimeout(r,550));
    const on=document.querySelector('#st2 .st2-nav button.on'),pil=document.querySelector('#st2 .st2-nav-pil');
    const m=(pil.style.transform||'').match(/translateX\(([-\d.]+)px\)/);
    const bas=innerHeight+scrollY>=document.documentElement.scrollHeight-4;
    out.push({id,on:on&&on.getAttribute('data-aller'),cale:!!on&&!!m&&Math.abs(+m[1]-on.offsetLeft)<1.5&&Math.abs(parseFloat(pil.style.width)-on.offsetWidth)<1.5,bas})}
  window.scrollTo(0,0);return out});
ok(suivi.every(o=>o.on===o.id||(o.bas&&o.on===suivi[suivi.length-1].id)),'le sommaire suit la lecture : '+suivi.map(o=>o.id.slice(4)+(o.on===o.id?'':'→'+(o.on||'∅').slice(4))).join(' · '));
ok(suivi.every(o=>o.cale),'la pastille se pose sous le bouton de la section lue');
await p.waitForTimeout(300);

// 16. Rien ne déborde
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(200);
const deb=await p.evaluate(()=>[...document.querySelectorAll('#st2 *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&!e.closest('.st2-nav,.a2-rail,[data-st2-rail],.st2-s-fond,.st2-pl-dec')})
  .map(e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)+' '+Math.round(e.getBoundingClientRect().right)).slice(0,8));
ok(!deb.length,'rien ne déborde à '+W+' px'+(deb.length?' : '+deb.join(' ; '):''));

// 16 bis. Au doigt (sous 860 px) : boutons, onglets et pastilles d'au moins 40 px.
if(W<=860){
  const petits=await p.evaluate(()=>[...document.querySelectorAll('#st2 button,#st2 [role=tab],#st2 a[href]')].filter(b=>{if(b.closest('[hidden]')||!b.offsetParent)return false;
    const r=b.getBoundingClientRect();return r.width&&(r.height<39.5||r.width<39.5)}).map(b=>(b.textContent.trim()||b.getAttribute('aria-label')||b.className).slice(0,24)+' '+Math.round(b.getBoundingClientRect().width)+'×'+Math.round(b.getBoundingClientRect().height)).slice(0,8));
  ok(!petits.length,'au doigt, cibles d’au moins 40 px'+(petits.length?' : '+petits.join(' | '):''));
}
// 16 ter. La palette : le vert pâle seulement pour les chiffres et le texte ; les graphiques en couleurs pleines (choix de
// l'utilisateur : « plus d'effet transparent ») — barres, capsules, points et traits au vert d'Apple #30D158, jamais un vert
// translucide sur une barre ou un point ; un autre vert d'élément jamais plus clair que le vert profond de la maison
// (--ve-p) ; aucun blanc en accent (anneau, barre, point, trait) ; pas d'or plein.
const pal=await p.evaluate(()=>{
  const rgba=s=>{const m=String(s).match(/rgba?\(([^)]+)\)/g);return (m||[]).map(x=>{const v=x.replace(/rgba?\(|\)/g,'').split(/[ ,\/]+/).filter(Boolean).map(Number);return {r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1}})};
  const hsl=c=>{const r=c.r/255,g=c.g/255,b=c.b/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;
    if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return {h,s,l}};
  const ve=rgba(getComputedStyle(document.documentElement).getPropertyValue('--ve-p'))[0]||{a:.55};
  const maxA=Math.max(.55,ve.a)+.02, bad=[];
  const vert=c=>{const x=hsl(c);return x.h>=105&&x.h<=165&&x.s>.35&&c.a>.04}, pale=c=>hsl(c).l>=.52;
  // le vert plein des graphiques : #30D158, le vert d'Apple (barres, capsules, traits, points)
  const plein=c=>c.a>=.9&&[[48,209,88]].some(q=>Math.abs(q[0]-c.r)+Math.abs(q[1]-c.g)+Math.abs(q[2]-c.b)<=12);
  const blanc=c=>c.r>235&&c.g>235&&c.b>235;
  const nom=e=>(e.getAttribute&&e.getAttribute('class')||e.tagName).toString().slice(0,40);
  const voir=(e,pseudo)=>{const c=getComputedStyle(e,pseudo);if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0)return;
    const svg=!pseudo&&e instanceof SVGElement, texte=/^(text|tspan)$/i.test(e.tagName);
    // Une icône au trait (24 px au plus) prend la couleur de son texte : elle n'est pas un accent.
    const ico=svg&&(()=>{const o=e.ownerSVGElement||e, r=o.getBoundingClientRect();return r.width<=26&&r.height<=26})();
    if(ico)return;
    const props=['backgroundColor','borderTopColor','borderLeftColor','outlineColor','boxShadow'].concat(svg?(texte?['stroke']:['fill','stroke']):[]);
    props.forEach(k=>{const v=c[k];if(!v||v==='none')return;
      if(k.startsWith('border')&&parseFloat(c[k.replace('Color','Width')])<0.5)return;
      if(k==='outlineColor'&&(c.outlineStyle==='none'||parseFloat(c.outlineWidth)<0.5))return;
      if(k==='stroke'&&parseFloat(c.strokeWidth)<0.5)return;
      // une barre, une capsule, un point : mince et court (un liseré, long, garde la matière du certificat)
      const r0=pseudo?null:e.getBoundingClientRect(), ww=pseudo?parseFloat(c.width)||0:r0.width, hh0=pseudo?parseFloat(c.height)||0:r0.height;
      const mince=k!=='boxShadow'&&!k.startsWith('border')&&Math.min(ww,hh0)<=14&&Math.max(ww,hh0)<200;
      const texte0=!pseudo&&[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim());
      rgba(v).forEach(x=>{if(vert(x)&&(pale(x)||(x.a>maxA&&x.g>150&&!plein(x))))bad.push(nom(e)+(pseudo||'')+' '+k+' '+v);
        if(vert(x)&&!plein(x)&&x.a>=.2&&x.a<.9&&mince&&!texte0&&(k==='backgroundColor'||k==='fill'))bad.push(nom(e)+(pseudo||'')+' translucide '+k+' '+v);
        if(blanc(x)&&x.a>=.5&&(k==='stroke'||k==='fill'||k==='outlineColor'||(k==='backgroundColor'&&e.getBoundingClientRect().height<=14)))bad.push(nom(e)+(pseudo||'')+' blanc '+k+' '+v);
        const hh=hsl(x);if(hh.h>=38&&hh.h<=52&&hh.s>.5&&x.a>.85&&k==='backgroundColor'&&!e.closest('.st2-or'))bad.push(nom(e)+(pseudo||'')+' or plein '+v)})});
    // Un dégradé vert : une lueur (au plus .2), ou le cœur d'un petit point d'état (au plus le vert de la maison).
    const pt=(()=>{const r=e.getBoundingClientRect();return r.width<=16&&r.height<=16})();
    rgba(c.backgroundImage).forEach(x=>{if(vert(x)&&(pale(x)||x.a>(pt?maxA:.2)))bad.push(nom(e)+(pseudo||'')+' dégradé '+c.backgroundImage.slice(0,60))});
  };
  document.querySelectorAll('#st2 *').forEach(e=>{if(e.closest('.jd-flogo,.st2-or'))return;voir(e);voir(e,'::before');voir(e,'::after')});
  return {bad:[...new Set(bad)],maxA:maxA.toFixed(2)}});
ok(!pal.bad.length,'palette : graphiques en couleurs pleines, vert profond (≤ '+pal.maxA+') sur les autres éléments, vert pâle au texte, aucun blanc en accent, aucun or plein'+(pal.bad.length?' : '+pal.bad.slice(0,8).join(' | '):''));

// 16 quater. Plus de matière certificat dans les statistiques (le style Apple, choix de l'utilisateur : la matière
// certificat — fond noir, lueur verte ou rouge dans le coin — « à laisser que pour les cards challenge certificat ») :
// aucun élément à lueur verte ou rouge (et, s'il en restait, son texte devrait être blanc).
const cert=await p.evaluate(()=>{
  const rgba=s=>(String(s).match(/rgba?\([^)]+\)/g)||[]).map(x=>{const v=x.replace(/rgba?\(|\)/g,'').split(/[ ,\/]+/).filter(Boolean).map(Number);return {r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1}});
  const teinte=c=>{const mx=Math.max(c.r,c.g,c.b),mn=Math.min(c.r,c.g,c.b);if(mx-mn<40)return '';return c.g===mx&&c.g-c.r>60?'vert':c.r===mx&&c.r-c.g>60?'rouge':''};
  const bad=[], ou=[];let n=0;
  document.querySelectorAll('#st2 *').forEach(e=>{const c=getComputedStyle(e);if(!/radial-gradient/.test(c.backgroundImage))return;
    const t=rgba(c.backgroundImage).find(x=>x.a>=.1&&teinte(x));if(!t||!e.offsetParent)return;n++;ou.push((e.getAttribute('class')||e.tagName).slice(0,30));
    [e,...e.querySelectorAll('*')].forEach(x=>{if(x.closest('.jd-flogo'))return;const txt=[...x.childNodes].some(k=>k.nodeType===3&&k.textContent.trim());const ic=x.tagName==='svg';
      if(!txt&&!ic)return;const k=getComputedStyle(x);if(k.display==='none'||!x.getClientRects().length)return;
      const col=rgba(k.color)[0];if(col&&teinte(col))bad.push((e.className||e.tagName).toString().slice(0,26)+' › '+(x.textContent.trim()||x.tagName).slice(0,22)+' '+k.color)})});
  return {n,ou:[...new Set(ou)],bad:[...new Set(bad)]}});
ok(cert.n===0&&!cert.bad.length,'aucune matière certificat (lueur verte ou rouge) dans les statistiques'+(cert.n?' : '+cert.ou.slice(0,6).join(' | '):'')+(cert.bad.length?' · '+cert.bad.slice(0,6).join(' | '):''));

// 18. Les performances
const ms=await p.evaluate(()=>{const l=[];for(let i=0;i<3;i++){window.stEntree=0;void document.getElementById('st2').offsetHeight;const t0=performance.now();renderStats();l.push(performance.now()-t0)}return Math.min(...l)});
console.log('rendu de la page :',ms.toFixed(1),'ms');
ok(ms<150,'rendu en moins de 150 ms ('+ms.toFixed(0)+' ms)');
await p.screenshot({path:S+'shots/stats2_page_'+W+'.png',fullPage:true});
// Un gros carnet : 3 000 trades environ sur 40 comptes (mémoire froide puis chaude).
const gros=await p.evaluate(()=>{const d=getUserData(),A=d.accounts,src=A['ST-A-C'],cles=[];
  for(let i=0;i<12;i++){const k='ST-G'+i;const a=JSON.parse(JSON.stringify(src));a.challenge.tv.trades.forEach(t=>t.id='G'+i+'-'+t.id);A[k]=a;cles.push(k)}
  const n=Object.values(A).reduce((s,a)=>s+['challenge','funded'].reduce((x,ph)=>x+((a[ph]&&a[ph].tv&&a[ph].tv.trades)||[]).length,0),0);
  window._st2T=null;void document.getElementById('st2').offsetHeight;let t0=performance.now();window.stEntree=0;renderStats();const froid=performance.now()-t0;
  const l=[];for(let i=0;i<3;i++){void document.getElementById('st2').offsetHeight;t0=performance.now();window.stEntree=0;renderStats();l.push(performance.now()-t0)}
  cles.forEach(k=>delete A[k]);window._st2T=null;renderStats();return {n,froid,chaud:Math.min(...l)}});
console.log('gros carnet :',gros.n,'trades · rendu à froid',gros.froid.toFixed(0),'ms · à chaud',gros.chaud.toFixed(0),'ms');
ok(gros.chaud<200,'gros carnet ('+gros.n+' trades) : rendu en '+gros.chaud.toFixed(0)+' ms');

// 15. Les états vides
await p.evaluate(()=>{localStorage.setItem('jd-st2',JSON.stringify({per:'2020-01'}));ST2.per='2020-01';renderStats()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const v=document.querySelector('#st2-verdict');return /Rien (sur|en|dans) /.test(v.textContent)&&v.querySelectorAll('.a2-vide button').length===2&&!document.querySelector('#st2-edge,#st2-coach,#st2-courbe,#st2-horaires')&&!!document.querySelector('#st2-semaine')&&!!document.querySelector('#st2-comptes')}),'période vide : « Rien sur… », deux boutons ; restent la semaine et les comptes');
await cap('vide_periode');
await p.evaluate(()=>{ST2.per='30j';st2Garder()});
const sauve=await p.evaluate(()=>JSON.stringify(getUserData()));
await p.evaluate(()=>{const d=getUserData();Object.values(d.accounts).forEach(a=>['challenge','funded'].forEach(ph=>{if(a[ph]&&a[ph].tv)a[ph].tv.trades=[]}));window._st2T=null;renderStats()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>/Tes trades n’ont pas encore parlé/.test(document.querySelector('#st2-trades').textContent)&&!document.querySelector('#st2-maniere,#st2-profil')&&document.querySelectorAll('#st2-trades .st2-tv-c').length===3),'séances sans trades : « Tes trades n’ont pas encore parlé », ni manière ni profil');
await cap('sans_trades','#st2-trades');
await p.evaluate(()=>{userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,accounts:{},accounting:{months:[],expenses:[],payouts:[]}}));renderStats()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!document.querySelector('#st2-vierge')&&!document.querySelector('#st2 .st2-barre')&&document.querySelectorAll('#st2 section').length===1&&document.querySelectorAll('#st2-vierge button').length===2),'compte neuf : la page vierge seule');
await cap('vide');
await p.evaluate(s=>{userDataCache=JSON.parse(s);window._st2T=null},sauve);

// 19. Propreté
ok(!natives.length,'aucune fenêtre native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.join(' | '):''));
await fin();
