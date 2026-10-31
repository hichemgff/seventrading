// Les news expliquées du Mode Trading (outils/trading/news.js) : le moteur v2, sans navigateur (vm, comme le bloc des news
// de mtrade.mjs). Demande de l'utilisateur, 31 octobre 2026 : « il faut améliorer CONSIDÉRABLEMENT les explications
// concernant les news, beaucoup d'erreurs […] il faut être très bon là-dessus ».
//   node mtnews.mjs
// Ce qu'il vérifie :
//  · la batterie mt-news-cas.json (1 601 titres, 34 annonces, écrits à la main) : 100 % des attentes, aucun verdict à l’envers —
//    dont V1–V101, les titres de la revue du 31 octobre 2026 (verbes qui renversent le sens, Fed, VIX), H1- à H4-, quatre jeux
//    de titres neufs écrits avant de passer dans le moteur, RT1- (la red team n° 1 : 80 cas et 40 paraphrases de ses motifs),
//    H5- à H8-, quatre jeux neufs écrits pendant sa correction, RT2- (la red team n° 2 : 70 cas et 45 paraphrases) et H9- à H13-,
//    cinq jeux neufs écrits pendant la sienne (mesures : voir la note trading-3) ; une annonce peut imposer le contexte de la Fed
//    (k), un titre dire ce qu'il accepte dans le contexte « inflation » (vInf) ;
//  · la red team n° 2 : les textes (des liquidités ne sont pas une baisse de taux, une adjudication lue en chiffres, une grève n'est
//    pas une frappe, les droits de douane d'un acteur sous-entendu sont américains, des coûts au-dessus des attentes déçoivent) et la
//    fiabilité (jamais « Lecture sûre » quand plus d'un mot de contenu n'a pas été lu ; un « mais » qu'on ne lit pas : incertaine) ;
//  · jamais « Lecture sûre » quand le moteur a lu une négation, un renversement, un « mais », un frein ou une condition ;
//  · la red team n° 1 : les textes (une hausse écartée n'ouvre pas la porte aux baisses, un rendez-vous n'a encore rien dit…) ;
//  · les verbes qui renversent le sens (« halts strikes », « talks collapse », « ends QT »), le VIX, la Fed devant la justice ;
//  · les 32 cas du contexte de la Fed (une Fed qui penche vers une hausse, une baisse attendue, un statu quo, inconnu ; les chiffres
//    et « garder les taux inchangés », « colombe » quand la Fed penche vers une hausse) ;
//  · les tournures de la Fed (négations, doubles négations, « mais », conditions), la pression politique sur la Fed (un
//    responsable politique n'est pas la Fed), une nomination, qui parle des droits de douane ;
//  · un chiffre publié (annonce tombée) jamais lu comme des résultats d'entreprise ;
//  · les unités (K, M, %, prévision négative) et l'écart écrit à la française ;
//  · les résultats d'entreprises (« vs. Est. », « (est. …) », plusieurs métriques) ;
//  · le verdict lu sur l'anglais seul, le même avec la traduction ;
//  · la cohérence des textes (la réaction habituelle suit le verdict, jamais « peu d'effet » avec une ampleur forte, aucun
//    conseil, aucune source nommée), la dernière capsule du mécanisme (« Nasdaq », dans le sens du verdict) ;
//  · les vrais titres de mt-news.json (les 30 étiquetés, 30 à 60 importants, le bruit jamais important, les rouges urgents) ;
//  · les champs de MT_NX_IND que lit Learning, et MT_NX_IND2 à part ;
//  · la réaction observée (bougies de 5 min fabriquées : le Nasdaq 100 ou le NQ, le 10 ans, trop tôt, marché fermé).
import fs from 'fs';import vm from 'vm';import {createRequire} from 'module';
const require=createRequire(import.meta.url);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const NEWS=fs.readFileSync(new URL('../trading/news.js',import.meta.url),'utf8'),TRJ=fs.readFileSync(new URL('../trading/trading.js',import.meta.url),'utf8');
// Le contexte de la Fed : des bouchons de ce que trading.js lit dans la page (MT.fed.d, mtFedReunions, mtProba, mtDateC).
const ctx={MT_ICO:{},console,MT:{fed:{d:null},fil:{titres:[],fr:{},rouges:{}},oblig:{},cotes:{},resultats:{}}};
vm.createContext(ctx);
vm.runInContext(/var MT_PAYS=\{[\s\S]*?\};/.exec(TRJ)[0]+'\n'
  +'function mtFedReunions(now){var D=MT.fed.d;return D?D.reunions:[]}function mtProba(p){return Math.round(p*100)+" %"}function mtDateC(iso){return iso}\n'
  +NEWS,ctx,{filename:'news.js'});
const REG={inflation:{hausse:.55,statu:.45,baisse:0},croissance:{baisse:.82,statu:.18,hausse:0},equilibre:{statu:.86,hausse:.1,baisse:.04}};
const regime=k=>{ctx.MT.fed.d=k?{reunions:[Object.assign({date:'2026-12-09',veille:{}},REG[k])]}:null};
const lire=(t,f,r)=>ctx.mtNxLire(t,f||'',{rouge:!!r}),evt=(e,r)=>ctx.mtNxLireEvt(e,r||null),lec=(A,o)=>ctx.mtNxLecture(A,o||{});
const J=JSON.parse(fs.readFileSync(new URL('./mt-news-cas.json',import.meta.url),'utf8'));
const M=JSON.parse(fs.readFileSync(new URL('./mt-news.json',import.meta.url),'utf8'));
const conseil=require('../../api/explique.js').outils.conseil;
const SENS={favorable:1,defavorable:-1,neutre:0,double:0};
const inverse=(v,acc)=>(v==='favorable'&&acc.includes('defavorable')&&!acc.includes('favorable'))||(v==='defavorable'&&acc.includes('favorable')&&!acc.includes('defavorable'));

// ══════════ 1. La batterie (contexte de la Fed inconnu : la Communauté, le test sans page) ══════════
regime('');
const ko=[];let opp=0,n=0;
J.fil.forEach(c=>{n++;const A=lire(c.t,c.f,c.r),e=c.exp||{},pb=[];
  if(e.v&&!e.v.includes(A.verdict)){pb.push('verdict '+A.verdict);if(inverse(A.verdict,e.v))opp++}
  if(e.theme&&![].concat(e.theme).includes(A.theme))pb.push('thème '+A.theme);
  if(e.niv&&(A.niv||'')!==e.niv)pb.push('niveau '+(A.niv||'—'));
  if(e.pasImp&&A.niv==='important')pb.push('important à tort');
  if(e.ind&&(!A.ind||A.ind.k!==e.ind))pb.push('indicateur '+(A.ind&&A.ind.k));
  if(e.pasInd&&A.ind&&A.ind.k===e.pasInd)pb.push('lu comme '+e.pasInd);
  if(e.indNonNul&&!A.ind)pb.push('indicateur inconnu');
  if(e.force&&(!A.surprise||!e.force.includes(A.surprise.force)))pb.push('surprise '+(A.surprise&&A.surprise.force));
  if(e.amp&&!e.amp.includes(A.ampleur))pb.push('ampleur '+A.ampleur);
  if(e.coherent){const L=lec(A);if((/peu d’effet/i.test(L.nq)&&A.verdict!=='neutre')||(/plutôt défavorable/i.test(L.nq)&&A.verdict!=='defavorable'))pb.push('texte « '+L.nq+' » / '+A.verdict)}
  if(pb.length)ko.push(c.id+' '+c.t.slice(0,60)+' → '+pb.join(', '))});
J.fil.filter(c=>c.vInf).forEach(c=>{regime('inflation');const A=lire(c.t,c.f,c.r);regime('');if(!c.vInf.includes(A.verdict)){ko.push(c.id+' [inflation] → '+A.verdict);if(inverse(A.verdict,c.vInf))opp++}});
J.cal.forEach(c=>{n++;regime(c.k||'');const e=Object.assign({id:'cal-'+c.id,ts:Date.now()+(c.r?-600e3:3600e3)},c.e),A=evt(e,c.r),x=c.exp||{},pb=[],L=lec(A);regime('');
  if(x.v&&!x.v.includes(A.verdict)){pb.push('verdict '+A.verdict);if(inverse(A.verdict,x.v))opp++}
  if(x.ind&&(!A.ind||A.ind.k!==x.ind))pb.push('indicateur '+(A.ind&&A.ind.k));
  if(x.amp&&!x.amp.includes(A.ampleur))pb.push('ampleur '+A.ampleur);
  if(x.coherentAmp&&(!A.selonTon||/peu d’effet/i.test(L.nq+' '+(L.scen||[]).map(s=>s.x).join(' '))||A.ampleur!=='forte'))pb.push('selon le ton '+!!A.selonTon+', ampleur '+A.ampleur+', « '+L.nq+' »');
  if(x.sens&&!new RegExp(x.sens,'i').test([L.sens,L.pq,L.nq].join(' ')))pb.push('texte « '+L.sens+' » / « '+L.pq+' »');
  if(x.scen==='double'&&!(L.scen&&L.scen.length===2&&L.scen.every(s=>s.v==='double')&&A.ind&&A.ind.type==='activite'))pb.push('scénarios '+JSON.stringify((L.scen||[]).map(s=>s.v)));
  if(pb.length)ko.push(c.id+' '+c.e.titre+' → '+pb.join(', '))});
ok(!ko.length&&!opp,'la batterie : '+(n-ko.length)+' cas sur '+n+' justes, '+opp+' verdict'+(opp>1?'s':'')+' à l’envers'+(ko.length?' — '+ko.join(' | '):''));

// ══════════ 2. Le contexte de la Fed : le verdict d'un chiffre à double tranchant ══════════
const kr=[];let nr=0;
J.regimes.forEach(R=>{regime(R.k);R.cas.forEach(c=>{nr++;const A=lire(c.t);if(A.verdict!==c.v)kr.push('['+(R.k||'inconnu')+'] '+c.t.slice(0,58)+' → '+A.verdict+' (attendu '+c.v+')')})});
ok(!kr.length&&nr===32,'le contexte de la Fed : '+(nr-kr.length)+' cas sur '+nr+(kr.length?' — '+kr.join(' | '):''));
regime('inflation');
{const A=lire('US Non Farm Payrolls Actual 254K (Forecast 140K, Previous 159K)'),L=lec(A),R=ctx.mtNxRegime();
  ok(R.k==='inflation'&&/55 %/.test(R.txt)&&/contrats fed funds/.test(R.txt)&&A.verdict==='defavorable'&&/selon le contexte de la Fed/.test(L.cf.t)&&L.cf.k==='moyenne'&&L.nu.some(x=>x===R.txt),
    'une Fed qui penche vers une hausse : un NFP fort pèse (« '+L.cf.t+' »), la phrase du contexte dans « Ce qui peut changer la donne »');
  const B=evt({id:'nfp',titre:'Non-Farm Employment Change',pays:'USD',ts:Date.now()+3600e3,impact:'High',prevu:'140K',prec:'159K'}),LB=lec(B);
  ok(LB.scen&&LB.scen[0].v==='defavorable'&&LB.scen[1].v==='favorable'&&/selon le contexte de la Fed/.test(LB.scen[0].t)&&B.verdict==='neutre','avant le chiffre, les deux scénarios suivent le contexte (« '+LB.scen.map(s=>s.t+' → '+s.v).join(' · ')+' »)');
  ok(ctx.mtNxRegime().cle!==(regime('croissance'),ctx.mtNxRegime().cle),'la clé du contexte change avec lui (la plaque se relit)');}
regime('');
ok(ctx.mtNxRegime().k===''&&lire('US Non Farm Payrolls Actual 254K (Forecast 140K, Previous 159K)').verdict==='double','contexte inconnu (Fed muette, Communauté) : « à double tranchant »');

// ══════════ 3. Les tournures de la Fed : négations, doubles négations, « mais », conditions ══════════
const TOUR=[["Fed's Bowman: Not in favor of cutting rates at the next meeting",'defavorable'],["Fed's Jefferson: Would not oppose a rate cut in December",'favorable'],
  ["Fed's Musalem: No rush to cut rates further",'defavorable'],["Fed's Waller: I don't think rate hikes are needed",'favorable'],
  ["Fed's Logan: Hard to see the case for a December cut",'defavorable'],["Fed's Kashkari: Open to a rate cut if the labor market weakens",'favorable'],
  ["Fed's Hammack: Premature to cut rates",'defavorable'],["Fed's Barkin: Not convinced a rate cut is needed",'defavorable'],
  ["Fed's Goolsbee: Would not rule out a rate hike",'defavorable'],["Fed's Paulson: Not opposed to cutting rates again",'favorable'],
  ["Fed's Daly: Inflation is still too high, but rate cuts remain likely this year",'favorable'],["Fed's Schmid: A cut is possible, but inflation remains too high",'defavorable']];
const kt=TOUR.filter(([t,v])=>lire(t).verdict!==v).map(([t,v])=>t.slice(6,50)+' → '+lire(t).verdict);
ok(!kt.length,'les tournures de la Fed : '+(TOUR.length-kt.length)+' sur '+TOUR.length+(kt.length?' — '+kt.join(' | '):''));
{const A=lire("Fed's Logan: Would find it difficult to support another rate cut in December"),L=lec(A),B=lire("Fed's Kashkari: Open to a rate cut if the labor market weakens"),
   C=lire("Fed Chair Powell: Rate cuts are coming, but not yet");
  ok(A.qui==='Logan'&&A.lec.neg&&/difficult/.test(A.lec.neg)&&/tournure négative lue/.test(L.cf.t)&&L.nu.some(x=>/La tournure compte/.test(x)&&/difficult/.test(x))&&/« faucon »/.test(L.sens),
    'celui qui parle (« '+A.qui+' »), la négation lue gardée pour la plaque (« '+A.lec.neg+' ») et dite : « '+L.sens+' »');
  ok(B.lec.cond&&lec(B).cf.k!=='haute'&&lec(B).nu.some(x=>/conditionnel/.test(x)),'une condition (« if ») : lecture probable et sa nuance');
  ok(C.qui==='Powell'&&C.lec.contraste&&lec(C).nu.some(x=>/après le « mais »/.test(x)),'le président de la Fed (« '+C.qui+' ») et un « mais » : sa nuance');
  const T=lire("Trump: I'd like to fire Powell, he is doing a terrible job"),LT=lec(T);
  ok(T.qui==='Trump'&&T.theme==='fed'&&T.verdict==='defavorable'&&/indépendance/.test(LT.sens)&&LT.mc&&LT.mc.length===4,'« Trump: … fire Powell » : c’est Trump qui parle, l’indépendance de la Fed en cause (« '+LT.sens+' »)');}
// Un responsable politique qui réclame des baisses de taux : une pression, pas le ton d'un membre de la Fed (neutre, faible,
// jamais important) ; une nomination à la Fed garde sa lecture ; les droits de douane nomment qui parle.
{const P=["Trump: Powell should cut rates now","Trump says Fed should lower rates by a lot","President Trump: Fed must cut rates","Bessent says the Fed should keep cutting rates",
    "White House: Trump wants much lower interest rates","WH Sr. Adviser Hassett: Fed to keep inflation in control, not kill the economy."].map(t=>({t,A:lire(t)}));
  const pb=P.filter(({A})=>{const L=lec(A);return !(A.theme==='fed'&&A.verdict==='neutre'&&A.ampleur==='faible'&&A.niv!=='important'&&!L.mc&&/ce n’est pas la Fed qui parle/.test(L.sens)&&L.nu.some(x=>/Ce n’est pas la Fed qui parle/.test(x)))}).map(({t,A})=>t+' → '+A.verdict+'/'+A.ampleur+'/'+(A.niv||'—'));
  const S=lec(lire("Trump says Fed should lower rates by a lot")).sens,N=lire("Trump picks Warsh as next Fed chair"),LN=lec(N);
  ok(!pb.length&&/^Trump presse la Fed de baisser ses taux/.test(S)&&N.theme==='fed'&&!N.lec.pression&&/nomination à la Fed/.test(LN.sens),
    'un responsable politique qui réclame des baisses de taux : une pression, pas le ton de la Fed (neutre, faible, jamais important) ; une nomination garde sa lecture'+(pb.length?' — '+pb.join(' | '):' (« '+S+' »)'));
  const NF=lire("Trump: I have no plans to fire Powell"),NF2=lire("Trump says he has no intention of firing Powell"),DR=lire("Trump: I don't rule out firing Powell"),LNF=lec(NF);
  ok(NF.verdict==='favorable'&&NF2.verdict==='favorable'&&DR.verdict==='defavorable'&&/écarte un renvoi/.test(LNF.sens)&&LNF.mc&&LNF.mc[0].t==='Menace sur la Fed écartée'&&LNF.mc[LNF.mc.length-1].d===1,
    'une menace écartée sur le président de la Fed rassure (« '+LNF.sens+' ») ; « don’t rule out » la garde (plutôt défavorable)');
  const D1=lire("Trump says new tariffs on chips are coming soon"),D2=lire("Bessent: tariffs on China could come down");
  ok(/^Trump évoque de nouveaux droits de douane/.test(lec(D1).sens)&&D1.verdict==='defavorable'&&D2.theme==='douane'&&D2.verdict==='favorable'&&!D2.lec.horsUS&&/baisse des droits de douane/.test(lec(D2).sens),
    'les droits de douane : qui parle est nommé (« '+lec(D1).sens+' ») ; Bessent compte pour les États-Unis (« '+lec(D2).sens+' »)');}

// ══════════ 3 bis. Les verbes qui renversent le sens, le VIX, la Fed devant la justice (revue du 31 octobre 2026) ══════════
{const X=t=>{const A=lire(t);return {A,L:lec(A)}};
  const a=X('Israel halts strikes on Gaza'),b=X('US-China trade talks collapse'),c=X('Israel-Hamas ceasefire collapses'),d=X('Fed ends quantitative tightening on December 1'),
    e=X('US lifts export restrictions on AI chips to Middle East'),f=X('US stocks end higher'),g=X('Trump: Will not lift China chip ban'),r=X('Russia rejects ceasefire proposal');
  ok(a.A.verdict==='favorable'&&/s’arrêtent/.test(a.L.sens)&&/tournure lue/.test(a.L.cf.t)&&a.L.cf.k==='moyenne'&&a.L.nu.some(x=>/« Israel halts strikes »/.test(x))
    &&b.A.verdict==='defavorable'&&/négociations commerciales échouent/.test(b.L.sens)&&c.A.verdict==='defavorable'&&/trêve ou des négociations échouent/.test(c.L.sens)
    &&d.A.verdict==='favorable'&&/QT/.test(d.L.sens)&&d.L.mc&&d.L.mc[0].t==='Réduction du bilan'&&d.L.mc[0].d===-1
    &&e.A.verdict==='favorable'&&/restriction sur les puces est levée/.test(e.L.sens)&&e.L.mc&&e.L.mc[0].t==='Restrictions levées'
    &&f.A.verdict==='favorable'&&g.A.verdict==='defavorable'&&!g.A.lec.inv&&r.A.verdict==='defavorable'&&/trêve ou des négociations échouent/.test(r.L.sens),
    'les verbes qui renversent le sens : « '+a.L.sens+' » ('+a.L.cf.t+'), « '+b.L.sens+' », « '+d.L.sens+' » ; « stocks end higher » reste une hausse, « will not lift … ban » une restriction');
  const h=X("Supreme Court blocks Trump from firing Fed's Cook"),i=X('Supreme Court allows Trump to fire Fed Governor Cook'),j=X('Hassett emerges as frontrunner for Fed chair');
  ok(h.A.verdict==='favorable'&&/bloqué par la justice/.test(h.L.sens)&&!/Maison-Blanche/.test(h.L.sens)&&i.A.verdict==='defavorable'&&/La justice ouvre la voie/.test(i.L.sens)
    &&j.A.lec.nomme&&!j.A.lec.pression&&/nomination à la Fed/.test(j.L.sens),
    'l’indépendance de la Fed devant la justice (« '+h.L.sens+' ») ; un favori pour la présidence de la Fed est une nomination, pas un discours');
  const v1=X('VIX rises 20%'),v2=X('VIX falls below 15');
  ok(v1.A.verdict==='defavorable'&&/VIX/.test(v1.L.sens)&&!/Le marché monte/.test(v1.L.nq)&&/volatilité monte/.test(v1.L.nq)&&v2.A.verdict==='favorable'&&/recule/.test(v2.L.sens),
    'le VIX : il monte quand le marché a peur (« '+v1.L.sens+' » / « '+v1.L.nq+' »)');
  const p=X('Powell: A December rate cut is not a foregone conclusion, far from it'),q=X("Fed's Musalem: Doesn't think policy is restrictive"),m=X('Nasdaq erases gains after Powell remarks'),
    k=X('Fed cuts rates by 25 bps, Powell says December cut not a foregone conclusion');
  ok(p.A.verdict==='defavorable'&&q.A.verdict==='defavorable'&&!q.A.lec.neg&&k.A.verdict==='defavorable'&&/pause/.test(k.L.sens)&&m.A.verdict==='defavorable'&&m.L.cf.k!=='haute'&&/^Le marché recule après Powell/.test(m.L.sens),
    '« not a foregone conclusion », « doesn’t think policy is restrictive », une baisse suivie d’un message faucon : défavorables ; un verdict lu dans le mouvement du marché n’est jamais « sûr » (« '+m.L.sens+' »)');}

// ══════════ 3 ter. La red team n° 1 (31 octobre 2026) : la fiabilité, les textes ══════════
{const nbs=x=>String(x).replace(/[\u00a0\u202f]/g,' ');regime('');const sur=J.fil.filter(c=>{const A=lire(c.t,c.f,c.r),L=A.lec;return L.conf==='haute'&&(L.neg||L.inv||L.contraste||L.cond||L.renie||L.frein)}).map(c=>c.id);
  ok(!sur.length,'jamais « Lecture sûre » après une négation, un renversement, un « mais », un frein ou une condition'+(sur.length?' — '+sur.join(', '):''));
  const X=t=>{const A=lire(t);return {A,L:lec(A)}},j=X("Fed's Jefferson: I don't see the need to raise rates at this point."),k=X("Fed's Collins: Another cut isn't off the table, but the bar is high"),
    p=X("Fed's Powell to speak on economic outlook at 12:30 ET"),c=X('Commerce opens Section 232 investigation into semiconductor imports'),r=X('Kremlin: Putin backs away from pledge to halt strikes on energy sites'),
    s=X('Stocks hold steady ahead of Nvidia earnings'),h=X('$AAPL Apple Q4 Earnings'),m=X('Microsoft to slow or pause some early-stage data center projects $MSFT'),a=X('Microsoft Q1 Azure Growth 39% vs. Est. 37% $MSFT'),
    b=X('PBoC cuts reserve requirement ratio by 50 bps to support growth'),d=X('Bessent: Treasury could exhaust extraordinary measures by mid-August'),f=X('Fed trims rates by a quarter point');
  ok(j.A.verdict==='favorable'&&/une hausse de taux s’éloigne/.test(j.L.sens)&&j.L.mc[0].t==='Hausse de taux moins probable'&&k.A.verdict==='defavorable'&&/les baisses de taux s’éloignent/.test(k.L.sens)&&k.L.nu.some(x=>/the bar is high/.test(x))
    &&!/baisses de taux/.test(j.L.sens),'une hausse écartée n’ouvre pas la porte aux baisses (« '+j.L.sens+' ») ; un frein après le « mais » (« '+k.L.sens+' »)');
  ok(p.A.verdict==='neutre'&&p.A.ampleur==='faible'&&p.A.niv!=='important'&&/rien n’est encore dit/.test(p.L.sens)&&h.A.niv!=='important'&&/pas encore les chiffres/.test(h.L.sens)&&/point de séance/.test(s.L.sens)&&s.A.theme==='marche',
    'un rendez-vous n’a encore rien dit (« '+p.L.sens+' ») ; un en-tête de résultats sans chiffre (« '+h.L.sens+' ») ; « ahead of Nvidia earnings » est un point de séance');
  ok(c.A.verdict==='defavorable'&&/enquête commerciale américaine \(Section 232\)/.test(c.L.sens)&&r.A.verdict==='defavorable'&&/apaisement promis est abandonné/.test(r.L.sens)&&d.A.theme==='budget'&&d.A.verdict==='defavorable'
    &&m.A.verdict==='defavorable'&&m.L.mc&&m.L.mc[0].t==='Dépenses d’IA'&&m.L.mc[0].d===-1&&/croissance d’Azure de 39 % contre 37 % attendus \(\+2 points\)/.test(nbs(a.L.sens))&&b.A.verdict==='favorable'&&b.A.ampleur==='faible'&&/soutient son économie/.test(b.L.sens)
    &&/Une baisse soutient d’habitude le Nasdaq/.test(f.L.sens)&&!/message/.test(f.L.sens),
    'les textes : une enquête américaine, un apaisement abandonné, le plafond de la dette, des investissements d’IA freinés, une marge en points, la Chine qui soutient son économie, une décision sans message');}

// ══════════ 3 quater. La red team n° 2 (31 octobre 2026) : les textes, la fiabilité ══════════
{regime('');const nb=x=>String(x).replace(/[\u00a0\u202f]/g,' '),X=t=>{const A=lire(t);return {A,L:lec(A)}},TH=vm.runInContext('MT_NX_TH',ctx);
  const q=X('Fed to begin buying T-bills to ease strains in money markets'),a=X('US 20-Year Bond Auction: High Yield 4.680% vs. WI 4.650%; Bid-to-Cover 2.41 vs. Prev. 2.62'),
    g=X('Boeing machinists vote to end strike'),o=X('Hikers rescued after storm strikes Swiss Alps'),d=X('Congress strikes deal to lift debt ceiling, averting default'),
    w=X('Ukraine and Russia complete largest prisoner swap since war began'),i=X('Tariffs on Indian goods doubled to 50% as Russian-oil penalty takes effect'),
    e=X('EU slaps tariffs on Chinese electric vehicles'),c=X('Consumer prices rose less than forecast in October, held down by cheaper gasoline'),
    m=X('Meta Q3 Total Costs and Expenses $30.71B vs. Est. $29.98B $META'),r=X('Microsoft Q1 Cost of Revenue $24.0B vs. Est. $23.1B $MSFT');
  ok(q.A.verdict==='favorable'&&/ajoute des liquidités/.test(q.L.sens)&&!/baisses de taux/.test(q.L.sens)&&q.L.mc&&q.L.mc[0].t==='Liquidités'
    &&a.A.verdict==='defavorable'&&/rendement 3 pb au-dessus du marché/.test(a.L.sens)&&/couverture 2,41 contre 2,62/.test(nb(a.L.sens))&&a.L.mc&&a.L.mc[0].t==='Demande pour la dette'
    &&g.A.theme!=='geo'&&!/frappe/i.test(g.L.sens)&&o.A.theme!=='geo'&&o.A.verdict==='neutre'&&d.A.verdict==='favorable'&&d.A.themes.indexOf('geo')<0&&w.A.verdict!=='defavorable'&&w.A.themes.indexOf('geo')<0,
    'des achats de bons du Trésor sont des liquidités (« '+q.L.sens+' ») ; une adjudication lue en chiffres (« '+nb(a.L.sens).slice(0,80)+'… ») ; une grève, une tempête, un accord conclu (« strikes a deal »), une guerre qui date ne sont pas des frappes');
  ok(i.A.verdict==='defavorable'&&!i.A.lec.horsUS&&!/deux autres pays/.test(i.L.sens)&&e.A.lec.horsUS&&e.A.verdict==='neutre'&&!c.A.lec.horsUS&&!/Hors des États-Unis/.test(c.L.sens),
    'des droits de douane sans acteur nommé sont américains (« '+i.L.sens+' »), un pays étranger qui en impose à un autre non (« '+e.L.sens+' ») ; une dépêche sans pays parle des États-Unis');
  ok(m.A.verdict==='defavorable'&&/ses coûts et dépenses/.test(m.L.sens)&&r.A.verdict==='defavorable'&&/un coût des ventes/.test(r.L.sens)&&!/chiffre d’affaires/.test(r.L.sens),
    'des coûts au-dessus des attentes déçoivent (« '+nb(m.L.sens)+' ») ; « Cost of Revenue » n’est pas un chiffre d’affaires');
  const b=X("Fed's Schmid: Would support easing only if inflation shows a decisive turn lower"),gl=X("Fed's Goolsbee: The dot plot overstates how many cuts are coming"),
    p=X("Fed's Collins: Patience is warranted before any further easing"),u=X("Fed's Daly: Inflation is still elevated, but the outlook has become clouded by trade policy"),
    z=X("Fed's Waller: Rate cuts look increasingly quixotic");
  ok(b.A.verdict==='defavorable'&&b.L.nu.some(x=>/une barre à franchir/.test(x))&&!b.A.lec.neg&&gl.A.verdict==='defavorable'&&/^Goolsbee/.test(gl.L.sens)&&p.A.verdict==='defavorable'&&p.L.cf.k!=='haute'
    &&u.A.verdict==='double'&&u.L.cf.k==='basse'&&u.L.nu.some(x=>/ne lit pas ce qui suit le « mais »/.test(x))&&z.L.cf.k!=='haute',
    'une condition exigeante est une barre (« '+b.L.nu.find(x=>/barre/.test(x))+' ») ; « the dot plot overstates » : c’est Goolsbee qui parle ; « before any further easing » repousse ; un « mais » qu’on ne lit pas : à double tranchant, lecture incertaine ; un mot inconnu : jamais « sûre »');
  const sur=J.fil.filter(c=>{const A=lire(c.t,c.f,c.r);if(A.lec.conf!=='haute'||!/^(?:theme|discours|marche)$/.test(A.lec.type))return false;
    let t=ctx.mtNxNorme(c.t),rs=ctx.mtNxMasque(t);const D=ctx.mtNxTon(TH[A.themeTon||A.theme],rs);(D.zones||[]).slice().sort((x,y)=>y[0]-x[0]).forEach(z=>{rs=rs.slice(0,z[0])+' '.repeat(z[1])+rs.slice(z[0]+z[1])});
    return ctx.mtNxReste(rs,A)>=2}).map(c=>c.id);
  ok(!sur.length,'jamais « Lecture sûre » quand plus d’un mot de contenu n’a pas été lu'+(sur.length?' — '+sur.join(', '):''));}

// ══════════ 4. Les unités et l'écart écrit à la française ══════════
const nb=s=>String(s).replace(/[  ]/g,' ');
const U=[['US Continuing Jobless Claims Actual 1.97M (Forecast 1.93M, Previous 1.92M)','claims_cont','haut','nette','+40 000'],
  ['US Initial Jobless Claims Actual 231K (Forecast 230K, Previous 236K)','claims','egal','','+1 000'],
  ['US EIA Crude Oil Stocks Change Actual -3.1M (Forecast 1.2M, Previous 2.0M)','petrole_stocks','bas','nette','−4,3 M'],
  ['US PPI MoM Actual -0.1% (Forecast 0.3%, Previous 0.5%)','ppi','bas','forte','−0,4 pt'],
  ['US Manufacturing Payrolls Actual -12K (Forecast -5K, Previous -7K)','nfp_comp','bas','légère','−7 000'],
  ['US Non Farm Payrolls Actual 254K (Forecast 140K, Previous 159K)','nfp','haut','forte','+114 000'],
  ['US ISM Manufacturing PMI Actual 47.9 (Forecast 49.0, Previous 48.7)','ism_manu','bas','légère','−1,1']];
const ku=U.filter(([t,k,e,f,d])=>{const A=lire(t),S=A.surprise||{};return !(A.ind&&A.ind.k===k&&S.ecart===e&&S.force===f&&nb(S.diff)===d)}).map(([t])=>{const A=lire(t),S=A.surprise||{};return t.slice(3,30)+' → '+(A.ind&&A.ind.k)+' '+S.ecart+' '+S.force+' '+nb(S.diff)});
ok(!ku.length,'les unités (K, M, %, prévision négative) : '+(U.length-ku.length)+' sur '+U.length+(ku.length?' — '+ku.join(' | '):''));
const FR=[['275K','275 000'],['1.97M','1,97 M'],['0.4%','0,4 %'],['-0.1%','−0,1 %'],['57.01B','57,01 Md'],['47.9','47,9'],['-12K','−12 000']];
const kfr=FR.filter(([a,b])=>nb(ctx.mtNxFr(a))!==b).map(([a])=>a+' → '+nb(ctx.mtNxFr(a)));
ok(!kfr.length,'les nombres à la française (275K → 275 000, 1.97M → 1,97 M, 57.01B → 57,01 Md…)'+(kfr.length?' — '+kfr.join(' | '):''));
{const A=lire('US Initial Jobless Claims Actual 231K (Forecast 230K, Previous 236K)'),L=lec(A),B=lire('US Initial Jobless Claims Actual 275K (Forecast 225K, Previous 228K)'),LB=lec(B);
  ok(A.verdict==='neutre'&&nb(L.titre)==='Inscriptions au chômage : 231 000, conforme aux attentes (230 000)'&&/dans le bruit habituel/.test(nb(L.sur)),'un écart conforme (+1 000) : neutre, « '+nb(L.titre)+' », « '+nb(L.sur)+' »');
  ok(nb(LB.titre)==='Inscriptions au chômage : 275 000, bien au-dessus des attentes (225 000)'&&/se détend plus vite que prévu/.test(LB.sens)&&/^Ce que c’est/.test(LB.quoi),'le titre d’un chiffre en français et ce qui s’est passé (« '+nb(LB.sens)+' »)');
  const C=lire('US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%)'),LC=lec(C);
  ok(nb(LC.titre)==='Inflation (CPI) : 0,4 % sur un mois, au-dessus des attentes (0,3 %)'&&C.verdict==='defavorable'&&LC.cf.k==='haute'&&LC.mc&&LC.mc.map(s=>s.t).join(' › ')==='Inflation › Fed plus ferme › Rendements › Nasdaq','le CPI : « '+nb(LC.titre)+' », '+LC.cf.t+', le mécanisme « '+(LC.mc||[]).map(s=>s.t).join(' › ')+' »');
  const D=lire('US Continuing Jobless Claims Actual 1.97M (Forecast 1.93M, Previous 1.92M, Revision 1.93M)');
  ok(D.chiffre&&D.chiffre.rev==='1.93M'&&lec(D).nu.some(x=>/révisé/.test(x)),'la révision du chiffre précédent est gardée et dite');}

// ══════════ 5. Les résultats d'entreprises ══════════
const E=[['Nvidia Q3 Revenue $57.01B vs. Est. $54.92B','favorable'],['Apple Q4 iPhone Revenue $49.03B vs. Est. $50.19B','defavorable'],
  ['Microsoft Q1 Adj. EPS $3.72 vs. Est. $3.67','favorable'],['Tesla Q3 deliveries 497,099 vs. est. 443,079','favorable'],
  ['Amazon Q3 AWS revenue $33.0B (est. $32.4B)','favorable'],['Meta Q3 revenue $51.24B versus consensus $49.5B','favorable'],
  ['Alphabet Q3 EPS $2.87 v. Exp. $2.33','favorable'],['Netflix Q3 revenue $11.51B vs. expected $11.51B','neutre'],
  ['Broadcom Q4 revenue $18.0B vs. est. $17.5B; revenue guidance $19.1B vs. est. $20.2B','double']];
const ke=E.filter(([t,v])=>{const A=lire(t);return A.verdict!==v||!A.res||!['lourds','semis','resultats'].includes(A.theme)}).map(([t,v])=>t.slice(0,40)+' → '+lire(t).verdict);
ok(!ke.length,'les résultats d’entreprises (« vs. Est. », « versus consensus », « v. Exp. », « (est. …) », plusieurs métriques) : '+(E.length-ke.length)+' sur '+E.length+(ke.length?' — '+ke.join(' | '):''));
{const A=lire('Nvidia Q3 Revenue $57.01B vs. Est. $54.92B','',true),L=lec(A);
  ok(A.niv==='urgent'&&A.ampleur==='forte'&&nb(L.sens)==='Nvidia publie un chiffre d’affaires de 57,01 Md $ contre 54,92 Md $ attendus (+3,8 %).'&&/résultats lus dans le titre/.test(L.cf.t)
    &&L.mc&&L.mc[0].t==='Nvidia bat les attentes'&&L.nu.some(x=>/prévision du trimestre suivant/.test(x)),'Nvidia : « '+nb(L.sens)+' », '+L.cf.t);
  const B=lire('Meta raises 2025 capex forecast to $70-72 billion');
  ok(B.verdict==='double'&&lec(B).mc&&/Marges de Meta/.test(lec(B).mc.map(s=>s.t).join(' ')),'un géant qui relève ses investissements : à double tranchant (fournisseurs ▲, ses marges ▼)');}

// ══════════ 6. L'anglais d'abord : la traduction ne décide plus du verdict ══════════
const ec=J.fil.filter(c=>c.f).concat(M.reels.filter(x=>x.f)).filter(c=>lire(c.t,c.f,c.r).verdict!==lire(c.t,'',c.r).verdict);
ok(!ec.length,'le verdict lu sur l’anglais seul, le même avec la traduction ('+(J.fil.filter(c=>c.f).length+M.reels.filter(x=>x.f).length)+' titres)'+(ec.length?' — '+ec.map(c=>c.t.slice(0,40)).join(' | '):''));

// ══════════ 7. La cohérence des textes ══════════
regime('');
const tous=[];
J.fil.forEach(c=>tous.push({nom:c.id,A:lire(c.t,c.f,c.r)}));
M.reels.forEach(x=>tous.push({nom:x.t.slice(0,40),A:lire(x.t,x.f,x.r)}));
M.fabriques.forEach(x=>tous.push({nom:x.t.slice(0,40),A:lire(x.t,x.f,x.r)}));
J.cal.forEach(c=>tous.push({nom:c.id,A:evt(Object.assign({id:'cal-'+c.id,ts:Date.now()+(c.r?-600e3:3600e3)},c.e),c.r)}));
['inflation','croissance','equilibre'].forEach(k=>{regime(k);J.regimes.forEach(R=>R.cas.forEach(c=>tous.push({nom:'['+k+'] '+c.t.slice(0,30),A:lire(c.t)})));
  tous.push({nom:'['+k+'] NFP avant',A:evt({id:'n'+k,titre:'Non-Farm Employment Change',pays:'USD',ts:Date.now()+3600e3,impact:'High',prevu:'140K',prec:'159K'})})});
regime('');
const FAV=/le Nasdaq (?:recule|baisse|chute)|pèse (?:d’habitude )?sur le Nasdaq|plutôt défavorable/i,DEF=/le Nasdaq (?:monte|progresse|rebondit)|soutien(?:t)? (?:pour )?le Nasdaq|plutôt favorable/i,MAIS=/\bmais\b|\bsauf\b|même si|tant que/i;
const kc=[];
tous.forEach(({nom,A})=>{const L=lec(A),txt=[L.titre,L.sens,L.quoi,L.pq,L.nq].concat(L.nu||[],(L.scen||[]).map(s=>s.t+' '+s.x),L.forces||[]).filter(Boolean).join(' '),pb=[];
  if(!L.nq)pb.push('pas de réaction habituelle');
  if(A.verdict==='favorable'&&FAV.test(L.nq)&&!MAIS.test(L.nq))pb.push('favorable mais « '+L.nq+' »');
  if(A.verdict==='defavorable'&&DEF.test(L.nq)&&!MAIS.test(L.nq))pb.push('défavorable mais « '+L.nq+' »');
  if(A.verdict==='neutre'&&!A.avant&&!A.selonTon&&/plutôt (?:dé)?favorable/i.test(L.nq))pb.push('neutre mais « '+L.nq+' »');
  if(A.ampleur==='forte'&&/peu d’effet/i.test(L.nq))pb.push('« peu d’effet » avec une ampleur forte');
  if(conseil(txt))pb.push('un conseil');
  if(/financial ?juice|forex ?factory|trading ?view|différé/i.test(txt))pb.push('une source ou « différé »');
  if(L.mc){const z=L.mc[L.mc.length-1];if(L.mc.length<2||L.mc.length>4||z.t!=='Nasdaq'||z.d!==SENS[A.verdict]||L.mc.some(s=>s.t.length>40))pb.push('mécanisme '+L.mc.map(s=>s.t+(s.d==null?'':s.d)).join(' › '))}
  if(L.nu&&L.nu.length>3)pb.push(L.nu.length+' nuances');
  // Un chiffre publié (une annonce tombée, un chiffre du fil) n'est jamais lu comme des résultats d'entreprise.
  if((A.kind==='cal'||A.chiffre)&&((L.mc||[]).some(s=>/^(?:Résultats|L’action|Action )/.test(s.t))||(L.nu||[]).some(t=>/trimestre suivant/.test(t))))pb.push('un chiffre lu comme des résultats d’entreprise');
  if(A.ind&&A.ind.type==='prix'&&A.surprise&&!A.surprise.conforme&&L.mc&&L.mc[0].t!=='Inflation')pb.push('le mécanisme d’un prix : '+L.mc.map(s=>s.t).join(' › '));
  if(!L.cf||!/^Lecture (?:sûre|probable|incertaine)/.test(L.cf.t))pb.push('fiabilité « '+(L.cf&&L.cf.t)+' »');
  if(pb.length)kc.push(nom+' : '+pb.join(', '))});
ok(!kc.length,'la cohérence des textes sur '+tous.length+' lectures (réaction et verdict d’accord, jamais « peu d’effet » avec une ampleur forte, aucun conseil, aucune source, mécanisme qui finit sur « Nasdaq » dans le sens du verdict, trois nuances au plus)'
  +(kc.length?' — '+kc.slice(0,12).join(' | ')+(kc.length>12?' … (+'+(kc.length-12)+')':''):''));
{const F=evt({id:'fomc',titre:'FOMC Statement',pays:'USD',ts:Date.now()+3600e3,impact:'High',prevu:'',prec:''}),L=lec(F);
  ok(F.selonTon&&F.verdict==='neutre'&&F.ampleur==='forte'&&L.scen&&L.scen.length===2&&/faucon/.test(L.scen[0].t)&&L.scen[0].v==='defavorable'&&/colombe/.test(L.scen[1].t)&&L.scen[1].v==='favorable'&&/communiqué/.test(L.nq)&&!/peu d’effet/.test(L.nq),
    'une annonce de la Fed : « selon le ton » (faucon ▼, colombe ▲), ampleur forte, « '+L.nq.slice(0,60)+'… »');
  const P=evt({id:'tr',titre:'President Trump Speaks',pays:'USD',ts:Date.now()+3600e3,impact:'High',prevu:'',prec:''}),G=evt({id:'de',titre:'German Prelim CPI m/m',pays:'EUR',ts:Date.now()+3600e3,impact:'High',prevu:'0.2%',prec:'0.0%'});
  ok(P.ampleur==='moyenne'&&/droits de douane/.test(lec(P).pq)&&G.ampleur==='faible'&&/zone euro/.test(lec(G).pq),'un discours du président américain, une annonce de la zone euro : leurs textes');
  const VC=lec(evt({id:'vc',titre:'Fed Vice Chair for Supervision Bowman Speaks',pays:'USD',ts:Date.now()+3600e3,impact:'Medium',prevu:'',prec:''})),PC=lec(evt({id:'pc',titre:'Fed Chair Powell Speaks',pays:'USD',ts:Date.now()+3600e3,impact:'High',prevu:'',prec:''}));
  ok(!/chaque mot du président de la Fed/.test(VC.nq)&&/chaque mot du président de la Fed/.test(PC.nq),'le vice-président de la Fed n’est pas son président (« '+VC.nq.slice(0,60)+'… »)');}

// ══════════ 8. Les vrais titres (mt-news.json, 13 octobre 2026) ══════════
const R=M.reels.filter(x=>x.r),I=M.reels.filter(x=>lire(x.t,x.f,x.r).niv==='important');
ok(R.length>=5&&R.every(x=>lire(x.t,x.f,x.r).niv==='urgent'),'les '+R.length+' titres rouges sont « urgents »');
ok(I.length>=30&&I.length<=60,I.length+' titres « importants » sur '+M.reels.length+' vrais titres');
const bruit=M.reels.filter(x=>/Option Expiries|Fear & Greed|concludes|ends remarks|Bill Auction|Morning Juice|Market Wrap|futures settle|Currency Strength|FJElite|bids for/i.test(x.t));
ok(bruit.length>=12&&bruit.every(x=>lire(x.t,x.f,x.r).niv!=='important'),'jamais importants, les '+bruit.length+' titres sans nouvelle');
const ka=[];M.attendus.forEach(a=>{const x=M.reels.find(r=>r.id===a.id),A=lire(x.t,x.f,x.r),e=[];
  if((A.niv||'')!==a.niv)e.push('niveau '+(A.niv||'—'));if(a.theme&&A.theme!==a.theme)e.push('thème '+A.theme);if(a.verdict&&A.verdict!==a.verdict)e.push('verdict '+A.verdict);if(a.ampleur&&A.ampleur!==a.ampleur)e.push('ampleur '+A.ampleur);
  if(e.length)ka.push(x.t.slice(0,48)+' → '+e.join(', '))});
ok(!ka.length,'les '+M.attendus.length+' vrais titres étiquetés à la main'+(ka.length?' — '+ka.join(' | '):''));
const kf=[];M.fabriques.forEach(a=>{const A=lire(a.t,a.f,a.r),e=[];
  if((A.niv||'')!==a.niv)e.push('niveau '+(A.niv||'—'));if(a.theme&&A.theme!==a.theme)e.push('thème '+A.theme);if(a.verdict&&A.verdict!==a.verdict)e.push('verdict '+A.verdict);if(a.ampleur&&A.ampleur!==a.ampleur)e.push('ampleur '+A.ampleur);
  if(e.length)kf.push(a.t.slice(0,48)+' → '+e.join(', '))});
ok(!kf.length,'les '+M.fabriques.length+' titres fabriqués'+(kf.length?' — '+kf.join(' | '):''));

// ══════════ 9. Les champs de MT_NX_IND que lit Learning ; MT_NX_IND2 à part ══════════
const IND=vm.runInContext('MT_NX_IND',ctx),IND2=vm.runInContext('MT_NX_IND2',ctx),V=vm.runInContext('MT_NX_V',ctx),AMP=vm.runInContext('MT_NX_AMP',ctx);
const kl=IND.filter(x=>!['k','n','quoi','pq','fam','tH','tB'].every(c=>typeof x[c]==='string'&&x[c])||!V[x.haut]||!V[x.bas]||!AMP.includes(x.amp)||!x.type).map(x=>x.k);
const cl=IND.find(x=>x.k==='claims'),jo=IND.find(x=>x.k==='jolts');
ok(IND.length>=40&&!kl.length&&cl.haut==='double'&&cl.bas==='double'&&jo.haut==='double'&&jo.bas==='double'&&/se détend/.test(cl.tH)&&IND2.length>=8&&IND2.every(x=>!IND.some(y=>y.k===x.k)&&x.type&&x.sd),
  'MT_NX_IND : '+IND.length+' indicateurs avec les champs de Learning (k, n, quoi, pq, fam, haut, bas, tH, tB, amp) et leur type ; inscriptions et JOLTS à double tranchant ; MT_NX_IND2 à part ('+IND2.map(x=>x.k).join(', ')+')'
  +(kl.length?' — incomplets : '+kl.join(', '):''));

// ══════════ 10. La réaction observée (le Nasdaq 100 ou le NQ depuis le titre, le 10 ans ; jamais « différé » ni « retard ») ══════════
// Des bouchons de ce que trading.js donne dans la page (mtGet, mtMarche, mtHM, mtPct, mtPb, mtIco, esc) ; des bougies de 5 min fabriquées.
{const now=Date.now(),M5=3e5,b0=Math.floor(now/M5)*M5-12*M5,B=[];for(let k=0;k<12;k++)B.push([b0+k*M5,25000+k*10,25010+k*10,24990+k*10,25005+k*10]);
  vm.runInContext('function mtGet(){return new Promise(function(){})}function mtMarche(){return {etat:MT.__etat||"us"}}'
    +'function mtIco(){return ""}function esc(x){return String(x)}function mtHM(t){var d=new Date(t);return ("0"+d.getUTCHours()).slice(-2)+":"+("0"+d.getUTCMinutes()).slice(-2)}'
    +'function mtPct(x){return (x>0?"+":x<0?"−":"")+Math.abs(x).toFixed(2).replace(".",",")+" %"}function mtPb(x){return (x>0?"+":x<0?"−":"")+Math.abs(Math.round(x))+" pb"}',ctx);
  const RX=vm.runInContext('MTNX.rx',ctx);RX['^NDX']={t:now,d:{b:B,p:25200,maj:now-60e3}};RX['NQ=F']={t:now,d:{b:B,p:25200,maj:now-60e3}};
  ctx.MT.oblig={d:{taux:{'10':{s:[[b0,4.10],[b0+3*M5,4.12],[now-60e3,4.15]]}}}};
  const R=vm.runInContext('mtNxReaction',ctx),H=vm.runInContext('mtNxRxHTML',ctx);
  const t1=b0+3*M5+60e3,x1=R({kind:'fil',d:t1}),h1=x1?H(x1):'';
  const x2=R({kind:'fil',d:B[11][0]+60e3}),x3=R({kind:'fil',d:now-7*3600e3}),x4=R({kind:'cal',e:{ts:t1}});
  ctx.MT.__etat='ferme';const x5=R({kind:'fil',d:now}),x6=R({kind:'fil',d:t1});ctx.MT.__etat='us';
  const o0=B[3][1],att=(25200-o0)/o0*100,txt=h1.replace(/<[^>]+>/g,'');
  ok(x1&&x1.nom==='Nasdaq 100'&&x1.lien==='Depuis le titre'&&Math.abs(x1.pct-att)<1e-9&&Math.round(x1.pb)===3&&/^Depuis le titre \(\d\d:\d\d\) : Nasdaq 100 \+0,68 % · 10 ans ▲ \+3 pb · à \d\d:\d\d$/.test(txt)&&/<em class="hausse">/.test(h1)
    &&x2&&x2.trop&&/Réaction pas encore mesurable : reviens dans quelques minutes\./.test(H(x2))&&x3===null&&x4&&x4.lien==='Depuis l’annonce'&&x5===null&&x6&&x6.nom==='NQ'
    &&!/différé|retard/i.test(h1+H(x2)),
    'la réaction observée : « '+txt+' » ; trop tôt : « pas encore mesurable » ; plus de 6 h, ou marché fermé sans bougie : rien ; hors séance, le NQ ; jamais « différé » ni « retard »');
  const Ai=lire("Fed's Waller: Labor market is weak, justifies a cut in December"),Li=lec(Ai,{inverse:true});
  ok(Li.nu[0]==='Le marché réagit à l’inverse de l’habitude : d’autres nouvelles comptent peut-être davantage.','un marché qui réagit à l’inverse du verdict : la nuance passe en tête');}
