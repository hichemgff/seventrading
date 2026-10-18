// Le comparateur et Cycles en mode Swing (outils/swing/sw-firmes.js et sw-firmes.css, 18 octobre 2026) :
// la lecture Swing d'une offre — la nuit et le week-end, le drawdown, la perte max du jour, la constance (ou la cohérence),
// les annonces — juste sur des offres connues de firmes.json (un EOD, un trailing, un intrajour, un statique, une perte max
// du jour, une constance, un financé), recalculée à part ; le score swing recalculé à part et l'ordre qu'il donne ;
// l'intention « Pour le swing » (en tête, choisie d'office à l'entrée, retirable, son nombre), le tri « Adapté au swing »
// (en Swing seulement, décroissant puis croissant), « À la une » ; les cartes (cinq pastilles à la place de la lecture
// Minotor), la liste (la colonne « Pour le swing »), le financé, la fiche (la liste « Pour le swing », au clavier), la
// fenêtre de comparaison (la plaque en tête, son verdict, « Seulement les différences »), le guide (l'encart en tête, la
// formule la plus adaptée) ; Cycles (la lecture de chaque carte, « ce que tu détiens » compté sur les comptes du swing,
// Réinvestir lu sur le swing) ; le mode Scalping identique au caractère près (le comparateur, le guide, les cartes de
// Cycles), avant et après un passage en Swing ; aucune erreur, aucune fenêtre native, aucun title, rien qui déborde.
//   node swfirmes.mjs [1440 900]      (et 390 844)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8663,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=async(n,full)=>p.screenshot({path:S+'shots/swf2_'+n+'_'+W+'.png',fullPage:!!full});
const pause=async(ms=260)=>{await p.waitForTimeout(ms)};
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
// rien qui déborde, aucune bulle title, rien de natif dans ce qu'on regarde
const regles=sel=>p.evaluate(sel=>{
  const H=[...document.querySelectorAll(sel)];
  return {debord:document.documentElement.scrollWidth>innerWidth+1,title:H.reduce((n,h)=>n+h.querySelectorAll('[title]').length,0),
    natif:H.reduce((n,h)=>n+[...h.querySelectorAll('select')].filter(s=>!s.classList.contains('jd-sel')&&s.getBoundingClientRect().width>2).length,0)}},sel);

// ═══ 0. Le mode Scalping d'abord : ce qu'il dessine, pour le comparer après un passage en Swing ═══
await p.evaluate(()=>{switchView('comparateur')});await pause(700);
const sc0=await p.evaluate(()=>({liste:cpfListeHTML(),guide:cpfGuideHTML(cpfFirme('apex')),presets:CPF_PRESETS.map(x=>x.k).join(),tris:CPX_TRIS.eval.map(x=>x[0]).join()+'|'+CPX_TRIS.fin.map(x=>x[0]).join(),
  fiche:(cpf.fiche=cpfOffres('eval')[3].id,cpfFicheHTML()),swf:document.querySelectorAll('[class*="swf2-"]').length,preset:cpf.preset,tri:JSON.stringify(cpf.tri)}));
await p.evaluate(()=>{cpf.fiche=''});
ok(!sc0.swf&&sc0.presets==='budget,notes,sanscons,debutant'&&!/swing/.test(sc0.tris)&&sc0.preset===''&&!/swf2-/.test(sc0.liste+sc0.guide+sc0.fiche),
  'en Scalping : aucune lecture Swing, quatre intentions ('+sc0.presets+'), pas de tri du swing');
await p.evaluate(()=>{switchView('sim')});await pause(1400);
const cy0=await p.evaluate(()=>{const D=cy2Donnees();return {cartes:cy2CartesHTML(D),plan:rvPlanHTML(rvCalc(D)),perm:rvPermHTML(rvCalc(D)),H:Object.keys(rvCalc(D).Hs.H).sort().join(),
  r:rvCalc(D).P.raisons.map(x=>x.k).join(),apex:rvCalc(D).O.apex.map(x=>x.p).filter((x,i,a)=>a.indexOf(x)===i).sort().join()}});
ok(!/swf2-/.test(cy0.cartes+cy0.plan+cy0.perm)&&!/swing/.test(cy0.r),'Cycles en Scalping : aucune lecture Swing, le plan sans raison du swing');

// ═══ 1. Le moteur : la lecture Swing d'offres connues, recalculée à part à partir des données ═══
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1})});
const m1=await p.evaluate(()=>{
  const F=id=>cpfFirme(id), off=(f,pid,t,on)=>{const fi=F(f),L=on==='fin'?fi.finances:fi.evals,p=L.find(x=>x.id===pid),l=p.tailles.find(x=>+x.t===t);return {f:fi,p,l,total:on==='fin'?null:cpfTotal(l)}};
  const lit=(o,on)=>swf2Lecture(o,on).pts.map(x=>x.k+':'+x.e+':'+x.txt);
  const flat=id=>{const m=/^(\d{1,2})h(\d{2})/.exec(F(id).flat);return m[1].padStart(2,'0')+':'+m[2]};
  return {
    alpha:lit(off('alpha','standard',50000),'eval'),apex:lit(off('apex','intraday',50000),'eval'),topstep:lit(off('topstep','topstep',50000),'eval'),
    phidias:lit(off('phidias','express',50000),'eval'),lucidJ:lit(off('lucid','daily-intraday-no-dll',50000),'eval'),
    alphaFin:lit(off('alpha','zero',50000,'fin'),'fin'),lucidFin:lit(off('lucid','flex',50000,'fin'),'fin'),tradeifyFin:lit(off('tradeify','lightning',50000,'fin'),'fin'),
    flats:{alpha:flat('alpha'),apex:flat('apex'),topstep:flat('topstep'),phidias:flat('phidias'),lucid:flat('lucid'),tradeify:flat('tradeify')},
    dllAlpha:off('alpha','standard',50000).l.dll,consAlpha:off('alpha','standard',50000).l.constance,dllTop:off('topstep','topstep',50000).l.dll,
    tipNuit:swf2Lecture(off('apex','intraday',50000),'eval').pts[0].tip,tipDD:swf2Lecture(off('apex','intraday',50000),'eval').pts[1].tip};
});
const n=x=>x.replace(/ /g,' ');
ok(n(m1.alpha.join('|'))==='nuit:gene:À plat chaque soir à '+m1.flats.alpha+'|dd:aide:Drawdown EOD|dll:aide:Sans perte max du jour|cons:gene:Constance '+m1.consAlpha+' %|news:aide:News autorisées'&&m1.dllAlpha==null,
  'un EOD sans perte max du jour, avec constance (Alpha Futures Standard 50K) : '+n(m1.alpha.join(' · ')));
ok(n(m1.apex.join('|'))==='nuit:gene:À plat chaque soir à '+m1.flats.apex+'|dd:gene:Drawdown trailing|dll:aide:Sans perte max du jour|cons:aide:Sans constance|news:aide:News autorisées',
  'un trailing (Apex Intraday 50K) : '+n(m1.apex.join(' · ')));
ok(n(m1.topstep.join('|'))==='nuit:gene:À plat chaque soir à '+m1.flats.topstep+'|dd:aide:Drawdown EOD|dll:gene:Perte max du jour $'+m1.dllTop.toLocaleString('en-US')+'|cons:gene:Constance 50 %|news:aide:News autorisées',
  'une perte max du jour et une constance (Topstep 50K) : '+n(m1.topstep.join(' · ')));
ok(/^dd:neutre:Drawdown statique$/.test(m1.phidias[1])&&/^nuit:gene:À plat chaque soir à 22:59$/.test(m1.phidias[0]),'un drawdown statique est neutre (Phidias Express 50K)');
ok(/^dd:gene:Drawdown intrajour$/.test(m1.lucidJ[1])&&/^news:gene:News ±1 min$/.test(m1.lucidJ[4]),'un drawdown intrajour gêne, et la règle des news du financé qui suit (Lucid Daily) : '+n(m1.lucidJ.slice(1).join(' · ')));
ok(n(m1.alphaFin.join('|'))==='nuit:gene:À plat chaque soir à '+m1.flats.alpha+'|dd:aide:Drawdown EOD|dll:gene:Perte max du jour $1,000|cons:gene:Cohérence 40 %|news:gene:News ±2 min',
  'un financé (Alpha Zero 50K) : sa perte max du jour, sa cohérence, ses news restreintes');
ok(m1.lucidFin.slice(1).every(x=>/:aide:/.test(x))&&/Cohérence 20 % → 30 %/.test(n(m1.tradeifyFin[3])),'un financé sans contrainte (Lucid Flex 50K) ; une cohérence par payout (Tradeify Lightning : '+n(m1.tradeifyFin[3])+')');
ok(/22:59 \(heure de Paris\), le week-end compris/.test(m1.tipNuit)&&/Où swinguer/.test(m1.tipNuit)&&/gain latent/.test(m1.tipDD),'chaque pastille a sa bulle qui dit pourquoi (la nuit, le trailing)');

// Le score swing, recalculé à part (EOD 45 / statique 25 / trailing 0 ; sans perte max 20 ; sans constance 15, sinon au prorata ;
// drawdown ÷ objectif × 15 ; news autorisées 5, inconnues 2,5) — l'ordre de l'intention et du tri.
const m2=await p.evaluate(()=>{
  const news=o=>{const fm=wcfFinPour(o.f,o.p.id,+o.l.t,+o.l.dd),tf=fm?(prTaille(fm,+o.l.t,+o.l.dd)||null):null;let t=tf&&tf.news?String(tf.news).trim():'';
    if(!t){const v={};(o.f.finances||[]).forEach(p=>(p.tailles||[]).forEach(x=>{if(x.news)v[String(x.news).trim()]=1}));const k=Object.keys(v);t=k.length===1?k[0]:''}
    return !t?2.5:/^autoris/i.test(t)?5:/interdit|restreint/i.test(t)?0:2.5};
  const sc=o=>{const l=o.l,t=String(l.ddType||'').toUpperCase();let s={EOD:45,STATIC:25,TRAIL:0,INTRADAY:0}[t];if(s==null)s=15;
    if(!(+l.dll>0))s+=20;const c=l.constance;s+=c==null||c===''||+c>=100?15:15*c/100;s+=+l.objectif>0&&+l.dd>0?15*Math.min(1,l.dd/l.objectif):7.5;return Math.round((s+news(o))*100)/100};
  const tri=(a,b)=>sc(b)-sc(a)||(a.total==null?1e9:a.total)-(b.total==null?1e9:b.total)||a.l.t-b.l.t||a.f.nom.localeCompare(b.f.nom);
  const T=cpfOffres('eval'), pour=T.filter(o=>['EOD','STATIC'].includes(String(o.l.ddType).toUpperCase())&&!(+o.l.dll>0));
  const ecarts=T.filter(o=>Math.abs(sc(o)-swf2Score(o,'eval'))>.01).map(o=>o.id+':'+sc(o)+'≠'+swf2Score(o,'eval'));
  return {n:T.length,nPour:pour.length,ordrePour:pour.slice().sort(tri).map(o=>o.id),ordreTout:T.slice().sort(tri).map(o=>o.id),ecarts,
    meil:T.filter(o=>o.total!=null).sort(tri)[0].id,cher:pour.filter(o=>o.total!=null).sort((a,b)=>a.total-b.total)[0].id,
    alpha:sc(T.find(o=>o.f.id==='alpha'&&o.p.id==='standard'&&o.l.t===50000)),apex:sc(T.find(o=>o.f.id==='apex'&&o.p.id==='intraday'&&o.l.t===50000)),top:sc(T.find(o=>o.f.id==='topstep'&&o.p.id==='topstep'&&o.l.t===50000))};
});
ok(!m2.ecarts.length,'le score swing de chaque offre est celui qu’on recalcule à part ('+m2.n+' offres'+(m2.ecarts.length?' ; écarts : '+m2.ecarts.slice(0,3).join(', '):'')+')');
ok(m2.alpha>m2.top&&m2.top>m2.apex,'EOD sans perte max (Alpha, '+m2.alpha+') > EOD avec perte max (Topstep, '+m2.top+') > trailing (Apex, '+m2.apex+')');

// ═══ 2. Le comparateur en mode Swing ═══
await p.evaluate(()=>{switchView('home')});await pause(500);
await p.evaluate(()=>{switchView('comparateur')});await pause(900);
const c1=await p.evaluate(()=>({preset:cpf.preset,tri:cpf.tri.eval.k+cpf.tri.eval.s+'/'+cpf.tri.fin.k+cpf.tri.fin.s,
  int:[...document.querySelectorAll('#cpf-host .cpx-int-c')].map(b=>b.querySelector('b').textContent+':'+b.querySelector('i').textContent+':'+b.getAttribute('aria-pressed')),
  n:document.querySelector('#cpf-host .cpx-n b').textContent,actif:(document.querySelector('#cpf-host .cpx-act.or')||{}).textContent,
  une:[...document.querySelectorAll('#cpf-host .cpx-une-c')].map(e=>e.querySelector('.cpx-une-l').textContent),uneId:[...document.querySelectorAll('#cpf-host .cpx-une-c')].map(e=>(/cpxFiche\('([^']+)'/.exec(e.getAttribute('onclick'))||[])[1]),
  h1:document.querySelector('#cpf-host .cpx-hero h1').textContent,nuit:(document.querySelector('#cpf-host .swf2-nuit')||{}).textContent||'',
  bouton:document.querySelector('#cpf-host .cpx-tri .cpx-b span').textContent,
  ordre:[...document.querySelectorAll('#cpf-host .cpx-c-in')].map(e=>(/cpxFiche\('([^']+)'/.exec(e.getAttribute('onclick'))||[])[1]),
  lec:document.querySelectorAll('#cpf-host .cpx-c .cpx-lec').length,pastilles:[...document.querySelectorAll('#cpf-host .cpx-c')].map(c=>c.querySelectorAll('.swf2-c .swf2-p').length),
  aria:document.querySelector('#cpf-host .cpx-c-in').getAttribute('aria-label'),
  barre:(()=>{const b=document.querySelector('#cpf-host .cpx-bar'),k=[...b.children].map(x=>Math.round(x.getBoundingClientRect().top));return Math.max(...k)-Math.min(...k)})()}));
ok(c1.preset==='swing'&&c1.tri==='swing-1/swing-1','entrer dans le comparateur en mode Swing choisit l’intention « Pour le swing » et range les deux onglets par le swing');
ok(c1.int[0]==='Pour le swing:'+m2.nPour+':true'&&c1.int.length===5,'l’intention « Pour le swing » en tête des cinq ('+c1.int[0]+')');
ok(+c1.n===m2.nPour&&/Pour le swing/.test(c1.actif),'les comptes de l’intention : '+c1.n+' en drawdown EOD ou statique sans perte max du jour (recalculés : '+m2.nPour+'), et sa pastille retirable');
ok(JSON.stringify(c1.ordre)===JSON.stringify(m2.ordrePour.slice(0,c1.ordre.length)),'les cartes dans l’ordre du score swing recalculé à part (1er : '+c1.ordre[0]+')');
ok(c1.une.join('|')==='Le plus adapté au swing|Le moins cher pour le swing|Le mieux noté pour le swing'&&c1.uneId[0]===m2.meil&&c1.uneId[1]===m2.cher,'« À la une » dit le plus adapté au swing, puis le moins cher et le mieux noté pour le swing');
ok(/swing/.test(c1.h1)&&/demandent d’être à plat chaque soir, de 22:10 à 23:00/.test(c1.nuit),'le bandeau dit la règle de la nuit honnêtement : « '+c1.nuit.trim().slice(0,90)+' »');
ok(!c1.lec&&c1.pastilles.every(x=>x===5)&&/pour le swing : à plat chaque soir à/.test(c1.aria),'chaque carte : cinq pastilles à la place de la lecture Minotor ; son nom accessible les dit');
ok(c1.bouton==='Swing'&&(mobile||c1.barre<6),'le tri « Adapté au swing » : « Swing » sur le bouton'+(mobile?'':', la barre tient sur une ligne'));
await shot('01_comparateur');
// Le tri : le menu (« Adapté au swing » en tête), puis décroissant → croissant.
await p.click('#cpf-host .cpx-tri .cpx-b');await pause(200);
const t1=await p.evaluate(()=>[...document.querySelectorAll('#cpf-host .cpx-pop button')].map(b=>b.textContent));
ok(/^Adapté au swing/.test(t1[0])&&t1.length===7,'le menu des tris : « Adapté au swing » en tête ('+t1.length+' tris)');
await p.click('#cpf-host .cpx-pop button:first-child');await pause(300);
const t2=await p.evaluate(()=>({s:cpf.tri.eval.s,n:document.querySelector('#cpf-host .cpx-n').textContent,der:[...document.querySelectorAll('#cpf-host .cpx-c-in')].map(e=>(/cpxFiche\('([^']+)'/.exec(e.getAttribute('onclick'))||[])[1])[0]}));
ok(t2.s===1&&/les moins adaptés au swing d’abord/.test(t2.n)&&t2.der===m2.ordrePour[m2.ordrePour.length-1],'un second clic : croissant, le moins adapté d’abord ('+t2.der+')');
await p.evaluate(()=>cpfTri('swing'));await pause(200);
// Retirer l'intention : tous les comptes, toujours rangés par le swing.
await p.click('#cpf-host .cpx-act.or');await pause(300);
const t3=await p.evaluate(()=>({preset:cpf.preset,n:document.querySelector('#cpf-host .cpx-n b').textContent,premier:(/cpxFiche\('([^']+)'/.exec(document.querySelector('#cpf-host .cpx-c-in').getAttribute('onclick'))||[])[1]}));
ok(t3.preset===''&&+t3.n===m2.n&&t3.premier===m2.ordreTout[0],'l’intention se retire comme les autres : les '+t3.n+' comptes, toujours rangés par le swing');
// Y revenir (switchView) la rechoisit.
await p.evaluate(()=>{switchView('home')});await pause(300);await p.evaluate(()=>{switchView('comparateur')});await pause(500);
ok(await p.evaluate(()=>cpf.preset==='swing'),'revenir dans le comparateur en mode Swing la rechoisit d’office');
// La liste : la colonne « Pour le swing ».
await p.evaluate(()=>{cpf.vueL='liste';renderComparateur()});await pause(400);
const l1=await p.evaluate(()=>({tete:[...document.querySelectorAll('#cpf-host .cpx-l-h span')].map(s=>s.textContent).join('|'),
  ic:[...document.querySelectorAll('#cpf-host .cpx-l:not(.cpx-l-h)')].map(l=>l.querySelectorAll('.swf2-ic-i').length),
  vis:(()=>{const e=document.querySelector('#cpf-host .cpx-l:not(.cpx-l-h) .swf2-ic');return e?e.getBoundingClientRect().width:0})(),
  etats:[...document.querySelectorAll('#cpf-host .cpx-l:not(.cpx-l-h)')][0]?[...document.querySelector('#cpf-host .cpx-l:not(.cpx-l-h)').querySelectorAll('.swf2-ic-i')].map(i=>i.className.replace('swf2-ic-i ','')).join():'',
  aria:(document.querySelector('#cpf-host .cpx-l:not(.cpx-l-h)')||{getAttribute:()=>''}).getAttribute('aria-label')}));
ok(/Pour le swing/.test(l1.tete)&&!/Objectif \/ DD/.test(l1.tete)&&l1.ic.every(x=>x===5)&&/pour le swing/.test(l1.aria),'la liste : la colonne « Pour le swing », cinq symboles par ligne ('+l1.etats+')');
if(!mobile){
  ok(l1.vis>=100,'la colonne tient ses cinq symboles ('+Math.round(l1.vis)+' px)');
  await p.evaluate(()=>document.querySelector('#cpf-host .cpx-l:not(.cpx-l-h)').scrollIntoView({block:'center'}));await pause(150);
  await p.hover('#cpf-host .cpx-l:not(.cpx-l-h) .swf2-ic-i');await pause(200);
  const tip=await p.evaluate(()=>{const t=document.querySelector('.cpf-tip.on');return t?t.textContent:''});
  ok(/^La nuit et le week-end : À plat chaque soir à/.test(tip),'au survol, la bulle d’un symbole dit le point et pourquoi');
  await shot('02_liste');
}
await p.evaluate(()=>{cpf.vueL='cartes';renderComparateur();window.scrollTo(0,0)});await pause(300);
// La fiche d'une offre : « Pour le swing » avant la lecture Minotor ; chaque ligne au clavier.
await p.evaluate(()=>{const e=document.querySelector('#cpf-host .cpx-c-in');e.scrollIntoView({block:'center'})});await pause(150);
await p.click('#cpf-host .cpx-c-in');await pause(500);
const f1=await p.evaluate(()=>{const b=document.querySelector('#cpf-portail .cpx-dr-b'),h=[...b.querySelectorAll('h4')].map(x=>x.textContent);
  return {h:h.join('|'),lignes:[...b.querySelectorAll('.swf2-fi-r')].map(r=>r.querySelector('.swf2-fi-l').textContent+':'+r.querySelector('.swf2-pt').textContent),
    tab:[...b.querySelectorAll('.swf2-fi-r')].every(r=>r.tabIndex===0&&/:/.test(r.getAttribute('aria-label'))),haut:Math.min(...[...b.querySelectorAll('.swf2-fi-r')].map(r=>r.getBoundingClientRect().height))}});
ok(/^Pour le swing\|La lecture Minotor\|Les règles\|Le compte$/.test(f1.h)&&f1.lignes.length===5,'la fiche : « Pour le swing » (5 lignes) avant la lecture Minotor, les règles et le compte');
ok(/^La nuit et le week-end:À plat chaque soir à/.test(f1.lignes[0])&&f1.tab&&f1.haut>=40,'chaque ligne se lit au clavier (tabindex, nom accessible), 40 px au moins');
await p.focus('#cpf-portail .swf2-fi-r');await p.keyboard.press('Tab');await p.keyboard.press('Shift+Tab');await pause(400);
const f2=await p.evaluate(()=>{const t=document.querySelector('.cpf-tip.on');return {foc:document.activeElement.classList.contains('swf2-fi-r'),tip:t?t.textContent:''}});
ok(f2.foc&&/heure de Paris/.test(f2.tip),'au clavier, la bulle de la ligne s’ouvre comme au survol');
await shot('03_fiche');
await p.keyboard.press('Escape');await pause(250);
ok(await p.evaluate(()=>!document.querySelector('#cpf-portail .cpx-dr')),'Échap ferme la fiche');
// Le financé : rangé par le swing, ses repères, ses cartes.
await p.evaluate(()=>{cpfOnglet('fin')});await pause(400);
const fi=await p.evaluate(()=>{
  const T=cpfOffres('fin'), rep=[T.filter(o=>String(o.l.ddType).toUpperCase()==='EOD').length,T.filter(o=>/^(aucune|non|sans)\b/i.test(String(o.l.dll||'').trim())||!String(o.l.dll||'').trim()).length,T.filter(o=>cpfCohCat(o.l.coherence)==='aucune').length];
  const sc=o=>swf2Score(o,'fin'), ordre=T.slice().sort((a,b)=>sc(b)-sc(a)||a.l.t-b.l.t||a.f.nom.localeCompare(b.f.nom)).map(o=>o.id);
  return {rep:rep.join(),vu:[...document.querySelectorAll('#cpf-host .cpx-une-c.stat strong')].map(x=>x.textContent).join(),
    lib:[...document.querySelectorAll('#cpf-host .cpx-une-c.stat .cpx-une-l')].map(x=>x.textContent).join('|'),
    p:[...document.querySelectorAll('#cpf-host .cpx-c')].map(c=>c.querySelectorAll('.swf2-p').length),
    ordre:[...document.querySelectorAll('#cpf-host .cpx-c-in')].map(e=>{const x=[...T].find(o=>e.getAttribute('aria-label').startsWith(esc(o.p.nom+' '+cpfK(o.l.t)+' chez '+o.f.nom)));return x?x.id:''}).slice(0,6),attendu:ordre.slice(0,6)}});
ok(fi.vu===fi.rep&&/drawdown EOD\|sans perte max du jour\|sans règle de cohérence/.test(fi.lib),'le financé : ses repères du swing ('+fi.vu+' : EOD, sans perte max du jour, sans cohérence)');
ok(fi.p.length&&fi.p.every(x=>x===5)&&JSON.stringify(fi.ordre)===JSON.stringify(fi.attendu),'les cartes financées : cinq pastilles, rangées par le swing');
await shot('04_finance');
await p.evaluate(()=>{cpfOnglet('eval')});await pause(300);
// La fenêtre de comparaison : la plaque « Pour le swing » en tête, son verdict, « Seulement les différences ».
await p.evaluate(()=>{const T=cpfOffres('eval'),id=(f,pid)=>T.find(o=>o.f.id===f&&o.p.id===pid&&o.l.t===50000).id;cpf.sel=[id('apex','intraday'),id('alpha','standard'),id('topstep','topstep')];renderComparateur()});await pause(300);
await p.click('#cpf-host .cpf-selbar button:has-text("Comparer")');await pause(500);
const w1=await p.evaluate(()=>{const g=[...document.querySelectorAll('#cpf-portail .cpx-cw-g')];return {premier:g[0]&&g[0].classList.contains('swf2-cw'),titre:g[0]&&g[0].querySelector('h4').textContent,
  ver:(document.querySelector('#cpf-portail .swf2-cw-v')||{}).textContent||'',lignes:[...document.querySelectorAll('#cpf-portail .swf2-cw-r')].map(r=>r.querySelector('.cpx-cw-k span').textContent+':'+r.querySelectorAll('.swf2-p').length),
  debord:(()=>{const b=document.querySelector('#cpf-portail .cpx-cw').getBoundingClientRect();return b.right>innerWidth+1||b.left<-1})()}});
ok(w1.premier&&w1.titre==='Pour le swing'&&w1.lignes.length===5,'la comparaison : la plaque « Pour le swing » en tête, cinq lignes ('+w1.lignes.join(', ')+')');
ok(/^Pour le swing, B Standard 50K chez Alpha Futures passe devant : drawdown EOD, sans perte max du jour\.$/.test(w1.ver.replace(/\s+/g,' ').trim())&&!w1.debord,'son verdict : « '+w1.ver.replace(/\s+/g,' ').trim()+' »');
await shot('05_comparaison');
await p.click('#cpf-portail .cpx-cw-h .cpf-sw');await pause(300);
const w2=await p.evaluate(()=>[...document.querySelectorAll('#cpf-portail .swf2-cw-r')].map(r=>r.querySelector('.cpx-cw-k span').textContent).join('|'));
ok(w2==='La nuit et le week-end|Le drawdown|La perte max du jour|La constance','« Seulement les différences » cache ce qui est pareil chez tous (les annonces) : '+w2);
await p.click('#cpf-portail .cpx-cw-h .cpf-sw');await p.keyboard.press('Escape');await pause(250);
await p.evaluate(()=>{cpf.sel=[];cpf.modal=false;renderComparateur()});await pause(200);
// Le guide : l'encart « Pour le swing » en tête, la formule la plus adaptée.
await p.evaluate(()=>{cpfAller('guide','apex')});await pause(700);
await p.evaluate(()=>{document.querySelectorAll('#cpf-host .cpx-rv').forEach(e=>e.classList.add('vu'));const e=document.querySelector('#cpf-host .swf2-gd');e&&window.scrollTo(0,e.getBoundingClientRect().top+scrollY-130)});await pause(400);
const g1=await p.evaluate(()=>{const gd=document.querySelector('#cpf-host .swf2-gd'),ess=document.querySelector('#cpf-host .cpx-ess'),gh=document.querySelector('#cpf-host .cpx-gh');
  const f=cpfFirme('apex'),L=f.evals.map(p=>{const l=p.tailles.find(t=>+t.t===50000);return {p,l,f,total:cpfTotal(l)}});
  const best=L.slice().sort((a,b)=>swf2Score(b,'eval')-swf2Score(a,'eval')||a.total-b.total)[0];
  return {la:!!gd&&!!(gh.compareDocumentPosition(gd)&Node.DOCUMENT_POSITION_FOLLOWING)&&!!(gd.compareDocumentPosition(ess)&Node.DOCUMENT_POSITION_FOLLOWING),
    nuit:gd?gd.querySelector('.swf2-gd-h .swf2-p').textContent:'',rows:gd?[...gd.querySelectorAll('.swf2-gd-r b')].map(b=>b.textContent):[],on:gd?(gd.querySelector('.swf2-gd-r.on b')||{}).textContent:'',
    best:best.p.nom,b:gd?gd.querySelector('.swf2-gd-b').textContent:''}});
ok(g1.la&&/^À plat chaque soir à 22:59/.test(g1.nuit)&&g1.rows.length===4,'le guide d’Apex : l’encart « Pour le swing » entre le bandeau et l’essentiel, son heure de flat, ses '+g1.rows.length+' formules');
ok(g1.on===g1.best&&g1.b.indexOf(g1.best)>0,'la formule la plus adaptée au swing chez Apex : '+g1.best+' (EOD ; à égalité, la moins chère)');
await shot('06_guide');
await p.evaluate(()=>{cpfAller('liste')});await pause(300);
const r1=await regles('#cpf-host,#cpf-portail');
ok(!r1.debord&&!r1.title&&!r1.natif,'le comparateur en Swing : rien ne déborde, aucune bulle title, rien de natif');

// ═══ 3. Cycles en mode Swing ═══
await p.evaluate(()=>{switchView('sim')});await pause(1500);
await p.evaluate(()=>{document.querySelectorAll('#view-sim .cpx-rv').forEach(e=>e.classList.add('vu','fini'));document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})});await pause(200);
const y1=await p.evaluate(()=>{
  const d=getUserData(),A=d.accounts, cle=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  const att=mode=>{const o={};Object.keys(A).forEach(k=>{const a=A[k];if(!a||['blown','passed','archived'].includes(a.state))return;const m=a.mode||'scalping';if(mode==='swing'?m==='scalping':m==='swing')return;o[cle(a.propFirm)]=(o[cle(a.propFirm)]||0)+1});return o};
  const sw=att('swing');
  const cartes=[...document.querySelectorAll('#sim-cartes .cy2-f')].map(c=>({nom:c.dataset.cyF,n:c.querySelector('.cy2-f-n').textContent.replace(/\s+/g,' ').trim(),p:[...c.querySelectorAll('.swf2-cy .swf2-p .swf2-pt')].map(x=>x.textContent)}));
  const apex=cpfFirme('apex').evals[0].tailles[0];
  return {cartes,faux:cartes.filter(c=>+c.n.split(' ')[0]!==(sw[cle(c.nom)]||0)||!/en swing$/.test(c.n)).map(c=>c.nom+' '+c.n),
    apexP:(cartes.find(c=>c.nom==='Apex')||{p:[]}).p.join('|'),apexDD:apex.ddType};
});
ok(y1.cartes.length===12&&y1.cartes.every(c=>c.p.length===5),'chaque carte de firme porte sa lecture swing (cinq pastilles, '+y1.cartes.length+' firmes)');
ok(!y1.faux.length,'« ce que tu détiens chez elle » compte les comptes du swing (Apex : '+(y1.cartes.find(c=>c.nom==='Apex')||{}).n+', Lucid : '+(y1.cartes.find(c=>c.nom==='Lucid')||{}).n+')'+(y1.faux.length?' — '+y1.faux.join(', '):''));
ok(/^À plat chaque soir à 22:59\|Drawdown trailing\|/.test(y1.apexP)&&y1.apexDD==='TRAIL','la lecture de la taille choisie (Apex Intraday 25K : '+y1.apexP.replace(/\|/g,' · ')+')');
const y2=await p.evaluate(()=>{const D=cy2Donnees(),X=rvCalc(D);return {H:Object.keys(X.Hs.H).sort().join(),r0:X.P.raisons[0]&&X.P.raisons[0].k,t0:X.P.raisons[0]&&X.P.raisons[0].t,
  apex:X.O.apex.map(x=>x.p).filter((x,i,a)=>a.indexOf(x)===i).sort().join(),marques:document.querySelectorAll('#view-sim .swf2-rvt').length,
  livre:X.L.recu,sans:(()=>{const d=getUserData(),f=jdFiltreLignes('swing',d),A=d.accounting||{};(A.expenses||[]).filter(f);(A.payouts||[]).filter(f);return f.sans})()}});
ok(/apex/.test(y2.H)&&/tpt/.test(y2.H)&&!/mff|lucid/.test(y2.H)&&/mff/.test(cy0.H),'Réinvestir lit ses verdicts sur les comptes du swing ('+y2.H+' ; en Scalping : '+cy0.H+')');
ok(y2.r0==='swing'&&/Lu sur tes comptes du swing/.test(y2.t0)&&/cagnotte, elle, reste une seule/.test(y2.t0)&&y2.livre===2120,'le plan dit qu’il est lu sur le swing ; la cagnotte reste une seule (tous les payouts : $'+y2.livre+')');
ok(y2.sans>0?new RegExp(y2.sans+' lignes? de ta comptabilité ne nomme(?:nt)? aucun compte').test(y2.t0):!/ne nomme/.test(y2.t0),'les lignes de la comptabilité qui ne nomment aucun compte ('+y2.sans+') : le plan le dit — « '+y2.t0+' »');
ok(y2.apex==='eod,eod-sans-activation'&&cy0.apex.split(',').length===4&&y2.marques===2,'chez Apex, seulement les formules EOD pour le swing ('+y2.apex+' ; en Scalping : '+cy0.apex+') ; « Pour le swing » au titre des deux plaques');
await p.evaluate(()=>{const e=document.getElementById('sim-cartes');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-110)});await pause(600);
await shot('07_cycles');
const r2=await regles('#view-sim');
ok(!r2.debord&&!r2.title&&!r2.natif,'Cycles en Swing : rien ne déborde, aucune bulle title, rien de natif');

// ═══ 4. Retour au Scalping : tout comme avant, au caractère près ═══
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});switchView('comparateur')});await pause(700);
const sc1=await p.evaluate(()=>({liste:cpfListeHTML(),guide:cpfGuideHTML(cpfFirme('apex')),presets:CPF_PRESETS.map(x=>x.k).join(),tris:CPX_TRIS.eval.map(x=>x[0]).join()+'|'+CPX_TRIS.fin.map(x=>x[0]).join(),
  fiche:(cpf.fiche=cpfOffres('eval')[3].id,cpfFicheHTML()),preset:cpf.preset,tri:JSON.stringify(cpf.tri),swf:document.querySelectorAll('#cpf-host [class*="swf2-"]').length}));
await p.evaluate(()=>{cpf.fiche='';renderComparateur()});
// (le graphique du drawdown d'un guide tire un identifiant au hasard à chaque dessin : on le neutralise)
const sansHasard=t=>t.replace(/cpxdd([A-Z]+)[a-z0-9]{1,4}/g,'cpxdd$1');
sc0.guide=sansHasard(sc0.guide);sc1.guide=sansHasard(sc1.guide);
const dif=(a,b)=>{if(a===b)return '';let i=0;while(i<a.length&&a[i]===b[i])i++;return ' — écart au caractère '+i+' : « '+a.slice(Math.max(0,i-60),i+80)+' » / « '+b.slice(Math.max(0,i-60),i+80)+' »'};
ok(sc1.liste===sc0.liste&&sc1.guide===sc0.guide&&sc1.fiche===sc0.fiche,'de retour en Scalping, le comparateur, sa fiche et le guide sont identiques au caractère près'+dif(sc0.liste,sc1.liste)+dif(sc0.guide,sc1.guide)+dif(sc0.fiche,sc1.fiche));
ok(sc1.presets===sc0.presets&&sc1.tris===sc0.tris&&sc1.preset===sc0.preset&&sc1.tri===sc0.tri&&!sc1.swf,'les intentions, les tris et le tri choisi d’avant reviennent ('+sc1.tri+')');
await p.evaluate(()=>{switchView('sim')});await pause(1200);
const cy1=await p.evaluate(()=>{const D=cy2Donnees();return {cartes:cy2CartesHTML(D),plan:rvPlanHTML(rvCalc(D)),perm:rvPermHTML(rvCalc(D))}});
ok(cy1.cartes===cy0.cartes&&cy1.plan===cy0.plan&&cy1.perm===cy0.perm,'Cycles en Scalping : les cartes des firmes et Réinvestir identiques au caractère près');

// ═══ 5. Au téléphone : la fiche et le comparateur restent dans l'écran ═══
if(mobile){
  await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});switchView('comparateur')});await pause(800);
  const mo=await p.evaluate(()=>{const i=document.querySelector('#cpf-host .swf2-int'),c=[...i.querySelectorAll('.cpx-int-c')];
    return {plein:c[0].getBoundingClientRect().width>c[1].getBoundingClientRect().width*1.6,debord:document.documentElement.scrollWidth>innerWidth+1}});
  ok(mo.plein&&!mo.debord,'au téléphone : « Pour le swing » sur toute la largeur au-dessus des quatre autres, rien ne déborde');
  await p.evaluate(()=>{const e=document.querySelector('#cpf-host .cpx-c');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-140)});await pause(300);
  await shot('08_cartes');
  await p.click('#cpf-host .cpx-c-in');await pause(500);
  const mf=await p.evaluate(()=>{const R=[...document.querySelectorAll('#cpf-portail .swf2-fi-r')],dr=document.querySelector('#cpf-portail .cpx-dr').getBoundingClientRect();
    return {dans:R.every(r=>{const b=r.getBoundingClientRect();return b.right<=dr.right+1&&b.left>=dr.left-1}),p:R.every(r=>{const b=r.querySelector('.swf2-p').getBoundingClientRect(),q=r.getBoundingClientRect();return b.right<=q.right+1})}});
  ok(mf.dans&&mf.p,'la fiche en feuille : chaque ligne et sa pastille restent dans l’écran');
  await shot('09_fiche');
  await p.keyboard.press('Escape');
}

ok(!natives.length,'aucune fenêtre native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
