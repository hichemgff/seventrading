// Les objectifs en mode Swing (outils/swing/sw-obj.js, 18 octobre 2026), sur le trader de démonstration (SW_DONNEES +
// SW_PLUS, le vendredi 16 octobre 2026 à 15:20 de Paris) et trois positions de plus (une sans stop, une au stop posé plus
// tard, une au stop posé à l'entrée), les plans de trois semaines. Chaque mesure du swing est recalculée à part, ici, sur les
// positions elles-mêmes : le gain (et sa portée d'une prop firm), le R, les positions clôturées, la réussite, le stop à
// l'entrée, le plan de la semaine posé, le risque par position (en part du drawdown restant de son compte ce jour-là), les
// week-ends exposés, les positions en même temps ; leurs états (à la cible pour une part ou un plus haut, au rythme pour une
// somme), les cartes (les cases du swing, « Jour N sur M ») ; le filtre par mode (la page, l'historique, « Configurer », la
// pastille du menu, l'accueil du Scalping) ; la bibliothèque du swing ; un objectif créé en Swing porte mode:'swing' (en
// Scalping, non) ; « Configurer » au clavier ; les suggestions d'une période vide ; « Reprendre » ; rien de natif, aucun
// title, aucun conseil, rien qui déborde.
//   node swobj.mjs [1440 900]      (et 390 844, 360 740)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8581,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=async(n,full)=>p.screenshot({path:S+'shots/swo_'+n+'_'+W+'.png',fullPage:!!full});
const pause=async(ms=260)=>{await p.waitForTimeout(ms)};
const finir=()=>p.evaluate(()=>{document.querySelectorAll('.obj-pl').forEach(e=>e.classList.add('vu','fini'));document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})});
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
await p.evaluate(()=>{
  const d=getUserData(), P=d.swing.positions, ms=(iso,hm)=>Date.parse(iso+'T'+hm+':00+02:00');
  // Trois positions de plus, encore ouvertes : sans stop ; au stop posé plus tard (15:30, la position est de 11:00) ; au stop
  // posé à l'entrée (puis déplacé le lendemain).
  P.push({id:'q1',sym:'MNQ',sens:'long',qty:1,comptes:['TRD-1-F'],entree:29500,date:'2026-10-13',heure:'10:00',cibles:[],stops:[]},
    {id:'q2',sym:'MES',sens:'short',qty:1,comptes:['TOP-1-C'],entree:7790,date:'2026-10-13',heure:'11:00',cree:ms('2026-10-13','11:00'),stop:7840,stop0:7840,stops:[{t:'2026-10-13 15:30',v:7840}],cibles:[]},
    {id:'q3',sym:'MGC',sens:'long',qty:1,comptes:['TPT-1-F'],entree:4150,date:'2026-10-14',heure:'09:15',cree:ms('2026-10-14','09:15'),stop:4120,stop0:4100,stops:[{t:'2026-10-14 09:15',v:4100},{t:'2026-10-15 10:00',v:4120}],cibles:[4300]});
  // Les plans : S40 (posé le 28 septembre), S41 (le 5 octobre), S42 (le 12) ; un plan sans feu ne compte pas.
  Object.assign(d.swing.plans,{'2026-S40':{feu:'vert',s:8.1,posee:'08:40',jour:'2026-09-28',forme:2},'2026-S41':{feu:'vert',s:8.4,posee:'09:05',jour:'2026-10-05',forme:2},
    '2026-S42':{feu:'ambre',s:6.2,posee:'09:12',jour:'2026-10-12',forme:1},'2026-S39':{forme:1}});
  const lun='2026-10-12', av='2026-10-05', mo='2026-10', apex=firmGroupOf('Apex');
  const g=(id,period,key,label,source,dir,target,o)=>Object.assign({id,period,periodKey:key,label,source,firm:'',size:0,dir,target,current:0,log:{},mode:'swing'},o||{});
  d.goals=[
    g('s1','week',lun,'Gain de la semaine','sw-gain','up',1500),g('s1f','week',lun,'Gain chez Apex','sw-gain','up',1000,{firm:apex}),
    g('s2','week',lun,'Stop à l’entrée','sw-stop','up',100),g('s3','week',lun,'Week-ends exposés','sw-we','down',1),
    g('s4','week',lun,'Positions en même temps','sw-simul','down',3),g('s10','week',lun,'Plan posé','sw-plan','up',1),g('s13','week',lun,'Risque par position','sw-risque','down',20),
    g('s5','month',mo,'R du mois','sw-r','up',4),g('s6','month',mo,'Réussite','sw-reussite','up',60),g('s7','month',mo,'Positions clôturées','sw-nb','up',6),
    g('s8','month',mo,'Risque par position','sw-risque','down',20),g('s9','month',mo,'Plan de la semaine','sw-plan','up',4),g('s11','month',mo,'Gain du mois','sw-gain','up',3000),
    g('s12','month',mo,'Week-ends du mois','sw-we','down',3),
    g('sp1','week',av,'Gain de la semaine','sw-gain','up',500),g('sp2','week',av,'Risque par position','sw-risque','down',20),g('sp3','week',av,'R de la semaine','sw-r','up',1),
    {id:'c1',period:'week',periodKey:lun,label:'Payouts de la semaine',source:'payout',firm:'',size:0,dir:'up',target:1500,current:0,log:{}},
    {id:'c2',period:'month',periodKey:mo,label:'Net du mois',source:'net',firm:'',size:0,dir:'up',target:2000,current:0,log:{}},
    {id:'cp1',period:'week',periodKey:av,label:'Dépenses de la semaine',source:'expense',firm:'',size:0,dir:'down',target:200,current:0,log:{}}];
  // Le modèle du test, écrit à part.
  const r2=v=>Math.round(v*100)/100, PV={MNQ:2,MES:5,MGC:10};
  const plus=(iso,n)=>{const x=new Date(iso+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
  const wd=iso=>new Date(iso+'T12:00:00Z').getUTCDay();
  const paris=(iso,hm)=>Date.parse(iso+'T'+hm+':00'+(iso>='2026-03-29'&&iso<'2026-10-25'?'+02:00':'+01:00'));
  const O=window.__o={r2,plus,
    // Le texte final d'un chiffre qui compte à l'arrivée (objCompter le garde dans _objFin).
    fin:b=>b?(b._objFin!=null?b._objFin:b.textContent):'',
    jours(per,key){const L=[];if(per==='week'){for(let i=0;i<5;i++)L.push(plus(key,i))}else{for(let j=1;j<=31;j++){const x=key+'-'+String(j).padStart(2,'0');if(x.slice(0,7)!==key||isNaN(Date.parse(x)))continue;if(wd(x)>=1&&wd(x)<=5)L.push(x)}}return L},
    // Le jour de la période où tombe une date : le week-end revient au vendredi (au lundi d'après, si ce vendredi est d'un autre mois).
    home(per,iso){const w=wd(iso);if(w>=1&&w<=5)return iso;const v=plus(iso,w===6?-1:-2);if(per==='week'||v.slice(0,7)===iso.slice(0,7))return v;return plus(iso,w===6?2:1)},
    dans(g,iso){return O.jours(g.period,g.periodKey).includes(O.home(g.period,iso))},
    nets(p){const A=getUserData().accounts,dir=p.sens==='short'?-1:1,fut=PV[p.sym]!=null,pv=fut?PV[p.sym]:+p.pv,q=+p.qty||1;
      const brut=r2((+p.ferme.prix-p.entree)*dir*pv*q), ks=(p.comptes||[]).filter(k=>A[k]);
      if(!ks.length)return [{k:null,net:brut}];
      return ks.map(k=>({k,net:r2(brut-(fut?r2(tvTauxB(tvBaremeDe(A[k]),{sym:p.sym},TV_FRAIS_DEFAUT)*q):0))}))},
    R(p){const s0=p.stop0!=null?+p.stop0:+p.stop,r=Math.abs(p.entree-s0);return r?(+p.ferme.prix-p.entree)*(p.sens==='short'?-1:1)/r:null},
    pos(){return getUserData().swing.positions.filter(p=>p&&/^\d{4}-\d{2}-\d{2}$/.test(p.date||''))},
    // Les positions clôturées de la période dans la portée (une firme : la part de ses comptes).
    fermees(g){const A=getUserData().accounts;return O.pos().filter(p=>p.ferme&&O.dans(g,p.ferme.date)).map(p=>{
      let L=O.nets(p);if(g.firm){L=L.filter(x=>x.k&&firmGroupOf(A[x.k].propFirm)===g.firm);if(!L.length)return null}
      return {p,net:r2(L.reduce((s,x)=>s+x.net,0)),R:O.R(p)}}).filter(Boolean)},
    // Le stop dès l'entrée : un stop de départ, sauf q2 (son stop a été posé quatre heures après l'entrée).
    stopEntree:p=>p.stop0!=null&&p.id!=='q2',
    room(a,iso){const ph=(a.phase||'challenge')==='funded'?'funded':'challenge',c=JSON.parse(JSON.stringify(a));
      c[ph].days=(a[ph].days||[]).filter(x=>String(x.date||'').slice(0,10)<iso);if(Array.isArray(a[ph].retraits))c[ph].retraits=a[ph].retraits.filter(r=>String(r.date||'').slice(0,10)<iso);
      return ddEtat(c,ph).room},
    risque(p){const A=getUserData().accounts;let best=null;const s0=p.stop0!=null?+p.stop0:(p.stop!=null?+p.stop:null),pv=PV[p.sym]!=null?PV[p.sym]:+p.pv||1;
      (p.comptes||[]).filter(k=>A[k]).forEach(k=>{const room=O.room(A[k],p.date);if(!(room>0))return;const r=s0==null?room:Math.abs(p.entree-s0)*pv*(+p.qty||1);const q=r/room*100;if(best==null||q>best)best=q});return best},
    // Les intervalles des positions (heure de Paris ; une sortie sans heure : 17:00), le plus en même temps sur la période.
    simul(g){const auj=todayISO(),L=O.jours(g.period,g.periodKey),de=g.period==='week'?g.periodKey:g.periodKey+'-01',fin0=g.period==='week'?plus(g.periodKey,4):L[L.length-1];
      const a0=paris(de,'00:00'),fin=fin0<auj?fin0:auj,a1=paris(plus(fin,1),'00:00');
      const I=O.pos().map(p=>[paris(p.date,/^\d\d:\d\d$/.test(p.heure||'')?p.heure:'09:00'),p.ferme?paris(p.ferme.date,/^\d\d:\d\d/.test(p.ferme.heure||'')?p.ferme.heure.slice(0,5):'17:00'):Infinity]).filter(x=>x[0]<a1&&x[1]>a0);
      const E=[];I.forEach(x=>{E.push([Math.max(x[0],a0),1]);if(x[1]<a1)E.push([x[1],-1])});E.sort((u,v)=>u[0]-v[0]||u[1]-v[1]);let c=0,m=0,t=null;E.forEach(e=>{c+=e[1];if(c>m){m=c;t=e[0]}});
      return {m,j:t==null?null:new Date(t+2*3600e3).toISOString().slice(0,10)}},
    // La valeur attendue d'un objectif du swing.
    val(g){const auj=todayISO(),s=g.source;
      if(s==='sw-gain')return r2(O.fermees(g).reduce((t,x)=>t+x.net,0));
      if(s==='sw-r')return O.fermees(g).reduce((t,x)=>t+(x.R||0),0);
      if(s==='sw-nb')return O.fermees(g).length;
      if(s==='sw-reussite'){const F=O.fermees(g);return F.length?F.filter(x=>x.net>0).length/F.length*100:0}
      if(s==='sw-stop'){const L=O.pos().filter(p=>O.dans(g,p.date));return L.length?L.filter(O.stopEntree).length/L.length*100:0}
      if(s==='sw-plan')return Object.entries(getUserData().swing.plans).filter(([k,x])=>x&&x.feu&&O.dans(g,x.jour)).length;
      if(s==='sw-risque'){let m=0;O.pos().filter(p=>O.dans(g,p.date)).forEach(p=>{const q=O.risque(p);if(q!=null&&q>m)m=q});return m}
      if(s==='sw-we'){let n=0;O.pos().forEach(p=>{for(let x=plus(p.date,1);x<=auj&&(!p.ferme||x<p.ferme.date);x=plus(x,1))if(wd(x)===6&&O.dans(g,x))n++});return n}
      if(s==='sw-simul')return O.simul(g).m;
      return null},
    nPos(g){const s=g.source;if(s==='sw-stop'||s==='sw-risque')return O.pos().filter(p=>O.dans(g,p.date)).length;return O.fermees(g).length},
    // L'état attendu (la classe de la carte) : une somme au rythme ; une part ou un plus haut à la cible.
    etat(g,v){const auj=todayISO(),L=O.jours(g.period,g.periodKey),tot=L.length,avant=L.filter(x=>x<auj).length,passe=auj>L[L.length-1],bas=g.dir==='down',t=g.target;
      const kind={'sw-reussite':'ratio','sw-stop':'ratio','sw-risque':'max','sw-simul':'max'}[g.source]||'flow';
      if(kind==='flow'){if(!bas)return v>=t?'ok':passe?'mal':v>=t*avant/tot-1e-9?'voie':'retard';return v>t?'mal':passe?'ok':v<=t*(avant+1)/tot+1e-9?'voie':'retard'}
      if(!bas){if(!O.nPos(g))return passe?(g.source==='sw-stop'?'ok':'mal'):'neutre';return v>=t?'ok':passe?'mal':'retard'}
      return v>t?'mal':passe?'ok':'voie'}
  };
});

// ═══ 1. Les mesures du swing, recalculées à part ═══
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});OBJ.per='week';selWeek=null;selMonth=null;switchView('goals')});await pause(1500);await finir();
const me=await p.evaluate(()=>{
  const O=__o, d=getUserData(), out={};
  d.goals.filter(g=>g.mode==='swing').forEach(g=>{const v=goalValue(g),a=O.val(g),E=objEtat(g);out[g.id]={v:+v.toFixed(4),a:+a.toFixed(4),src:g.source,cls:objStCls(E),attCls:O.etat(g,a)}});
  return out;
});
const sources={'sw-gain':['s1','s1f','s11','sp1'],'sw-r':['s5','sp3'],'sw-nb':['s7'],'sw-reussite':['s6'],'sw-stop':['s2'],'sw-plan':['s10','s9'],'sw-risque':['s13','s8','sp2'],'sw-we':['s3','s12'],'sw-simul':['s4']};
const noms={'sw-gain':'le gain de tes positions (et chez Apex)','sw-r':'le R de la période','sw-nb':'les positions clôturées','sw-reussite':'la réussite','sw-stop':'le stop à l’entrée','sw-plan':'le plan de la semaine posé',
  'sw-risque':'le risque par position (en part du drawdown restant)','sw-we':'les week-ends exposés','sw-simul':'les positions en même temps'};
for(const [s,ids] of Object.entries(sources)){
  const faux=ids.filter(id=>Math.abs(me[id].v-me[id].a)>.011||me[id].cls!==me[id].attCls);
  ok(!faux.length,noms[s]+' : '+ids.map(id=>id+' '+(+me[id].v.toFixed(2))+' '+me[id].cls).join(' · ')+(faux.length?' — attendu '+faux.map(id=>id+' '+(+me[id].a.toFixed(2))+' '+me[id].attCls).join(' · '):''));
}
ok(me.s2.a>66&&me.s2.a<67&&me.s13.a===100&&me.sp2.a>20&&me.sp2.a<100&&me.s4.a===7&&me.s12.a===4&&me.s9.a===2&&me.s10.a===1,
  'les cas du test : 4 positions sur 6 avec un stop dès l’entrée (la sans-stop et le stop posé plus tard n’y sont pas), une position sans stop = 100 % du drawdown, 7 positions en même temps, 4 week-ends, 2 plans en octobre');

// ═══ 2. La page en Swing : le filtre par mode, les cartes ═══
const pg=await p.evaluate(()=>{
  const ids=[...document.querySelectorAll('#obj .obj-carte[data-goal]')].map(c=>c.dataset.goal);
  const carte=id=>document.querySelector('#obj .obj-carte[data-goal="'+id+'"]');
  const cks=id=>[...carte(id).querySelectorAll('.obj-ck')].map(c=>c.querySelector('em').textContent+' '+c.querySelector('b').textContent+(c.querySelector('small')?' ('+c.querySelector('small').textContent+')':''));
  const nb=document.getElementById('nav-goals').textContent;
  const d=getUserData(), lun=mondayOf(parisNow()), mo=todayISO().slice(0,7), cur=g=>g.periodKey===(g.period==='week'?lun:mo);
  const sw=d.goals.filter(g=>g.mode==='swing'&&cur(g)), fait=sw.filter(g=>g.dir!=='down'&&__o.val(g)>=g.target).length;
  return {ids,cks2:cks('s2'),cks4:cks('s4'),cks1:cks('s1'),cks13:cks('s13'),badge:document.querySelector('#obj .swo-badge')&&document.querySelector('#obj .swo-badge').textContent,
    temps:carte('s1').querySelector('.obj-c-bd em').textContent,u4:(carte('s4').querySelector('[data-u]')||{getAttribute:()=>''}).getAttribute('data-u'),
    u2:(carte('s2').querySelector('[data-u]')||{getAttribute:()=>''}).getAttribute('data-u'),rythme2:!!carte('s2').querySelector('line.id'),
    lib2:carte('s2').querySelector('.obj-st').textContent,lib4:carte('s4').querySelector('.obj-st').textContent,v2:__o.fin(carte('s2').querySelector('.obj-c-v b')),
    nb,attNb:fait+'/'+sw.length,lu:carte('s2').textContent.includes('Lu sur tes positions, à leur entrée'),
    seance:/séance/i.test(document.getElementById('obj').textContent),conseil:/\b(achète|achetez|vends|vendez)\b/i.test(document.getElementById('obj').textContent)};
});
ok(pg.ids.length===7&&pg.ids.every(id=>/^s/.test(id))&&!pg.ids.includes('c1'),'en Swing, la semaine ne montre que ses objectifs du swing ('+pg.ids.join(', ')+'), pas celui du Scalping');
ok(pg.badge==='Swing'&&pg.nb===pg.attNb,'le pupitre dit « Swing » ; la pastille du menu compte les objectifs du swing de la semaine et du mois ('+pg.nb+')');
ok(/^Jour 5\/5$/.test(pg.temps)&&!pg.seance,'des jours de bourse, plus de séances (« '+pg.temps+' »)');
ok(pg.v2==='67 %'&&pg.lib2==='Sous la cible'&&pg.u2==='%'&&!pg.rythme2&&pg.lu,'une part (le stop à l’entrée) : « 67 % », « Sous la cible », sa courbe sans la ligne du rythme');
ok(pg.cks2.join(' | ')==='Reste 33 pts (avant la cible) | Positions 6 (4 avec stop dès l’entrée) | Sans stop 2 (à l’entrée)','ses cases : « '+pg.cks2.join(' | ')+' »');
ok(pg.lib4==='Plafond dépassé'&&pg.cks4.join(' | ')==='Dépassé de 4 (au-dessus du plafond) | En ce moment 7 (positions ouvertes) | Le pic le 14 oct. (7 positions en même temps)'&&pg.u4==='max',
  'un plus haut (les positions en même temps) : « Plafond dépassé », '+pg.cks4.join(' | '));
ok(/^Par position \$\d/.test(pg.cks1[1]||'')&&/sur 2 positions/.test(pg.cks1[1]),'une somme (le gain) : « '+pg.cks1[1]+' » — par position, plus par séance');
ok(pg.cks13[1]==='La plus risquée MNQ long (ouverte le 13 oct.)','le risque : la plus risquée (« '+pg.cks13[1]+' »)');
ok(!pg.conseil,'aucun conseil d’achat ni de vente');
await shot('01_semaine',true);
await p.evaluate(()=>objMode('month'));await pause(900);await finir();
const mo=await p.evaluate(()=>{const ids=[...document.querySelectorAll('#obj .obj-carte[data-goal]')].map(c=>c.dataset.goal),c6=document.querySelector('#obj .obj-carte[data-goal="s6"]');
  return {ids,split:c6?[...c6.querySelectorAll('.obj-split>div em')].map(e=>e.textContent):[],v6:c6&&__o.fin(c6.querySelector('.obj-c-v b')),
    r5:__o.fin(document.querySelector('#obj .obj-carte[data-goal="s5"] .obj-c-v b')),att5:__o.val(getUserData().goals.find(g=>g.id==='s5'))}});
ok(mo.ids.length===7&&!mo.ids.includes('c2'),'le mois en Swing : ses sept objectifs du swing, pas le net du Scalping');
ok(mo.v6==='75 %'&&mo.split.length>=2,'la réussite (75 %) et sa part par prop firm, sur les comptes des positions ('+mo.split.join(', ')+')');
ok(mo.r5===(mo.att5<0?'−':'')+Math.abs(mo.att5).toFixed(1).replace('.',',')+' R','le R du mois : « '+mo.r5+' »');
await shot('02_mois',true);

// ═══ 3. L'historique et « Reprendre » suivent le mode ═══
const hi=await p.evaluate(()=>{const b=objBilan('week','2026-10-05'),rep=objAReprendre('week',mondayOf(parisNow()));return {n:b.n,ok:b.ok,mal:b.mal,etat:b.etat,rep:rep.map(g=>g.id)}});
ok(hi.n===3&&hi.ok===1&&hi.mal===2&&hi.etat==='partiel'&&hi.rep.join()==='sp3','la semaine d’avant, en Swing : ses trois objectifs du swing (un tenu, deux manqués) ; « Reprendre » propose le R (sp3)');

// ═══ 4. « Configurer » au clavier : la bibliothèque du swing, un objectif créé en Swing ═══
await p.evaluate(()=>objMode('week'));await pause(700);
await p.focus('#obj .obj-salle button:has-text("Configurer")');await p.keyboard.press('Enter');await pause(600);
const c1=await p.evaluate(()=>({on:document.getElementById('obj-cfg').classList.contains('on'),sur:document.querySelector('#obj-cfg .cpa-sur').textContent,
  foc:document.activeElement&&document.activeElement.classList.contains('cpa'),liste:[...document.querySelectorAll('#obj-cfg .obj-li-t')].map(b=>b.dataset.g)}));
ok(c1.on&&c1.sur==='Objectifs · Swing'&&c1.foc,'Entrée sur « Configurer » : la fenêtre s’ouvre (« Objectifs · Swing »), le focus y entre');
ok(c1.liste.length===7&&c1.liste.every(id=>/^s/.test(id)),'« Mes objectifs » : ceux du swing seulement ('+c1.liste.length+')');
await p.focus('#obj-cfg .cpa-tabs button:has-text("Bibliothèque")');await p.keyboard.press('Enter');await pause(400);
const bi=await p.evaluate(()=>({cats:[...document.querySelectorAll('#obj-cfg .obj-bc>.cpa-lab')].map(e=>e.textContent.trim()),
  tuiles:[...document.querySelectorAll('#obj-cfg .obj-b b')].map(e=>e.textContent),intro:document.querySelector('#obj-cfg .obj-c-intro').textContent,
  r:([...document.querySelectorAll('#obj-cfg .obj-b')].find(x=>x.querySelector('b').textContent==='R de la période')||{querySelector:()=>({textContent:''})}).querySelector('small i').textContent,
  rAtt:(v=>(v<0?'−':'')+Math.abs(v).toFixed(1).replace('.',',')+' R')(__o.val({source:'sw-r',period:'week',periodKey:mondayOf(parisNow()),firm:'',size:0}))}));
ok(bi.cats.join('|')==='Argent|Positions|Discipline|Exposition|Libre'&&bi.tuiles.join('|')==='Gain de tes positions|R de la période|Positions clôturées|Réussite|Stop à l’entrée|Plan de la semaine posé|Risque par position|Week-ends exposés|Positions en même temps|Ton propre objectif',
  'la bibliothèque du swing : Argent, Positions, Discipline, Exposition, Libre (dix objectifs)');
ok(/^Des objectifs de swing qui se mesurent tout seuls/.test(bi.intro),'son intro parle de tes positions et de ton plan de la semaine');
ok(bi.r===bi.rAtt,'la valeur de la semaine d’une mesure, à sa précision (« '+bi.r+' », comme le calendrier)');
await shot('03_biblio');
// Ajouter « R de la période » à la semaine, au clavier, puis enregistrer.
const idx=await p.evaluate(()=>[...document.querySelectorAll('#obj-cfg .obj-b')].findIndex(b=>b.querySelector('b').textContent==='R de la période'));
await p.focus('#obj-cfg .obj-b >> nth='+idx);await p.keyboard.press('Enter');await pause(500);
const rg=await p.evaluate(()=>{const C=OBJ.cfg,g=C.B.find(x=>x.id===C.sel);return {ong:C.ong,src:g&&g.source,mode:g&&g.mode,per:g&&g.period,
  chips:[...document.querySelectorAll('#obj-cfg .obj-mes .cpa-chip')].map(b=>b.textContent.trim()).join('|'),cible:document.getElementById('obj-f-cible')&&document.getElementById('obj-f-cible').value,
  pas:(()=>{const v=+document.getElementById('obj-f-cible').value;objCfgPas(1);const w=+document.getElementById('obj-f-cible').value;return Math.round((w-v)*100)/100})()}});
ok(rg.ong==='regler'&&rg.src==='sw-r'&&rg.mode==='swing'&&rg.per==='week','Entrée sur « R de la période » : le nouvel objectif porte mode:\'swing\', ses réglages s’ouvrent');
ok(/Gain de tes positions/.test(rg.chips)&&!/Payouts encaissés/.test(rg.chips)&&rg.pas===.5,'« Ce qu’on mesure » : les mesures du swing ; la cible monte d’un demi-R');
await p.focus('#obj-cfg .cpa-go');await p.keyboard.press('Enter');await pause(800);
const sv=await p.evaluate(()=>{const d=getUserData(),n=d.goals.filter(g=>g.source==='sw-r'&&g.period==='week'&&g.periodKey===mondayOf(parisNow()));
  return {n:n.length,mode:n[0]&&n[0].mode,sc:d.goals.filter(g=>!g.mode).map(g=>g.id).sort().join(),ferme:!document.getElementById('obj-cfg').classList.contains('on'),
    carte:!!document.querySelector('#obj .obj-carte[data-goal="'+(n[0]&&n[0].id)+'"]')}});
ok(sv.n===1&&sv.mode==='swing'&&sv.ferme&&sv.carte&&sv.sc==='c1,c2,cp1','« Enregistrer » (Entrée) : l’objectif du swing est sur la page ; les objectifs du Scalping sont gardés');
// Échap : une fenêtre sans changement se ferme ; avec un changement, la question d'abord.
await p.evaluate(()=>objCfgOuvrir({ong:'biblio'}));await pause(400);await p.keyboard.press('Escape');await pause(300);
const e1=await p.evaluate(()=>!document.getElementById('obj-cfg').classList.contains('on'));
await p.evaluate(()=>objCfgOuvrir({ong:'biblio'}));await pause(400);
await p.evaluate(()=>{const i=[...document.querySelectorAll('#obj-cfg .obj-b')].findIndex(b=>b.querySelector('b').textContent==='Positions clôturées');objCfgBiblio(...(()=>{let n=0;for(let c=0;c<OBJ_BIBLIO.length;c++)for(let x=0;x<OBJ_BIBLIO[c][2].length;x++){if(n===i)return [c,x];n++}})())});await pause(300);
await p.evaluate(()=>document.activeElement&&document.activeElement.blur());await p.keyboard.press('Escape');await pause(400);
const e2=await p.evaluate(()=>({q:!!document.querySelector('.jda-ov'),on:document.getElementById('obj-cfg').classList.contains('on')}));
ok(e1&&e2.q&&e2.on,'Échap ferme une fenêtre sans changement ; avec un objectif ajouté, il demande d’abord (fenêtre maison)');
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-ov button')].find(x=>/Fermer/.test(x.textContent));if(b)b.click()});await pause(400);
ok(await p.evaluate(()=>!document.getElementById('obj-cfg').classList.contains('on')&&!getUserData().goals.some(g=>g.source==='sw-nb'&&g.period==='week')),'« Fermer » : rien n’est gardé');

// ═══ 5. Une période vide : trois suggestions du swing ═══
await p.evaluate(()=>objAller('week','2026-10-19'));await pause(700);await finir();
const sg=await p.evaluate(()=>({l:[...document.querySelectorAll('#obj .obj-sug .obj-s')].map(s=>s.querySelector('b').textContent),src:(OBJ.sug||[]).map(s=>s.source)}));
ok(sg.l.length===3&&sg.src.every(s=>/^sw-/.test(s)),'la semaine prochaine, vide : trois suggestions du swing ('+sg.l.join(', ')+')');
await shot('04_vide');
await p.click('#obj .obj-vide-a .obj-btn.dore');await pause(700);
const sg2=await p.evaluate(()=>getUserData().goals.filter(g=>g.periodKey==='2026-10-19').map(g=>g.source+':'+g.mode));
ok(sg2.length===3&&sg2.every(x=>/^sw-.+:swing$/.test(x)),'« Ajouter les trois » : trois objectifs du swing, marqués Swing');
await p.evaluate(()=>{const d=getUserData();d.goals=d.goals.filter(g=>g.periodKey!=='2026-10-19');objAller('week',mondayOf(parisNow()))});await pause(500);

// ═══ 6. L'écran ═══
await p.evaluate(()=>window.scrollTo(0,0));await pause(1200);await finir();await pause(200);
const ec=await p.evaluate(m=>{
  const h=document.getElementById('obj'), larg=document.documentElement.scrollWidth<=innerWidth+1;
  const dehors=[];h.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&e.offsetParent&&(r.right>innerWidth+1||r.left<-1)&&getComputedStyle(e).opacity!=='0'&&!e.closest('.obj-code,.obj-rail,.obj-hist'))dehors.push(e.className)});
  const tt=h.querySelectorAll('[title]').length, nat=h.querySelectorAll('select:not(.jd-sel),input[type=checkbox],input[type=radio]').length;
  const petits=m?[...h.querySelectorAll('.obj-salle button,.obj-carte button')].filter(b=>b.offsetParent).map(b=>(b.textContent.trim()||b.getAttribute('aria-label')||'').slice(0,16)+' '+Math.round(b.getBoundingClientRect().height)).filter(t=>+t.split(' ').pop()<40):[];
  return {larg,dehors:[...new Set(dehors)].slice(0,4),tt,nat,petits};
},mobile);
ok(ec.larg&&!ec.dehors.length,'rien ne déborde'+(ec.dehors.length?' '+JSON.stringify(ec.dehors):''));
ok(!ec.tt&&!ec.nat,'aucun title, rien de natif');
if(mobile)ok(!ec.petits.length,'au doigt : les boutons de la page font 40 px au moins'+(ec.petits.length?' '+JSON.stringify(ec.petits.slice(0,8)):''));
// (le meilleur de trois rendus, chacun dans sa tâche — les mesures gardées le temps d'un passage repartent de zéro — : une
// machine chargée n'en ralentit qu'un)
const t0=await p.evaluate(async()=>{const T=[];for(let i=0;i<3;i++){await new Promise(r=>setTimeout(r,30));const a=performance.now();renderGoals();T.push(performance.now()-a)}return Math.round(Math.min(...T))});
ok(t0<400,'la page se dessine en '+t0+' ms (quinze objectifs du swing ; il en fallait 2 s avant que chaque mesure soit gardée le temps d’un passage)');

// ═══ 7. La bascule : le Scalping retrouve ses objectifs, sa bibliothèque, son accueil ═══
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});renderGoals()});await pause(800);await finir();
const sc=await p.evaluate(()=>{const d=getUserData(),lun=mondayOf(parisNow()),mo=todayISO().slice(0,7),cur=d.goals.filter(g=>!g.mode&&g.periodKey===(g.period==='week'?lun:mo));
  return {ids:[...document.querySelectorAll('#obj .obj-carte[data-goal]')].map(c=>c.dataset.goal),badge:!!document.querySelector('#obj .swo-badge'),
    nb:document.getElementById('nav-goals').textContent,attNb:cur.filter(goalDone).length+'/'+cur.length,cats:OBJ_BIBLIO.map(c=>c[0]).join('|'),
    hist:objBilan('week','2026-10-05').n,rep:objAReprendre('week',lun).map(g=>g.id).join()}});
ok(sc.ids.join()==='c1'&&!sc.badge&&sc.nb===sc.attNb,'en Scalping : la semaine montre son seul objectif (c1), sans « Swing » ; la pastille compte les siens ('+sc.nb+')');
ok(sc.cats==='Argent|Comptes|Discipline|Libre'&&sc.hist===1&&sc.rep==='cp1','sa bibliothèque d’avant, son historique et « Reprendre » sans les objectifs du swing');
await p.evaluate(()=>objCfgOuvrir({ong:'biblio',per:'month'}));await pause(400);
await p.evaluate(()=>{const i=[...document.querySelectorAll('#obj-cfg .obj-b')].findIndex(b=>b.querySelector('b').textContent==='Payouts encaissés');let n=0;
  for(let c=0;c<OBJ_BIBLIO.length;c++)for(let x=0;x<OBJ_BIBLIO[c][2].length;x++){if(n===i){objCfgBiblio(c,x);return}n++}});await pause(300);
const sur=await p.evaluate(()=>document.querySelector('#obj-cfg .cpa-sur').textContent);
await p.evaluate(()=>objCfgEnregistrer());await pause(700);
const nouv=await p.evaluate(()=>getUserData().goals.filter(g=>g.source==='payout'&&g.period==='month'));
ok(sur==='Objectifs'&&nouv.length===1&&!('mode' in nouv[0]),'un objectif créé en Scalping n’a pas de mode (« Objectifs », sans « Swing »)');
await p.evaluate(()=>switchView('home'));await pause(1200);
const acc=await p.evaluate(()=>[...document.querySelectorAll('#obj-acc .obj-carte[data-goal]')].map(c=>c.dataset.goal));
ok(acc.length>0&&acc.every(id=>!/^s/.test(id)),'l’accueil du Scalping ne montre jamais un objectif du swing ('+acc.join(', ')+')');
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});switchView('goals')});await pause(800);
ok(await p.evaluate(()=>[...document.querySelectorAll('#obj .obj-carte[data-goal]')].every(c=>getUserData().goals.find(g=>g.id===c.dataset.goal).mode==='swing')&&OBJ_BIBLIO[1][0]==='Positions'),'retour au Swing : ses objectifs et sa bibliothèque');
ok(!natives.length,'aucune boîte native');
ok(!errs.length,'aucune erreur dans la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
