// La Discipline qui se coche toute seule (outils/discipline/verif.js) : les règles qui se mesurent lues sur les trades du
// jour, avec leur preuve — la taille (une position, entrées ajoutées comprises), les horaires (fiche du compte, règles
// « Trader uniquement … »), le nombre de trades, la perte max du jour, à plat pendant les annonces, l'équation posée avant le
// premier trade, le journal rempli ; le mental à la main. Une journée seulement pré-remplie n'est pas un bilan ; « Le reste
// est respecté » ne coche pas ce que les trades disent pas tenu ; une case touchée est au trader (« Ta saisie ») ; un relevé
// qui arrive relit la journée (tvAppliquer) ; un jour d'avant la première lecture se lit sans rien écrire ; le Mode Trading
// montre la preuve en direct ; « Configurer » (Trades par séance, les annonces fortes, « Se cochent seules ») ; une journée
// dont toutes les règles se mesurent devient un bilan toute seule ; rien en mode Swing ; rien ne déborde, ni title ni natif.
//   node dscauto.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8446,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const mob=W<860;

// Les jours : aujourd'hui, hier, avant-hier ; les annonces fortes (hier 15:33, aujourd'hui 14:30, heure de Paris).
const D=await p.evaluate(()=>{const auj=todayISO(),dec=n=>{const d=new Date(auj+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
  const hier=dec(-1),ah=dec(-2);return {auj,hier,ah,ts1:sgUtc(hier,'15:33:00','Europe/Paris')*1000,ts2:sgUtc(auj,'14:30:00','Europe/Paris')*1000}});
await p.route(/\/api\/agenda/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:Date.now(),
  evts:[{id:'a1',pays:'USD',impact:'High',titre:'CPI m/m',ts:D.ts1},{id:'a2',pays:'USD',impact:'High',titre:'Non-Farm Payrolls',ts:D.ts2},{id:'a3',pays:'EUR',impact:'High',titre:'ECB Rate',ts:D.ts1}],
  faibles:[],sem:[{de:'2000-01-01',a:'2100-12-31'}]})}));
await p.evaluate(D=>{
  window.saveUserData=async d=>{userDataCache=d};
  try{NTF_AG.t=0;NTF_AG.evts=null;NTF_AG.charge=false}catch(_){}
  const hms=s=>[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(x=>String(x).padStart(2,'0')).join(':');
  const sec=h=>{const q=h.split(':').map(Number);return q[0]*3600+q[1]*60+(q[2]||0)};
  const tr=(id,date,t0,dur,qty,sens,brut)=>({id,sym:'MNQZ6',qty,sens,ent:21000,sor:21000+(sens==='L'?1:-1)*brut/(2*qty),brut,date,t0,t1:hms(sec(t0)+dur),sec:dur});
  const trades=[
    // hier : une entrée de 2 sortie en deux fois (une position), une entrée de 1 renforcée de 2 (3 contrats), un short à 17:05
    tr('b1-s1',D.hier,'15:31:10',110,1,'L',40),tr('b1-s2',D.hier,'15:31:10',170,1,'L',40),
    tr('b2-s3',D.hier,'15:50:00',300,1,'L',-60),tr('b3-s3',D.hier,'15:51:00',240,2,'L',-120),
    tr('s4-b4',D.hier,'17:05:00',60,1,'S',20),
    // aujourd'hui : trois positions propres (2 contrats au plus, dans la fenêtre)
    tr('b5-s5',D.auj,'15:31:00',300,2,'L',-25),tr('b6-s6',D.auj,'15:45:00',120,1,'L',40),tr('b7-s7',D.auj,'16:10:00',120,2,'L',30),
    // avant-hier (avant la première lecture) : 4 contrats
    tr('b8-s8',D.ah,'15:40:00',60,4,'L',80)];
  const j=(date,pl,score,notes)=>({date,pl,status:pl>0?'validated':pl<0?'failed':'zero',validated:pl>0,score,notes,sessions:[],plages:[]});
  const mk=(firm,disp,ph,x)=>Object.assign({propFirm:firm,size:50000,phase:ph,state:'active',displayName:disp,createdAt:'2026-09-01',challenge:{target:3000,days:[]},funded:{target:250,days:[]}},x||{});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
    accounts:{
      A:mk('Apex','Apex 50K','challenge',{dailyLoss:1000,challenge:{target:3000,days:[j(D.ah,80,0,''),j(D.hier,-90,7,'Plan suivi, une entrée de trop.'),j(D.auj,55,0,'')],tv:{trades}}}),
      B:mk('Topstep','Topstep 50K','challenge'),
      C:mk('Lucid Trading','Lucid 25K','funded',{funded:{target:250,days:[j(D.auj,-200,0,'')]}})},
    rituals:{[D.hier]:{v:5,posee:sgUtc(D.hier,'16:00:00','Europe/Paris')*1000,accs:[]},[D.auj]:{v:5,posee:sgUtc(D.auj,'09:00:00','Europe/Paris')*1000,accs:[]}},
    risk:{rules:[],regles:[
      {id:'g1',label:'Trader uniquement en session US (15:30 → 22:00)',desc:'',accounts:[],jours:[]},
      {id:'g2',label:'5 trades au maximum par séance',desc:'',accounts:[],jours:[]},
      {id:'g3',label:DSV_NEWS_LAB,desc:'',accounts:[],jours:[]},
      {id:'g4',label:'Daily loss limit non franchie',desc:'',accounts:[],jours:[]},
      {id:'g5',label:'Équation du risque remplie',desc:'',accounts:[],jours:[]},
      {id:'g6',label:'Journal de trading rempli',desc:'',accounts:[],jours:[]},
      {id:'g7',label:'Pas de revenge trading',desc:'',accounts:[],jours:[]},
      {id:'b1',label:'2 contrats au maximum',desc:'',accounts:['B'],jours:[]}],
      comptes:{A:{horaires:[{de:'15:30',a:'17:00'}],clip:2,parJour:{}}},days:{}}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  switchView('home');dscOuvrirJour(D.hier);
},D);
await p.waitForTimeout(3400);   // l'agenda arrive, la page se relit
const lignes=()=>p.evaluate(()=>{const o={};document.querySelectorAll('#dsc .dsc-it').forEach(b=>{const v=b.querySelector('.dsv-p');
  o[b.dataset.k]={on:b.classList.contains('on'),cls:v?v.className.replace('dsv-p','').trim():'',txt:v?v.innerText.replace(/\s+/g,' ').trim():'',tip:v?v.getAttribute('data-tip')||'':''}});return o});

// 1. Hier : chaque règle qui se mesure a sa preuve
let L=await lignes();
const voir=(k,cls,re,on,m)=>ok(L[k]&&L[k].cls===cls&&re.test(L[k].txt)&&L[k].on===on,m+' : '+JSON.stringify(L[k]||null));
voir('clip:A','ko',/^Pas tenue · 3 contrats à 15:51$/,false,'taille : la position renforcée (1 + 2) fait 3 contrats, la sortie en deux fois n’en fait qu’une');
voir('hor:A','ko',/^Pas tenue · un trade à 17:05, hors de 15:30 → 17:00$/,false,'horaires de la fiche : le short de 17:05');
voir('rule:g1','ok',/^Vérifiée · aucun trade concerné$/,true,'règle d’horaires pour tous : le compte qui a sa fenêtre n’y compte pas');
voir('rule:g2','ok',/^Vérifiée · 3 trades, 5 au plus$/,true,'nombre de trades : 5 lignes au carnet, 3 positions');
voir('rule:g3','ko',/^Pas tenue · position ouverte pendant CPI m\/m \(15:33\) : 15:31 → 15:34 sur Apex 50K$/,false,'annonces : une position ouverte pendant le CPI (l’annonce européenne ne compte pas)');
voir('rule:g4','ok',/^Vérifiée · au plus bas −\$1\d\d, perte max \$1,000$/,true,'perte max du jour : le pire point réalisé, frais déduits');
voir('rule:g5','ko',/^Pas tenue · posée à 16:00, après ton premier trade \(15:31\)$/,false,'équation : posée après le premier trade');
voir('rule:g6','ok',/^Vérifiée · 1 séance notée$/,true,'journal : la note sur 10 et les notes');
voir('rule:b1@B','ok',/^Vérifiée · pas de trade sur ce compte$/,true,'une règle d’un compte qui n’a pas tradé');
ok(L['rule:g7']&&!L['rule:g7'].cls&&!L['rule:g7'].on,'le mental reste à la main (pas de preuve)');
ok(/Ta plus grosse position : 3 contrats/.test(L['clip:A'].tip)===false&&/3 contrats à 15:51/.test(L['clip:A'].tip),'la bulle de la taille dit chaque dépassement : '+L['clip:A'].tip);
const s1=await p.evaluate(D=>{const R=riskData(),d=R.days[D.hier],q=s=>document.querySelector(s);
  return {depuis:R.verifDepuis,auto:Object.keys(d.auto||{}).sort().join(','),man:Object.keys(d.man||{}).length,verdict:d.verdict||'',
    pill:q('#dsc .dsc-s-c .dsc-v').textContent,sous:q('#dsc .dsc-liste .dsc-sr').textContent,res:(q('#dsc .dsv-res')||{}).textContent||'',
    tout:(q('#dsc-tout')||{}).textContent||'',sc:q('#dsc .dsc-sc').innerText.replace(/\s+/g,' '),tenu:dscTenu(dscScoreDe(D.hier))}},D);
ok(s1.depuis===D.hier,'la lecture vaut à partir d’hier (verifDepuis) : '+s1.depuis);
ok(s1.auto==='clip:A,hor:A,rule:b1@B,rule:g1,rule:g2,rule:g3,rule:g4,rule:g5,rule:g6'&&!s1.man,'les cases lues sont celles de la lecture (auto), aucune n’est au trader : '+s1.auto);
ok(!s1.tenu&&!s1.verdict&&s1.pill==='Pas de bilan','une journée seulement pré-remplie n’est pas un bilan : '+s1.pill);
ok(/^Tes trades ont coché 5 règles · le reste attend ton bilan$/.test(s1.sous),'la checklist le dit : '+s1.sous);
ok(s1.res.trim()==='9 vérifiées par tes trades','la pastille : '+s1.res);
ok(s1.tout.trim()==='Le reste est respecté','« Le reste est respecté » (des règles sont pas tenues) : '+s1.tout);
ok(/^5 \/ 10/.test(s1.sc),'le score suit les cases lues : '+s1.sc);

// 2. « Le reste est respecté » ne coche pas ce que les trades disent pas tenu ; la journée devient un bilan
await p.click('#dsc-tout');await p.waitForTimeout(500);
L=await lignes();
const s2=await p.evaluate(D=>{const d=riskData().days[D.hier];return {man:Object.keys(d.man||{}).join(','),verdict:d.verdict,pill:document.querySelector('#dsc .dsc-s-c .dsc-v').textContent,tout:!!document.querySelector('#dsc-tout')}},D);
ok(L['rule:g7'].on&&!L['clip:A'].on&&!L['rule:g3'].on&&!L['rule:g5'].on,'le mental se coche, pas les règles pas tenues');
ok(s2.man==='rule:g7'&&s2.verdict==='partial'&&s2.pill==='Partiel'&&!s2.tout,'un bilan : 6 sur 10, « Partiel », plus rien à cocher d’un geste : '+JSON.stringify(s2));

// 3. Une case lue que le trader touche est la sienne : « Ta saisie · Minotor lit : … », la lecture ne la change plus
await p.click('#dsc .dsc-it[data-k="clip:A"]');await p.waitForTimeout(400);
await p.evaluate(()=>dscRendre());await p.waitForTimeout(200);
L=await lignes();
ok(L['clip:A'].on&&L['clip:A'].cls==='man'&&/^Ta saisie · Minotor lit : pas tenue · 3 contrats à 15:51$/.test(L['clip:A'].txt),'ta saisie, et ce que disent tes trades : '+L['clip:A'].txt);
ok(await p.evaluate(D=>!!riskData().days[D.hier].man['clip:A'],D),'la case est au trader (man)');

// 4. Aujourd'hui : en cours, une séance saisie sans relevé (Lucid) ne se lit pas, le journal attend ce soir
await p.evaluate(D=>dscOuvrirJour(D.auj),D);await p.waitForTimeout(700);
L=await lignes();
voir('clip:A','ok',/^Vérifiée · 3 trades, 2 contrats au plus$/,true,'aujourd’hui : la taille');
voir('hor:A','ok',/^Vérifiée · 3 trades, de 15:31 à 16:10$/,true,'aujourd’hui : la fenêtre');
voir('rule:g2','na',/^À cocher toi-même · séance saisie sans relevé · Lucid 25K$/,false,'une séance sans relevé ne se lit pas : la règle générale reste à cocher');
voir('rule:g4','ok',/^Vérifiée · au plus bas −\$2\d, perte max \$1,000$/,true,'perte max : le compte sans perte max ne compte pas');
voir('rule:g5','ok',/^Vérifiée · posée à 09:00, avant ton premier trade \(15:31\)$/,true,'équation posée avant le premier trade');
voir('rule:g6','att',/^À faire ce soir · 2 séances à compléter$/,false,'le journal attend ce soir (ni « pas tenue » ni cochée)');
voir('rule:g3','na',/^À cocher toi-même/,false,'annonces : la séance sans relevé');
ok(/la séance n’est peut-être pas finie/.test(L['clip:A'].tip),'aujourd’hui, la bulle dit que la séance continue : '+L['clip:A'].tip);
const nav0=await p.evaluate(()=>document.getElementById('nav-risk').textContent);

// 5. Un trade arrive (relevé, synchro Tradovate : tvAppliquer) : la journée se relit toute seule
await p.evaluate(async D=>{const a=getUserData().accounts.A;a.challenge.tv.trades.push({id:'b9-s9',sym:'MNQZ6',qty:3,sens:'L',ent:21000,sor:21002,brut:12,date:D.auj,t0:'16:30:00',t1:'16:31:00',sec:60});
  await tvAppliquer(true,tvCtxDe('A','challenge'))},D);
await p.waitForTimeout(700);
L=await lignes();
voir('clip:A','ko',/^Pas tenue · 3 contrats à 16:30$/,false,'le trade de 3 contrats décoche la taille, tout seul');
const nav1=await p.evaluate(()=>document.getElementById('nav-risk').textContent);
ok(nav0!==nav1,'le compteur du menu suit : '+nav0+' → '+nav1);

// 6. Le Mode Trading : la preuve en direct dans « Ta discipline »
const mt=await p.evaluate(async()=>{mtOuvrir();await new Promise(r=>setTimeout(r,1500));
  const t=[...document.querySelectorAll('#mt .dsv-mt')].map(e=>e.textContent);try{mtFermer()}catch(_){}return t});
ok(mt.some(t=>/^Vérifiée · /.test(t))&&mt.some(t=>/^Pas tenue · 3 contrats à 16:30/.test(t)),'le Mode Trading montre ce que disent tes trades : '+mt.slice(0,3).join(' | '));
await p.waitForTimeout(400);

// 7. Avant la première lecture : lu, rien d'écrit
await p.evaluate(D=>{switchView('risk');dscOuvrirJour(D.ah)},D);await p.waitForTimeout(700);
L=await lignes();
const ah=await p.evaluate(D=>{const d=riskData().days[D.ah];return d?Object.keys(d.checks||{}).length+'|'+Object.keys(d.auto||{}).length:'aucun'},D);
ok(L['clip:A'].cls==='lu ko'&&/^D’après tes trades : pas tenue · 4 contrats à 15:40$/.test(L['clip:A'].txt)&&!L['clip:A'].on,'avant-hier : la lecture seule : '+L['clip:A'].txt);
ok(ah==='aucun','avant-hier : rien d’écrit ('+ah+')');

// 8. Rien en mode Swing
const sw=await p.evaluate(D=>{const m=window.jdMode;window.jdMode=()=>'swing';dscOuvrirJour(D.hier);const n=document.querySelectorAll('#dsc .dsv-p').length;window.jdMode=m;dscRendre();return n},D);
ok(sw===0,'en mode Swing, aucune lecture ('+sw+')');

// 9. Le style et les règles de la maison
await p.evaluate(D=>dscOuvrirJour(D.hier),D);await p.waitForTimeout(500);
const st=await p.evaluate(()=>{const c=s=>{const e=document.querySelector(s);return e?getComputedStyle(e).color:''};
  return {ko:c('#dsc .dsv-p.ko .dsv-i'),koB:c('#dsc .dsv-p.ko b'),okI:c('#dsc .dsv-p.ok .dsv-i'),okB:c('#dsc .dsv-p.ok b'),
    title:document.querySelectorAll('#dsc [title]').length,natif:document.querySelectorAll('#dsc select,#dsc input[type=checkbox]').length,
    deb:document.documentElement.scrollWidth>innerWidth+1,
    sort:[...document.querySelectorAll('#dsc .dsv-p')].filter(e=>{const r=e.getBoundingClientRect(),q=e.closest('.dsc-it').getBoundingClientRect();return r.right>q.right+1||r.left<q.left-1}).length}});
ok(st.ko==='rgb(255, 69, 58)'&&st.koB==='rgb(255, 69, 58)'&&st.okI==='rgb(48, 209, 88)'&&!/48, 209, 88/.test(st.okB),'les couleurs d’Apple : rouge pour pas tenue, le symbole vert pour tenue, le mot en gris : '+JSON.stringify(st));
ok(!st.title&&!st.natif,'ni title ni élément natif');
ok(!st.deb&&!st.sort,'rien ne déborde (la preuve reste dans sa ligne)');
await p.screenshot({path:S+'shots/dscauto-'+W+'.png',fullPage:false});
await p.evaluate(()=>{const e=document.querySelector('#dsc .dsc-liste');if(e)e.scrollIntoView({block:'start'})});await p.waitForTimeout(500);
await p.screenshot({path:S+'shots/dscauto-liste-'+W+'.png',fullPage:false});

// 10. « Configurer » : Trades par séance, les annonces fortes, « Se cochent seules »
await p.evaluate(()=>dscCfgOuvrir('tous',null,'biblio'));await p.waitForTimeout(600);
const cf=await p.evaluate(()=>{const qa=s=>[...document.querySelectorAll(s)];
  return {cats:qa('#dsc-cfg .dsc-bc>.cpa-lab').map(e=>e.childNodes[1].textContent.trim()+(e.querySelector('.dsv-auto')?'*':'')),
    news:(qa('#dsc-cfg .dsc-b').find(b=>/Les annonces fortes/.test(b.innerText))||{}).innerText||'',
    nbt:(document.querySelector('#dsc-nbt')||{}).innerText||'',v:(document.querySelector('#dsc-nbt input')||{}).value}});
ok(cf.cats.join(',')==='Routine*,Horaires*,Clip size*,Trades par séance*,Mental','les familles qui se cochent seules (pas le mental) : '+cf.cats.join(', '));
ok(/Ajoutée/.test(cf.news)&&/±2 min/.test(cf.news),'la règle des annonces fortes, déjà ajoutée : '+cf.news.replace(/\s+/g,' '));
ok(cf.v==='5'&&/5 trades au maximum par séance/.test(cf.nbt)&&/Réglé/.test(cf.nbt)&&/séance type : 3 trades/.test(cf.nbt)&&/plus chargée : 4 trades/.test(cf.nbt),'Trades par séance : la règle en vigueur et tes séances : '+cf.nbt.replace(/\s+/g,' ').slice(0,200));
await p.evaluate(()=>{dscCfgNbtPas(1)});await p.waitForTimeout(150);
await p.evaluate(()=>{dscCfgNbtAppliquer()});await p.waitForTimeout(200);
const cf2=await p.evaluate(()=>{const r=DSC.cfg.B.regles.filter(x=>/trades au maximum par séance/.test(x.label));return r.map(x=>x.id+':'+x.label).join('|')});
ok(cf2==='g2:6 trades au maximum par séance','+ puis « Mettre à jour » : la même règle, mise à jour : '+cf2);
await p.screenshot({path:S+'shots/dscauto-cfg-'+W+'.png',fullPage:false});
await p.evaluate(()=>dscCfgFermer(true));await p.waitForTimeout(300);

// 11. Une journée dont toutes les règles se mesurent devient un bilan toute seule (parfait, ou pas tenu)
const auto=await p.evaluate(D=>{
  const R=riskData();R.regles=[];R.comptes={A:{horaires:[{de:'15:30',a:'17:00'}],clip:3,parJour:{}}};delete R.days[D.hier];
  dsvAppliquer(D.hier);const s=dscScoreDe(D.hier);
  const r1={tenu:dscTenu(s),parfait:dscParfait(s),pct:s.pct,verdict:R.days[D.hier].verdict};
  R.comptes.A.clip=2;dsvAppliquer(D.hier);const s2=dscScoreDe(D.hier);
  return {r1,r2:{tenu:dscTenu(s2),parfait:dscParfait(s2),pct:s2.pct,verdict:R.days[D.hier].verdict,etat:dscEtat(s2)}}},D);
ok(auto.r1.tenu&&auto.r1.parfait===false&&auto.r1.pct===50&&auto.r1.verdict==='ko','toutes lues (taille tenue, horaires pas tenus) : un bilan à 50 % : '+JSON.stringify(auto.r1));
ok(auto.r2.tenu&&auto.r2.pct===0&&auto.r2.verdict==='ko'&&auto.r2.etat==='ko','toutes pas tenues : un bilan « non tenu », sans un geste : '+JSON.stringify(auto.r2));
const auto2=await p.evaluate(D=>{const R=riskData();R.comptes.A={horaires:[{de:'15:00',a:'18:00'}],clip:3,parJour:{}};delete R.days[D.hier];
  dsvAppliquer(D.hier);const s=dscScoreDe(D.hier);return {tenu:dscTenu(s),parfait:dscParfait(s),verdict:R.days[D.hier].verdict}},D);
ok(auto2.tenu&&auto2.parfait&&auto2.verdict==='ok','toutes tenues : un jour parfait, sans un geste : '+JSON.stringify(auto2));

ok(!natives,'aucune fenêtre native');
console.log(errs.length?errs.join('\n'):'NO ERRORS');
if(errs.length)process.exitCode=1;
await fin();
