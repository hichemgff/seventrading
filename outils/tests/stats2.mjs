// Statistiques « le cockpit » (outils/stats/) : période et période jumelle, dédoublonnage
// des comptes linkés, heure de Paris, coach et Discipline, états vides, rien qui déborde.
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
const ordre=['st2-verdict','st2-coach','st2-courbe','st2-edge','st2-semaine','st2-horaires','st2-maniere','st2-profil','st2-trades','st2-comptes'];
ok(JSON.stringify(secs)===JSON.stringify(ordre),'sections dans l’ordre : '+secs.join(', '));
ok(await p.evaluate(()=>document.querySelectorAll('#st2 .st2-nav button').length===document.querySelectorAll('#st2>section').length),'le sommaire a une pastille par section');
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2 section')].every(s=>{const t=document.getElementById(s.getAttribute('aria-labelledby'));return t&&t.tagName==='H2'})&&document.querySelectorAll('#view-stats h1').length===1),'chaque section a son h2 (aria-labelledby), un seul h1');
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2 .a2-rail')].every(r=>r.getAttribute('role')==='tablist'&&[...r.querySelectorAll('[role=tab]')].every(b=>b.hasAttribute('aria-selected')))),'rails en tablist / tab avec aria-selected');
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2 [data-st]')].every(e=>e.tabIndex>=0&&!e.hasAttribute('data-tip'))),'tout élément à bulle est focusable, jamais data-tip et data-st ensemble');

// 3. La période
ok(await p.evaluate(()=>(document.querySelector('.st2-barre .a2-rail .on')||{}).textContent==='30 jours'),'période par défaut : 30 jours');
await cap('verdict','#st2-verdict');
const cov30=await p.evaluate(()=>document.querySelector('#st2-verdict .st2-cov').textContent);
await p.click('.st2-barre [data-per="tout"]');await p.waitForTimeout(1500);
const tt=await p.evaluate(()=>{const b=document.querySelector('#st2-verdict .st2-cf-c b');const S=statsCalc();const auj=todayISO();
  return {v:+b.dataset.v,s:Object.keys(S.parJour).filter(k=>k<=auj).reduce((a,k)=>a+S.parJour[k].net,0),per:JSON.parse(localStorage['jd-st2']).per}});
ok(Math.abs(tt.v-tt.s)<0.01&&tt.per==='tout','Depuis le début : cœur '+tt.v+' = Σ parJour '+tt.s.toFixed(2)+', per gardé « tout »');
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
ok(ddl>=3,'deltas du verdict contre la période d’avant ('+ddl+')');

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
const zone=await p.evaluate(()=>{const z=document.querySelector('#st2-verdict .st2-trt .zo');z.scrollIntoView({block:'center'});return 1});
await p.waitForTimeout(250);
const bz=await p.evaluate(()=>{const z=document.querySelector('#st2-verdict .st2-trt .zo').getBoundingClientRect();return {x:z.left+z.width/2,y:z.top+z.height/2}});
await p.mouse.move(bz.x,bz.y);await p.waitForTimeout(150);
ok(await p.evaluate(()=>{const t=document.querySelector('body>.a2-tt.on');return !!t&&/\$/.test(t.textContent)}),'bulle d’un trait du cadran (montant)');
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
const s0=await p.evaluate(()=>{document.getElementById('st2-courbe').dataset.x='1';return document.querySelector('#st2-semaine .a2-h').textContent});
await p.click('#st2-semaine [aria-label="Semaine précédente"]');await p.waitForTimeout(250);
const s1=await p.evaluate(()=>({h:document.querySelector('#st2-semaine .a2-h').textContent,x:document.getElementById('st2-courbe').dataset.x,nav:document.querySelectorAll('#st2 .st2-nav button').length,
  f:document.activeElement&&document.activeElement.getAttribute('aria-label')}));
ok(s1.h!==s0&&s1.x==='1'&&s1.nav===10,'semaine précédente : l’en-tête change, la courbe n’est pas redessinée');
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
// barres à l'échelle (3 px au moins), arrondies loin du zéro, liseré d'or (meilleure) et rouge (pire).
const dg=await p.evaluate(()=>{
  const out={};
  ['#st2-horaires .st2-ho-gr','#st2-horaires .st2-jw-gr','#st2-semaine .st2-se-gr'].forEach(sel=>{
    const g=document.querySelector(sel);if(!g){out[sel]=null;return}
    const z=g.querySelector('.st2-dg-0'), zr=z&&z.getBoundingClientRect();
    const ys=[...g.querySelectorAll('.st2-dg-y span')].map(e=>e.textContent);
    const bars=[...g.querySelectorAll('.st2-dg-c>i.p,.st2-dg-c>i.n')];
    const petites=bars.filter(b=>b.getBoundingClientRect().height<2.9).length;
    const arr=bars.every(b=>{const c=getComputedStyle(b),p=b.classList.contains('p');
      const loin=parseFloat(p?c.borderTopLeftRadius:c.borderBottomLeftRadius), pres=parseFloat(p?c.borderBottomLeftRadius:c.borderTopLeftRadius);return loin>=5&&pres<=1.5});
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
ok(H1&&(H1.pos?/solid/.test(H1.top)&&/(255, 255, 255|243, 220, 138)/.test(H1.top):!H1.top)&&(H1.neg?H1.pire==='solid':!H1.pire),'horloge : liseré blanc sur la meilleure tranche (s’il y en a une), rouge sur la pire');
ok(J1&&J1.zero&&J1.ys.includes('$0')&&!J1.petites&&J1.arr&&J1.cale,'jours de la semaine : même langage (zéro, graduations, barres)');
ok(S1&&S1.zero&&S1.arr&&S1.cale,'rapport de la semaine : même langage');
const ma=await p.evaluate(()=>[...document.querySelectorAll('#st2-maniere .st2-mp h3')].map(h=>h.textContent));
ok(['Long ou short','Par instrument','Combien de temps tu tiens','Le rang du trade dans la séance','Après une perte','Quand tu tiens tes règles'].every(t=>ma.includes(t)),'Ta manière : '+ma.join(' · '));
const pr=await p.evaluate(()=>({pts:document.querySelectorAll('#st2-profil .st2-rd-s').length,rx:document.querySelectorAll('#st2-profil .st2-rx').length,note:(document.querySelector('#st2-profil .a2-taux')||{}).textContent,
  sig:document.querySelectorAll('#st2-profil .st2-pt').length,hal:document.querySelectorAll('#st2-profil .st2-hal').length}));
ok(pr.pts===6&&pr.rx===6&&/Note \d+\/100/.test(pr.note)&&pr.sig===4&&pr.hal===6,'profil : radar à 6 sommets, '+pr.note.trim()+', signature (4 pastilles, 6 haltères)');
await cap('profil','#st2-profil');
ok(await p.evaluate(()=>document.querySelectorAll('#st2-trades .st2-k9>div').length===9&&!!document.querySelector('#st2-trades .st2-cas')),'synthèse : cascade et 9 tuiles');
await cap('trades','#st2-trades');

// 12. Les comptes
const cp=await p.evaluate(()=>({r:[...document.querySelectorAll('#st2-comptes .st2-ring .st2-ring-l')].map(e=>e.textContent),pf:document.querySelectorAll('#st2-comptes .st2-pf-r').length}));
ok(cp.r.length===3&&/Challenge/.test(cp.r[0])&&/Financé/.test(cp.r[1])&&/Live/.test(cp.r[2]),'3 anneaux : '+cp.r.join(' · '));
ok(cp.pf>=3,'une ligne par prop firm ('+cp.pf+')');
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
    // Le cœur du cadran reste dans le disque libre (sous l'arc de réussite et son cran d'or).
    const cf=h.querySelector('#st2-verdict .st2-cf-svg');let pire=0;
    if(cf){const R=cf.getBoundingClientRect(),k=R.width/360,cx=R.left+R.width/2,cy=R.top+R.height/2;
      h.querySelectorAll('#st2-verdict .st2-cf-c>*').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;
        [[r.left,r.top],[r.right,r.top],[r.left,r.bottom],[r.right,r.bottom]].forEach(([x,y])=>{const dx=(x-cx)/k,dy=(y-cy)/k,d=Math.hypot(dx,dy),a=Math.abs(Math.atan2(dx,-dy)*180/Math.PI);
          if(a<=152&&d>89)pire=Math.max(pire,d-89)})})}
    // Rien de coupé par des points de suspension ou une coupe à deux lignes.
    const coupes=[...h.querySelectorAll('*')].filter(e=>{if(e.closest('.st2-nav,.a2-rail,[data-st2-rail],svg'))return false;const c=getComputedStyle(e);if(!e.clientWidth)return false;
      return (c.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1)||(c.webkitLineClamp!=='none'&&c.webkitLineClamp&&e.scrollHeight>e.clientHeight+2)}).map(e=>e.textContent.trim().slice(0,40));
    out.push({per,faute,pire:Math.round(pire*10)/10,coupes});
  }
  st2Per('30j');return out;
});
await p.waitForTimeout(1500);
lisible.forEach(o=>{
  ok(!o.faute.length,'français ('+o.per+')'+(o.faute.length?' : '+o.faute.slice(0,4).join(' | '):''));
  ok(o.pire===0,'cœur du cadran dans le disque libre ('+o.per+')'+(o.pire?' : dépasse de '+o.pire+' unités':''));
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

// 21. La flèche suit le sens de l'écart : ▲ turquoise = mieux et plus haut, ▼ rouge = moins et plus bas (pire descente comprise).
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2-verdict .st2-k i.st2-up')].every(i=>/^▲/.test(i.textContent))&&[...document.querySelectorAll('#st2-verdict .st2-k i.st2-dn')].every(i=>/^▼/.test(i.textContent))),'verdict : ▲ va avec le turquoise, ▼ avec le rouge');

// 22. La mémoire des trades : des frais corrigés (même longueur) ou un compte renommé se voient tout de suite.
const mem=await p.evaluate(()=>{const d=getUserData(),a=d.accounts['ST-A-C'],tv=a.challenge.tv;const iso=tv.trades[0].date;
  tv.fraisJour=tv.fraisJour||{};tv.fraisJour[iso]=12.5;window._st2T=null;let D=st2Donnees(getUserData());const f0=D.R.frais;
  tv.fraisJour[iso]=48.3;D=st2Donnees(getUserData());const f1=D.R.frais;
  a.displayName='Apex Renommé';D=st2Donnees(getUserData());const nom=D.T.filter(t=>t.cle==='ST-A-C').every(t=>t.nom==='Apex Renommé');
  delete tv.fraisJour[iso];a.displayName='Apex 50K';window._st2T=null;renderStats();return {f0,f1,nom}});
ok(Math.abs((mem.f1-mem.f0)-(48.3-12.5))<0.01&&mem.nom,'mémoire des trades : frais corrigés ('+mem.f0.toFixed(2)+' → '+mem.f1.toFixed(2)+'), nom du compte à jour');

// 23. Double clic sur « Ajouter à ma Discipline » : une seule fenêtre, une seule règle.
const dbl=await p.evaluate(async()=>{if(!ST2.cts)st2CtsBascule();const b=[...document.querySelectorAll('#st2-coach .st2-or')].find(x=>!x.disabled);if(!b)return null;
  const i=+b.getAttribute('onclick').match(/\((\d+)/)[1], lab=window._st2D.cts.tous[i].regle;b.click();b.click();await new Promise(r=>setTimeout(r,400));
  const n=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.trim()==='Ajouter').length;
  [...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.trim()==='Ajouter').forEach(x=>x.click());await new Promise(r=>setTimeout(r,500));
  [...document.querySelectorAll('button')].filter(x=>x.offsetParent&&/Compris/.test(x.textContent)).forEach(x=>x.click());await new Promise(r=>setTimeout(r,300));
  return {n,lab,c:(getUserData().risk.regles||[]).filter(r=>r.label===lab).length}});
await p.evaluate(()=>{if(ST2.cts)st2CtsBascule()});
ok(!!dbl&&dbl.n===1&&dbl.c===1,'double clic : '+(dbl?dbl.n+' fenêtre, « '+dbl.lab+' » ajoutée '+dbl.c+' fois':'aucun bouton à tester'));

// 24. Mouvement réduit : les tracés sont là d'emblée (pas de trait caché le temps d'une animation).
const calme=await p.evaluate(async()=>{document.documentElement.classList.add('v2-calme');st2Per('3m');await new Promise(r=>setTimeout(r,200));
  const v=document.querySelector('#st2-verdict .st2-trt .v'), l=document.querySelector('#st2 .st2-co-l');
  const r={cls:document.getElementById('st2').className,v:v?getComputedStyle(v).strokeDashoffset:'',l:l?getComputedStyle(l).strokeDasharray:''};
  document.documentElement.classList.remove('v2-calme');return r});
ok(!/st2-entree|st2-trace/.test(calme.cls)&&(calme.v===''||calme.v==='0px')&&(calme.l===''||calme.l==='none'),'mouvement réduit : traits du cadran et courbe visibles tout de suite ('+calme.v+', '+calme.l+')');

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
  const z=document.querySelector('#st2-verdict .st2-trt .zo[data-kal]');if(!z)return null;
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
await p.evaluate(()=>document.querySelector('#st2 .st2-nav [data-aller="st2-edge"]').click());await p.waitForTimeout(1200);
const anc=await p.evaluate(()=>{const s=document.getElementById('st2-edge').getBoundingClientRect(),b=document.querySelector('.st2-barre').getBoundingClientRect();return {s:s.top,b:b.bottom}});
ok(anc.s>=anc.b+12&&anc.s<=anc.b+60,'ancre : la section s’arrête sous la barre ('+Math.round(anc.s)+' px, barre jusqu’à '+Math.round(anc.b)+' px)');

// 16. Rien ne déborde
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(200);
const deb=await p.evaluate(()=>[...document.querySelectorAll('#st2 *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&!e.closest('.st2-nav,.a2-rail,[data-st2-rail]')})
  .map(e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)+' '+Math.round(e.getBoundingClientRect().right)).slice(0,8));
ok(!deb.length,'rien ne déborde à '+W+' px'+(deb.length?' : '+deb.join(' ; '):''));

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
ok(await p.evaluate(()=>/Tes trades n’ont pas encore parlé/.test(document.querySelector('#st2-trades').textContent)&&!document.querySelector('#st2-maniere,#st2-profil')&&document.querySelectorAll('#st2-trades .st2-tv-c').length===4),'séances sans trades : « Tes trades n’ont pas encore parlé », ni manière ni profil');
await cap('sans_trades','#st2-trades');
await p.evaluate(()=>{userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,accounts:{},accounting:{months:[],expenses:[],payouts:[]}}));renderStats()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!document.querySelector('#st2-vierge')&&!document.querySelector('#st2 .st2-barre')&&document.querySelectorAll('#st2 section').length===1&&document.querySelectorAll('#st2-vierge button').length===2),'compte neuf : la page vierge seule');
await cap('vide');
await p.evaluate(s=>{userDataCache=JSON.parse(s);window._st2T=null},sauve);

// 19. Propreté
ok(!natives.length,'aucune fenêtre native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.join(' | '):''));
await fin();
