// Les stratégies de l'équation du risque (outils/equation/strategies.js, 16 octobre 2026) : la bibliothèque (la stratégie
// d'origine et neuf stratégies connues), ce que chacune fait de l'équation (les lectures notées, les indications, les
// ignorées, l'ordre de leurs trois lectures, ses règles d'entrée, l'arbre, ses réglages conseillés — heures, annonces,
// amplitude), la première question de « Ta stratégie » (souris, clavier, la fiche de la stratégie choisie), l'équation
// d'ICT Silver Bullet (pas de branche, ses trois règles, les niveaux remis dans son ordre, sa fenêtre de New York ramenée
// à Paris, l'avis, le report, la Discipline, le chemin, le Mode Trading), les jours passés relus avec leur stratégie (une
// fiche d'avant = l'origine ; une stratégie supprimée depuis garde son nom et ses règles), revenir à l'origine (la fiche
// nettoyée), créer sa stratégie (trois écrans : son nom et d'où elle part, ce qu'elle attend du marché, ses règles),
// la modifier, la supprimer ; rien de natif, aucun title, rien qui déborde, des cibles de 40 px au doigt.
//   node strategies.mjs [1440 900]      (et 390 844)
// Les fonctions Vercel sont simulées (le Nasdaq relevé le 10 octobre 2026, outils/tests/eqmarche.json) ; l'heure est
// celle du lundi 12 octobre 2026, 08:40 à Paris.
import {ouvrir,S} from './base.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8494,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const nb=s=>String(s==null?'':s).replace(/[  ]/g,' ');
const shot=async n=>p.screenshot({path:S+'shots/st_'+n+'_'+W+'.png'});
const pause=async(ms=260)=>{await p.waitForTimeout(ms)};
const clic=async(sel,ms)=>{await p.click(sel);await pause(ms)};
const reel=JSON.parse(fs.readFileSync(S+'eqmarche.json','utf8'));
const AUJ='2026-10-12',T0=Date.parse('2026-10-12T06:40:00Z');
await p.route(/\/api\/(equation|agenda|marche|fil)/,r=>{const u=new URL(r.request().url());
  const b=/equation/.test(u.pathname)?reel:/agenda/.test(u.pathname)?{t:T0,evts:[],faibles:[],sem:[{de:'2000-01-01',a:'2100-12-31'}]}:/fil/.test(u.pathname)?{t:T0,titres:[]}:{};
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(b)})});

// ── Les données : deux comptes, et trois équations passées (une d'avant les stratégies, une d'ORB, une d'une stratégie
// à toi supprimée depuis) ──
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};currentUser=null;
  const j=(date,pl)=>({pl,date,notes:'',validated:true,status:'',sessions:[],score:3});
  const accounts={
    A1:{propFirm:'Apex Trader Funding',displayName:'Apex 50K',size:50000,phase:'challenge',state:'active',challenge:{target:3000,days:[j('2026-10-07',380),j('2026-10-08',-120)]},funded:{target:250,days:[]},createdAt:'2026-09-20T09:00:00Z'},
    A2:{propFirm:'Take Profit Trader',displayName:'TPT Pro 50K',size:50000,phase:'funded',state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[j('2026-10-09',210)]},createdAt:'2026-09-20T09:00:00Z'}};
  const n=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{niv:v}]));
  const vieille={id:'pzzvieille',nom:'Ma vieille stratégie',perso:true,style:'perso',p:{carnet:{r:'note',o:[0,1,2]},position:{r:'off'}},
    entree:[{id:'e-vx1',nom:'Bougie clôturée',dit:'Une bougie clôturée confirme le signal.'}],arbre:false,conseil:{heures:{sessions:['seance'],perso:[]},annonces:'coupe',amp:1}};
  const rituals={
    // D'avant les stratégies : la stratégie d'origine (la branche, la dynamique et le matelas).
    '2026-10-09':{v:4,marche:'NQ',eq:{amplitude:'Franche'},accs:['A1'],n:n({amplitude:2,retracement:2,jour:1,heure:2,volatilite:2,clipsize:2,position:1,macro:2}),cpt:{A1:{branche:{c:2}}},posee:'2026-10-09T13:00:00Z'},
    // Opening Range Breakout, posée ce jour-là.
    '2026-10-08':{v:5,marche:'NQ',eq:{'e-orb1':'Obligatoire à chaque entrée'},accs:['A1'],n:n({forme:2,amplitude:2,retracement:0,jour:1,heure:2,volatilite:2,carnet:2,clipsize:2,macro:2}),st:eqStSnap(eqStDef('orb'))},
    // Une stratégie à toi, supprimée depuis : la fiche garde son nom et sa règle.
    '2026-10-07':{v:5,marche:'NQ',eq:{},accs:['A1'],n:n({forme:2,amplitude:1}),st:eqStSnap(vieille)}};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,setup:{instruments:['NQ']},accounts,rituals}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
});
await p.clock.install({time:T0});
await p.evaluate(()=>switchView('dashboard'));await pause(500);

// ══════════ 1. Le moteur ══════════
const M=await p.evaluate(()=>{
  const imbr=o=>Array.isArray(o)?o.some(x=>Array.isArray(x)||imbr(x)):o&&typeof o==='object'?Object.values(o).some(imbr):false;
  const o={};
  o.ids=EQ_STRATS.map(s=>s.id);
  o.regles=EQ_STRATS.flatMap(s=>s.entree||[]).map(r=>r.id);
  o.reglesOk=EQ_STRATS.filter(s=>s.id!=='minotor').every(s=>s.entree.length===3&&s.entree.every(r=>/^e-[\w-]{3,20}$/.test(r.id)&&r.nom&&r.regle&&r.dit&&r.dsc));
  o.fiches=EQ_STRATS.every(s=>s.nom&&s.court&&EQ_ST_STYLES[s.style]&&s.origine&&s.dit&&s.etapes.length===4&&s.aime&&s.evite&&s.conseil&&EQ_ANN[s.conseil.annonces]&&s.conseil.amp>0
    &&eqHeuresNet(s.conseil.heures).sessions.join()===s.conseil.heures.sessions.slice().sort((a,b)=>eqSessRang(a)-eqSessRang(b)).join());
  o.perms=EQ_STRATS.every(s=>Object.values(s.p||{}).every(x=>!x.o||eqStPermOk(x.o)));
  o.ampJamaisOff=EQ_STRATS.every(s=>eqStRole(s,'amplitude')!=='off')&&eqStRole({p:{amplitude:{r:'off'}}},'amplitude')==='indic';
  // Une méthode décrite, jamais un conseil d'achat ou de vente.
  o.conseil=EQ_STRATS.map(s=>[s.nom,s.dit,s.aime,s.evite].concat(s.etapes,(s.entree||[]).flatMap(r=>[r.nom,r.regle,r.dit]))).flat().filter(t=>/\b(ach[eè]te[sz]?|achetez|vends|vendez|vente|achat)\b/i.test(t));
  const R=id=>eqStRoles(eqStDef(id));
  o.rMin=R('minotor');o.notesOrig=EQ_NOTES.join();
  o.rOrb=R('orb');o.rAnn=R('annonces');o.rSil=R('silver');
  o.snapOrig=JSON.stringify(eqStSnap(EQ_STRATS[0]))===JSON.stringify(eqStOrigine());
  o.imbr=EQ_STRATS.filter(s=>imbr(eqStSnap(s))||imbr(s)).map(s=>s.id);
  o.aller=EQ_STRATS.every(s=>{const x=eqStSnap(s);return JSON.stringify(JSON.parse(JSON.stringify(x)))===JSON.stringify(x)});
  // L'amplitude conseillée : la base du marché × le facteur de la stratégie, au pas du marché.
  o.amp=['minotor','silver','annonces','scalp'].map(id=>eqStAmpReco({marche:'NQ',strat:id})).join(',');
  // Une fenêtre de New York, ramenée chaque jour à l'heure de Paris (le 28 octobre : Paris à l'heure d'hiver, New York pas encore).
  const NQ=eqMarche('NQ');
  o.sb=['2026-10-12','2026-10-28','2026-11-03'].map(k=>eqHeuresFen({sessions:['ny|10:00|11:00'],perso:[]},NQ,k).t).join(' | ');
  o.ann=eqHeuresFen({sessions:['ny|08:25|09:30']},NQ,'2026-10-12').t;
  o.sbNom=eqHeuresNom({sessions:['ny|10:00|11:00']},NQ,'2026-10-12');
  o.net=JSON.stringify(eqHeuresNet({sessions:['ny|10:00|11:00','ny|25:00|11:00','xx','ouverture','ny|10:00|11:00'],perso:[]}));
  // La fiche suit la stratégie : ce qui n'est plus regardé s'efface, un niveau tapé garde sa lecture.
  const d=getUserData(),avant=d.eqProfil;
  const f={v:5,n:{retracement:{niv:2,man:true},position:{niv:1},carnet:{niv:1}},eq:{branche:'Attends T2',dynamique:'Obligatoire à chaque entrée',retracement:'Net'},
    cpt:{A1:{branche:{c:2},clipsize:{val:1}}},st:eqStOrigine()};
  d.eqProfil={v:1,marche:'NQ',strat:'orb'};eqStSuivre(f);
  o.versOrb={st:f.st.id,ret:f.n.retracement.niv,br:!!f.eq.branche,dyn:!!f.eq.dynamique,cbr:!!f.cpt.A1.branche,clip:!!f.cpt.A1.clipsize,pos:!!f.n.position,retTxt:f.eq.retracement};
  const sig=JSON.stringify(f);eqStSuivre(f);o.idem=JSON.stringify(f)===sig;
  d.eqProfil={v:1,marche:'NQ',strat:'silver'};eqStSuivre(f);
  o.versSil={st:f.st.id,ret:f.n.retracement.niv,pos:!!f.n.position,carnet:!!f.n.carnet};
  d.eqProfil={v:1,marche:'NQ',strat:'minotor'};eqStSuivre(f);o.versMin={st:f.st.id,ret:f.n.retracement.niv};
  if(avant)d.eqProfil=avant;else delete d.eqProfil;
  // Les niveaux : la lecture d'origine (canon) et son rang dans la stratégie.
  const fo={v:5,st:eqStSnap(eqStDef('orb'))},fv4={v:4,st:eqStSnap(eqStDef('orb'))};
  o.niv=[eqStNiv('retracement',2,fo),eqStCanon('retracement',0,fo),eqStNiv('carnet',1,fo),eqStNiv('volatilite',2,fo),eqStNiv('retracement',2,fv4),eqStNiv('retracement',2,{v:5})].join(',');
  o.pour=[eqStPour('retracement',2,fo),eqStPour('retracement',0,fo),eqStPour('volatilite',1,fo)].join(',');
  const pR=RISK_PARAMS.find(x=>x.id==='retracement'),pC=RISK_PARAMS.find(x=>x.id==='carnet');
  o.parRet=eqStPar('retracement',fo,pR).opts.join(',');o.parCar=eqStPar('carnet',fo,pC);o.parCar={opts:o.parCar.opts.join(','),hint:o.parCar.hint};
  o.parRegle=eqStPar('e-orb1',fo);o.parOrig=eqStPar('retracement',{v:5},pR);
  return o;
});
ok(M.ids.length===10&&new Set(M.ids).size===10&&M.ids[0]==='minotor','la bibliothèque : la stratégie d’origine et neuf stratégies connues ('+M.ids.join(', ')+')');
ok(M.reglesOk&&new Set(M.regles).size===M.regles.length&&M.regles.length===27,'chaque stratégie connue a trois règles d’entrée, chacune son identifiant, sa règle, ce qu’elle veut dire et sa ligne de Discipline');
ok(M.fiches,'chaque stratégie a son nom, son court, sa famille, son origine, sa phrase, quatre étapes, quand elle marche, quoi éviter et ses réglages conseillés (heures valides, annonces, amplitude)');
ok(M.perms&&M.ampJamaisOff,'leurs ordres sont des permutations ; l’amplitude n’est jamais ignorée (au plus une indication : son seuil sert partout)');
ok(!M.conseil.length,'aucune ne dit d’acheter ou de vendre'+(M.conseil.length?' : '+M.conseil.join(' | '):''));
ok(M.rMin.notes.join()===M.notesOrig&&M.rMin.indic.join()==='carnet'&&M.rMin.conseil.join()==='branche'&&!M.rMin.off.length&&!Object.keys(M.rMin.ord).length&&M.snapOrig,
  'la stratégie d’origine : exactement les huit paramètres notés d’avant, la tendance en indication, la branche en conseil');
ok(M.rOrb.notes.join()==='amplitude,retracement,jour,heure,volatilite,carnet,clipsize,macro'&&M.rOrb.indic.join()==='position'&&M.rOrb.off.join()==='branche'&&!M.rOrb.conseil.length
  &&JSON.stringify(M.rOrb.ord)==='{"retracement":[2,1,0],"volatilite":[1,0,2],"carnet":[2,0,1]}','Opening Range Breakout : la tendance notée, où on se situe en indication, pas d’arbre, ses lectures réordonnées');
ok(M.rAnn.notes.join()==='amplitude,jour,heure,volatilite,clipsize,macro'&&M.rAnn.indic.join()==='retracement,carnet,position'&&JSON.stringify(M.rAnn.ord)==='{"volatilite":[1,0,2],"macro":[2,1,0]}',
  'Trading des annonces : la news majeure est pour elle (macro réordonnée), trois indications');
ok(M.rSil.indic.join()==='carnet'&&JSON.stringify(M.rSil.ord)==='{"retracement":[0,2,1],"volatilite":[1,0,2]}'&&M.rSil.off.join()==='branche','ICT Silver Bullet : un retracement partiel pour elle, la volatilité endormie contre elle');
ok(!M.imbr.length&&M.aller,'Firestore : aucune stratégie ni fiche ne porte de tableau dans un tableau'+(M.imbr.length?' ('+M.imbr.join(',')+')':''));
ok(M.amp==='60,45,75,25','l’amplitude conseillée sur le Nasdaq : 60 · Silver Bullet 45 · annonces 75 · scalping 25 ('+M.amp+')');
ok(M.sb==='16:00 → 17:00 | 15:00 → 16:00 | 16:00 → 17:00'&&M.ann==='14:25 → 15:30'&&M.sbNom==='Fenêtre Silver Bullet',
  'les fenêtres de New York ramenées à Paris, jour par jour (la semaine du décalage d’octobre comprise) : '+M.sb+' ; les chiffres de 8 h 30 : '+M.ann);
ok(M.net==='{"sessions":["ouverture","ny|10:00|11:00"],"perso":[]}','tes heures gardent une fenêtre de New York, sans doublon ; une heure impossible ou une session inconnue sont écartées');
ok(M.versOrb.st==='orb'&&M.versOrb.ret===0&&!M.versOrb.br&&!M.versOrb.dyn&&!M.versOrb.cbr&&M.versOrb.clip&&M.versOrb.pos&&M.versOrb.retTxt==='Net',
  'la fiche suit la stratégie : la branche (et sa saisie par compte) et les règles d’avant s’effacent ; « Net », tapé, reste « Net » à son nouveau rang (contre toi pour une cassure) '+JSON.stringify(M.versOrb));
ok(M.idem,'la même stratégie : la fiche ne change pas');
ok(M.versSil.st==='silver'&&M.versSil.ret===1&&M.versSil.pos&&M.versSil.carnet&&M.versMin.st==='minotor'&&M.versMin.ret===2,'puis Silver Bullet (« Net » à surveiller) et retour à l’origine (« Net » pour toi) : '+JSON.stringify([M.versSil,M.versMin]));
ok(M.niv==='0,2,2,2,2,2'&&M.pour==='contre toi,pour toi,contre toi','les niveaux : la lecture d’origine et son rang dans la stratégie (une fiche v4 ou sans stratégie : l’ordre d’origine) — '+M.niv+' ; '+M.pour);
ok(M.parRet==='Net,Partiel,Aucun'&&M.parCar.opts==='Équilibré,À sens unique,Tendance nette'&&/sans sens/.test(M.parCar.hint)&&M.parRegle&&M.parRegle.name==='Range posé'&&M.parOrig===null,
  'les trois mots de chaque niveau suivent l’ordre de la stratégie ; une règle d’entrée devient un paramètre (son nom, ce qu’elle veut dire)');

// ══════════ 2. Ta stratégie, la première fois : l'accueil, puis la première question ══════════
await p.evaluate(()=>ouvrirRituel());await p.clock.runFor(800);await pause(500);
// L'accueil d'abord (31 octobre 2026 : « Ton plan de risque, prêt chaque matin ») ; Entrée passe à la première question.
{const w=await p.evaluate(()=>{const z=document.getElementById('eq-cfg');return z?{intro:z.classList.contains('intro'),h:(z.querySelector('#eq-cfg-h')||{}).textContent}:null});
ok(w&&w.intro&&w.h==='Ton plan de risque, prêt chaque matin','la première ouverture : l’accueil (« '+(w&&w.h)+' »)');}
await p.keyboard.press('Enter');await pause(300);
const lib=()=>p.evaluate(()=>{const z=document.getElementById('eq-cfg');if(!z)return null;
  return {h:(z.querySelector('#eq-cfg-h')||{}).textContent,sur:nb((z.querySelector('.eq-cfg-sur')||{}).textContent),cartes:z.querySelectorAll('.eq-cc.stc').length,
    on:[...z.querySelectorAll('.eq-cc.stc[aria-checked="true"]')].map(b=>b.dataset.v).join(),det:(z.querySelector('aside.eq-std b')||{}).textContent,
    detL:z.querySelectorAll('aside.eq-std .eq-std-l').length,etapes:z.querySelectorAll('aside.eq-std .eq-std-et li').length,regles:z.querySelectorAll('aside.eq-std .eq-std-rg li').length,
    prog:[...z.querySelectorAll('.eq-cfg-prog li')].map(l=>l.textContent.trim()).join('|'),cree:!!z.querySelector('[data-f="st-cree"]'),
    reco:!!z.querySelector('.eq-cc.stc[data-v="minotor"] .eq-reco'),focus:(document.activeElement||{}).dataset?.f||''};
  function nb(s){return String(s||'').replace(/[  ]/g,' ')}});
let L=await lib();
ok(L&&L.h==='Quelle est ta stratégie ?'&&L.sur.includes('Question 1 sur 6')&&L.cartes===10&&L.on==='minotor'&&L.det==='Contrarien Minotor'&&L.cree&&L.reco&&/^Stratégie/.test(L.prog),
  'la première ouverture commence par ta stratégie : dix cartes, l’origine choisie et marquée, sa fiche à côté, « Créer ma stratégie » ('+JSON.stringify(L)+')');
await shot('1_biblio');
// Le badge « D'origine » ne passe pas sur le titre de sa carte (bug du 11 novembre 2026), ni sur la coche.
const bad=await p.evaluate(()=>[...document.querySelectorAll('#eq-cfg .eq-cc.stc')].map(c=>{const e=c.querySelector('.eq-reco');if(!e)return null;
  const b=c.querySelector('.eq-cc-t>b'),k=c.querySelector('.eq-cc-ok'),g=document.createRange();g.selectNodeContents(b);
  const rb=[...g.getClientRects()].reduce((m,r)=>Math.max(m,r.right),0),re=e.getBoundingClientRect(),rk=k.getBoundingClientRect();
  return {v:c.dataset.v,titre:Math.round(re.left-rb),coche:Math.round(rk.left-re.right),dedans:re.right<=c.getBoundingClientRect().right}}).filter(Boolean));
ok(bad.length&&bad.every(x=>x.titre>=4&&x.coche>=4&&x.dedans),'le badge « D’origine » laisse sa place au titre et à la coche ('+JSON.stringify(bad)+')');
// Au clavier : les flèches passent d'une carte à l'autre et la choisissent.
await p.focus('#eq-cfg .eq-cc.stc[data-v="minotor"]');await p.keyboard.press('ArrowRight');await pause();
L=await lib();
ok(L.on==='orb'&&L.det==='Opening Range Breakout'&&L.sur.includes('Question 1 sur 5')&&L.focus==='cc-strat-orb'&&!/Arbre/.test(L.prog),'→ : Opening Range Breakout choisie, le focus la suit ; sans arbre, cinq questions ('+L.sur+')');
await clic('#eq-cfg .eq-cc.stc[data-v="silver"]');
L=await lib();
ok(L.on==='silver'&&L.det==='ICT Silver Bullet'&&L.etapes===4&&L.regles===3&&L.detL===9,'un clic : ICT Silver Bullet, sa fiche (quatre étapes, trois règles, ce qui est pour toi puis contre toi, l’un sous l’autre)');
const detTxt=await p.evaluate(()=>document.querySelector('#eq-cfg aside.eq-std').textContent.replace(/[  ]/g,' '));
ok(/Partiel pour toi/.test(detTxt)&&/Aucun contre toi/.test(detTxt)&&/Fenêtre Silver Bullet/.test(detTxt)&&/45 pts/.test(detTxt)&&/Je coupe autour/.test(detTxt)&&/Tendance au carnetIndication/.test(detTxt),
  'sa fiche dit ce que l’équation regarde pour elle et ses réglages conseillés (fenêtre, 45 pts, je coupe autour)');
await shot('2_silver');
// Entrée : la question suivante.
await p.focus('#eq-cfg .eq-cc.stc[data-v="silver"]');await p.keyboard.press('Enter');await pause();
L=await lib();
ok(L.sur.includes('Question 2 sur 5')&&/marché/i.test(L.h),'Entrée : le marché (question 2 sur 5)');
await clic('#eq-cfg .eq-cfg-go');
const amp=await p.evaluate(()=>({v:document.querySelector('#eq-cfg [data-f="amp-val"]').value,t:document.querySelector('#eq-cfg .eq-amp-reco').textContent.replace(/[  ]/g,' ')}));
ok(amp.v==='45'&&/pour ICT Silver Bullet : 0,75 fois la base du marché/.test(amp.t),'l’amplitude de base conseillée suit la stratégie : 45 pts ('+amp.t+')');
await clic('#eq-cfg .eq-cfg-go');
const hr=await p.evaluate(()=>{const b=document.querySelector('#eq-cfg .eq-cc[data-v="ny|10:00|11:00"]');return b?{on:b.getAttribute('aria-checked'),t:b.textContent.replace(/[  ]/g,' '),reco:!!b.querySelector('.eq-reco'),
  ouv:(document.querySelector('#eq-cfg .eq-cc[data-v="ouverture"]')||{}).getAttribute?.('aria-checked')}:null});
ok(hr&&hr.on==='true'&&hr.reco&&/Fenêtre Silver Bullet/.test(hr.t)&&/16:00 → 17:00/.test(hr.t)&&hr.ouv==='false','les heures : sa fenêtre de New York cochée et conseillée, à l’heure de Paris ('+(hr&&hr.t)+')');
await clic('#eq-cfg .eq-cfg-go');
const an=await p.evaluate(()=>{const b=document.querySelector('#eq-cfg .eq-cc[data-k="annonces"][aria-checked="true"]');return b?{v:b.dataset.v,reco:!!b.querySelector('.eq-reco')}:null});
ok(an&&an.v==='coupe'&&an.reco,'les annonces : « je coupe autour », conseillé');
await clic('#eq-cfg .eq-cfg-go');
const rec=await p.evaluate(()=>({h:document.querySelector('#eq-cfg-h').textContent,l:[...document.querySelectorAll('#eq-cfg .eq-rec li, #eq-cfg [data-f^="rec-"]')].length,
  t:[...document.querySelectorAll('#eq-cfg [data-f^="rec-"]')].map(b=>b.dataset.f).join(','),txt:document.querySelector('#eq-cfg .eq-cfg-main').textContent}));
ok(/cinq réponses/.test(rec.h)&&rec.t==='rec-strategie,rec-marche,rec-amplitude,rec-heures,rec-annonces'&&/ICT Silver Bullet/.test(rec.txt)&&/Fenêtre Silver Bullet/.test(rec.txt),
  'le récapitulatif : la stratégie d’abord, puis le marché, l’amplitude, les heures et les annonces ('+rec.h+' ; '+rec.t+')');
await clic('#eq-cfg .eq-cfg-go',500);
const P1=await p.evaluate(()=>getUserData().eqProfil);
ok(P1&&P1.strat==='silver'&&P1.heures.sessions.join()==='ny|10:00|11:00'&&P1.ampMin===45&&P1.annonces==='coupe'&&!P1.passe,'enregistrée : eqProfil.strat = silver, sa fenêtre, 45 pts, je coupe autour');

// ══════════ 3. L'équation d'ICT Silver Bullet ══════════
await p.clock.runFor(600);await pause(400);
const V=()=>p.evaluate(()=>{const v=id=>document.getElementById('eq-vo-'+id),cl=id=>{const b=v(id);return b?(b.className.match(/\be-(\w+)/)||[])[1]:null};
  return {br:!!v('branche'),dyn:!!v('dynamique'),mat:!!v('matelas'),r:['e-sb1','e-sb2','e-sb3'].map(x=>!!v(x)),comptes:document.querySelectorAll('#eq-f-comptes .eq-vo').length,
    entree:document.querySelectorAll('#eq-f-entree .eq-vo').length,ret:cl('retracement'),vol:cl('volatilite'),car:cl('carnet'),pos:cl('position'),mac:cl('macro'),
    heure:(v('heure')||{}).textContent?.replace(/[  ]/g,' '),st:EQ.f.st&&EQ.f.st.id,ver:EQ.f.v,A:{ret:EQ.auto.retracement&&[EQ.auto.retracement.niv,EQ.auto.retracement.nivO],vol:EQ.auto.volatilite&&[EQ.auto.volatilite.niv,EQ.auto.volatilite.nivO]},
    regime:eqRegime(),stp:document.querySelector('#eq .eq-stp')?{t:document.querySelector('#eq .eq-stp').textContent,dis:document.querySelector('#eq .eq-stp').disabled}:null,
    lock:EQ_LOCK.join(),conseil:EQ_CONSEIL.join(),indic:EQ_INDIC.join(),notes:eqNotes(EQ.f).join(),strB:document.querySelector('#eq .eq-strat-b').getAttribute('aria-label')}});
let E=await V();
ok(E.st==='silver'&&E.ver>=5&&!E.br&&!E.dyn&&!E.mat&&E.r.every(Boolean)&&E.comptes===1&&E.entree===3,'l’équation suit Silver Bullet : pas de branche, ses trois règles à la place de la dynamique et du matelas, ta taille seule dans « Tes comptes » '+JSON.stringify(E.r));
ok(E.A.ret&&E.A.ret[0]===1&&E.A.ret[1]===2&&E.ret==='n1'&&E.A.vol[0]===2&&E.vol==='n2'&&E.regime==='ideale','les niveaux remis dans son ordre : « Net » (le retracement du jour) devient « à surveiller », « Idéale » reste pour toi ; le régime lit la lecture d’origine');
ok(E.car==='i'&&E.pos&&E.pos!=='i'&&E.lock==='e-sb1,e-sb2,e-sb3'&&E.conseil===''&&E.indic==='carnet'&&E.notes==='amplitude,retracement,jour,heure,volatilite,clipsize,position,macro','la tendance en indication, où on se situe notée ('+E.notes+')');
ok(/16:00 → 17:00/.test(E.heure),'l’heure : sa fenêtre de New York, à Paris ('+E.heure+')');
ok(E.stp&&/Silver Bullet/.test(E.stp.t)&&!E.stp.dis&&/ICT Silver Bullet/.test(E.strB),'la pastille du haut et « Mes réglages » la nomment');
if(mobile)ok(await p.evaluate(()=>document.querySelector('#eq .eq-stp').getBoundingClientRect().height>=39.5),'au doigt, la pastille de la stratégie fait 40 px');
await shot('3_eq_silver');
// La famille d'une seule tuile garde son titre sur une ligne.
const fh=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-fv')].map(s=>{const h=s.querySelector('.eq-fv-h');return {id:s.id,deb:h.scrollWidth>s.getBoundingClientRect().width+1,haut:h.getBoundingClientRect().height}}));
ok(fh.every(x=>!x.deb&&x.haut<40),'chaque famille garde son titre sur une ligne, dans sa largeur (« Tes comptes » n’a plus qu’une tuile) '+JSON.stringify(fh.filter(x=>x.deb||x.haut>=40)));

// ══════════ 4. La fiche d'une règle, et la Discipline ══════════
await clic('#eq-vo-e-sb1',400);
const R1=await p.evaluate(()=>{const m=document.getElementById('eq-vf');return m?{lab:m.getAttribute('aria-label'),t:m.textContent.replace(/[  ]/g,' '),et:m.querySelectorAll('.eq-lock-v .eq-st-et li').length,
  lu:(m.querySelector('.eq-lock-v .eq-lu-t')||{}).textContent,btn:!!m.querySelector('.eq-lock .eq-lien[data-id="e-sb1"]')}:null});
ok(R1&&R1.lab==='Liquidité prise'&&/Pas de balayage, pas d’entrée\./.test(R1.t)&&/Obligatoire à chaque entrée/.test(R1.t)&&R1.et===4&&R1.lu==='ICT Silver Bullet, pas à pas'&&R1.btn,
  'la fiche d’une règle : son nom, sa règle, « Obligatoire à chaque entrée », la méthode pas à pas, « Ajouter à ma Discipline »');
await shot('4_regle');
await clic('#eq-vf .eq-lock .eq-lien[data-id="e-sb1"]');await p.waitForSelector('.jda-ov:not(.sort)');await pause(100);
const dq=await p.evaluate(()=>document.querySelector('.jda-ov').textContent);
await p.click('.jda-ok');await p.waitForFunction(()=>!document.querySelector('.jda-ov'));await pause(250);
const dsc=await p.evaluate(()=>{const r=(riskData().regles||[]).find(x=>x.label==='Liquidité prise avant d’entrer');return {r,dans:!!document.querySelector('#eq-vf .eq-lock-dsc')}});
ok(/Liquidité prise avant d’entrer/.test(dq)&&dsc.r&&dsc.r.desc==='Non négociable : pas de balayage, pas d’entrée.'&&!dsc.r.accounts.length&&dsc.dans,'« Ajouter à ma Discipline » : confirmée, la règle rejoint ta Discipline (« Liquidité prise avant d’entrer »), la fiche le dit');
await p.keyboard.press('Escape');await pause(300);
ok(await p.evaluate(()=>!EQ.voir&&document.activeElement&&document.activeElement.id==='eq-vo-e-sb1'),'Échap : retour au tableau, le focus sur sa tuile');

// ══════════ 5. Le chemin : « À chaque entrée » ══════════
await p.evaluate(()=>{eqMode('pas');eqPasAller(eqCheminEtapes().indexOf('entree'))});await pause(400);
const C1=await p.evaluate(()=>{const z=document.querySelector('#eq .eq-ch-lock');return z?{n:z.querySelectorAll('.eq-ch-lk').length,noms:[...z.querySelectorAll('.eq-ch-lk b')].map(b=>b.textContent).join('|'),
  d1:!!document.querySelector('[data-f="ch-dsc-e-sb1"]'),d2:!!document.querySelector('[data-f="ch-dsc-e-sb2"]'),lu:(document.querySelector('#eq .eq-lock-v .eq-lu-t')||{}).textContent,
  et:eqCheminEtapes().join()}:null});
ok(C1&&C1.n===3&&C1.noms==='Liquidité prise|Déplacement et FVG|Dans la fenêtre'&&!C1.d1&&C1.d2&&C1.lu==='ICT Silver Bullet, pas à pas'&&!/branche|dynamique|matelas/.test(C1.et),
  'le chemin : ses trois règles à l’étape « À chaque entrée » (celle déjà dans ta Discipline le dit), sa méthode pas à pas, aucune branche ('+(C1&&C1.et)+')');
await p.keyboard.press('Escape');await pause(300);

// ══════════ 6. L'avis, poser, le report ══════════
await clic('#eq [data-f="fq-et-2"]',400);
const AV=await p.evaluate(()=>eqAvisPropose());
ok(/Ta stratégie : ICT Silver Bullet\./.test(AV)&&/Liquidité prise, déplacement et FVG et dans la fenêtre à chaque entrée, sinon pas d’entrée\./.test(AV)&&!/branche|attends T/i.test(AV),
  'l’avis nomme ta stratégie et rappelle ses règles (les sigles gardés : « FVG »), sans branche');
await p.evaluate(()=>{const b=document.querySelector('#eq .eq-poser,#eq [data-f="h-poser"]');if(b)b.click();else eqPoser()});await pause(500);
const PO=await p.evaluate(()=>{const f=getUserData().rituals['2026-10-12'],a=getUserData().accounts.A1.challenge.days.find(x=>x.date==='2026-10-12');
  return {posee:!!f.posee,e1:f.eq['e-sb1'],br:f.eq.branche,dyn:f.eq.dynamique,st:f.st&&f.st.id,risk:a&&a.risk,cbr:Object.values(f.cpt||{}).some(c=>c&&c.branche)}});
ok(PO.posee&&PO.e1==='Obligatoire à chaque entrée'&&PO.br===undefined&&PO.dyn===undefined&&PO.st==='silver'&&!PO.cbr,'posée : la fiche garde sa stratégie et ses règles (« Obligatoire à chaque entrée »), sans branche ni dynamique');
ok(PO.risk&&/16:00 → 17:00/.test(nb(PO.risk.heure))&&PO.risk.branche===undefined&&PO.risk.clipsize&&PO.risk.amplitude,'le report sur la séance du compte : son amplitude, sa fenêtre, sa taille, pas de branche '+JSON.stringify(PO.risk));
// Le Mode Trading lit une équation sans arbre.
const MTp=await p.evaluate(()=>{try{const P=mtPlan(),h=mtPlanHTML();return {e:P.etat,h:h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' '),c:mtPlanMots(P,mtPlanCompte(P,'A1')||{}).join(' · ')}}catch(e){return {err:String(e)}}});
ok(MTp.e==='posee'&&!/attends|T\d/.test(MTp.h)&&/clip/.test(MTp.h)&&!MTp.err,'le Mode Trading : le plan du jour sans branche ('+(MTp.err||MTp.h.slice(0,120))+')');

// ══════════ 7. Les jours passés, chacun avec sa stratégie ══════════
await p.evaluate(()=>eqAller('2026-10-09'));await pause(450);E=await V();
const J9=await p.evaluate(()=>({k:EQ.k,lock:EQ_LOCK.join()}));
ok(J9.k==='2026-10-09'&&E.br&&E.dyn&&E.mat&&!E.r.some(Boolean)&&E.stp&&E.stp.dis&&/Contrarien/.test(E.stp.t)&&J9.lock==='dynamique,matelas','une équation d’avant les stratégies se relit avec celle d’origine : la branche, la dynamique et le matelas (la pastille, éteinte, la nomme)');
await p.evaluate(()=>eqAller('2026-10-08'));await pause(450);
const J8=await p.evaluate(()=>({k:EQ.k,orb:!!document.getElementById('eq-vo-e-orb1'),br:!!document.getElementById('eq-vo-branche'),stp:document.querySelector('#eq .eq-stp').textContent,
  ret:(document.getElementById('eq-vo-retracement').className.match(/\be-(\w+)/)||[])[1],pos:!!document.getElementById('eq-vo-position')&&document.getElementById('eq-vo-position').className}));
ok(J8.k==='2026-10-08'&&J8.orb&&!J8.br&&/ORB/.test(J8.stp)&&J8.ret==='n0'&&/\be-i\b/.test(J8.pos),'le jour d’Opening Range Breakout : ses règles, pas de branche, son retracement « Aucun » contre elle, où on se situe en indication');
await p.evaluate(()=>eqAller('2026-10-07'));await pause(450);
await clic('#eq-vo-e-vx1',400);
const J7=await p.evaluate(()=>{const m=document.getElementById('eq-vf');return {k:EQ.k,lab:m&&m.getAttribute('aria-label'),l:m?m.querySelectorAll('.eq-lock-v .eq-st-et.l li').length:0,lu:m&&(m.querySelector('.eq-lock-v .eq-lu-t')||{}).textContent,
  pos:!!document.getElementById('eq-vo-position'),stp:(document.querySelector('#eq .eq-stp')||{}).textContent}});
ok(J7.k==='2026-10-07'&&J7.lab==='Bougie clôturée'&&J7.l===1&&J7.lu==='Ma vieille stratégie','une stratégie à toi, supprimée depuis : son jour garde son nom et sa règle');
await p.keyboard.press('Escape');await pause(250);
await p.evaluate(()=>eqAller('2026-10-12'));await pause(450);

// ══════════ 8. Revenir à la stratégie d'origine : la fiche du jour suit ══════════
await clic('#eq .eq-strat-b',400);
await clic('#eq-cfg [data-f="rec-strategie"]',350);
await clic('#eq-cfg .eq-cc.stc[data-v="minotor"]',300);
const P8=await p.evaluate(()=>({prog:[...document.querySelectorAll('#eq-cfg .eq-cfg-prog li')].map(l=>l.textContent.trim()).join('|'),heures:EQ.cfg.P.heures.sessions.join(),amp:EQ.cfg.P.ampMin,ann:EQ.cfg.P.annonces}));
ok(/Arbre/.test(P8.prog)&&P8.heures==='ouverture'&&P8.amp===60&&P8.ann==='reduis','l’origine reprend ses réglages conseillés (l’ouverture, 60 pts, je réduis) et la question de l’arbre revient');
await clic('#eq-cfg .eq-cfg-go',350);
const r8=await p.evaluate(()=>({h:document.querySelector('#eq-cfg-h').textContent,t:[...document.querySelectorAll('#eq-cfg [data-f^="rec-"]')].map(b=>b.dataset.f).join(',')}));
ok(r8.h==='Tes réglages'&&r8.t==='rec-strategie,rec-marche,rec-amplitude,rec-heures,rec-arbre,rec-annonces','retour au récapitulatif : six réponses, l’arbre revenu ('+r8.t+')');
await clic('#eq-cfg .eq-cfg-go',600);await p.clock.runFor(400);await pause(300);
E=await V();
const F8=await p.evaluate(()=>{const f=getUserData().rituals['2026-10-12'];return {st:f.st.id,e1:f.eq['e-sb1'],strat:getUserData().eqProfil.strat}});
ok(F8.strat==='minotor'&&F8.st==='minotor'&&F8.e1===undefined&&E.br&&E.dyn&&E.mat&&!E.r.some(Boolean)&&E.ret==='n2'&&E.comptes===2,'de retour à l’origine : la fiche du jour la suit (les règles de Silver Bullet effacées), la branche revient, « Net » pour toi');

// ══════════ 9. Créer ma stratégie ══════════
const cr=()=>p.evaluate(()=>{const z=document.getElementById('eq-cfg'),x=EQ.cfg&&EQ.cfg.cree;return {sur:((z&&z.querySelector('.eq-cfg-sur'))||{}).textContent,h:((z&&z.querySelector('#eq-cfg-h'))||{}).textContent,
  msg:((z&&z.querySelector('.eq-stb-msg'))||{}).textContent||'',focus:(document.activeElement&&document.activeElement.dataset||{}).f||'',S:x?JSON.parse(JSON.stringify(x.S)):null}});
await clic('#eq .eq-strat-b',400);await clic('#eq-cfg [data-f="rec-strategie"]',350);
await clic('#eq-cfg [data-f="st-cree"]',350);
let K=await cr();
ok(/Écran 1 sur 3/.test(K.sur)&&K.h==='Ta stratégie, à toi'&&K.S&&K.S.depuis==='zero'&&!K.S.entree.length,'« Créer ma stratégie » : écran 1 sur 3, de zéro');
await clic('#eq-cfg .eq-cfg-go');K=await cr();
ok(/Écran 1 sur 3/.test(K.sur)&&K.msg.includes('Donne un nom à ta stratégie.')&&K.focus==='cr-nom','sans nom, elle ne continue pas : le message, le focus sur le nom');
await p.fill('#eq-cfg [data-f="cr-nom"]','Ma cassure de 15:30');await pause(150);
K=await cr();ok(!K.msg,'le message s’efface dès qu’un nom est tapé');
await clic('#eq-cfg [data-f="cr-d-orb"]');K=await cr();
ok(K.S.depuis==='orb'&&K.S.entree.length===3&&K.S.p.retracement.o.join()==='2,1,0'&&K.S.nom==='Ma cassure de 15:30'&&/Opening Range Breakout/.test(await p.evaluate(()=>document.querySelector('#eq-cfg .eq-cfg-n').textContent)),
  '« Elle part de » Opening Range Breakout : ses lectures et ses règles, le nom gardé');
await shot('5_cree0');
// Entrée : du nom à la phrase, puis à l'écran suivant.
await p.focus('#eq-cfg [data-f="cr-nom"]');await p.keyboard.press('Enter');await pause(200);
K=await cr();ok(K.focus==='cr-dit','Entrée dans le nom : la phrase');
await p.keyboard.type('Je suis la cassure du range des 15 premières minutes.');await p.keyboard.press('Enter');await pause(300);
K=await cr();ok(/Écran 2 sur 3/.test(K.sur)&&K.S.dit==='Je suis la cassure du range des 15 premières minutes.','Entrée dans la phrase : l’écran suivant, ce qu’elle attend du marché');
const m2=await p.evaluate(()=>({n:document.querySelectorAll('#eq-cfg .eq-cr-p').length,ampOff:!!document.querySelector('#eq-cfg [data-f="cr-r-amplitude-off"]'),
  ret:[...document.querySelectorAll('#eq-cfg .eq-cr-p')].find(l=>/Retracement/.test(l.textContent)).querySelectorAll('.eq-cr-o li b').length}));
ok(m2.n===6&&!m2.ampOff&&m2.ret===3,'six lectures, chacune notée, en indication ou ignorée (l’amplitude ne s’ignore pas) ; une lecture notée range ses trois lectures');
await clic('#eq-cfg [data-f="cr-r-position-off"]');await clic('#eq-cfg [data-f="cr-r-macro-indic"]');
// Retracement : « Aucun » (pour toi) descend d'un cran ; le focus le suit.
await clic('#eq-cfg [data-f="cr-o-retracement-0-d"]',300);
K=await cr();
const o2=await p.evaluate(()=>[...[...document.querySelectorAll('#eq-cfg .eq-cr-p')].find(l=>/Retracement/.test(l.textContent)).querySelectorAll('.eq-cr-o li b')].map(b=>b.textContent).join(','));
ok(K.S.p.position.r==='off'&&K.S.p.macro.r==='indic'&&K.S.p.retracement.o.join()==='2,0,1'&&o2==='Partiel,Aucun,Net'&&/^cr-o-retracement-0-/.test(K.focus),
  'où on se situe ignorée, la macro en indication, le retracement réordonné (Partiel pour toi, Aucun, Net contre toi), le focus suit « Aucun » ('+K.focus+')');
// Au clavier : ← → dans un sélecteur segmenté.
await p.focus('#eq-cfg [data-f="cr-r-carnet-note"]');await p.keyboard.press('ArrowRight');await pause(250);
const k1=(await cr()).S.p.carnet.r;await p.keyboard.press('ArrowLeft');await pause(250);K=await cr();
ok(k1==='indic'&&K.S.p.carnet.r==='note'&&K.focus==='cr-r-carnet-note','← → dans « notée · indication · ignorée » : la tendance passe en indication, puis revient notée');
await shot('6_cree1');
await clic('#eq-cfg .eq-cfg-go');K=await cr();
ok(/Écran 3 sur 3/.test(K.sur)&&K.S.entree.length===3,'écran 3 : ses règles d’entrée');
await clic('#eq-cfg [data-f="cr-x-2"]',300);K=await cr();
ok(K.S.entree.length===2&&K.focus==='cr-x-1','retirer une règle (le focus passe à la précédente)');
await clic('#eq-cfg [data-f="cr-s-0"]',300);K=await cr();
const sug=await p.evaluate(()=>document.querySelector('#eq-cfg [data-f="cr-s-0"]').disabled);
ok(K.S.entree.length===3&&K.S.entree[2].nom==='Stop posé avant d’entrer'&&sug,'une idée ajoutée d’un clic (puis éteinte)');
await clic('#eq-cfg [data-f="cr-plus"]',300);K=await cr();
ok(K.S.entree.length===4&&K.focus==='cr-r-3','« Ajouter une règle » : une ligne vide, le focus dedans');
await p.keyboard.type('Volume au-dessus de la moyenne');await pause(150);
await clic('#eq-cfg [data-f="cc-cr-arbre-1"]');K=await cr();
ok(K.S.arbre===true&&await p.evaluate(()=>document.querySelector('#eq-cfg [data-f="cc-cr-arbre-1"]').getAttribute('aria-checked'))==='true','« J’entre par séquences » : l’arbre T1 → T4');
await shot('7_cree2');
// Retour, puis en avant : rien n'est perdu.
await clic('#eq-cfg [data-f="cfg-retour"]');K=await cr();
ok(/Écran 2 sur 3/.test(K.sur)&&K.S.p.position.r==='off','Retour : l’écran 2, tel que laissé');
await clic('#eq-cfg .eq-cfg-go');K=await cr();
ok(K.S.entree.length===4&&K.S.entree[3].nom==='Volume au-dessus de la moyenne','en avant : les quatre règles sont là');
await clic('#eq-cfg .eq-cfg-go',400);
const F9=await p.evaluate(()=>({cree:!!(EQ.cfg&&EQ.cfg.cree),h:document.querySelector('#eq-cfg-h').textContent,t:[...document.querySelectorAll('#eq-cfg [data-f^="rec-"]')].map(b=>b.dataset.f).join(','),
  txt:document.querySelector('#eq-cfg .eq-cfg-main').textContent,persos:EQ.cfg.persos.length,strat:EQ.cfg.P.strat,arbre:!!EQ.cfg.P.arbre,mod:EQ.cfg.mod,d:getUserData().eqStrategies}));
ok(!F9.cree&&F9.h==='Tes réglages'&&/rec-arbre/.test(F9.t)&&/Ma cassure de 15:30/.test(F9.txt)&&F9.persos===1&&/^p/.test(F9.strat)&&F9.arbre&&F9.mod==null&&F9.d===undefined,
  '« Utiliser cette stratégie » : retour au récapitulatif (ouvert par « Modifier »), elle est choisie, l’arbre en question ; rien d’écrit avant « Enregistrer »');
await shot('8_recap');
await clic('#eq-cfg .eq-cfg-go',600);await p.clock.runFor(400);await pause(300);
const F10=await p.evaluate(()=>{const d=getUserData(),s=(d.eqStrategies||[])[0];
  const imbr=o=>Array.isArray(o)?o.some(x=>Array.isArray(x)||imbr(x)):o&&typeof o==='object'?Object.values(o).some(imbr):false;
  return {n:(d.eqStrategies||[]).length,s,strat:d.eqProfil.strat,imbr:imbr(d.eqStrategies)||imbr(d.rituals['2026-10-12']),st:d.rituals['2026-10-12'].st}});
ok(F10.n===1&&F10.s.nom==='Ma cassure de 15:30'&&F10.s.perso&&F10.s.p.position.r==='off'&&F10.s.p.retracement.o.join()==='2,0,1'&&F10.s.p.macro.r==='indic'&&F10.s.arbre===true
  &&F10.s.entree.map(r=>r.nom).join('|')==='Range posé|Clôture hors du range|Stop posé avant d’entrer|Volume au-dessus de la moyenne'&&F10.strat===F10.s.id&&!F10.imbr,
  'enregistrée : data.eqStrategies (ses lectures, son ordre, ses quatre règles, l’arbre), choisie, sans tableau dans un tableau');
E=await V();
const E10=await p.evaluate(()=>({pos:!!document.getElementById('eq-vo-position'),mac:(document.getElementById('eq-vo-macro')||{}).className,regles:EQ_LOCK.length,
  stp:document.querySelector('#eq .eq-stp').textContent,haut:document.getElementById('eq-haut-s')?document.getElementById('eq-haut-s').textContent:''}));
ok(E.br&&!E10.pos&&/\be-i\b/.test(E10.mac)&&E10.regles===4&&E.ret==='n0'&&/Ma cassure de 15:30/.test(E10.stp)&&F10.st.nom==='Ma cassure de 15:30',
  'l’équation suit ta stratégie : la branche (l’arbre), où on se situe ignorée, la macro en indication, quatre règles, « Net » contre toi');
await shot('9_eq_perso');

// ══════════ 10. La modifier, puis la supprimer ══════════
await clic('#eq .eq-strat-b',400);await clic('#eq-cfg [data-f="rec-strategie"]',350);
const L10=await lib();
ok(L10.on===F10.s.id&&await p.evaluate(()=>!!document.querySelector('#eq-cfg .eq-stg-t')&&!!document.querySelector('#eq-cfg [data-f="st-mod"]')&&!!document.querySelector('#eq-cfg [data-f="st-sup"]')),
  'elle est dans « Tes stratégies », sa fiche propose de la modifier ou de la supprimer');
await clic('#eq-cfg [data-f="st-mod"]',350);K=await cr();
ok(K.h==='Modifier ta stratégie'&&K.S.nom==='Ma cassure de 15:30'&&!(await p.evaluate(()=>!!document.querySelector('#eq-cfg .eq-cr-dep'))),'« Modifier ma stratégie » : son nom, sans « Elle part de »');
await p.fill('#eq-cfg [data-f="cr-nom"]','Ma cassure v2');await pause(120);
// Échap au premier écran, avec des changements : une confirmation ; « Continuer » garde la saisie.
await p.evaluate(()=>document.activeElement&&document.activeElement.blur());await p.keyboard.press('Escape');await p.waitForSelector('.jda-ov:not(.sort)');await pause(100);
const q10=await p.evaluate(()=>({t:document.querySelector('.jda-ov .jda-t').textContent,rouge:!!document.querySelector('.jda-ok.rouge')}));
await p.click('.jda-non');await p.waitForFunction(()=>!document.querySelector('.jda-ov'));await pause(200);K=await cr();
ok(q10.t==='Abandonner les changements ?'&&q10.rouge&&K.S&&K.S.nom==='Ma cassure v2','Échap avec des changements : « Abandonner les changements ? » en rouge ; « Continuer » garde la saisie');
await clic('#eq-cfg .eq-cfg-go');await clic('#eq-cfg .eq-cfg-go');await clic('#eq-cfg .eq-cfg-go',400);
await clic('#eq-cfg .eq-cfg-go',600);await p.clock.runFor(400);await pause(300);
const F11=await p.evaluate(()=>{const d=getUserData();return {n:d.eqStrategies.length,nom:d.eqStrategies[0].nom,st:d.rituals['2026-10-12'].st.nom,stp:document.querySelector('#eq .eq-stp').textContent}});
ok(F11.n===1&&F11.nom==='Ma cassure v2'&&F11.st==='Ma cassure v2'&&/Ma cassure v2/.test(F11.stp),'modifiée : le nouveau nom, sur la fiche du jour aussi');
await clic('#eq .eq-strat-b',400);await clic('#eq-cfg [data-f="rec-strategie"]',350);
await clic('#eq-cfg [data-f="st-sup"]',100);await p.waitForSelector('.jda-ov:not(.sort)');await pause(100);
const q11=await p.evaluate(()=>({t:document.querySelector('.jda-ov .jda-t').textContent,rouge:!!document.querySelector('.jda-ok.rouge')}));
await p.click('.jda-ok');await p.waitForFunction(()=>!document.querySelector('.jda-ov'));await pause(300);
L=await lib();
ok(q11.t==='Supprimer « Ma cassure v2 » ?'&&q11.rouge&&L.on==='minotor'&&L.cartes===10&&!(await p.evaluate(()=>!!document.querySelector('#eq-cfg .eq-stg-t'))),'« Supprimer » : confirmée en rouge, l’origine reprend sa place');
await clic('#eq-cfg .eq-cfg-go',350);await clic('#eq-cfg .eq-cfg-go',600);await p.clock.runFor(400);await pause(300);
const F12=await p.evaluate(()=>{const d=getUserData();return {s:d.eqStrategies,strat:d.eqProfil.strat,st:d.rituals['2026-10-12'].st.id}});
ok(F12.s===undefined&&F12.strat==='minotor'&&F12.st==='minotor','supprimée à l’enregistrement : plus de stratégie à toi, l’origine choisie, la fiche du jour la suit');

// ══════════ 11. Rien de natif, rien qui déborde, des cibles de 40 px au doigt ══════════
const audit=()=>p.evaluate(mob=>{const z=document.getElementById('eq-cfg')||document.getElementById('eq');
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
  const petits=mob?[...z.querySelectorAll('button,input,textarea')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.height<39.5&&!e.closest('.eq-cfg-k')&&!e.classList.contains('eq-cc-ok')}).map(e=>(e.dataset.f||e.className)+':'+Math.round(e.getBoundingClientRect().height)):[];
  const deb=[...z.querySelectorAll('*')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1||r.left<-1}).filter(e=>!e.closest('.eq-cfg-prog,.eq-cr-dep,.eq-nav'))
    .map(e=>e.tagName+'.'+String(e.className).split(' ')[0]).slice(0,6);
  return {titles:document.querySelectorAll('#eq [title]').length,selects:document.querySelectorAll('#eq select').length,cases:document.querySelectorAll('#eq input[type=checkbox]').length,
    hscroll:document.documentElement.scrollWidth>innerWidth+1,petits,deb}},mobile);
await clic('#eq .eq-strat-b',400);await clic('#eq-cfg [data-f="rec-strategie"]',350);
const A1=await audit();await shot('10_biblio_fin');
await clic('#eq-cfg [data-f="st-cree"]',350);await p.fill('#eq-cfg [data-f="cr-nom"]','Essai');await clic('#eq-cfg [data-f="cr-d-vwap"]');
const A2=await audit();await clic('#eq-cfg .eq-cfg-go');const A3=await audit();await shot('11_cree_marche');await clic('#eq-cfg .eq-cfg-go');const A4=await audit();await shot('12_cree_regles');
for(const [n,a] of [['la bibliothèque',A1],['l’écran 1',A2],['l’écran 2',A3],['l’écran 3',A4]])
  ok(!a.titles&&!a.selects&&!a.cases&&!a.hscroll&&!a.deb.length&&!a.petits.length,n+' : ni title, ni select, ni case native, rien qui déborde'+(mobile?', des cibles de 40 px':'')+(a.deb.length||a.petits.length?' '+JSON.stringify([a.deb,a.petits]):''));
// Abandonner la création sans rien garder.
await clic('#eq-cfg [data-f="cfg-retour"]');await clic('#eq-cfg [data-f="cfg-retour"]');await clic('#eq-cfg [data-f="cfg-retour"]',150);
if(await p.evaluate(()=>!!document.querySelector('.jda-ov'))){await p.click('.jda-ok');await p.waitForFunction(()=>!document.querySelector('.jda-ov'));await pause(200)}
ok(await p.evaluate(()=>EQ.cfg&&!EQ.cfg.cree&&!(EQ.cfg.persos||[]).length),'abandonner une création : retour aux stratégies, rien de gardé');
ok(!natives.length,'aucune fenêtre native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.join(' | '):''));
await fin();
