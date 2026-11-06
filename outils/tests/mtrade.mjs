// Le Mode Trading : bouton du bandeau, salle plein écran, une couleur par bloc (contour, liseré,
// icône, ombre de dépôt, pastilles des masqués), briefing en lignes qui mènent aux blocs, chrono
// des news (proche, imminent, le chiffre qui tombe), règle news des firmes, comptes en séance,
// discipline cochée, fil, niveaux, mouvement attendu, poids lourds, Personnaliser, formats
// Mur / Colonne, cibles tactiles, mouvement réduit, Échap.
// L'assistant (assistant.js) : le compte à rebours plein écran 30 s avant l'annonce (assombrissement,
// chrono géant, règles des firmes, ta stratégie, « C'est tombé », le chiffre en grand, la salle qui
// revient), les titres rouges en grand et leur file (jamais par-dessus le compte à rebours ni la
// pause, jamais un titre déjà là à l'ouverture), les bulles (annonce à 5 min, zone news, flat 15 / 5 /
// 1 min, jalons, cassures de niveaux) et le journal du jour, la pause anti-revanche, la lumière du
// moment, le plan du jour tiré de l'équation, Essayer, les réglages, la fermeture à la main.
// Le calendrier Forex Factory jour par jour (dans le bloc du chrono : jours, flèches et clavier, filtres d'impact et de
// devises gardés, « maintenant », passées éteintes, prochaine annonce et son compte à rebours, réel lu dans le fil,
// semaine suivante de Minotor, secours), les comptes et la discipline en menus déroulants par groupe linké puis par firme
// (résumé, aria-expanded, clavier, état gardé, même règle de plusieurs comptes en une ligne), le bloc des taux (la Fed
// d'après les contrats fed funds, méthode FedWatch ; les rendements à 2, 10 et 30 ans, pentes, inversion), les sources
// en panne, aucun title.
// Les news expliquées (news.js) : le moteur sur 211 vrais titres du fil (mt-news.json : les urgents, les importants, le
// bruit jamais important, 30 titres étiquetés à la main, anglais et français d'accord) et sur 50 titres fabriqués, les
// chiffres et leur surprise ; api/explique.js sans clé puis avec une clé et un réseau simulé (refus, format, conseil,
// délai, la clé jamais écrite) ; à l'écran : les deux niveaux du fil et les pastilles du verdict, « Important » / « Urgent
// seulement », la plaque d'explication depuis le fil, le calendrier, le chrono, le titre en grand et le compte à rebours
// (focus, Tab, ← →, Échap), l'IA, le style d'Apple, la feuille au téléphone, rien qui se chevauche.
//   node mtrade.mjs [1440 900]      (et 390 844 pour mobile)
// Les fonctions Vercel (api/fil, api/agenda, api/marche) sont simulées et répondent selon `maintenant` ;
// api/agenda.js et api/taux.js tournent d'abord pour de vrai sur des relevés réels (mtdonnees.mjs, sans réseau), puis
// la page reçoit la Fed et les rendements qu'elles en tirent (les rendements du vendredi posés au mercredi du test).
// L'heure vient de l'horloge de Playwright (p.clock : install, puis pauseAt / runFor pour l'avancer pas à
// pas — elle mène aussi les animations CSS). Départ : mercredi 14 octobre 2026, 14:26 à Paris, quatre
// minutes avant un CPI.
import {ouvrir,empireGros,S} from './base.mjs';
import {createRequire} from 'module';const require=createRequire(import.meta.url);
import {api,apiBib,FOMC,taux as tauxMod,pngPlein} from './mtdonnees.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8471,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};

// ══════════ Les fonctions Vercel, sur des relevés réels (12 octobre 2026) ══════════
// api/agenda.js : la semaine de Forex Factory entière (108 annonces : fortes, moyennes, fériés dans evts — comme avant —,
// le reste dans faibles), la semaine suivante pas encore publiée (404) ignorée.
const ag=await api('agenda.js');
const agTous=ag.corps?ag.corps.evts.concat(ag.corps.faibles):[];
ok(ag.st===200&&ag.corps.evts.length===26&&ag.corps.faibles.length===82&&ag.corps.evts.every(e=>['High','Medium','Holiday'].includes(e.impact))&&ag.corps.faibles.every(e=>e.impact==='Low')
  &&JSON.stringify(ag.corps.sem)==='[{"de":"2026-10-11","a":"2026-10-17"}]'&&/s-maxage=1800/.test(ag.cache),
  'api/agenda : la semaine complète de Forex Factory ('+ag.corps.evts.length+' fortes / moyennes / fériés + '+ag.corps.faibles.length+' faibles, semaine '+JSON.stringify(ag.corps.sem)+')');
ok(agTous.every(e=>/^ff\d+-\d+$/.test(e.id)&&e.titre&&e.pays&&isFinite(e.ts))&&new Set(agTous.map(e=>e.pays)).size>=9&&ag.corps.evts.every((e,i,t)=>!i||t[i-1].ts<=e.ts)
  &&ag.corps.evts.filter(e=>/CPI/.test(e.titre)&&e.pays==='USD').length===4,'api/agenda : identifiants d’avant, toutes les devises ('+[...new Set(agTous.map(e=>e.pays))].join(' ')+'), dans l’ordre, les quatre CPI du mercredi');
const ag502=await api('agenda.js',{},['ff']);
ok(ag502.st===502,'api/agenda : Forex Factory muet → 502 (le navigateur retombe sur le calendrier de Minotor)');
// api/taux.js?q=fed : la méthode FedWatch sur les quinze contrats fed funds et la page du FOMC.
const fed=await api('taux.js',{q:'fed'}),R0=fed.corps&&fed.corps.reunions||[];
const somme=r=>r.dist.reduce((s,x)=>s+x[1],0);
ok(fed.st===200&&fed.corps.fed.bas===3.75&&fed.corps.fed.haut===4&&fed.corps.calendrier==='fed'&&R0.length>=8&&R0[0].date==='2026-10-28'&&!R0[0].sep&&R0[1].date==='2026-12-09'&&R0[1].sep,
  'api/taux (Fed) : fourchette 3,75 – 4,00 %, réunions lues sur la page du FOMC ('+R0.slice(0,4).map(r=>r.date+(r.sep?'*':'')).join(', ')+'…)');
ok(Math.abs(R0[0].statu-.8007)<.002&&Math.abs(R0[0].hausse-.1993)<.002&&R0[0].baisse===0&&R0[0].dpb===5&&R0.every(r=>Math.abs(somme(r)-1)<.003&&Math.abs(r.baisse+r.statu+r.hausse-1)<.003),
  'api/taux (Fed) : 28 octobre, statu quo '+Math.round(R0[0].statu*100)+' % / hausse '+Math.round(R0[0].hausse*100)+' % (taux implicite '+R0[0].taux+' %), chaque distribution fait 100 %');
ok(R0[1].dist.length===3&&R0[1].plus[0]===4&&R0.every(r=>r.veille&&r.veille.dist)&&Math.abs(R0[0].veille.statu-.8229)<.002&&R0[3].dist.length>=4,
  'api/taux (Fed) : l’arbre s’élargit réunion après réunion (déc. : '+R0[1].dist.map(x=>x[0]+'→'+Math.round(x[1]*100)+'%').join(' ')+'), la veille aussi');
const T=tauxMod(),FD=T.fomcDates(FOMC);
ok(FD.length===17&&FD.map(r=>r.date+(r.sep?'*':'')).join()===T.FOMC_SECOURS.join(),'la page du FOMC lue : 17 réunions 2026 – janvier 2028, projections marquées, identiques au calendrier de secours');
const fedS=await api('taux.js',{q:'fed'},['fomc']);
ok(fedS.st===200&&fedS.corps.calendrier==='secours'&&JSON.stringify(fedS.corps.reunions)===JSON.stringify(R0),'page du FOMC muette : le calendrier de secours donne le même résultat');
ok((await api('taux.js',{q:'fed'},['nyfed'])).st===502,'fourchette introuvable (Fed de New York et FRED muettes) → 502, le bloc le dit');
// La méthode sur un cas fait main : une baisse sûre en octobre (le 28), une demi-baisse en décembre (le 9).
const oct=(28*3.88+3*3.63)/31,dec=(9*3.63+22*3.505)/31;
const FW=T.fedwatch({fed:{bas:3.75,haut:4,effr:3.88},auj:'2026-10-14',reunions:[{date:'2026-10-28'},{date:'2026-12-09',sep:true}],
  zq:[{ym:'2026-10',taux:oct},{ym:'2026-11',taux:3.63},{ym:'2026-12',taux:dec},{ym:'2027-01',taux:3.505}]});
ok(FW.length===2&&FW[0].baisse>.999&&FW[0].plus[0]===3.5&&Math.abs(FW[1].dist.find(x=>x[0]===3.25)[1]-.5)<.001&&Math.abs(FW[1].dist.find(x=>x[0]===3.5)[1]-.5)<.001,
  'la méthode FedWatch : −25 pb sûrs en octobre, puis 50 / 50 entre 3,25 et 3,50 % en décembre');
// api/taux.js?q=oblig : MarketWatch (2, 10, 30 ans au pas de 15 min), sinon Yahoo et le Trésor.
const ob=await api('taux.js',{q:'oblig'}),TX=ob.corps&&ob.corps.taux||{};
ok(ob.st===200&&['2','10','30'].every(k=>TX[k]&&TX[k].src==='marketwatch'&&TX[k].s.length>=50&&TX[k].jour==='2026-10-09')&&TX['2'].p===4.797&&TX['10'].p===5.237&&TX['30'].p===5.602
  &&TX['2'].pc===4.768&&TX['10'].pc===5.233&&TX['30'].pc===5.608&&/s-maxage=60/.test(ob.cache),
  'api/taux (obligations) : 2 ans '+TX['2'].p+' % (veille '+TX['2'].pc+'), 10 ans '+TX['10'].p+' %, 30 ans '+TX['30'].p+' %, '+TX['2'].s.length+' points sur la séance (MarketWatch)');
const obT=await api('taux.js',{q:'oblig'},['mw']);
ok(obT.st===200&&['2','10','30'].every(k=>obT.corps.taux[k]&&obT.corps.taux[k].src==='tresor')&&obT.corps.taux['2'].p===4.8&&obT.corps.taux['2'].pc===4.75&&obT.corps.manque.includes('marketwatch'),
  'MarketWatch muet : la courbe du Trésor (2 ans 4,80 %, veille 4,75 %)');
ok((await api('taux.js',{q:'oblig'},['mw','tresor'])).st===502,'aucune source de rendements → 502');
// api/fil.js?fr=1 : les titres traduits d'un coup (Google Traduction, client gtx), gardés en mémoire ; service muet : en anglais.
{
  const RSS='<rss><channel>'+['Trump says new tariffs on chips are coming soon','US CPI Actual 3.2% (Forecast 3.1%, Previous 3.0%)']
    .map((t,i)=>'<item><title>FinancialJuice: '+t+'</title><pubDate>Tue, 13 Oct 2026 12:0'+i+':00 GMT</pubDate><guid>g'+i+'</guid><link>https://www.financialjuice.com/News/'+i+'</link></item>').join('')+'</channel></rss>';
  const filApi=async(fr,trKo)=>{const f0=globalThis.fetch;let nTr=0;
    globalThis.fetch=async(u,o)=>{u=String(u);
      if(/feed\.ashx/.test(u))return {ok:true,status:200,text:async()=>RSS};
      if(/translate_a/.test(u)){nTr++;if(trKo)return {ok:false,status:429,json:async()=>({})};
        const q=String(o&&o.body||'').split('&').map(x=>decodeURIComponent(x.slice(2)));return {ok:true,status:200,json:async()=>q.map(x=>'FR:'+x)}}
      return {ok:false,status:404,text:async()=>'',json:async()=>({})}};
    try{const ch=require.resolve('../../api/fil.js');delete require.cache[ch];const mod=require(ch);let st=0,c=null;
      await mod({query:fr?{fr:'1'}:{},url:'/api/fil'+(fr?'?fr=1':'')},{setHeader(){},status:k=>{st=k;return {json:o=>{c=o}}}});
      if(fr&&!trKo){await mod({query:{fr:'1'},url:'/api/fil?fr=1'},{setHeader(){},status:()=>({json(){}})})}
      return {st,c,nTr}}finally{globalThis.fetch=f0}};
  const F1=await filApi(true),F0=await filApi(false),FK=await filApi(true,true);
  ok(F1.st===200&&F1.c.tr===1&&F1.c.titres.every(x=>x.f==='FR:'+x.t)&&F1.nTr===1,'api/fil?fr=1 : chaque titre a sa traduction, en un seul appel, gardée pour le relevé suivant ('+F1.c.titres[0].f+')');
  ok(F0.st===200&&F0.c.tr===undefined&&F0.c.titres.every(x=>!x.f)&&F0.nTr===0,'api/fil sans ?fr=1 : rien n’est traduit');
  ok(FK.st===200&&FK.c.tr===0&&FK.c.titres.length===2&&FK.c.titres.every(x=>!x.f),'traduction muette : le fil arrive quand même, en anglais (tr:0)');
}
// ══════════ Les news expliquées (news.js) : le moteur, sans navigateur, sur de vrais titres ══════════
// mt-news.json : 211 vrais titres de FinancialJuice relevés le 13 octobre 2026 (avec leur rouge et leur traduction), des
// attendus écrits à la main sur 30 d'entre eux, et 50 titres fabriqués à la manière de FinancialJuice (Fed, taux, droits de
// douane, Chine, géopolitique, semi-conducteurs, poids lourds, pétrole, dollar, marché, chiffres publiés…).
{
  const fs=require('fs'),vm=require('vm');
  const NEWS=fs.readFileSync(new URL('../trading/news.js',import.meta.url),'utf8'),TRJ=fs.readFileSync(new URL('../trading/trading.js',import.meta.url),'utf8');
  const ctx={MT_ICO:{},console};vm.createContext(ctx);
  vm.runInContext(/var MT_PAYS=\{[\s\S]*?\};/.exec(TRJ)[0]+'\n'+NEWS+';this.lire=mtNxLire;this.evt=mtNxLireEvt;',ctx,{filename:'news.js'});
  const J=JSON.parse(fs.readFileSync(new URL('./mt-news.json',import.meta.url),'utf8'));
  const lire=x=>ctx.lire(x.t,x.f||'',{rouge:!!x.r}),seul=t=>ctx.lire(t,'',{rouge:false});
  const R=J.reels.filter(x=>x.r);
  ok(R.length>=5&&R.every(x=>lire(x).niv==='urgent'),'news : les '+R.length+' titres rouges de FinancialJuice sont « urgents »');
  const I=J.reels.filter(x=>lire(x).niv==='important');
  ok(I.length>=30&&I.length<=60,'news : '+I.length+' titres « importants » pour le Nasdaq sur '+J.reels.length+' vrais titres (Fed, géopolitique, pétrole…)');
  const bruit=J.reels.filter(x=>/Option Expiries|Fear & Greed|concludes|ends remarks|Bill Auction|Morning Juice|Market Wrap|futures settle|Currency Strength|FJElite|bids for/i.test(x.t));
  ok(bruit.length>=12&&bruit.every(x=>lire(x).niv!=='important'),'news : jamais importants, les '+bruit.length+' titres sans nouvelle (expirations d’options, peur et avidité, fins de discours, adjudications de bons, résumés, cours de clôture)');
  const ko=[];J.attendus.forEach(a=>{const x=J.reels.find(r=>r.id===a.id),A=lire(x),e=[];
    if((A.niv||'')!==a.niv)e.push('niveau '+(A.niv||'—'));if(a.theme&&A.theme!==a.theme)e.push('thème '+A.theme);if(a.verdict&&A.verdict!==a.verdict)e.push('verdict '+A.verdict);if(a.ampleur&&A.ampleur!==a.ampleur)e.push('ampleur '+A.ampleur);
    if(e.length)ko.push(x.t.slice(0,48)+' → '+e.join(', '))});
  ok(!ko.length,'news : '+J.attendus.length+' vrais titres lus à la main (niveau, thème, verdict, ampleur)'+(ko.length?' — écarts : '+ko.join(' | '):''));
  // Le fil peut être lu en français : un titre et sa traduction disent la même chose (à un ou deux titres près).
  const ec=J.reels.filter(x=>x.f&&!/\bActual\b/.test(x.t)).filter(x=>{const a=seul(x.t),b=seul(x.f);return (a.niv==='important')!==(b.niv==='important')||(a.niv==='important'&&a.verdict!==b.verdict)});
  ok(ec.length<=2,'news : l’anglais et sa traduction donnent le même niveau et le même verdict ('+ec.length+' écart'+(ec.length>1?'s':'')+(ec.length?' : '+ec.map(x=>x.t.slice(0,40)).join(' | '):'')+')');
  const kf=[];J.fabriques.forEach(a=>{const A=ctx.lire(a.t,a.f||'',{rouge:!!a.r}),e=[];
    if((A.niv||'')!==a.niv)e.push('niveau '+(A.niv||'—'));if(a.theme&&A.theme!==a.theme)e.push('thème '+A.theme);if(a.verdict&&A.verdict!==a.verdict)e.push('verdict '+A.verdict);if(a.ampleur&&A.ampleur!==a.ampleur)e.push('ampleur '+A.ampleur);
    if(e.length)kf.push(a.t.slice(0,48)+' → '+e.join(', '))});
  ok(!kf.length,'news : '+J.fabriques.length+' titres fabriqués (Fed faucon / colombe, droits de douane, export de puces, résultats, rendements, pétrole, yen, chiffres…)'+(kf.length?' — écarts : '+kf.join(' | '):''));
  // Les chiffres : la surprise et le sens habituel de chaque indicateur.
  const C=t=>{const A=seul(t);return A.verdict+'/'+(A.surprise?A.surprise.ecart+' '+A.surprise.force:'—')};
  const ch=[C('US CPI MoM Actual 0.5% (Forecast 0.3%, Previous 0.4%)'),C('US Initial Jobless Claims Actual 260K (Forecast 230K, Previous 236K)'),C('US Non-Farm Payrolls Actual 22K (Forecast 75K, Previous 79K)'),
    C('US Unemployment Rate Actual 4.3% (Forecast 4.3%, Previous 4.2%)'),C('US Core PCE Price Index MoM Actual 0.1% (Forecast 0.2%, Previous 0.3%)'),C('US JOLTS Job Openings Actual 7.9M (Forecast 7.2M, Previous 7.3M)')];
  ok(ch.join(' · ')==='defavorable/haut forte · double/haut forte · double/bas nette · neutre/egal  · favorable/bas nette · double/haut forte',
    'news : la surprise d’un chiffre en écarts habituels et son sens (CPI plus fort : défavorable ; inscriptions au chômage, NFP et JOLTS : à double tranchant sans le contexte de la Fed…) : '+ch.join(' · '));
  const ev=(t,r)=>ctx.evt({id:'x',titre:t,pays:'USD',ts:0,impact:'High',prevu:'0.3%',prec:'0.4%'},r||null);
  const E1=ev('CPI m/m'),E2=ev('CPI m/m',{actuel:'0.2%',prevu:'0.3%',prec:'0.4%'}),E3=ev('Non-Farm Employment Change');
  ok(E1.avant&&E1.ind.k==='cpi'&&E2.verdict==='favorable'&&E2.surprise.ecart==='bas'&&E3.avant&&E3.verdict==='double','news : une annonce du calendrier — avant le chiffre (selon l’écart), puis lue avec le chiffre tombé');
}
// ══════════ api/explique.js : l'explication par Claude (v2), avec et sans clé (réseau simulé) ══════════
{
  const RSS='<rss><channel>'+[['9900001','Fed\'s Waller: I support a 25 bp rate cut in December','<p>Waller said <b>inflation</b> is cooling.</p>','12:00'],['9900002','Apple unveils new Apple TV 4K $AAPL','','11:55'],
    ['9900003','US CPI rises 0.4% in September, above 0.3% forecast','','11:50']]
    .map(([g,t,d,h])=>'<item><title>FinancialJuice: '+t+'</title><pubDate>Tue, 13 Oct 2026 '+h+':00 GMT</pubDate><guid>'+g+'</guid><link>https://www.financialjuice.com/News/'+g+'</link><description>'
      +d.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</description></item>').join('')+'</channel></rss>';
  const BON={titre_fr:'Waller (Fed) : je soutiens une baisse de taux de 25 pb en décembre',theme:'fed',verdict:'favorable',confiance:'haute',ampleur:'moyenne',
    en_bref:'Un gouverneur de la Fed se dit favorable à une baisse de taux en décembre.',
    mecanisme:[{etape:'Baisses de taux plus proches',sens:'neutre'},{etape:'Rendement à 2 ans',sens:'baisse'},{etape:'Nasdaq',sens:'hausse'}],
    pourquoi:'Les baisses de taux font baisser les rendements, auxquels le Nasdaq est très sensible.',reaction:'D’habitude, un ton plus accommodant de la Fed soutient le Nasdaq.',
    nuance:'Waller est l’un des membres les plus favorables aux baisses : son avis surprend peu.',surveiller:'La réunion de la Fed de décembre et le rendement à 2 ans.',deja_dans_les_prix:'en_partie'};
  const CLE='sk-ant-test-NE-JAMAIS-JOURNALISER-1234';
  const X=require('../../api/explique.js').outils;
  const appel=async(id,o={})=>{
    const f0=globalThis.fetch,logs=[],c0=[console.error,console.log,console.warn],e0=process.env.ANTHROPIC_API_KEY,m0=process.env.MINOTOR_IA_MODELE,f1=process.env.MINOTOR_IA_EFFORT;
    let nApi=0,corps=null,ent=null;
    console.error=console.log=console.warn=(...a)=>logs.push(a.join(' '));
    if(o.cle)process.env.ANTHROPIC_API_KEY=o.cle;else delete process.env.ANTHROPIC_API_KEY;
    if(o.modele)process.env.MINOTOR_IA_MODELE=o.modele;else delete process.env.MINOTOR_IA_MODELE;
    if(o.effort)process.env.MINOTOR_IA_EFFORT=o.effort;else delete process.env.MINOTOR_IA_EFFORT;
    globalThis.fetch=async(u,op)=>{u=String(u);
      if(/feed\.ashx/.test(u))return {ok:true,status:200,text:async()=>RSS};
      if(/api\.anthropic\.com\/v1\/messages/.test(u)){nApi++;corps=JSON.parse(op.body);ent=op.headers;
        return o.rep?o.rep(corps):{ok:true,status:200,json:async()=>({model:corps.model,stop_reason:'end_turn',content:[{type:'thinking',thinking:'',signature:'s'},{type:'text',text:JSON.stringify(o.e||BON)}]})}}
      return {ok:false,status:404,text:async()=>'',json:async()=>({})}};
    try{const mod=require('../../api/explique.js');let st=0,c=null;const h={},q=Object.assign({id},o.reg!=null?{reg:o.reg}:{});
      await mod({method:'GET',query:q,url:'/api/explique?'+new URLSearchParams(q)},{setHeader(k,v){h[k.toLowerCase()]=v},status:k=>{st=k;return {json:x=>{c=x}}}});
      return {st,c,h,nApi,corps,ent,logs}}
    finally{globalThis.fetch=f0;[console.error,console.log,console.warn]=c0;
      if(e0===undefined)delete process.env.ANTHROPIC_API_KEY;else process.env.ANTHROPIC_API_KEY=e0;
      if(m0===undefined)delete process.env.MINOTOR_IA_MODELE;else process.env.MINOTOR_IA_MODELE=m0;
      if(f1===undefined)delete process.env.MINOTOR_IA_EFFORT;else process.env.MINOTOR_IA_EFFORT=f1}
  };
  X.raz();
  const S0=await appel('9900001');
  ok(S0.st===200&&S0.c.ia===false&&S0.c.raison==='cle'&&S0.nApi===0&&/s-maxage=600/.test(S0.h['cache-control']),'api/explique sans clé : {ia:false, raison:"cle"}, aucun appel à Claude (la salle garde son moteur à règles)');
  const S1=await appel('9900001',{cle:CLE});
  ok(S1.st===200&&S1.c.ia===true&&S1.c.e.verdict==='favorable'&&S1.c.e.theme==='fed'&&/^Waller/.test(S1.c.e.titre_fr)&&S1.c.e.confiance==='haute'&&S1.c.e.mecanisme.length===3&&S1.c.e.mecanisme[2].etape==='Nasdaq'
    &&S1.c.modele==='claude-opus-5-5'&&/s-maxage=86400/.test(S1.h['cache-control']),'api/explique avec une clé : l’explication de Claude (v2 : fiabilité, mécanisme qui finit sur « Nasdaq »), vérifiée, gardée un jour au CDN');
  const B=S1.corps||{},M=(B.messages||[{}])[0].content||'',SY=Array.isArray(B.system)?B.system[0]||{}:{};
  ok(B.model==='claude-opus-5-5'&&B.output_config&&B.output_config.effort==='medium'&&B.output_config.format.type==='json_schema'&&B.output_config.format.schema.additionalProperties===false
    &&B.output_config.format.schema.required.length===12&&!B.thinking&&B.max_tokens===6000&&B.fallbacks==='default'&&S1.ent['anthropic-beta']==='server-side-fallback-2026-07-01'
    &&S1.ent['x-api-key']===CLE&&S1.ent['anthropic-version']==='2023-06-01'&&SY.type==='text'&&SY.cache_control&&SY.cache_control.type==='ephemeral'&&/jamais un conseil/.test(SY.text||'')&&(SY.text||'').length>2400&&!/\d{1,2}:\d{2}/.test(SY.text||'')
    &&/<titre>Fed's Waller: I support a 25 bp rate cut in December<\/titre>/.test(M)&&/<detail>Waller said inflation is cooling\.<\/detail>/.test(M)
    &&/<contexte>\nFed : inconnu\nTitres juste avant \(du plus récent au plus ancien\) :\n- 13:55 · Apple unveils new Apple TV 4K \$AAPL\n- 13:50 · US CPI rises 0\.4%/.test(M),
    'la demande : claude-opus-5-5, effort « medium », JSON contraint (12 champs), 6 000 jetons au plus, la consigne figée mise en cache, secours en cas de refus ; le titre, son détail et le contexte (la Fed, les titres juste avant) relus dans le flux');
  const S2=await appel('9900001',{cle:CLE});
  ok(S2.st===200&&S2.c.ia&&S2.nApi===0,'le même titre une seconde fois : la mémoire répond, aucun nouvel appel');
  const S5=await appel('9900001',{cle:CLE,reg:'inflation'}),M5=(S5.corps&&S5.corps.messages[0].content)||'';
  ok(S5.st===200&&S5.c.ia&&S5.nApi===1&&/Fed : la Fed penche vers une hausse de taux/.test(M5),'avec le contexte de la Fed (reg=inflation) : une autre explication, gardée à part (le message le dit à Claude)');
  const S3=await appel('9999999',{cle:CLE}),S4=await appel('../etc/passwd',{cle:CLE}),S6=await appel('9900001',{cle:CLE,reg:'panique'});
  ok(S3.st===404&&S3.nApi===0&&S4.st===400&&S4.nApi===0&&S6.st===400&&S6.nApi===0,'un titre qui n’est plus dans le flux → 404, un identifiant ou un contexte mal formé → 400 : jamais de question libre posée à Claude');
  const rep=m=>()=>({ok:true,status:200,json:async()=>m}),txt=e=>rep({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(e)}]});
  const S=[];
  for(const o of [{rep:rep({stop_reason:'refusal',content:[]})},{rep:rep({stop_reason:'end_turn',content:[{type:'text',text:'{"titre_fr":"x"}'}]})},
    {rep:txt(Object.assign({},BON,{reaction:'D’habitude, tu devrais acheter le NQ.'}))},
    {rep:rep({stop_reason:'max_tokens',content:[{type:'text',text:'{"titre'}]})},
    {rep:txt(Object.assign({},BON,{reaction:'D’habitude, le Nasdaq recule nettement.'}))},
    {rep:txt(Object.assign({},BON,{mecanisme:[{etape:'Rendement à 2 ans',sens:'baisse'},{etape:'Nasdaq',sens:'baisse'}]}))},
    {rep:txt(Object.assign({},BON,{en_bref:'Le CPI est à 3,4 % et la Fed baissera ses taux de 25 pb.'}))},
    {rep:()=>{const e=new Error('trop long');e.name='TimeoutError';throw e}},{rep:()=>({ok:false,status:529,json:async()=>({})})}]){X.raz();S.push(await appel('9900002',Object.assign({cle:CLE},o)))}
  ok(S.map(s=>s.st+' '+s.c.raison).join(', ')==='200 refus, 200 format, 200 conseil, 200 format, 200 incoherent, 200 incoherent, 200 chiffre, 502 delai, 502 api'&&S.every(s=>s.c.ia===false),
    'refus, réponse incomplète, conseil d’achat, réponse coupée, texte qui contredit le verdict, mécanisme à l’envers, nombre inventé, délai dépassé, Claude surchargé : {ia:false}, la salle garde son moteur ('+S.map(s=>s.st+' '+s.c.raison).join(', ')+')');
  X.raz();
  // Le mécanisme sans « Nasdaq » au bout le reçoit ; une réaction sans « D'habitude » le reçoit ; les apostrophes droites deviennent ’.
  const S7=await appel('9900001',{cle:CLE,e:Object.assign({},BON,{mecanisme:[{etape:'Baisses de taux plus proches',sens:'neutre'},{etape:'Rendement à 2 ans',sens:'baisse'}],reaction:'Un ton accommodant soutient d\'habitude le Nasdaq.'})});
  ok(S7.c.ia&&S7.c.e.mecanisme.length===3&&S7.c.e.mecanisme[2].etape==='Nasdaq'&&S7.c.e.mecanisme[2].sens==='hausse'&&/^D’habitude, un ton accommodant soutient d’habitude/.test(S7.c.e.reaction),
    'une réponse à compléter : « Nasdaq » ajouté au bout du mécanisme dans le sens du verdict, « D’habitude, » en tête, les apostrophes du français');
  X.raz();
  const S10=await appel('9900002',{cle:CLE,modele:'claude-haiku-5-5',effort:'low'});
  ok(S10.c.ia&&S10.corps.model==='claude-haiku-5-5'&&S10.corps.output_config.effort==='low'&&!('fallbacks' in S10.corps)&&!S10.ent['anthropic-beta'],'MINOTOR_IA_MODELE et MINOTOR_IA_EFFORT changent de modèle et d’effort (Haiku : sans secours, qu’il ne prend pas)');
  const tous=[S0,S1,S2,S3,S4,S5,S6,S7,S10].concat(S);
  ok(tous.every(s=>!JSON.stringify(s.c).includes(CLE)&&!JSON.stringify(s.h).includes(CLE)&&!s.logs.some(l=>l.includes(CLE)))&&tous.some(s=>s.logs.length),
    'la clé n’apparaît jamais : ni dans une réponse, ni dans un en-tête renvoyé, ni dans le journal (qui ne dit que la raison)');
  ok(X.conseil('Achète le NQ maintenant.')&&X.conseil('Il faut vendre avant la Fed.')&&X.conseil('Entre short sur la cassure.')&&X.conseil('Place ton stop sous le plus bas.')&&X.conseil('Sors de ta position avant le chiffre.')
    &&!X.conseil('Une escalade pousse à vendre les actifs risqués.')&&!X.conseil('Les achats de titres du Trésor reprennent.')&&!X.conseil('L’écart entre long terme et court terme se creuse.'),
    'le filtre de conseil : « achète », « il faut vendre », « entre short », « place ton stop », « sors de ta position » écartés ; « pousse à vendre les actifs risqués » reste une explication');
  ok(!X.chiffreInvente({titre_fr:'Le CPI monte de 0,4 %',en_bref:'',pourquoi:'La cible de 2 % de la Fed.',reaction:'D’habitude, 25 pb de plus.',nuance:'',surveiller:''},'US CPI rises 0.4%')
    &&X.chiffreInvente({titre_fr:'',en_bref:'Un chiffre à 3,1 %.',pourquoi:'',reaction:'',nuance:'',surveiller:''},'US CPI rises 0.4%'),'les nombres : ceux du titre (0,4 % = 0.4%), la cible de 2 % et 25 pb passent ; un 3,1 % inventé est refusé');
  X.raz();
}
// api/marche.js?q=direct : le future estimé d'après son indice en direct (indice maintenant + écart future − indice des cinq
// dernières minutes communes, arrondi au tick) ; hors séance, indice en retard ou sans écart : le cours différé (est:false).
{
  const {directCalc}=require('../../api/marche.js'),N0=1791917200,reg={start:1791898200,end:1791921600};
  // Le future s'arrête dix minutes avant (Yahoo : 10 min de retard), l'indice va jusqu'à la minute d'avant.
  const serie=(de,a,f)=>{const S={};for(let t=de;t<=a;t+=60)S[t]=f(t);return S};
  const paire=(fut,idx,base,fp,ip,o={})=>({[fut]:{m:{regularMarketPrice:fp,regularMarketTime:N0-600,chartPreviousClose:o.pc||fp-100,currentTradingPeriod:{regular:{start:1791864000,end:1791950340}}},
      S:serie(o.fDe||N0-1500,o.fA||N0-600,t=>ip-50+(t-N0)/600+base+(t===N0-660?30:0))},   // une minute aberrante : la médiane l'écarte
    [idx]:{m:{regularMarketPrice:ip,regularMarketTime:o.ih||N0-1,currentTradingPeriod:{regular:reg}},S:serie(o.iDe||N0-1500,N0-60,t=>ip-50+(t-N0)/600)}});
  const jeu=o=>Object.assign(paire('NQ=F','^NDX',220.1,30747.75,30500.6,o),paire('ES=F','^GSPC',47.8,7852.25,7801.85,o),paire('YM=F','^DJI',245.6,51972,51719.3,o));
  const D=directCalc(jeu({}),null,N0);
  ok(D.NQ.est&&D.NQ.p===30720.75&&D.NQ.base===220.1&&D.NQ.fut===30747.75&&D.ES.est&&D.ES.p===7849.75&&D.YM.est&&D.YM.p===51965&&!D.RTY,
    'api/marche (direct) : NQ '+D.NQ.p+' (Nasdaq 100 30 500,60 + écart '+D.NQ.base+', au quart de point ; différé '+D.NQ.fut+'), ES '+D.ES.p+', Dow '+D.YM.p+' (au point), pas de Russell');
  const H=directCalc(jeu({}),null,reg.end+300),V=directCalc(jeu({ih:N0-400}),null,N0);
  ok(!H.NQ.est&&H.NQ.p===30747.75&&!V.NQ.est&&V.NQ.p===30747.75,'hors séance de Wall Street, ou indice qui ne bouge plus depuis 6 min : le cours différé, est:false');
  // Les dix premières minutes : aucune minute commune aujourd'hui, l'écart vient de la séance d'avant (les cinq jours).
  const J=jeu({fDe:N0-3000,fA:N0-1600,iDe:N0-1500}),J5=jeu({});
  const P=directCalc(J,null,N0),P5=directCalc(J,J5,N0);
  ok(!P.NQ.est&&P5.NQ.est&&P5.NQ.p===30720.75,'à l’ouverture, sans minute commune du jour : l’écart de la séance d’avant ('+P5.NQ.p+')');
}
// Pour la page : les rendements du vendredi posés au mercredi du test (dernier point à 14:15 à Paris).
const decal=Date.parse('2026-10-14T12:15:00Z')-Math.max(...Object.values(TX).map(t=>t.maj));
Object.values(TX).forEach(t=>{t.maj+=decal;t.s=t.s.map(x=>[x[0]+decal,x[1]]);t.jour='2026-10-14'});
// L'historique du Trésor (le bloc des obligations : graphique en Jour et en Semaine, courbe des taux, pentes), relevé le 13 octobre 2026 (mt-biblio.json).
const histo1=await apiBib('taux.js',{q:'histo',p:'1A'}),histo5=await apiBib('taux.js',{q:'histo',p:'5A'});
let tauxKO=false,agendaKO=false;

// Ce que montre le calendrier du chrono : les jours, les lignes du jour choisi, les comptes à rebours, les gloses.
const calJS=()=>({jours:[...document.querySelectorAll('.mt-cj-d')].map(d=>d.querySelector('small').textContent+d.querySelector('b').textContent+(d.getAttribute('aria-selected')==='true'?'*':'')+'·'+d.querySelectorAll('.mt-cj-p i').length).join(' '),
  sel:(document.querySelector('.mt-cj-d[aria-selected="true"]')||{dataset:{}}).dataset.j,
  lignes:[...document.querySelectorAll('.mt-b-chrono .mt-cal li')].map(l=>l.classList.contains('mt-cal-now')?'MAINTENANT '+l.textContent.replace(/^.*·\s*/,''):
    (l.querySelector('time').firstChild.textContent||'')+' '+l.querySelector('.mt-cal-d').textContent+' '+l.querySelector('.mt-cal-t b').textContent+(l.classList.contains('passe')?' ·passe':'')+(l.classList.contains('prochain')?' ·prochain':'')),
  cpt:[...document.querySelectorAll('.mt-b-chrono .mt-cal li time small')].map(e=>e.textContent),glose:[...document.querySelectorAll('.mt-b-chrono .mt-cal-t small')].map(e=>e.textContent).join(' | '),
  vide:(document.querySelector('.mt-b-chrono .mt-cal-vide')||{}).textContent||'',src:[...document.querySelectorAll('.mt-b-chrono .mt-src')].map(e=>e.textContent).join(' '),
  calTitre:(document.querySelector('.mt-b-chrono .mt-cal-st em')||{}).textContent||'',vif:(document.getElementById('mt-vif-p')||{}).textContent||'',
  pref:(JSON.parse(localStorage.getItem('jd-mt')||'{}').cal)||null,mem:mtPref().cal});
const cal=()=>p.evaluate('('+calJS.toString()+')()');
// Les rangées « Pays » et « Impact » du calendrier : chaque pastille (texte, choisie, vide, arrêt de Tab, bulle, nom lu, drapeau ou
// globe, glyphe d'impact), les barres d'outils, et plus rien de l'ancien bouton « Filtres ».
const rangees=()=>p.evaluate(()=>{const b=document.getElementById('mt-b-chrono'),vis=e=>!!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;
  const P=c=>({mf:c.dataset.mf,t:c.textContent.replace(/\s+/g,''),on:c.getAttribute('aria-pressed'),vide:c.classList.contains('vide'),tab:c.getAttribute('tabindex'),tip:c.getAttribute('data-tip'),
    aria:c.getAttribute('aria-label'),img:!!c.querySelector('img.mt-drap[alt=""][draggable="false"]'),src:(c.querySelector('img.mt-drap')||{src:''}).src.slice(0,19),glo:!c.querySelector('img')&&!!c.querySelector('svg'),
    g:(c.querySelector('svg.mt-imp')||{getAttribute:()=>''}).getAttribute('class')});
  return {pays:vis(b.querySelector('.mt-cal-pays')),imp:vis(b.querySelector('.mt-cal-imp')),p:[...b.querySelectorAll('.mt-cal-pays .mt-cal-chip')].map(P),i:[...b.querySelectorAll('.mt-cal-imp .mt-cal-chip')].map(P),
    barres:[...b.querySelectorAll('.mt-cal-flt>[role="toolbar"]')].map(t=>t.getAttribute('aria-label')),vieux:!!document.querySelector('#mt .mt-cf-b,#mt-cf-p,#mt .mt-cf'),
    foc:(document.activeElement&&document.activeElement.getAttribute('data-mf'))||''}});
// L'anneau du focus de l'élément actif (le décalage et l'épaisseur que la page applique vraiment, règle globale de la couche v2
// comprise) face au conteneur qui défile autour de lui et coupe ce qui en sort : ses marges haut, bas, gauche, droite.
const anneau=sel=>p.evaluate(sel=>{const a=document.activeElement,s=getComputedStyle(a),o=parseFloat(s.outlineOffset)+parseFloat(s.outlineWidth),q=a.getBoundingClientRect(),
  r=a.closest(sel).getBoundingClientRect(),d=x=>Math.round(x*10)/10;
  return {mf:a.dataset.mf,fv:a.matches(':focus-visible')&&s.outlineStyle!=='none',o,m:[q.top-o-r.top,r.bottom-q.bottom-o,q.left-o-r.left,r.right-q.right-o].map(d)}},sel);
// ── L'heure figée et les données simulées ──
const T0=Date.parse('2026-10-14T12:26:00Z');           // 14:26 à Paris, 08:26 à New York
let maintenant=T0;
const cpi=Date.parse('2026-10-14T12:30:00Z');
const evt=(titre,iso,impact,prevu='',prec='')=>({id:'t'+iso+titre,titre,pays:'USD',ts:Date.parse(iso),impact,prevu,prec});
const agenda={t:T0,evts:[
  evt('ISM Services PMI','2026-10-12T14:00:00Z','Medium','55.1','55.4'),
  evt('CPI m/m','2026-10-14T12:30:00Z','High','0.3%','0.4%'),
  evt('Core CPI m/m','2026-10-14T12:30:00Z','High','0.3%','0.3%'),
  evt('CPI y/y','2026-10-14T12:30:00Z','High','2.9%','2.9%'),
  evt('Crude Oil Inventories','2026-10-14T14:30:00Z','Medium','-1.2M','2.1M'),
  evt('FOMC Member Waller Speaks','2026-10-14T17:00:00Z','Medium'),
  evt('Unemployment Claims','2026-10-15T12:30:00Z','Medium','205K','200K'),
  evt('PPI m/m','2026-10-15T12:30:00Z','High','0.2%','0.1%'),
  evt('Retail Sales m/m','2026-10-16T12:30:00Z','High','0.4%','0.6%'),
  {id:'eur',titre:'ECB President Speaks',pays:'EUR',ts:Date.parse('2026-10-14T09:00:00Z'),impact:'High',prevu:'',prec:''}
],
// Le reste du calendrier (impact faible, autres devises) et la semaine couverte, comme api/agenda les donne.
faibles:[
  evt('NFIB Small Business Index','2026-10-13T10:00:00Z','Low','98.1','98.7'),
  evt('FOMC Member Bowman Speaks','2026-10-14T09:40:00Z','Low'),
  evt('Beige Book','2026-10-14T18:00:00Z','Low'),
  evt('Empire State Manufacturing Index','2026-10-15T12:30:00Z','Low','12.1','7.6'),
  {id:'gbp',titre:'MPC Member Mann Speaks',pays:'GBP',ts:Date.parse('2026-10-14T11:50:00Z'),impact:'Low',prevu:'',prec:''},
  {id:'aud',titre:'Employment Change',pays:'AUD',ts:Date.parse('2026-10-15T00:30:00Z'),impact:'Low',prevu:'19.6K',prec:'39.5K'}
],sem:[{de:'2026-10-11',a:'2026-10-17'}]};
const titres=[
  [T0-3*3600e3,'Nvidia shares rise 2% in premarket after new AI chip orders'],
  [T0-2*3600e3,'China PBOC sets yuan midpoint at 6.6973 per dollar'],
  [T0-50*60e3,'Fed\'s Waller: rate cuts still appropriate if inflation keeps cooling'],
  [T0-20*60e3,'Oil steadies as OPEC+ weighs output plans'],
  [T0-8*60e3,'Trump says new tariffs on chips are coming soon'],
  [T0-2*60e3,'European stocks open flat ahead of US CPI'],
  [cpi+4000,'US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%)'],
  [cpi+5000,'US Core CPI MoM Actual 0.3% (Forecast 0.3%, Previous 0.3%)'],
  [cpi+6000,'US CPI YoY Actual 2.8% (Forecast 2.9%, Previous 2.9%)'],
  [cpi+40000,'Nasdaq futures drop 0.6% after hotter CPI']
];
// Chaque titre garde son identifiant (comme les guid de FinancialJuice), même ajouté plus tard au tableau.
// Les titres rouges chez FinancialJuice arrivent avec r:1 (api/fil lit leur niveau) : seuls ceux-là sont « importants ».
const ROUGES=/Waller|Trump says new tariffs|Nasdaq futures drop|White House says|Fed Chair Powell/;
// ?fr=1 : chaque titre arrive avec sa traduction simulée (« FR · … ») ; filTrKo = le service de traduction ne répond pas.
let filTrKo=false;
const fil=(fr)=>Object.assign({t:maintenant,rg:true,titres:titres.map(([d,t],i)=>Object.assign({id:'f'+i,t,d,l:'https://www.financialjuice.com/News/'+i},ROUGES.test(t)?{r:1}:{},fr&&!filTrKo?{f:'FR · '+t}:{})).filter(x=>x.d<=maintenant)
  .sort((a,b)=>b.d-a.d)},fr?{tr:filTrKo?0:1}:{});
const sp=(a,b,n=24)=>Array.from({length:n},(_,i)=>+(a+(b-a)*i/(n-1)+Math.sin(i)*(b-a)*.15).toFixed(2));
const cote=(p,pc)=>({p,pc,pct:(p-pc)/pc*100,s:sp(pc,p)});
const cotes={t:T0,cotes:{NQ:cote(31000,30976),ES:cote(7828.5,7817.25),YM:cote(47120,47010),RTY:cote(2611.4,2598.2),VIX:cote(16.2,16.9),VXN:cote(21.98,21),
  DXY:cote(98.42,98.6),US10Y:cote(5.231,5.277),GC:cote(4102.5,4088),CL:cote(61.2,62.05),BTC:cote(81704,80950),
  NVDA:cote(236.1,231.4),AAPL:cote(251.3,252.8),MSFT:cote(531.2,528.4),AMZN:cote(229.9,226.1),META:cote(745.2,739.9),GOOGL:cote(244.7,246.2),AVGO:cote(352.4,341.7),TSLA:cote(446.8,452.3)}};
const niveaux={t:T0,niveaux:{
  NQ:{jour:'2026-10-14',prix:31000,maj:Math.floor(T0/1000)-600,veille:{date:'2026-10-13',h:31369.75,b:30792,o:31234,c:30976},nuit:{h:31072.5,b:30953},ouverture:null,seance:null,ib:null},
  ES:{jour:'2026-10-14',prix:7828.5,maj:Math.floor(T0/1000)-600,veille:{date:'2026-10-13',h:7850,b:7783,o:7827.25,c:7817.25},nuit:{h:7830.5,b:7817},ouverture:null,seance:null,ib:null}}};
let direct=null;   // le direct estimé (api/marche q=direct) : rien tant que la section qui l'essaie ne le pose pas
const resultats={t:T0,resultats:[{sym:'NVDA',date:'2026-10-15',quand:'apres'},{sym:'TSLA',date:'2026-10-21',quand:'apres'}]};
// Le Nasdaq 100 du jour (la carte thermique de Minotor) : le relevé réel du 12 octobre 2026 (mt-biblio.json), lu par api/marche.
const ndx=Object.assign({t:T0},require('../../api/marche.js').ndxLire(JSON.parse(require('fs').readFileSync(new URL('./mt-biblio.json',import.meta.url),'utf8')).ndx));
const serieMemo={};
await p.route(/\/api\/(fil|agenda|marche|taux)/,async r=>{
  const u=new URL(r.request().url()),q=u.searchParams.get('q');
  if((/\/api\/taux/.test(u.pathname)&&tauxKO)||(/\/api\/agenda/.test(u.pathname)&&agendaKO))return r.fulfill({status:502,contentType:'application/json',body:'{"erreur":"Source indisponible"}'});
  // Le graphique des obligations à l'unité de temps (api/taux q=serie) : des bougies fabriquées (mtfab.mjs, par apiBib).
  if(/\/api\/taux/.test(u.pathname)&&q==='serie'){const k=u.search;if(!serieMemo[k]){const R=await apiBib('taux.js',Object.fromEntries(u.searchParams));serieMemo[k]={status:R.st,body:JSON.stringify(R.corps||{})}}
    return r.fulfill({status:serieMemo[k].status,contentType:'application/json',body:serieMemo[k].body})}
  const body=/\/api\/fil/.test(u.pathname)?fil(u.searchParams.get('fr')==='1'):/\/api\/agenda/.test(u.pathname)?agenda:/\/api\/taux/.test(u.pathname)?(q==='fed'?fed.corps:q==='histo'?(u.searchParams.get('p')==='5A'?histo5.corps:histo1.corps):ob.corps)
    :q==='niveaux'?niveaux:q==='resultats'?resultats:q==='ndx'?ndx:q==='direct'?(direct?{t:maintenant,direct}:{t:maintenant}):cotes;
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});
});
await p.route(/tradingview/,r=>r.abort());
// Les logos des entreprises de la carte (api/marche q=logo, servis par Minotor) : un PNG plein de 64 px pour chaque symbole, sauf
// SPCX (introuvable : le monogramme) ; les demandes sont comptées (un logo manquant n'est pas redemandé).
const logosDem={},LOGO_PNG=pngPlein(64,64,[28,28,30]);
await p.route(/\/api\/marche\?(?:.*&)?q=logo(?:&|$)/,r=>{const s=new URL(r.request().url()).searchParams.get('s');logosDem[s]=(logosDem[s]||0)+1;
  if(s==='SPCX')return r.fulfill({status:404,contentType:'application/json',body:'{"erreur":"Logo introuvable"}'});
  r.fulfill({status:200,contentType:'image/png',headers:{'cache-control':'public, max-age=604800'},body:LOGO_PNG})});
// L'explication par l'IA (api/explique) : d'abord sans clé sur le serveur, puis avec (une réponse de Claude simulée).
let iaMode='cle',iaN=0;
const IA_E={titre_fr:'Nvidia : l’action monte de 2 % avant l’ouverture après de nouvelles commandes de puces d’IA',theme:'lourds',verdict:'neutre',confiance:'moyenne',ampleur:'faible',
  en_bref:'Nvidia annonce de nouvelles commandes de puces d’IA ; l’action monte avant l’ouverture.',
  mecanisme:[{etape:'Commandes de puces',sens:'hausse'},{etape:'Action Nvidia',sens:'hausse'},{etape:'Nasdaq',sens:'neutre'}],
  pourquoi:'Nvidia pèse environ 9 % du Nasdaq 100 : son action entraîne l’indice.',
  reaction:'D’habitude, un mouvement de 2 % avant l’ouverture se confirme ou s’efface dans la première heure.',
  nuance:'Un mouvement avant l’ouverture se joue sur peu de volume.',surveiller:'Les résultats de Nvidia, demain soir.',deja_dans_les_prix:'non'};
await p.route(/\/api\/explique/,r=>{iaN++;
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(iaMode==='cle'?{ia:false,raison:'cle'}:{ia:true,e:IA_E,modele:'claude-opus-5-5',t:Date.now()})})});

await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});
// Des comptes reliés au comparateur et des règles de Discipline
await p.evaluate(()=>{
  const d=getUserData(),j=(n,pl)=>({pl,date:'2026-10-0'+n,notes:'',validated:true,status:'',sessions:[],score:3});
  d.accounts['MT-ALPHA']={propFirm:'Alpha Futures',displayName:'Alpha Zero 50K',size:50000,phase:'funded',state:'active',ddType:'eod',drawdown:2000,dailyLoss:1000,clipSize:3,
    cpf:{f:'alpha',p:'zero',t:50000,type:'fin'},challenge:{target:3000,days:[]},funded:{target:250,days:[j(5,420),j(6,-180),j(7,310)]},createdAt:'2026-09-20T09:00:00Z'};
  d.accounts['MT-APEX']={propFirm:'Apex Trader Funding',displayName:'Apex EOD 50K',size:50000,phase:'challenge',state:'active',ddType:'eod',drawdown:2000,dailyLoss:1000,clipSize:6,
    cpf:{f:'apex',p:'eod',t:50000,type:'eval'},challenge:{target:3000,days:[j(6,640),j(7,-1350)]},funded:{target:250,days:[]},createdAt:'2026-10-01T09:00:00Z'};
  d.accounts['MT-TPT']={propFirm:'Take Profit Trader',displayName:'TPT Pro 50K',size:50000,phase:'funded',live:true,state:'active',ddType:'eod',drawdown:2000,clipSize:6,
    cpf:{f:'tpt',p:'pro',t:50000,type:'fin'},challenge:{target:3000,days:[]},funded:{target:250,days:[j(8,250)]},createdAt:'2026-09-01T09:00:00Z'};
  // Un deuxième Apex, linké au premier (tradé ensemble) : hors de la séance au départ, il y entre pour les menus déroulants.
  d.accounts['MT-APEX2']={propFirm:'Apex Trader Funding',displayName:'Apex EOD 50K #2',size:50000,phase:'challenge',state:'active',ddType:'eod',drawdown:2000,dailyLoss:800,clipSize:6,
    cpf:{f:'apex',p:'eod',t:50000,type:'eval'},challenge:{target:3000,days:[j(6,640),j(7,-1650)]},funded:{target:250,days:[]},createdAt:'2026-10-01T09:00:00Z'};
  d.liens=[{id:'apex',nom:'Les Apex',comptes:['MT-APEX','MT-APEX2']}];
  const R=riskData();
  R.regles=[{id:'r1',label:'Équation du risque remplie',desc:'Risque par trade et stop du jour écrits avant la séance.',accounts:[],jours:[]},
    {id:'r2',label:'Pas de revenge trading',desc:'Après une perte, je respire avant le trade suivant.',accounts:[],jours:[]},
    {id:'r3',label:'Trader uniquement de 15:30 à 17:30',desc:'',accounts:[],jours:[]},
    {id:'r4',label:'Pas de trade 2 minutes autour des news',desc:'',accounts:['MT-ALPHA'],jours:[]},
    {id:'r5',label:'Règle du week-end',desc:'',accounts:[],jours:[6,0]}];
  R.comptes['MT-APEX']={horaires:[{de:'15:30',a:'18:00'}],clip:2,parJour:{}};
  R.comptes['MT-APEX2']={horaires:[{de:'15:30',a:'18:00'}],clip:2,parJour:{}};
  // Ta stratégie de l'équation : « je coupe autour » des annonces fortes.
  d.eqProfil={v:1,marche:'NQ',ampMin:60,heures:{sessions:['ouverture'],perso:[]},arbre:{challenge:1,funded:2,live:3},annonces:'coupe'};
  localStorage.removeItem('jd-mt');
  localStorage.setItem('jd-mt',JSON.stringify({comptes:['MT-ALPHA','MT-APEX','MT-TPT']}));
});
await p.clock.install({time:T0});
// Rien ne doit gêner un clic : les bulles et les titres en grand se rangent (le journal les garde).
const calmer=async()=>{await p.evaluate(()=>{MTA.bulles.vis.slice().forEach(b=>mtBulleFermer(b.id));MTA.bulles.file=[];MTA.flash.file=[];if(MTA.flash.cur)mtFlashFermer(true,true)});await p.clock.runFor(900)};
const cine=()=>p.evaluate(()=>{const e=document.getElementById('mt-cine');return {vu:!e.hidden,etat:e.dataset.etat||'',cls:e.className,n:(document.getElementById('mtc-n')||{}).textContent||'',
  nom:(e.querySelector('.mtc-nom')||{}).textContent||'',glose:(e.querySelector('.mtc-glose')||{}).textContent||'',
  prev:[...e.querySelectorAll('.mtc-prev>div:not(.h)')].map(r=>r.textContent),rg:[...e.querySelectorAll('.mtc-rg')].map(r=>r.textContent),
  zero:(e.querySelector('.mtc-zero')||{}).textContent||'',res:(e.querySelector('.mtc-res')||{}).className||'',v:(e.querySelector('.mtc-res-v')||{}).textContent||'',
  ec:(e.querySelector('.mtc-res-e')||{}).textContent||'',r2:[...e.querySelectorAll('.mtc-r2')].map(r=>r.className+'|'+r.textContent),essai:!!e.querySelector('.mtc-essai'),
  nq:(e.querySelector('.mtc-nq')||{}).textContent||'',nqv:(e.querySelector('.mtc-nqv')||{}).textContent||'',cpr:!!e.querySelector('.mtc-cpr'),
  chev:(()=>{const sc=e.querySelector('.mtc-scene');if(!sc)return [];const K=[...sc.children].filter(x=>x.getClientRects().length&&getComputedStyle(x).display!=='none'),L=[];
    K.forEach((x,i)=>{const r=x.getBoundingClientRect();if(x.scrollHeight>x.clientHeight+1&&getComputedStyle(x).overflowY==='visible')L.push(x.className+' déborde');
      if(i&&r.top<K[i-1].getBoundingClientRect().bottom-1)L.push(K[i-1].className+' / '+x.className)});return L})(),
  inerte:document.getElementById('mt-grille').inert,on:document.documentElement.classList.contains('mt-cine-on'),titre:document.title}});
const flash=()=>p.evaluate(()=>{const e=document.getElementById('mt-flash');return {vu:!e.hidden&&!!e.querySelector('.mtf-p'),t:(e.querySelector('.mtf-t')||{}).textContent||'',
  lbl:(e.querySelector('.mtf-tete b')||{}).textContent||'',suite:(e.querySelector('.mtf-a em')||{}).textContent||'',file:MTA.flash.file.length,
  pil:(e.querySelector('.mtf-tete .mt-nx-v')||{}).textContent||'',cpr:!!e.querySelector('.mtf-cpr')}});
const bulles=()=>p.evaluate(()=>[...document.querySelectorAll('#mt-bulles .mt-bl:not(.sort)')].map(b=>({cls:b.className,b:getComputedStyle(b).getPropertyValue('--mt-c').trim(),t:b.textContent})));
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(900);

// ── Le bouton du bandeau ──
const bt=await p.evaluate(()=>{const b=document.getElementById('mt-lance'),r=b.getBoundingClientRect(),h=document.querySelector('.home-hero').getBoundingClientRect();
  return {vu:!b.hidden&&r.width>0,dans:r.bottom<=h.bottom&&r.left>=h.left,txt:b.textContent}});
ok(bt.vu&&bt.dans,'le bouton « Mode Trading » est dans le bandeau : '+bt.txt);
await p.screenshot({path:S+'shots/mt_bouton_'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.home-hero').getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height}})});
await p.click('#mt-lance');await p.waitForTimeout(400);await p.clock.runFor(1500);

// ── La salle ──
const s0=await p.evaluate(()=>{const m=document.getElementById('mt');return {on:m.classList.contains('on'),blocs:[...m.querySelectorAll('.mt-b')].map(b=>b.dataset.b),
  paris:document.getElementById('mt-h-paris').textContent,ny:document.getElementById('mt-h-ny').textContent,etat:document.getElementById('mt-etat').textContent,
  tick:document.querySelectorAll('#mt-tick .mt-tk').length,fixe:getComputedStyle(m).position,z:+getComputedStyle(m).zIndex,scroll:getComputedStyle(document.body).overflow}});
ok(s0.on&&s0.fixe==='fixed'&&s0.z>=2000,'la salle s’ouvre au-dessus de l’app');
ok(s0.blocs.length===12&&s0.blocs.includes('fed')&&s0.blocs.includes('oblig')&&s0.blocs.includes('salle')&&!s0.blocs.includes('taux'),'douze blocs en mur (la Fed et les obligations à part, la salle des traders) : '+s0.blocs.join(', '));
ok(/^14:26:0\d$/.test(s0.paris)&&/^08:26:0\d$/.test(s0.ny),'heures de Paris et de New York : '+s0.paris+' / '+s0.ny);
ok(/Avant l’ouverture US/.test(s0.etat)&&/15:30/.test(s0.etat),'état du marché : '+s0.etat);
ok(s0.tick>=10,'bandeau des marchés : '+s0.tick+' pastilles');
ok(s0.scroll==='hidden','la page derrière ne défile plus');

// ── L'assistant à l'ouverture ──
// Le fil contient déjà des titres importants (tarifs de Trump, Waller) : aucun ne s'affiche en grand.
const a0=await p.evaluate(()=>({amorce:MT.fil.amorce,file:MTA.flash.file.length,cur:!!MTA.flash.cur,cache:document.getElementById('mt-flash').hidden,
  imp:(MT.fil.titres||[]).filter(t=>mtImportant(t)==='rouge').length,moment:document.getElementById('mt').dataset.moment,mo:(document.querySelector('.mt-mo')||{}).textContent,
  cs:(document.querySelector('.mt-bf-cs')||{}).textContent,avant:[...document.querySelectorAll('#mt-plan>.mt-b.avant')].map(b=>b.dataset.b).sort().join(','),
  pj:(document.querySelector('.mt-pj')||{}).textContent||'',pjb:!!document.querySelector('.mt-pj .mt-bt.or')}));
ok(a0.amorce&&a0.imp>=2&&!a0.file&&!a0.cur&&a0.cache,'aucun titre déjà là à l’ouverture ne s’affiche en grand ('+a0.imp+' titres importants dans le fil)');
ok(a0.moment==='avant'&&a0.mo==='Pré-ouverture'&&/Relis ton plan/.test(a0.cs),'la salle selon le moment : pré-ouverture, « '+a0.cs+' »');
ok(a0.avant==='briefing,chrono,niveaux','les blocs mis en avant pour la pré-ouverture : '+a0.avant);
ok(/n’est pas validé/.test(a0.pj)&&/Valider mon plan/.test(a0.pj)&&a0.pjb,'le plan du jour : « Ton plan du jour n’est pas validé », « Valider mon plan » (action principale, les mots de Ma stratégie)');
const b0=await bulles();
ok(b0.some(b=>/ambre/.test(b.cls)&&/CPI et 2 autres à 14:30/.test(b.t)&&/dans 03:[45]\d/.test(b.t)&&/Alpha Zero 50K dès 14:28/.test(b.t)&&/TPT Pro 50K avant 14:30/.test(b.t)&&/tu coupes autour, flat de 14:25 à 14:45/.test(b.t)),
  'une bulle à 5 min de l’annonce : les comptes à mettre à plat et ta stratégie'+(b0.length?'':' (aucune bulle)'));
ok(b0.length&&b0.every(b=>b.b),'chaque bulle porte la couleur de son bloc');
await p.screenshot({path:S+'shots/mt_bulle_'+W+'.png'});

// ── Une couleur par bloc ──
// Couleur d'identité (--mt-c), contour teinté (color-mix de la couleur et d'un blanc à 12 %, à la force du bloc),
// liseré du haut et tuile de l'icône ; dix teintes différentes, bien séparées (OKLab), lisibles sur la plaque.
const lab=h=>{const l=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,[r,g,b]=[0,2,4].map(i=>l(parseInt(h.slice(i+1,i+3),16)/255));
  const L=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),M=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),S2=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [.2104542553*L+.793617785*M-.0040720468*S2,1.9779984951*L-2.428592205*M+.4505937099*S2,.0259040371*L+.7827717662*M-.808675766*S2]};
const lum=c=>{const l=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;return .2126*l(c[0])+.7152*l(c[1])+.0722*l(c[2])};
const contraste=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const PLAQUE=[16/255,16/255,19/255];
await p.mouse.move(4,4);await p.waitForTimeout(350);   // aucun bloc survolé : le contour au repos
const coul=await p.evaluate(()=>{
  const hex=h=>[0,2,4].map(i=>parseInt(h.replace('#','').slice(i,i+2),16)/255);
  const lire=s=>{const m=(s.match(/-?[\d.]+/g)||[]).map(Number);return /^color\(/.test(s)?{c:m.slice(0,3),a:m.length>3?m[3]:1}:{c:m.slice(0,3).map(v=>v/255),a:m.length>3?m[3]:1}};
  // Sans transition le temps de la mesure (une couleur en cours de transition se lit en oklab).
  const st=document.createElement('style');st.textContent='#mt *,#mt *::before,#mt *::after{transition:none!important}';document.head.appendChild(st);document.body.offsetWidth;
  const o=[...document.querySelectorAll('#mt-plan>.mt-b')].map(e=>{const b=e.dataset.b,B=MT_BLOCS[b],cs=getComputedStyle(e),C=hex(B.c),q=B.cp/100,al=q+(1-q)*.12;
    const att=C.map(v=>(q*v+(1-q)*.12)/al),bo=lire(cs.borderTopColor),ti=lire(getComputedStyle(e.querySelector('.mt-b-i')).borderTopColor);
    return {b,c:cs.getPropertyValue('--mt-c').trim(),hex:B.c,cp:B.cp,bord:bo,ecart:Math.max(...att.map((v,i)=>Math.abs(v-bo.c[i])),Math.abs(bo.a-al)),
      tuile:Math.max(...C.map((v,i)=>Math.abs(v-ti.c[i]))),lis:getComputedStyle(e,'::before').backgroundImage}});
  st.remove();return o;
});
ok(coul.length===12&&coul.every(x=>x.c.toUpperCase()===x.hex.toUpperCase()),'chaque bloc porte sa couleur : '+coul.map(x=>x.b+' '+x.c).join(', '));
ok(new Set(coul.map(x=>x.c.toUpperCase())).size===12,'douze couleurs toutes différentes');
let dmin=9,paire='';coul.forEach((x,i)=>coul.slice(i+1).forEach(y=>{const A=lab(x.hex),B=lab(y.hex),d=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);if(d<dmin){dmin=d;paire=x.b+'/'+y.b}}));
ok(dmin>=.08,'bien distinctes à l’œil : écart OKLab minimal '+dmin.toFixed(3)+' ('+paire+')');
const interdits={'vert des gains':'#30D158','rouge des pertes':'#FF453A','ambre':'#F5A524','or':'#D4AF37','turquoise':'#14B8A6','cyan':'#22D3EE'};
let pire=9,qui='';coul.forEach(x=>Object.entries(interdits).forEach(([n,h])=>{const A=lab(x.hex),B=lab(h),d=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);if(d<pire){pire=d;qui=x.b+' / '+n}}));
ok(pire>=.07,'loin du vert, du rouge, de l’ambre, de l’or et du turquoise : écart minimal '+pire.toFixed(3)+' ('+qui+')');
ok(coul.every(x=>x.ecart<.025),'le contour de chaque bloc est teinté de sa couleur'+(coul.some(x=>x.ecart>=.025)?' : '+coul.filter(x=>x.ecart>=.025).map(x=>x.b+' '+JSON.stringify(x.bord)).join(' | '):''));
const ctr=coul.map(x=>{const comp=x.bord.c.map((v,i)=>x.bord.a*v+(1-x.bord.a)*PLAQUE[i]);return {b:x.b,icone:contraste(x.hex.match(/\w\w/g).map(h=>parseInt(h,16)/255),PLAQUE),contour:contraste(comp,PLAQUE)}});
ok(ctr.every(x=>x.icone>=3&&x.contour>=3),'contraste ≥ 3:1 des icônes et des contours sur la plaque : '+ctr.map(x=>x.b+' '+x.icone.toFixed(1)+'/'+x.contour.toFixed(2)).join(', '));
ok(coul.every(x=>x.tuile<.02&&x.lis.includes('gradient')),'la tuile de l’icône et le liseré du haut prennent la couleur du bloc');
const tetes=await p.evaluate(()=>[...document.querySelectorAll('#mt-plan>.mt-b>.mt-b-h')].map(h=>({b:h.parentElement.dataset.b,h:Math.round(h.getBoundingClientRect().height),x:h.querySelectorAll('.mt-b-x>*').length,
  i:Math.round(h.querySelector('.mt-b-i').getBoundingClientRect().width)})));
ok(tetes.every(x=>x.x<=1&&x.i===34)&&(mobile||new Set(tetes.map(x=>x.h)).size===1),'en-têtes identiques : icône de 34 px, une seule pastille à droite'+(mobile?'':', '+tetes[0].h+' px de haut')+' ('+tetes.map(x=>x.b+':'+x.h).join(' ')+')');

// ── Le chrono : proche (≤ 5 min) ──
let c=await p.evaluate(()=>{const e=document.querySelector('.mt-ch');return {cls:e.className,t:e.querySelector('.mt-ch-t').textContent,n:(e.querySelector('.mt-ch-n')||{}).textContent,
  zones:[...document.querySelectorAll('.mt-zone')].map(z=>z.textContent),ok:(document.querySelector('.mt-zone-ok')||{}).textContent||'',
  alerte:document.documentElement.classList.contains('mt-alerte-5'),titre:document.title,
  }});Object.assign(c,await cal());
ok(/proche/.test(c.cls)&&c.alerte,'à 4 minutes du CPI : cadre ambre');
ok(/CPI m\/m · Core CPI m\/m · CPI y\/y/.test(c.t)&&/Inflation/.test(c.t)&&/14:30/.test(c.t),'le groupe d’annonces : '+c.t);
// L'horloge de la page avance aussi en temps réel : la salle met plusieurs secondes à s'ouvrir sur une machine lente.
ok(/^0?3:[45]\d$/.test(c.n),'le compte à rebours : '+c.n);
ok(/⏱/.test(c.titre)&&/CPI/.test(c.titre),'le titre de l’onglet compte aussi : '+c.titre);
ok(c.zones.some(z=>/Alpha Zero 50K/.test(z)&&/14:28/.test(z)&&/14:32/.test(z)),'Alpha : flat de 14:28 à 14:32 : '+c.zones.join(' | '));
ok(c.zones.some(z=>/TPT Pro 50K/.test(z)&&/Tier 1 interdites/.test(z)),'TPT : Tier 1 interdites');
ok(/1 autre compte/.test(c.ok),'Apex : news autorisées ('+c.ok+')');
ok(c.jours==='L12·0 M13·0 M14*·3 J15·1 V16·1','le calendrier : les jours de la semaine en pastilles, aujourd’hui choisi, un point rouge par annonce forte ('+c.jours+')');
ok(c.lignes.join(' | ')==='11:40 USD FOMC Member Bowman Speaks ·passe | MAINTENANT 14:26 | 14:30 USD CPI m/m ·prochain | 14:30 USD Core CPI m/m ·prochain | 14:30 USD CPI y/y ·prochain | 16:30 USD Crude Oil Inventories | 19:00 USD FOMC Member Waller Speaks | 20:00 USD Beige Book',
  'aujourd’hui (USD, tous impacts) : passées éteintes, « maintenant », la prochaine en avant : '+c.lignes.join(' | '));
ok(c.cpt.length===1&&/^0?3:[45]\d$/.test(c.cpt[0])&&c.glose.includes('Livre beige de la Fed')&&c.glose.includes('Inflation (CPI)'),'la prochaine annonce a son compte à rebours ('+c.cpt.join()+'), chaque annonce sa glose en français');
await p.screenshot({path:S+'shots/mt_mur_'+W+'.png'});
// Ce qui compte maintenant : 4 à 5 lignes, chacune à la couleur de son bloc, qui mènent au bloc et l'allument.
const bf=await p.evaluate(()=>[...document.querySelectorAll('.mt-bf-l')].map(l=>({b:l.dataset.vers,c:getComputedStyle(l).getPropertyValue('--mt-c').trim(),bt:l.tagName==='BUTTON',
  t:l.textContent,h:Math.round(l.getBoundingClientRect().height)})));
const cBloc=await p.evaluate(()=>Object.fromEntries(Object.entries(MT_BLOCS).map(([k,v])=>[k,v.c])));
ok(bf.length>=4&&bf.length<=5&&bf.every(l=>cBloc[l.b]&&l.c.toUpperCase()===cBloc[l.b].toUpperCase()&&l.bt)&&new Set(bf.map(l=>l.b)).size===bf.length,
  'le briefing : '+bf.length+' lignes, chacune à la couleur de son bloc ('+bf.map(l=>l.b).join(', ')+')');
ok(bf[0].b==='chrono'&&/CPI et 2 autres/.test(bf[0].t)&&/14:30/.test(bf[0].t),'la plus pressante d’abord : '+bf[0].t);
ok(bf.some(l=>l.b==='comptes'&&/2 comptes à plat pour CPI/.test(l.t)&&/Apex EOD 50K : \$650 de drawdown/.test(l.t)),'tes comptes : à plat pour l’annonce, le drawdown le plus court');
const spt=await p.evaluate(()=>parseFloat(getComputedStyle(document.getElementById('mt')).scrollPaddingTop)||0);
for(const l of bf){
  await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});await p.waitForTimeout(80);
  await p.click('.mt-bf-l[data-vers="'+l.b+'"]');
  const ecl=await p.evaluate(b=>{const e=document.getElementById('mt-b-'+b);return {on:e.classList.contains('mt-eclaire'),halo:getComputedStyle(e,'::after').boxShadow}},l.b);
  // Le défilement est doux (et part avec un temps de retard dans le navigateur de test) : on attend qu'il soit arrivé.
  await p.waitForFunction(([b,spt])=>{const e=document.getElementById('mt-b-'+b),m=document.getElementById('mt');
    return Math.abs(e.getBoundingClientRect().top-spt)<4||m.scrollTop+m.clientHeight>=m.scrollHeight-2},[l.b,spt],{timeout:5000,polling:100}).catch(()=>{});
  await p.waitForTimeout(150);
  const r=await p.evaluate(b=>{const e=document.getElementById('mt-b-'+b),q=e.getBoundingClientRect(),m=document.getElementById('mt');
    return {focus:document.activeElement===e,top:Math.round(q.top),fin:m.scrollTop+m.clientHeight>=m.scrollHeight-2,h:innerHeight}},l.b);
  ok(ecl.on&&r.focus&&(Math.abs(r.top-spt)<30||r.fin&&r.top<r.h-80)&&ecl.halo.includes('rgb'),'la ligne « '+l.b+' » mène à son bloc et l’allume (haut du bloc à '+r.top+' px)');
  if(l.b==='comptes')await p.screenshot({path:S+'shots/mt_briefing_lien_'+W+'.png'});
}
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
// Un bloc masqué : sa ligne reste, sans lien.
const off=await p.evaluate(()=>{const D=mtDispo();D.caches.push('chrono');mtGrille();const l=document.querySelector('.mt-bf-l[data-vers="chrono"]');
  const o={vu:!!l,bt:!!l&&l.tagName==='BUTTON',off:!!l&&l.classList.contains('off'),fl:!!l&&!!l.querySelector('svg')};D.caches.splice(D.caches.indexOf('chrono'),1);mtGrille();return o});
ok(off.vu&&!off.bt&&off.off&&!off.fl,'un bloc masqué : sa ligne du briefing reste, sans lien');

// ── Le calendrier Forex Factory, jour par jour ──
const voirCal=async()=>{await p.evaluate(()=>{const e=document.querySelector('#mt-b-chrono .mt-cj');const m=document.getElementById('mt');m.scrollTop+=e.getBoundingClientRect().top-160});await p.waitForTimeout(60)};
await voirCal();
await p.click('.mt-cj-d[data-j="2026-10-15"]');await p.waitForTimeout(80);
let k1=await cal();
ok(k1.sel==='2026-10-15'&&k1.lignes.join(' | ')==='14:30 USD PPI m/m | 14:30 USD Unemployment Claims | 14:30 USD Empire State Manufacturing Index'&&!k1.lignes.some(l=>/MAINTENANT|passe|prochain/.test(l))&&!k1.cpt.length
  &&!k1.lignes.some(l=>/AUD/.test(l)),'jeudi : '+k1.lignes.join(' | ')+' (rien de passé, pas de « maintenant »)');
await p.focus('.mt-cj-d[aria-selected="true"]');await p.keyboard.press('ArrowRight');await p.waitForTimeout(80);
k1=await cal();let foc=await p.evaluate(()=>(document.activeElement||{dataset:{}}).dataset.j);
ok(k1.sel==='2026-10-16'&&foc==='2026-10-16'&&/Retail Sales/.test(k1.lignes.join()),'au clavier : → passe au vendredi, le focus suit');
const anJ=await anneau('.mt-cj-l');
ok(anJ.fv&&anJ.o>=2&&anJ.m.every(v=>v>=-.5),'l’anneau du focus d’un jour tient entier dans la rangée des jours, qui coupe ce qui en sort (marges '+anJ.m.join(' / ')+')');
await p.keyboard.press('Home');await p.waitForTimeout(80);k1=await cal();
ok(k1.sel==='2026-10-12'&&k1.lignes.join()==='16:00 USD ISM Services PMI ·passe','Début : lundi, l’annonce passée éteinte');
await p.keyboard.press('End');await p.waitForTimeout(80);k1=await cal();
ok(k1.sel==='2026-10-28'&&/19:00 USD Federal Funds Rate/.test(k1.lignes.join())&&/semaine suivante/.test(k1.src)&&k1.jours==='M28*·1',
  'au-delà de la semaine publiée, les grandes annonces de Minotor : '+k1.lignes.join()+' (« '+k1.src.slice(0,60)+'… »)');
await p.click('.mt-cj-fl[aria-label="Jour précédent"]');await p.waitForTimeout(80);k1=await cal();
ok(k1.sel==='2026-10-16','‹ : le jour d’avant');
await p.click('.mt-cj-d[data-j="2026-10-14"]');await p.waitForTimeout(80);
// Les rangées « Pays » et « Impact », toujours visibles (demande de l'utilisateur, 31 octobre 2026 : « améliorer le filtrage par
// pays qu'il soit plus visible », « mettre le niveau d'importance rouge, orange ou jaune ») ; plus de bouton « Filtres » ni de panneau.
const clairC=process.env.JD_CLAIR==='1',sansZw=s=>String(s||'').replace(/\u200b/g,'');
// L'horloge est figée le temps de ces vérifications (elle repart à la fin) : sur une machine chargée, elles ne mangent pas les
// trois minutes qui restent avant le compte à rebours du CPI (sinon il passerait devant les clics). Un instant à venir, même lent.
for(const m of [1500,6000,20000]){try{await p.clock.pauseAt(await p.evaluate(()=>Date.now())+m);break}catch(e){if(!/past/i.test(e.message)||m===20000)throw e}}
let rgC=await rangees();k1=await cal();
ok(rgC.pays&&rgC.imp&&!rgC.vieux&&JSON.stringify(rgC.barres)==='["Pays des annonces","Impact des annonces"]'&&k1.calTitre==='Mercredi 14 oct. · 7 annonces',
  'les rangées « Pays » et « Impact » se voient sans un clic, en barres d’outils ; plus de bouton « Filtres » ni de panneau ; le titre dit le jour (« '+k1.calTitre+' »)');
ok(rgC.p.map(x=>x.t).join(' ')==='Tous9 USD7 EUR1 GBP1 JPY CNY CAD CHF AUD NZD'&&rgC.p.filter(x=>x.vide).map(x=>x.mf.slice(6)).join()==='JPY,CNY,CAD,CHF,AUD,NZD'
  &&rgC.p.filter(x=>x.on==='true').map(x=>x.mf).join()==='cal-d-USD',
  'mercredi : '+rgC.p.map(x=>x.t).join(' · ')+' — les pays sans annonce pâlissent, les États-Unis seuls par défaut');
const pUs=rgC.p.find(x=>x.mf==='cal-d-USD'),pJp=rgC.p.find(x=>x.mf==='cal-d-JPY'),pTous=rgC.p[0];
ok(rgC.p.slice(1).every(x=>x.img&&x.src==='data:image/svg+xml,')&&pTous.glo&&pUs.tip==='États-Unis · dollar'&&pUs.aria==='États-Unis (USD) : 7 annonces ce jour-là'
  &&pJp.aria==='Japon (JPY) : aucune annonce ce jour-là'&&pTous.aria==='Tous les pays : 9 annonces ce jour-là'&&rgC.p.find(x=>x.mf==='cal-d-EUR').tip==='Zone euro · euro',
  'chaque pays a son drapeau dessiné par Minotor (une image, jamais un emoji), son nom et sa monnaie en bulle, son nombre dit au lecteur d’écran ; « Tous » a le globe');
ok(rgC.i.map(x=>x.t).join(' ')==='Fort Moyen Faible Férié'&&rgC.i.every(x=>x.on==='true')&&rgC.i.map(x=>x.g).join()==='mt-imp fort,mt-imp moyen,mt-imp faible,mt-imp ferie'
  &&rgC.i[0].tip==='Rouge : fort impact, les annonces qui font le plus bouger le marché'&&rgC.i[2].tip==='Jaune : impact faible'&&rgC.i[3].tip==='Gris : jour férié'&&rgC.i[0].aria==='Impact fort',
  '« Impact » : Fort · Moyen · Faible · Férié, chacun son glyphe en barres de niveau, sa couleur dite dans la bulle');
ok(rgC.p.filter(x=>x.tab==='0').map(x=>x.mf).join()==='cal-d-USD'&&rgC.i.filter(x=>x.tab==='0').map(x=>x.mf).join()==='cal-i-High','un seul arrêt de Tab par rangée : le premier choisi');
// Une annonce de tous les pays (« Monde », pays « All » : une réunion du FMI, ajoutée le temps de la vérification) : la liste la
// montre avec chaque pays, chaque pays la compte donc (le nombre d'une pastille dit ce que la liste montrera) ; ce jour-là, un pays
// sans annonce à lui ne pâlit plus.
const moC=await p.evaluate(()=>{const A=MT.agenda,F=A.faibles||[];
  A.faibles=F.concat([{id:'essai-fmi',ts:Date.parse('2026-10-14T13:00:00Z'),pays:'All',impact:'Low',titre:'IMF Meetings',prevu:'',prec:''}]);mtRendreBloc('chrono');
  const b=document.getElementById('mt-b-chrono'),c=m=>b.querySelector('.mt-cal-chip[data-mf="'+m+'"]'),t=m=>c(m).textContent.replace(/\s+/g,'');
  const R={us:t('cal-d-USD'),jp:t('cal-d-JPY'),tous:t('cal-d-tout'),jpVide:c('cal-d-JPY').classList.contains('vide'),jpAria:c('cal-d-JPY').getAttribute('aria-label'),
    titre:b.querySelector('.mt-cal-st em').textContent,lignes:b.querySelectorAll('.mt-cal li:not(.mt-cal-now)').length,monde:[...b.querySelectorAll('.mt-cal li .mt-cal-d')].some(d=>d.textContent==='Monde')};
  A.faibles=F;mtRendreBloc('chrono');return R});
ok(moC.us==='USD8'&&moC.titre==='Mercredi 14 oct. · 8 annonces'&&moC.lignes===8&&moC.monde&&moC.jp==='JPY1'&&!moC.jpVide&&moC.jpAria==='Japon (JPY) : 1 annonce ce jour-là'&&moC.tous==='Tous10',
  'une annonce « Monde » (le FMI) : chaque pays la compte, comme la liste la montre avec lui (« '+moC.us+' » et « '+moC.titre+' », '+moC.lignes+' lignes ; « '+moC.jp+' », « '+moC.tous+' »)');
// Les barres d'impact : pleines, à la couleur de leur niveau (le rouge, l'orange et le jaune d'Apple ; ceux du clair en clair), le
// jaune cerné d'un filet sur le blanc, le férié en page grise ; jamais cernées de blanc par le style des pastilles.
const impC=await p.evaluate(()=>{const Q=s=>[...document.querySelectorAll('#mt-b-chrono .mt-cal-imp '+s)],st=e=>e?getComputedStyle(e).stroke+' '+getComputedStyle(e).strokeWidth:'';
  return {fort:Q('.mt-imp.fort rect.on').map(r=>getComputedStyle(r).fill),moyen:Q('.mt-imp.moyen rect.on').map(r=>getComputedStyle(r).fill),faible:Q('.mt-imp.faible rect.on').map(r=>getComputedStyle(r).fill),
    eteint:getComputedStyle(Q('.mt-imp.faible rect:not(.on)')[0]).fill,ferie:st(Q('.mt-imp.ferie')[0]),fil:st(Q('.mt-imp.faible rect.on')[0]),cerne:Q('.mt-imp').map(g=>getComputedStyle(g).stroke).slice(0,3).join(),
    drap:getComputedStyle(document.querySelector('#mt-b-chrono .mt-cal-pays img.mt-drap')).outlineColor}});
const impCou=clairC?['rgb(255, 59, 48)','rgb(255, 149, 0)','rgb(255, 204, 0)']:['rgb(255, 69, 58)','rgb(255, 159, 10)','rgb(255, 214, 10)'];
ok(impC.fort.length===3&&impC.fort.every(c=>c===impCou[0])&&impC.moyen.length===2&&impC.moyen.every(c=>c===impCou[1])&&impC.faible.length===1&&impC.faible[0]===impCou[2]&&impC.cerne==='none,none,none'
  &&/^rgba\((60, 60, 67|237, 237, 237), 0\.6\) 1\.4px$/.test(impC.ferie)&&/^rgba\((60, 60, 67, 0\.18|237, 237, 237, 0\.16)\)$/.test(impC.eteint)&&(clairC?/^rgba\(0, 0, 0, 0\.25\) 0\.6px$/.test(impC.fil):/^none/.test(impC.fil))
  &&impC.drap===(clairC?'rgba(0, 0, 0, 0.16)':'rgba(255, 255, 255, 0.22)'),
  'l’impact en barres pleines : 3 rouges '+impC.fort[0]+', 2 orange '+impC.moyen[0]+', 1 jaune '+impC.faible[0]+(clairC?' cerné d’un filet':'')+', les barres éteintes '+impC.eteint+', le férié en page grise ('+impC.ferie+') ; le drapeau cerné d’un filet '+impC.drap);
// Chaque ligne : le glyphe de son impact, le drapeau et le code (son texte reste « USD »), le pays en bulle, et pour le lecteur
// d'écran l'impact et le pays à la fin de l'annonce (« CPI m/m » reste le début du bouton).
let lgC=await p.evaluate(()=>[...document.querySelectorAll('#mt-b-chrono .mt-cal li:not(.mt-cal-now)')].map(l=>{const d=l.querySelector('.mt-cal-d');
  return {cls:l.className.split(' ')[0],g:(l.querySelector('.mt-cal-i>svg.mt-imp')||{getAttribute:()=>''}).getAttribute('class'),d:d.textContent,tip:d.getAttribute('data-tip'),cache:d.getAttribute('aria-hidden'),
    img:!!d.querySelector('img.mt-drap[alt=""]'),sr:(l.querySelector('.mt-cal-t .mt-sr')||{}).textContent||'',t:l.querySelector('.mt-cal-t').textContent}}));
ok(lgC.length===7&&lgC.every(x=>x.g==='mt-imp '+x.cls&&x.d==='USD'&&x.img&&x.cache==='true'&&x.tip==='États-Unis · dollar'&&x.sr===' · impact '+x.cls+' · États-Unis')&&lgC.some(x=>/^CPI m\/m/.test(x.t)),
  'chaque ligne : l’impact en barres, le drapeau et le code, le pays et sa monnaie en bulle, « '+(lgC[0]||{}).sr+' » lu à la fin de l’annonce');
// Le drapeau d'une ligne passe au-dessus du bouton de la ligne (pour que sa bulle se lise) : un clic dessus ouvre l'annonce quand
// même, comme le reste de la ligne ; Échap la ferme et rend le focus à la ligne.
const plaque=()=>p.evaluate(()=>{const o=document.getElementById('mt-nx'),pl=o&&!o.hidden&&o.querySelector('.mt-nx-p');
  return {vu:!!pl&&pl.getClientRects().length>0,foc:(document.activeElement&&document.activeElement.className)||''}});
await p.click('#mt-b-chrono .mt-cal li.prochain .mt-cal-d');await p.clock.runFor(450);await p.waitForTimeout(100);
const pq1=await plaque();await p.keyboard.press('Escape');await p.clock.runFor(400);await p.waitForTimeout(100);const pq2=await plaque();
ok(pq1.vu&&!pq2.vu&&/\bmt-cal-t\b/.test(pq2.foc),'un clic sur le drapeau d’une ligne ouvre son explication ; Échap la ferme et rend le focus à la ligne');
await p.click('.mt-cal-chip[data-mf="cal-d-EUR"]');await p.waitForTimeout(80);k1=await cal();rgC=await rangees();
ok(k1.lignes.some(l=>/^11:00 EUR ECB President Speaks ·passe$/.test(l))&&!k1.lignes.some(l=>/GBP/.test(l))&&JSON.stringify(k1.pref.dev)==='["USD","EUR"]'
  &&rgC.p.filter(x=>x.on==='true').map(x=>x.mf).join()==='cal-d-USD,cal-d-EUR'&&rgC.foc==='cal-d-EUR'&&k1.calTitre==='Mercredi 14 oct. · 8 annonces'
  &&sansZw(k1.vif)==='Calendrier : États-Unis et zone euro · tous impacts · 8 annonces ce jour-là.','+ zone euro : la BCE à 11:00, gardé, le focus reste sur la pastille ; le lecteur d’écran entend « '+sansZw(k1.vif)+' »');
await p.click('.mt-cal-chip[data-mf="cal-d-tout"]');await p.waitForTimeout(80);k1=await cal();rgC=await rangees();
ok(k1.lignes.some(l=>/GBP MPC Member Mann Speaks/.test(l))&&k1.pref.dev===null&&rgC.p[0].on==='true'&&!rgC.p.slice(1).some(x=>x.on==='true')
  &&sansZw(k1.vif)==='Calendrier : Tous les pays · tous impacts · 9 annonces ce jour-là.','« Tous » : les annonces de tous les pays (« '+sansZw(k1.vif)+' »)');
// Au clavier : ← → Début Fin passent d'un pays à l'autre sans rien choisir, Espace choisit (le focus reste après le redessin),
// Tab passe à la rangée Impact et Maj + Tab revient au dernier pays visité.
await p.click('.mt-cal-chip[data-mf="cal-d-USD"]');await p.waitForTimeout(80);
await p.keyboard.press('ArrowRight');await p.waitForTimeout(60);rgC=await rangees();k1=await cal();
const kb1=rgC.foc==='cal-d-EUR'&&JSON.stringify(k1.pref.dev)==='["USD"]'&&rgC.p.filter(x=>x.tab==='0').map(x=>x.mf).join()==='cal-d-EUR';
await p.keyboard.press('Space');await p.waitForTimeout(120);rgC=await rangees();k1=await cal();
const kb2=rgC.foc==='cal-d-EUR'&&JSON.stringify(k1.pref.dev)==='["USD","EUR"]'&&rgC.p.filter(x=>x.tab==='0').map(x=>x.mf).join()==='cal-d-EUR';
await p.keyboard.press('End');await p.waitForTimeout(60);const kb3=(await rangees()).foc==='cal-d-NZD';
await p.keyboard.press('Home');await p.waitForTimeout(60);const kb4=(await rangees()).foc==='cal-d-tout';
await p.keyboard.press('Tab');await p.waitForTimeout(60);const kb5=(await rangees()).foc==='cal-i-High';
await p.keyboard.press('Shift+Tab');await p.waitForTimeout(60);rgC=await rangees();const kb6=rgC.foc==='cal-d-tout'&&rgC.p.filter(x=>x.tab==='0').length===1;
ok(kb1&&kb2&&kb3&&kb4&&kb5&&kb6,'au clavier : → passe au pays suivant sans le choisir, Espace le choisit (le focus reste), Fin / Début, Tab vers « Impact », Maj + Tab revient ('+[kb1,kb2,kb3,kb4,kb5,kb6].join(' ')+')');
// L'anneau du focus tient entier dans la rangée, qui coupe tout ce qui en sort : au clavier, sur « Tous » puis sur « Fort ».
const an1=await anneau('.mt-cal-rail');await p.keyboard.press('Tab');await p.waitForTimeout(60);const an2=await anneau('.mt-cal-rail');await p.keyboard.press('Shift+Tab');await p.waitForTimeout(60);
ok([an1,an2].every(a=>a.fv&&a.o>=2&&a.m.every(v=>v>=-.5))&&an1.mf==='cal-d-tout'&&an2.mf==='cal-i-High',
  'au clavier, l’anneau du focus ('+an1.o+' px autour de la pastille) tient entier dans sa rangée (marges haut, bas, gauche, droite : '+an1.m.join(' / ')+' ; « Fort » '+an2.m.join(' / ')+')');
// La rangée qui défile garde sa place d'un redessin à l'autre ; « Faible » retiré : gardé, le Royaume-Uni (une annonce faible) pâlit.
const railP=()=>p.evaluate(()=>{const r=document.querySelector('#mt-b-chrono .mt-cal-rail[data-r="p"]');return {x:Math.round(r.scrollLeft),max:r.scrollWidth-r.clientWidth,cls:r.className}});
await p.evaluate(()=>{document.querySelector('#mt-b-chrono .mt-cal-rail[data-r="p"]').scrollLeft=120});await p.waitForTimeout(300);
const rl0=await railP();
await p.click('.mt-cal-chip[data-mf="cal-i-Low"]');await p.waitForTimeout(150);
const rl1=await railP();k1=await cal();rgC=await rangees();
ok(rl0.max>60&&rl0.x>60&&Math.abs(rl1.x-rl0.x)<=1&&/\bd-g\b/.test(rl1.cls)&&JSON.stringify(k1.pref.imp)==='["High","Medium","Holiday"]'&&!k1.lignes.some(l=>/Bowman|Beige/.test(l))
  &&k1.lignes.some(l=>/Crude/.test(l))&&rgC.p.find(x=>x.mf==='cal-d-GBP').vide&&rgC.foc==='cal-i-Low',
  'la rangée des pays défilée ('+rl0.x+' / '+rl0.max+' px) le reste après un choix ('+rl1.x+' px), le bord gauche en fondu ; « Faible » retiré : gardé, le Royaume-Uni pâlit');
await p.click('.mt-cal-chip[data-mf="cal-i-Low"]');await p.waitForTimeout(80);
// À la souris : au survol, une flèche de verre du côté où il reste des pays ; un clic fait avancer la rangée.
if(!mobile){
  await p.evaluate(()=>{document.querySelector('#mt-b-chrono .mt-cal-rail[data-r="p"]').scrollLeft=0});await p.waitForTimeout(250);
  const flv=()=>p.evaluate(()=>[...document.querySelectorAll('#mt-b-chrono .mt-cal-pays .mt-cal-fl')].map(f=>getComputedStyle(f).display).join());
  await p.mouse.move(...await p.evaluate(()=>{const q=document.querySelector('#mt-b-chrono .mt-cal-pays').getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]}));await p.waitForTimeout(150);
  const flv0=await flv();
  await p.evaluate(()=>document.documentElement.classList.add('v2-calme'));
  await p.click('#mt-b-chrono .mt-cal-pays .mt-cal-fl.d');await p.waitForTimeout(300);
  await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));
  const rl2=await railP(),flv1=await flv();
  ok(flv0==='none,grid'&&rl2.x>150&&flv1==='grid,grid'&&await p.evaluate(()=>[...document.querySelectorAll('#mt .mt-cal-fl')].every(f=>f.getAttribute('aria-hidden')==='true'&&!f.matches('button,[tabindex]'))),
    'à la souris, la flèche de verre de droite fait avancer la rangée ('+rl2.x+' px), celle de gauche paraît ; ni arrêt de Tab ni lecteur d’écran pour elles ('+flv0+' → '+flv1+')');
  await p.mouse.move(2,2);
}
if(mobile){const cc=await p.evaluate(()=>[...document.querySelectorAll('#mt .mt-cal-chip,#mt .mt-cj-d,#mt .mt-cj-fl')].filter(e=>e.getClientRects().length)
  .map(e=>{const r=e.getBoundingClientRect();return Math.round(r.width)+'×'+Math.round(r.height)}).filter(t=>t.split('×').some(v=>+v<40)));
  ok(!cc.length,'au doigt, les jours, les flèches et les pastilles des pays et de l’impact font au moins 40 px'+(cc.length?' : '+cc.join(', '):''))}
// La première fois, le premier pays choisi se voit, même quand l'agenda arrive après le premier dessin (la salle qui s'ouvre
// dessine d'abord le calendrier de secours : les pastilles prennent ensuite leurs nombres et s'élargissent). La Nouvelle-Zélande
// seule, au bout de la rangée, un jour où chaque pays a une annonce (ajoutées le temps de la vérification).
const prem0=await p.evaluate(()=>{const A=MT.agenda,P=mtPref();window.__prem={evts:A.evts,faibles:A.faibles,err:A.err,dev:P.cal.dev,cpx:MT.cal.cpx};
  P.cal.dev=['NZD'];mtGarder();MT.cal.cpx={};A.evts=null;A.faibles=null;A.err=false;mtRendreBloc('chrono');
  const r=document.querySelector('#mt-b-chrono .mt-cal-rail[data-r="p"]'),c=r&&r.querySelector('.mt-cal-chip[data-mf="cal-d-NZD"]');
  return {rail:!!r&&r.clientWidth>=120,nz:c?c.textContent.replace(/\s+/g,''):'',gardee:MT.cal.cpx.p!=null}});
await p.waitForTimeout(150);
await p.evaluate(()=>{const A=MT.agenda,S=window.__prem;A.evts=S.evts;A.err=S.err;
  A.faibles=(S.faibles||[]).concat(['EUR','GBP','JPY','CNY','CAD','CHF','AUD','NZD'].map((c,i)=>({id:'essai-'+c,ts:Date.parse('2026-10-14T0'+(i+1)+':05:00Z'),pays:c,impact:'Low',titre:c+' Essai',prevu:'',prec:''})));
  mtRendreBloc('chrono')});
await p.waitForTimeout(150);
const prem=await p.evaluate(()=>{const r=document.querySelector('#mt-b-chrono .mt-cal-rail[data-r="p"]'),c=r.querySelector('.mt-cal-chip[data-mf="cal-d-NZD"]'),q=c.getBoundingClientRect(),R=r.getBoundingClientRect(),
  fg=r.classList.contains('d-g')?18:0,fd=r.classList.contains('d-d')?18:0;
  return {nz:c.textContent.replace(/\s+/g,''),x:Math.round(r.scrollLeft),max:r.scrollWidth-r.clientWidth,vu:q.left>=R.left+fg-1&&q.right<=R.right-fd+1,g:Math.round(q.left-R.left),d:Math.round(R.right-q.right)}});
await p.evaluate(()=>{const A=MT.agenda,S=window.__prem,P=mtPref();A.evts=S.evts;A.faibles=S.faibles;A.err=S.err;P.cal.dev=S.dev;mtGarder();MT.cal.cpx=S.cpx;mtRendreBloc('chrono');delete window.__prem});
await p.waitForTimeout(100);
ok(prem0.rail&&prem0.nz==='NZD'&&!prem0.gardee&&prem.nz==='NZD1'&&prem.max>40&&prem.vu,
  'la Nouvelle-Zélande choisie seule se voit au premier passage, l’agenda arrivé après le premier dessin (à '+prem.g+' px du bord gauche, '+prem.d+' du droit, rangée défilée de '+prem.x+' px) ; avant lui, la place n’est pas gardée');
// La capture montre la rangée des pays au début (sa place gardée aussi : un redessin qui suivrait ne la ramène pas où l'ont
// laissée les flèches de verre).
await p.evaluate(()=>{MT.cal.cpx.p=0;document.querySelector('#mt-b-chrono .mt-cal-rail[data-r="p"]').scrollLeft=0});await p.waitForTimeout(200);await p.clock.runFor(100);
await p.screenshot({path:S+'shots/mt_calendrier_'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.mt-b-chrono').getBoundingClientRect(),c=document.querySelector('.mt-cal-st').getBoundingClientRect();
  return {x:b.x,y:Math.max(0,c.y-12),width:b.width,height:Math.min(b.bottom,innerHeight)-Math.max(0,c.y-12)}})});
await p.evaluate(()=>{mtPref().cal.dev=['CNY'];mtGarder();mtRendreBloc('chrono')});k1=await cal();rgC=await rangees();
ok(/Aucune annonce avec tes filtres/.test(k1.vide)&&/9 annonces masquées/.test(k1.vide)&&/Tout afficher/.test(k1.vide)&&rgC.p.find(x=>x.mf==='cal-d-CNY').on==='true'&&rgC.p.find(x=>x.mf==='cal-d-CNY').vide,
  'un jour vide avec ces filtres (la Chine seule, pâle et choisie) : '+k1.vide);
await p.click('.mt-cal-vide .mt-lien[data-mf="cal-tout"]');await p.waitForTimeout(80);k1=await cal();
ok(k1.pref.dev===null&&k1.lignes.length>=10&&sansZw(k1.vif)==='Calendrier : Tous les pays · tous impacts · 9 annonces ce jour-là.','« Tout afficher » : '+k1.lignes.length+' lignes');
await p.evaluate(()=>{mtPref().cal={dev:['USD'],imp:['High','Medium','Low','Holiday']};mtGarder();mtRendreBloc('chrono')});
await p.clock.resume();
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});

// ── Imminent (≤ 1 min) : l'horloge s'arrête à 50 s de l'annonce, puis avance pas à pas ──
maintenant=cpi-50e3;await p.clock.pauseAt(cpi-50e3);await p.clock.runFor(1100);await p.waitForTimeout(150);
c=await p.evaluate(()=>({cls:document.querySelector('.mt-ch').className,a1:document.documentElement.classList.contains('mt-alerte-1'),a5:document.documentElement.classList.contains('mt-alerte-5'),n:document.querySelector('.mt-ch-n').textContent}));
ok(/imminent/.test(c.cls)&&c.a1&&!c.a5,'à moins d’une minute : cadre rouge ('+c.n+')');
let k=await cine();
ok(!k.vu,'à 49 s : pas encore de compte à rebours plein écran');
const b1=await bulles();
ok(b1.some(b=>/rouge/.test(b.cls)&&/À plat maintenant · Alpha Zero 50K/.test(b.t)&&/14:28 à 14:32/.test(b.t)),'la zone news d’Alpha commence à 14:28 : bulle rouge « À plat maintenant »');
await p.screenshot({path:S+'shots/mt_imminent_'+W+'.png'});

// ── 30 s avant : la salle s'assombrit, le chrono géant prend le centre ──
await p.clock.runFor(21000);await p.waitForTimeout(100);
k=await cine();
ok(k.vu&&k.etat==='compte'&&+k.n>=26&&+k.n<=30,'30 s avant l’annonce : le compte à rebours plein écran ('+k.n+' s)');
ok(/CPI m\/m.*Core CPI m\/m.*CPI y\/y/.test(k.nom)&&/Inflation \(CPI\)/.test(k.glose),'l’annonce et sa glose : '+k.nom+' — '+k.glose);
ok(k.prev.length===3&&/0\.3%/.test(k.prev[0])&&/0\.4%/.test(k.prev[0]),'prévu et précédent : '+k.prev.join(' | '));
ok(k.rg.some(r=>/Alpha Zero 50K : sois flat de 14:28 à 14:32 \(±2 min\)/.test(r))&&k.rg.some(r=>/TPT Pro 50K : annonces Tier 1 interdites, sois flat avant 14:30/.test(r))
  &&k.rg.some(r=>/1 autre compte : news autorisées/.test(r))&&k.rg.some(r=>/Ta stratégie : tu coupes autour, flat de 14:25 à 14:45/.test(r)),'la règle news de chaque firme et ta stratégie : '+k.rg.join(' | '));
ok(k.inerte&&k.on&&/⏱ 00:2\d · CPI/.test(k.titre),'la salle derrière est inerte, le titre de l’onglet compte ('+k.titre+')');
ok(/^Pour le Nasdaq\s*au-dessus des attentes\s*Plutôt défavorable\s*en dessous\s*Plutôt favorable$/.test(k.nq),'ce que l’annonce fait d’habitude au Nasdaq, selon l’écart avec la prévision : « '+k.nq+' »');
ok(!k.chev.length,'le compte à rebours : rien ne se chevauche (la scène défile plutôt)'+(k.chev.length?' · '+k.chev.join(', '):''));
const sombre=await p.evaluate(()=>{const v=document.querySelector('#mt-cine .mtc-voile'),r=v.getBoundingClientRect(),cs=getComputedStyle(v),arc=document.getElementById('mtc-arc');
  return {plein:r.left<=0&&r.top<=0&&r.right>=innerWidth&&r.bottom>=innerHeight,flou:/blur/.test(cs.backdropFilter||cs.webkitBackdropFilter||''),fond:cs.backgroundImage,
    bandes:document.querySelectorAll('#mt-cine .mtc-bande').length,off:+arc.getAttribute('stroke-dashoffset'),crans:document.querySelectorAll('#mt-cine .mtc-cran.off').length,
    focus:document.activeElement&&document.activeElement.classList.contains('mtc-scene')}});
ok(sombre.plein&&sombre.flou&&/rgba\(0, 0, 0, 0\.9/.test(sombre.fond)&&sombre.bandes===2,'toute la salle s’assombrit (voile flou sur tout l’écran, deux bandes de cinéma)');
ok(sombre.off>0&&sombre.crans>=1,'l’anneau se vide et les crans s’éteignent ('+sombre.crans+' éteints)');
ok(sombre.focus,'le focus passe sur le compte à rebours (Échap le ferme)');
await p.clock.runFor(1500);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_cine_'+W+'.png'});
// Un titre rouge arrive pendant le compte à rebours : il attend.
titres.push([cpi-20e3,'White House says chip tariffs will start on Monday']);
maintenant=cpi-19e3;await p.clock.runFor(Math.max(0,cpi-19e3-await p.evaluate(()=>Date.now())));await p.evaluate(()=>mtFil());await p.waitForTimeout(300);await p.clock.runFor(300);
let f=await flash();
ok(!f.vu&&f.file===1,'un titre rouge arrivé pendant le compte à rebours attend (jamais par-dessus)');
// Les dernières secondes
await p.clock.runFor(Math.max(0,cpi-3e3-await p.evaluate(()=>Date.now())));await p.clock.runFor(300);await p.waitForTimeout(100);
k=await cine();
ok(/fin10/.test(k.cls)&&/fin3/.test(k.cls)&&k.n==='3','les dernières secondes : le chiffre rougit et bat plus fort ('+k.n+')');
await p.screenshot({path:S+'shots/mt_cine_fin_'+W+'.png'});
// Zéro : « C'est tombé », en attendant le chiffre
await p.clock.runFor(3500);await p.waitForTimeout(400);await p.clock.runFor(300);
k=await cine();
ok(k.etat==='zero'&&/C’est tombé/.test(k.zero)&&/en attente du chiffre/.test(k.zero)&&/C’est tombé · CPI/.test(k.titre),'à zéro : « C’est tombé », en attente du chiffre ('+k.titre+')');
await p.clock.runFor(1200);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_cine_zero_'+W+'.png'});
// Le chiffre arrive dans le fil (relu toutes les 5 s) : il s'affiche en grand
maintenant=cpi+7e3;await p.clock.runFor(5000);await p.waitForTimeout(400);await p.clock.runFor(500);
k=await cine();
ok(k.etat==='chiffre'&&k.v==='0.4%'&&/haut/.test(k.res)&&k.ec==='Au-dessus des attentes','le chiffre tombé en grand : '+k.v+' · '+k.ec);
ok(k.r2.length===2&&/egal/.test(k.r2[0])&&/0\.3%/.test(k.r2[0])&&/bas/.test(k.r2[1])&&/2\.8%/.test(k.r2[1]),'les autres chiffres du groupe : '+k.r2.map(x=>x.split('|')[1]).join(' · '));
ok(/^Pour le Nasdaq\s*Plutôt défavorable$/.test(k.nqv)&&k.cpr,'le chiffre tombé dit son verdict pour le Nasdaq (« '+k.nqv+' ») et propose « Comprendre ce chiffre »');
ok(!k.chev.length,'le chiffre tombé : rien ne se chevauche'+(k.chev.length?' · '+k.chev.join(', '):''));
f=await flash();
ok(!f.vu&&f.file===1,'le titre rouge attend toujours');
await p.clock.runFor(1200);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_cine_chiffre_'+W+'.png'});
// Une douzaine de secondes, puis la salle revient… et le titre en attente passe
await p.clock.runFor(12000);await p.clock.runFor(1000);await p.waitForTimeout(100);
k=await cine();
const fait=await p.evaluate(()=>Object.entries(MTA.faits).map(([c,v])=>v).join(','));
ok(!k.vu&&!k.on&&!k.inerte&&/fin/.test(fait),'la salle revient : plus de voile, la salle répond de nouveau');
await p.clock.runFor(1000);await p.waitForTimeout(100);
f=await flash();
ok(f.vu&&f.lbl==='Urgent'&&/White House says chip tariffs/.test(f.t),'puis le titre rouge s’affiche en grand, marqué « Urgent » : « '+f.t+' »');
// Un titre hors des catégories mesurées justes dit « Non tranché » (news-affiche.js : le sens n'est tranché que là où le moteur a été mesuré
// juste sur le jeu scellé — 15 cas au moins, 95 % de lectures acceptables, aucun sens à l'envers).
ok(/Pour le Nasdaq : Non tranché/.test(f.pil)&&f.cpr,'le titre en grand porte sa pastille pour le Nasdaq (des droits de douane : « '+f.pil+' ») et « Comprendre »');
await p.clock.runFor(1200);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_flash_'+W+'.png'});
// Un autre titre rouge arrive pendant que le premier est affiché : il fait la queue.
maintenant=cpi+45000;await p.evaluate(()=>mtFil());await p.waitForTimeout(300);await p.clock.runFor(200);
// ── La file des titres en grand ──
f=await flash();
ok(f.vu&&/White House/.test(f.t)&&f.suite==='+1 à suivre','la file d’attente : un autre titre suit ('+f.suite+')');
await p.clock.runFor(400);
await p.click('#mt-flash .mtf-p .mtf-t');
const fl1=await p.evaluate(()=>{const li=[...document.querySelectorAll('.mt-fil li')].find(l=>/White House/.test(l.textContent));return {flashe:!!li&&li.classList.contains('flashe'),vole:!!document.querySelector('#mt-flash .mtf-p.vole')}});
ok(fl1.flashe,'un clic le ferme : il rejoint le fil, qui l’allume'+(fl1.vole?' (la plaque vole jusqu’à sa ligne)':''));
await p.clock.runFor(900);await p.waitForTimeout(100);
f=await flash();
ok(f.vu&&/Nasdaq futures drop/.test(f.t)&&!f.suite,'le titre suivant prend la place : « '+f.t+' »');
await p.keyboard.press('Escape');await p.clock.runFor(900);await p.waitForTimeout(100);
f=await flash();
const fl2=await p.evaluate(()=>({n:Object.keys(MT.fil.flashes).length,on:document.getElementById('mt').classList.contains('on')}));
ok(!f.vu&&!f.file&&fl2.n===2&&fl2.on,'Échap ferme toute la file, la salle reste ouverte');
await calmer();

// ── C'est tombé : le chiffre lu dans le fil ──
await p.clock.runFor(Math.max(0,cpi+45000-await p.evaluate(()=>Date.now())));await p.evaluate(()=>mtFil());await p.waitForTimeout(300);await p.clock.runFor(300);
c=await p.evaluate(()=>({cls:document.querySelector('.mt-ch').className,res:[...document.querySelectorAll('.mt-res')].map(r=>r.textContent),
  a:document.documentElement.classList.contains('mt-alerte-1')||document.documentElement.classList.contains('mt-alerte-5'),
  ag:[...document.querySelectorAll('.mt-b-chrono .mt-cal li.passe .mt-cal-r')].map(e=>e.textContent),reel:!!document.querySelector('.mt-b-chrono .mt-cal.avec-reel'),neuf:document.querySelectorAll('.mt-fil li.recent').length}));
ok(/tombe/.test(c.cls)&&!c.a,'c’est tombé : plus d’alerte');
ok(c.res.length===3&&/0\.4%/.test(c.res[0])&&/Au-dessus des attentes/.test(c.res[0])&&/Conforme/.test(c.res[1])&&/2\.8%/.test(c.res[2])&&/En dessous/.test(c.res[2]),'les trois chiffres : '+c.res.join(' | '));
ok(c.ag.length===3&&c.ag.join()==='0.4%,0.3%,2.8%'&&c.reel,'le calendrier montre le réel des annonces tombées (lu dans le fil) : '+c.ag.join(' · '));
ok(c.neuf>=1,'les nouveaux titres du fil s’allument ('+c.neuf+')');
// La suite d'origine (glisser, redimensionner…) laisse le temps s'écouler, comme avant.
await p.clock.resume();
await p.evaluate(()=>{const b=document.querySelector('.mt-b-chrono'),m=document.getElementById('mt');if(b.getBoundingClientRect().top>innerHeight-200)b.scrollIntoView({block:'start'})});
await p.screenshot({path:S+'shots/mt_tombe_'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.mt-b-chrono').getBoundingClientRect();return {x:b.x,y:Math.max(0,b.y),width:b.width,height:Math.min(b.height,innerHeight-b.y)}})});


// ── Tes comptes en séance ──
const cp=await p.evaluate(()=>[...document.querySelectorAll('.mt-cpt')].map(a=>({n:a.querySelector('.mt-cpt-n b').textContent,flat:(a.querySelector('.mt-flat span')||{}).textContent,
  kv:[...a.querySelectorAll('.mt-kv')].map(k=>k.querySelector('em').textContent+'='+k.querySelector('b').textContent),r:(a.querySelector('.mt-cpt-r')||{}).textContent||''})));
ok(cp.length===3,'trois comptes choisis : '+cp.map(x=>x.n).join(', '));
const al=cp.find(x=>/Alpha/.test(x.n)),ap=cp.find(x=>/Apex/.test(x.n)),tp=cp.find(x=>/TPT/.test(x.n));
ok(al&&al.flat==='Flat 22:20'&&ap.flat==='Flat 22:59'&&tp.flat==='Flat 22:55','heures de flat des firmes (Take Profit Trader ferme tout à 16:55 à New York) : '+cp.map(x=>x.flat).join(' · '));
ok(al&&al.kv.includes('Perte max=$1,000')&&al.kv.some(k=>/^News=±2 min$/.test(k))&&/10 ticks/.test(al.r),'Alpha : perte max, news ±2 min, règle de scalping');
ok(ap&&ap.kv.some(k=>/^Drawdown=\$/.test(k))&&ap.kv.includes('Taille max=6 minis'),'Apex : drawdown restant et taille max : '+ap.kv.join(' · '));
// Choisir les comptes
await p.click('.mt-b-comptes .mt-b-x .mt-lien');await p.waitForTimeout(150);
const nbChips=await p.locator('.mt-choix .mt-chip').count();
await p.locator('.mt-choix .mt-chip.on').first().click();await p.waitForTimeout(150);
const apres=await p.evaluate(()=>({n:document.querySelectorAll('.mt-cpt').length,pref:JSON.parse(localStorage.getItem('jd-mt')).comptes.length}));
ok(nbChips>3&&apres.n===2&&apres.pref===2,'retirer un compte de la séance : '+apres.n+' comptes, gardé');
await p.locator('.mt-choix .mt-chip:not(.on)').filter({hasText:'Alpha Zero'}).click().catch(()=>{});
await p.evaluate(()=>{const P=mtPref();P.comptes=['MT-ALPHA','MT-APEX','MT-TPT'];mtGarder();MT.choix=false;['comptes','discipline','chrono','briefing'].forEach(mtRendreBloc)});

// ── Ta discipline ──
const ds=await p.evaluate(()=>({it:[...document.querySelectorAll('.mt-b-discipline .mt-it')].map(i=>i.querySelector('b').textContent),
  etat:document.querySelector('.mt-ses-s').textContent,moi:document.querySelectorAll('.mt-ses-l .moi').length,
  tags:[...document.querySelectorAll('.mt-dsc-tag')].map(t=>t.textContent)}));
ok(ds.it.includes('Équation du risque remplie')&&ds.it.includes('Pas de trade 2 minutes autour des news')&&!ds.it.includes('Règle du week-end'),'tes règles du jour : '+ds.it.length+' ('+ds.it.join(' · ')+')');
ok(/Hors de tes horaires/.test(ds.etat)&&ds.moi>=2,'tes horaires sur la frise des sessions : '+ds.etat);
ok(ds.tags.length>=2&&ds.tags.every(t=>/hors fenêtre/.test(t)),'chaque horaire dit où tu en es maintenant');
await p.click('.mt-b-discipline .mt-it >> nth=0');await p.waitForTimeout(150);
const ck=await p.evaluate(()=>{const d=riskData().days[todayISO()];return {k:Object.keys(d.checks),v:d.verdict,on:document.querySelectorAll('.mt-b-discipline .mt-it.on').length,sc:document.querySelector('.mt-dsc-sc').textContent}});
ok(ck.k.length===1&&ck.on===1&&ck.v&&/^1\/\d+$/.test(ck.sc),'cocher une règle : elle rejoint le bilan du soir ('+ck.k[0]+', verdict '+ck.v+')');

// ── Les menus déroulants : le groupe linké « Les Apex » (Apex et Apex #2) entre en séance ──
await p.evaluate(()=>{const P=mtPref();P.comptes=['MT-ALPHA','MT-APEX','MT-APEX2','MT-TPT'];mtGarder();['comptes','discipline','chrono','briefing'].forEach(mtRendreBloc)});
const gr=()=>p.evaluate(()=>[...document.querySelectorAll('.mt-b-comptes .mt-gr')].map(g=>{const h=g.querySelector('.mt-gr-h'),c=document.getElementById(h.getAttribute('aria-controls'));
  return {nom:h.querySelector('.mt-gr-n b').textContent,sous:h.querySelector('.mt-gr-n small').textContent,exp:h.getAttribute('aria-expanded'),cache:c.hidden,lien:!!h.querySelector('.mt-gr-ln svg'),
    k:[...h.querySelectorAll('.mt-gr-k')].map(k=>k.querySelector('em').textContent+'='+k.querySelector('b').firstChild.textContent),n:c.querySelectorAll('.mt-cpt').length,
    cpt:(h.querySelector('.mt-gr-k b small[data-mt-dans]')||{}).textContent||'',
    noms:[...c.querySelectorAll('.mt-cpt-n b')].map(b=>b.textContent)}}));
let g0=await gr();
const seuls=await p.evaluate(()=>[...document.querySelectorAll('.mt-b-comptes .mt-cpts.seuls .mt-cpt-n b')].map(b=>b.textContent));
ok(g0.length===1&&g0[0].nom==='Les Apex'&&g0[0].lien&&/^2 comptes · Challenge · Apex/.test(g0[0].sous)&&g0[0].exp==='true'&&!g0[0].cache&&g0[0].noms.join()==='Apex EOD 50K,Apex EOD 50K #2'
  &&seuls.join()==='Alpha Zero 50K,TPT Pro 50K','un menu déroulant par groupe linké (ouvert : un seul groupe), les autres comptes à part : '+g0.map(g=>g.nom+' ('+g.sous+')').join()+' · '+seuls.join(', '));
ok(g0[0].k.join(' | ')==='Drawdown=$350 | Flat=22:59 | News=Autorisées | Perte max=$800 | Taille=6 minis'&&/^\d+ h \d+$/.test(g0[0].cpt),'son résumé, ce qui sert quand on trade : '+g0[0].k.join(' | ')+' (flat dans '+g0[0].cpt+')');
await p.evaluate(()=>{const e=document.querySelector('.mt-b-comptes .mt-gr');const m=document.getElementById('mt');m.scrollTop+=e.getBoundingClientRect().top-200});await p.waitForTimeout(60);
await p.screenshot({path:S+'shots/mt_comptes_groupe_'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.mt-b-comptes').getBoundingClientRect();return {x:b.x,y:Math.max(0,b.y),width:b.width,height:Math.min(b.bottom,innerHeight)-Math.max(0,b.y)}})});
await p.click('.mt-b-comptes .mt-gr-h');await p.waitForTimeout(150);
g0=await gr();let po=await p.evaluate(()=>JSON.parse(localStorage.getItem('jd-mt')).ouv);
ok(g0[0].exp==='false'&&g0[0].cache&&po['c|lk:apex']===false,'un clic le replie (aria-expanded, région cachée), gardé dans les réglages');
await p.focus('.mt-b-comptes .mt-gr-h');await p.keyboard.press('Enter');await p.waitForTimeout(150);g0=await gr();
ok(g0[0].exp==='true'&&!g0[0].cache,'au clavier, Entrée le déplie');
await p.keyboard.press('Space');await p.waitForTimeout(150);
await p.evaluate(()=>{MT.pref=null;mtRendreBloc('comptes')});g0=await gr();
ok(g0[0].exp==='false'&&g0[0].cache,'Espace le replie ; relu des réglages, il le reste');
await p.click('.mt-b-comptes .mt-gr-tout');await p.waitForTimeout(150);g0=await gr();
ok(g0[0].exp==='true','« Tout déplier »');
// La discipline par groupe : la même règle des deux Apex ne fait qu'une ligne (×2), qu'on coche d'un coup.
const dg=()=>p.evaluate(()=>{const g=document.querySelector('.mt-b-discipline .mt-gr');if(!g)return null;const h=g.querySelector('.mt-gr-h');
  return {nom:h.querySelector('.mt-gr-n b').textContent,exp:h.getAttribute('aria-expanded'),sc:h.querySelector('.mt-dsc-sc2').textContent,
    it:[...g.querySelectorAll('.mt-it')].map(i=>i.querySelector('b').textContent+'|'+i.getAttribute('aria-checked')+'|'+((i.querySelector('.mt-it-x')||{}).textContent||'')),
    ck:Object.keys((riskData().days[todayISO()]||{}).checks||{}).sort().join()}});
let d0=await dg();
ok(d0&&d0.nom==='Les Apex'&&d0.exp==='true'&&d0.it.join(' / ')==='Tradé dans la fenêtre|false|×2 / 2 contrats au maximum|false|×2'&&d0.sc==='0/2','la discipline en menus déroulants par groupe : '+(d0&&d0.it.join(' / ')));
await p.click('.mt-b-discipline .mt-gr .mt-it >> nth=0');await p.waitForTimeout(120);d0=await dg();
ok(d0.it[0].split('|')[1]==='true'&&/hor:MT-APEX,hor:MT-APEX2/.test(d0.ck)&&d0.sc==='1/2','un clic coche la règle sur les deux comptes ('+d0.ck+')');
await p.evaluate(()=>mtCocher('hor:MT-APEX'));d0=await dg();
ok(d0.it[0].split('|')[1]==='mixed','cochée sur un seul compte : à moitié (aria-checked « mixed »)');
await p.click('.mt-b-discipline .mt-gr .mt-it >> nth=0');await p.waitForTimeout(120);d0=await dg();
ok(d0.it[0].split('|')[1]==='true','à moitié + un clic : cochée partout');
await p.screenshot({path:S+'shots/mt_discipline_groupe_'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.mt-b-discipline');const m=document.getElementById('mt');m.scrollTop+=b.getBoundingClientRect().top-120;
  const r=b.getBoundingClientRect();return {x:r.x,y:Math.max(0,r.y),width:r.width,height:Math.min(r.bottom,innerHeight)-Math.max(0,r.y)}})});
await p.click('.mt-b-discipline .mt-gr .mt-it >> nth=0');await p.waitForTimeout(120);d0=await dg();
ok(d0.it[0].split('|')[1]==='false'&&!/hor:/.test(d0.ck),'et un clic de plus la décoche partout');
await p.evaluate(()=>{const P=mtPref();P.comptes=['MT-ALPHA','MT-APEX','MT-TPT'];mtGarder();['comptes','discipline','chrono','briefing'].forEach(mtRendreBloc);document.getElementById('mt').scrollTop=0});

// ── Le fil : deux niveaux (urgent = le rouge de FinancialJuice ; important = ce qui compte pour le Nasdaq, lu par news.js) ──
const f0=await p.evaluate(()=>document.querySelectorAll('.mt-fil li').length);
const nx0=await p.evaluate(()=>[...document.querySelectorAll('.mt-fil li')].map(l=>({id:l.dataset.id,cls:l.className,btn:(l.querySelector('.mt-fil-t')||{}).tagName||'',
  v:((l.querySelector('.mt-nx-v')||{className:''}).className.match(/\b(fav|def|neu|dbl|inc)\b/)||[''])[0],imp:!!l.querySelector('.mt-nx-imp'),th:(l.querySelector('.mt-nx-th')||{}).textContent||'',
  d:!!l.querySelector('.mt-tag-d'),tip:(l.querySelector('.mt-nx-v')||{getAttribute:()=>''}).getAttribute('data-tip')||''})));
const nxv=id=>{const x=nx0.find(y=>y.id===id);return x?(/fj-rouge/.test(x.cls)?'U':/nx-imp/.test(x.cls)?'I':'-')+(x.v||'')+(x.d?'+D':''):'?'};
ok(nx0.length&&nx0.every(x=>x.btn==='BUTTON'),'chaque titre du fil est un bouton qui ouvre son explication');
const filTasse=await p.evaluate(()=>[...document.querySelectorAll('.mt-fil li')].filter(l=>{const r=l.getBoundingClientRect();return [...l.children].some(c=>c.getBoundingClientRect().bottom>r.bottom+1)}).map(l=>l.dataset.id));
ok(!filTasse.length,'aucune ligne du fil ne se tasse sous son contenu (la liste défile)'+(filTasse.length?' · '+filTasse.join(', '):''));
// Les titres hors des catégories ouvertes disent « Non tranché » (news-affiche.js, la règle mesurée sur le jeu scellé) ; les chiffres américains
// gardent leur sens.
ok(['f2','f4','f9','f10','f0','f6','f7','f8','f1','f3','f5'].map(nxv).join(' ')==='Uinc Uinc Uinc Uinc Iinc Idef+D Ineu+D Ifav+D - - -',
  'deux niveaux et la pastille pour le Nasdaq : urgents (Waller, droits de douane, Nasdaq, Maison-Blanche : « Non tranché »), importants (Nvidia en prose : « Non tranché » ; les trois CPI ▼ ● ▲), le reste sans pastille ('
    +['f2','f4','f9','f10','f0','f6','f7','f8','f1','f3','f5'].map(nxv).join(' ')+')');
ok(nx0.filter(x=>x.v).every(x=>/^Pour le Nasdaq : /.test(x.tip))&&nx0.find(x=>x.id==='f0').th==='Les poids lourds du Nasdaq'&&nx0.find(x=>x.id==='f0').imp,
  'la pastille a sa bulle (« Pour le Nasdaq : … »), un titre important son étiquette « Important » et son thème');
await p.click('.mt-b-fil .mt-rail button:has-text("Important")');await p.waitForTimeout(100);
const f1=await p.evaluate(()=>({n:document.querySelectorAll('.mt-fil li').length,r:document.querySelectorAll('.mt-fil li.fj-rouge').length,i:document.querySelectorAll('.mt-fil li.nx-imp').length,
  d:document.querySelectorAll('.mt-fil .mt-tag-d').length,sw:!!document.querySelector('.mt-b-fil .mt-fil-urg'),
  fond:(()=>{const l=document.querySelector('.mt-fil li.fj-rouge');return l?getComputedStyle(l).backgroundColor+'|'+getComputedStyle(l).backgroundImage+'|'+getComputedStyle(l.querySelector('.mt-fil-t')).color+'|'+getComputedStyle(l,'::before').backgroundColor:''})()}));
ok(f1.n<f0&&f1.n===f1.r+f1.i&&f1.r===4&&f1.i===4&&f1.d===3&&f1.sw,'filtre « Important » : les 4 titres urgents (le rouge de FinancialJuice) et les 4 importants pour le Nasdaq, dont 3 chiffres américains — '+f1.n+' sur '+f0);
ok((process.env.JD_CLAIR==='1'?/^rgb\(252, 233, 231\)\|none\|rgb\(28, 28, 30\)\|rgb\(255, 59, 48\)$/:/^rgb\(58, 30, 32\)\|none\|rgb\(255, 255, 255\)\|rgb\(255, 69, 58\)$/).test(f1.fond),'une info rouge chez FinancialJuice : un fond rouge sombre (moins vif depuis le 2 novembre 2026), le filet rouge à gauche, le texte blanc ('+f1.fond+')');
await p.click('.mt-b-fil .mt-fil-urg');await p.waitForTimeout(100);
const fU=await p.evaluate(()=>({n:document.querySelectorAll('.mt-fil li').length,r:document.querySelectorAll('.mt-fil li.fj-rouge').length,a:document.querySelector('.mt-b-fil .mt-fil-urg').getAttribute('aria-checked'),
  pref:JSON.parse(localStorage.getItem('jd-mt')).filUrg,focus:document.activeElement===document.querySelector('.mt-b-fil .mt-fil-urg')}));
ok(fU.n===4&&fU.r===4&&fU.a==='true'&&fU.pref===true&&fU.focus,'« Urgent seulement » : le rouge de FinancialJuice seul (interrupteur maison, gardé, le focus reste dessus)');
await p.click('.mt-b-fil .mt-fil-urg');await p.waitForTimeout(100);
await p.click('.mt-b-fil .mt-rail button:has-text("Tout")');await p.waitForTimeout(100);
const fRouge=await p.evaluate(()=>{const nv=document.querySelector('.mt-fil li[data-id="f0"]');return {rouges:[...document.querySelectorAll('.mt-fil li.fj-rouge .mt-fil-t')].map(a=>a.textContent),
  trait:[...document.querySelectorAll('.mt-fil li:not(.fj-rouge)')].filter(l=>{const b=getComputedStyle(l,'::before').backgroundColor;return /rgb\(255, 69, 58\)/.test(b)}).length,
  nvidia:nv?nv.className:'',filet:nv?getComputedStyle(nv,'::before').backgroundColor:'',sw:!!document.querySelector('.mt-b-fil .mt-fil-urg'),
  lgd:(document.querySelector('.mt-b-fil .mt-fil-lgd')||{}).textContent||''}});
ok(fRouge.trait===0&&/nx-imp/.test(fRouge.nvidia)&&!/fj-rouge/.test(fRouge.nvidia)&&fRouge.filet==='rgb(248, 113, 3)'&&!fRouge.sw&&fRouge.rouges.every(t=>/Waller|Trump|Nasdaq futures|White House/.test(t)),
  '« Tout » : seuls les titres rouges de FinancialJuice sont en rouge ; Nvidia, important pour le Nasdaq, a le filet orange du fil (jamais un trait rouge deviné)');
ok(/Urgent : une news critique/.test(fRouge.lgd)&&/Important pour le Nasdaq/.test(fRouge.lgd)&&/Un clic sur un titre l’explique/.test(fRouge.lgd),'une légende sous le fil : « '+fRouge.lgd+' »');
// Le filtre par devise (2 novembre 2026) : la rangée « Devise » du fil, aux pastilles du calendrier ; la devise lue dans le titre.
{const lire=()=>p.evaluate(()=>({t:[...document.querySelectorAll('.mt-fil li .mt-fil-t')].map(a=>a.textContent),
   ch:[...document.querySelectorAll('.mt-b-fil .mt-fil-dev .mt-cal-chip')].map(b=>(b.getAttribute('aria-pressed')==='true'?'*':'')+(b.classList.contains('vide')?'~':'')+b.textContent),
   pref:JSON.parse(localStorage.getItem('jd-mt')).filDev,vide:(document.querySelector('.mt-b-fil .mt-vide')||{}).textContent||'',
   lbl:(document.querySelector('.mt-b-fil .mt-fil-dev [role=toolbar]')||{}).getAttribute?.('aria-label'),title:document.querySelectorAll('#mt-b-fil [title]').length}));
 const d0=await lire();
 ok(d0.lbl==='Devise des titres'&&d0.ch[0]==='*Toutes'&&d0.ch.includes('USD10')&&d0.ch.includes('EUR1')&&d0.ch.includes('CNY1')&&d0.ch.includes('~CHF')&&!d0.title,'la rangée « Devise » : Toutes, puis chaque devise et le nombre de ses titres, une devise sans titre pâlie ('+d0.ch.join(' ')+')');
 await p.click('.mt-b-fil .mt-fil-dev .mt-cal-chip[data-mf="fil-d-EUR"]');await p.waitForTimeout(100);
 const d1=await lire();
 ok(d1.t.length===1&&/European stocks/.test(d1.t[0])&&d1.pref.join()==='EUR'&&d1.ch.includes('*EUR1'),'EUR : le seul titre européen ('+d1.t.join(' · ')+'), le choix gardé');
 await p.click('.mt-b-fil .mt-fil-dev .mt-cal-chip[data-mf="fil-d-CNY"]');await p.waitForTimeout(100);
 const d2=await lire();
 ok(d2.t.length===2&&d2.t.some(t=>/PBOC/.test(t))&&d2.pref.join()==='EUR,CNY'&&await p.evaluate(()=>document.activeElement&&document.activeElement.dataset.mf==='fil-d-CNY'),'EUR et CNY : deux devises à la fois, le focus reste sur la pastille');
 await p.click('.mt-b-fil .mt-fil-dev .mt-cal-chip[data-mf="fil-d-EUR"]');await p.click('.mt-b-fil .mt-fil-dev .mt-cal-chip[data-mf="fil-d-CNY"]');
 await p.click('.mt-b-fil .mt-fil-dev .mt-cal-chip[data-mf="fil-d-CHF"]');await p.waitForTimeout(100);
 const d3=await lire();
 ok(d3.t.length===0&&/Aucun titre pour cette devise/.test(d3.vide),'CHF : aucun titre, et « Toutes les devises » pour revenir ('+d3.vide+')');
 await p.click('.mt-b-fil .mt-vide .mt-lien');await p.waitForTimeout(100);
 const d4=await lire();
 ok(d4.t.length===titres.length&&!d4.pref.length,'« Toutes les devises » : le fil entier revient ('+d4.t.length+' titres)');}
await p.click('.mt-b-fil .mt-rail button:has-text("Important")');await p.waitForTimeout(100);
await p.click('.mt-b-fil .mt-rail button:has-text("Mes mots")');await p.waitForTimeout(100);
await p.fill('#mt-mot','yuan');await p.press('#mt-mot','Enter');await p.waitForTimeout(100);
const f2=await p.evaluate(()=>({n:document.querySelectorAll('.mt-fil li').length,m:document.querySelectorAll('.mt-fil mark').length,mots:JSON.parse(localStorage.getItem('jd-mt')).mots}));
ok(f2.n===1&&f2.m===1&&f2.mots[0]==='yuan','« Mes mots » : le titre ressort surligné dans la couleur du fil, le mot est gardé');
await p.click('.mt-b-fil .mt-rail button:has-text("Tout")');
// ── Le fil en français (bouton « FR ») ──
const fr0=await p.evaluate(()=>{const b=document.querySelector('.mt-b-fil .mt-fil-fr');return {b:!!b&&b.getAttribute('aria-checked')==='false'&&b.getAttribute('role')==='switch',lib:b&&b.textContent,en:[...document.querySelectorAll('.mt-fil li .mt-fil-t')].every(a=>a.getAttribute('lang')==='en'&&!/^FR · /.test(a.textContent))}});
ok(fr0.b&&/Traduire en français/.test(fr0.lib)&&fr0.en,'le fil en anglais par défaut, interrupteur « '+fr0.lib+' » en tête de la liste');
await p.click('.mt-b-fil .mt-fil-fr');
await p.waitForFunction(()=>document.querySelector('.mt-fil li .mt-fil-t[lang="fr"]'),null,{timeout:5000}).catch(()=>{});
const fr1=await p.evaluate(()=>{const A=[...document.querySelectorAll('.mt-fil li .mt-fil-t')];return {pressed:document.querySelector('.mt-b-fil .mt-fil-fr').getAttribute('aria-checked'),
  tous:A.length&&A.every(a=>a.getAttribute('lang')==='fr'&&/^FR · /.test(a.textContent)&&a.getAttribute('data-tip')==='VO : '+a.textContent.slice(5)),
  src:document.querySelector('.mt-b-fil .mt-src').textContent,pref:JSON.parse(localStorage.getItem('jd-mt')).filFr,rouge:document.querySelectorAll('.mt-fil li.fj-rouge').length,
  brief:document.querySelector('.mt-b-briefing').textContent,title:document.querySelectorAll('.mt-b-fil [title]').length}});
ok(fr1.pressed==='true'&&fr1.tous&&fr1.pref===true&&/traduit automatiquement/.test(fr1.src)&&fr1.rouge>0&&!fr1.title,'« Traduire en français » : tout le fil en français, l’original en bulle (« VO : … »), les rouges restent rouges, le choix est gardé');
ok(!/Trump says new tariffs|Waller/.test(fr1.brief)||/FR · /.test(fr1.brief),'le briefing cite le titre important en français');
// Le service de traduction muet : les titres restent en anglais, la salle le dit.
filTrKo=true;
await p.evaluate(()=>{MT.fil.fr={};mtFilFr();mtFilFr()});
await p.waitForFunction(()=>/traduction indisponible/.test((document.querySelector('.mt-b-fil .mt-src')||{}).textContent||''),null,{timeout:5000}).catch(()=>{});
const fr2=await p.evaluate(()=>({src:document.querySelector('.mt-b-fil .mt-src').textContent,en:[...document.querySelectorAll('.mt-fil li .mt-fil-t')].every(a=>a.getAttribute('lang')==='en')}));
ok(/traduction indisponible, titres en anglais/.test(fr2.src)&&fr2.en,'traduction muette : le fil reste en anglais et le dit');
filTrKo=false;
await p.evaluate(()=>mtFil());await p.waitForFunction(()=>document.querySelector('.mt-fil li .mt-fil-t[lang="fr"]'),null,{timeout:5000}).catch(()=>{});
await p.screenshot({path:S+'shots/mt_fil_fr_'+W+'.png',clip:await p.locator('.mt-b-fil').boundingBox().catch(()=>undefined)||undefined}).catch(()=>{});
await p.click('.mt-b-fil .mt-fil-fr');await p.waitForTimeout(150);
const fr3=await p.evaluate(()=>({pressed:document.querySelector('.mt-b-fil .mt-fil-fr').getAttribute('aria-checked'),en:[...document.querySelectorAll('.mt-fil li .mt-fil-t')].every(a=>a.getAttribute('lang')==='en'),pref:JSON.parse(localStorage.getItem('jd-mt')).filFr}));
ok(fr3.pressed==='false'&&fr3.en&&fr3.pref===false,'un second clic : retour à l’anglais (version originale)');

// ══════════ Les news expliquées : un clic sur un titre, une annonce ou « Comprendre » ouvre son explication (#mt-nx) ══════════
const nxLire=()=>p.evaluate(()=>{const o=document.getElementById('mt-nx'),pl=o&&!o.hidden&&o.querySelector('.mt-nx-p');if(!pl)return {vu:false,h3:[],p:[],ch:[],sc:[],sv:[]};
  const q=s=>(pl.querySelector(s)||{}).textContent||'',r=pl.getBoundingClientRect();
  return {vu:true,role:pl.getAttribute('role'),modal:pl.getAttribute('aria-modal'),titre:q('h2'),vo:q('.mt-nx-vo'),niv:q('.mt-nx-nv'),thm:q('.mt-nx-thm'),quand:q('.mt-nx-hk time'),
    v:q('.mt-nx-vt b'),vcls:(pl.querySelector('.mt-nx-vd')||{className:''}).className,amp:q('.mt-nx-amp b'),h3:[...pl.querySelectorAll('.mt-nx-s h3')].map(h=>h.textContent),
    p:[...pl.querySelectorAll('.mt-nx-s>p')].map(x=>x.textContent),ch:[...pl.querySelectorAll('.mt-nx-ch>div')].map(d=>d.textContent),sur:q('.mt-nx-sur'),
    sc:[...pl.querySelectorAll('.mt-nx-sc')].map(d=>d.className+'|'+d.textContent),sv:[...pl.querySelectorAll('.mt-nx-sv li')].map(l=>l.textContent),
    src:q('.mt-nx-o'),lien:(pl.querySelector('.mt-nx-a')||{}).href||'',av:q('.mt-nx-av'),pos:q('.mt-nx-pos'),cf:q('.mt-nx-cf'),
    mc:[...pl.querySelectorAll('.mt-nx-mc>li:not(.fl)')].map(l=>(l.querySelector('span')||l).textContent),mcSr:[...pl.querySelectorAll('.mt-nx-mc>li:not(.fl)')].map(l=>l.textContent),mcNq:(pl.querySelector('.mt-nx-mc>li.nq')||{className:''}).className,mcAria:(pl.querySelector('.mt-nx-mc')||{getAttribute:()=>''}).getAttribute('aria-label'),
    mcHors:[...pl.querySelectorAll('.mt-nx-mc>li')].filter(l=>{const a=l.getBoundingClientRect(),c=pl.querySelector('.mt-nx-c').getBoundingClientRect();return a.right>c.right+1||a.left<c.left-1}).length,
    mcRangs:new Set([...pl.querySelectorAll('.mt-nx-mc>li:not(.fl)')].map(l=>Math.round(l.getBoundingClientRect().top))).size,
    // Un chevron reste sur la ligne de la capsule d'avant (jamais en tête de ligne quand les capsules passent à la ligne).
    mcTete:[...pl.querySelectorAll('.mt-nx-mc>li.fl')].filter(f=>{const a=f.previousElementSibling.getBoundingClientRect(),r=f.getBoundingClientRect(),s=f.querySelector('svg').getBoundingClientRect();
      return r.top<a.top-1||r.top>a.bottom+1||s.left<a.right-1}).length,
    nu:[...pl.querySelectorAll('.mt-nx-nu li')].map(l=>l.textContent),
    focus:pl.contains(document.activeElement),inerte:document.getElementById('mt-grille').inert,titles:document.querySelectorAll('#mt [title]').length,
    voile:(document.elementFromPoint(4,4)||{}).className==='mt-nx-voile'&&getComputedStyle(o).opacity==='1',
    geo:{l:Math.round(r.left),r:Math.round(r.right),t:Math.round(r.top),b:Math.round(r.bottom),w:innerWidth,h:innerHeight}}});
const filVoir=async id=>{await p.evaluate(id=>{const b=document.querySelector('.mt-fil-t[data-id="'+id+'"]'),m=document.getElementById('mt'),u=b.closest('.mt-fil');
  if(u)u.scrollTop+=b.getBoundingClientRect().top-u.getBoundingClientRect().top-30;m.scrollTop+=b.getBoundingClientRect().top-innerHeight/2},id);await p.waitForTimeout(80)};
const nxFermer=async()=>{await p.keyboard.press('Escape');await p.waitForTimeout(320)};
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
// Un titre urgent : les droits de douane de Trump.
await filVoir('f4');await p.click('.mt-fil-t[data-id="f4"]');
await p.waitForFunction(()=>{const h=document.querySelector('#mt-nx h2');return h&&/^FR · /.test(h.textContent)},null,{timeout:5000}).catch(()=>{});
await p.waitForTimeout(400);
let nx=await nxLire();
ok(nx.vu&&nx.role==='dialog'&&nx.modal==='true'&&nx.focus&&nx.inerte&&!nx.titles&&nx.voile,'un clic sur un titre ouvre son explication : une plaque (dialogue modal, le focus dedans, la salle derrière inerte sous un voile, aucune bulle native)');
ok(/^FR · Trump says new tariffs/.test(nx.titre)&&/Trump says new tariffs on chips are coming soon/.test(nx.vo)&&nx.niv==='Urgent'&&nx.thm==='Droits de douane'&&/il y a \d+ min/.test(nx.quand),
  'le titre en français (traduit à la demande) et l’original, « Urgent », le thème, l’heure ('+nx.quand+')');
ok(nx.v==='Non tranché'&&/\binc\b/.test(nx.vcls)&&nx.amp==='Forte','le verdict pour le Nasdaq d’un titre sur les droits de douane : '+nx.v+' (news-affiche.js), ampleur habituelle '+nx.amp);
// Au style d'Apple : la feuille de verre, aucune bordure ni lueur de couleur dans la plaque, des pastilles grises sans bordure.
const nxApple=await p.evaluate(()=>{
  const sat=c=>{const m=(c||'').match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);if(!m)return false;const a=m[4]==null?1:+m[4],r=+m[1]/255,g=+m[2]/255,b=+m[3]/255;
    const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(!d||a<.25||l<.12||l>.93)return false;return d/(1-Math.abs(2*l-1))>=.25};
  const pl=document.querySelector('#mt-nx .mt-nx-p'),L=[pl,...pl.querySelectorAll('*')].filter(e=>!(e instanceof SVGElement)),s=getComputedStyle(pl);
  const bord=L.filter(e=>{const c=getComputedStyle(e);return ['Top','Right','Bottom','Left'].some(k=>(parseFloat(c['border'+k+'Width'])||0)>=.8&&c['border'+k+'Style']!=='none'&&sat(c['border'+k+'Color']))}).map(e=>e.className);
  const lueur=L.filter(e=>/radial-gradient/.test(getComputedStyle(e).backgroundImage)||/radial-gradient/.test(getComputedStyle(e,'::before').backgroundImage)).map(e=>e.className);
  const pils=[...new Set([...document.querySelectorAll('#mt .mt-nx-v,#mt .mt-nx-imp,#mt-nx .mt-nx-nv:not(.urg)')].map(e=>getComputedStyle(e).backgroundColor+'|'+getComputedStyle(e).borderTopWidth))];
  return {r:s.borderTopLeftRadius,bf:s.backdropFilter||s.webkitBackdropFilter||'',bord,lueur,pils}});
ok(nxApple.r==='32px'&&/blur\(36px\)/.test(nxApple.bf)&&!nxApple.bord.length&&!nxApple.lueur.length&&nxApple.pils.length&&nxApple.pils.every(x=>/^rgb\((44, 44, 46|28, 28, 30)\)\|0px$/.test(x)),
  'au style d’Apple : la feuille de verre épais (32 px de rayon, flou de 36 px), aucune bordure ni lueur de couleur, des pastilles grises sans bordure'
  +(nxApple.bord.length?' · bordures : '+nxApple.bord.join(', '):'')+(nxApple.lueur.length?' · lueurs : '+nxApple.lueur.join(', '):'')+' · '+nxApple.pils.join(' / '));
ok(nx.h3.join(' | ')==='Ce qui s’est passé | Pourquoi ça compte | La réaction habituelle | Ce qui peut changer la donne | À surveiller ensuite'&&/droits de douane/.test(nx.p[0])&&/^Selon la façon dont le marché le lit/.test(nx.p[2])&&nx.sc.length===2&&/^D’habitude/.test(nx.sc[1].split('Plutôt défavorable')[1]||'')&&/avril 2025/.test(nx.sc[1])&&nx.nu.length>=1&&nx.nu.length<=3,
  'ce qui s’est passé, pourquoi ça compte, la réaction habituelle — ses deux lectures (« '+(nx.p[2]||'').slice(0,60)+'… ») —, ce qui peut changer la donne ('+nx.nu.length+'), à surveiller ensuite');
ok(!nx.mcAria&&!nx.mc.length&&/^Commerce et droits de douane · \d+ bien lus sur \d+ titres d’essai(?:, \d+ à l’envers)?$/.test(nx.cf),
  'un titre en prose : aucun mécanisme (il suivait un sens), et pourquoi le sens n’est pas tranché (« '+nx.cf+' ») ; le mécanisme en capsules : avec le CPI, plus bas');
ok(nx.sv.length>=1&&nx.sv.some(s=>/VIX/.test(s))&&!nx.lien&&/pas une prévision ni un conseil d’achat ou de vente/.test(nx.av),
  'à surveiller ensuite ('+nx.sv.length+' : '+nx.sv.map(s=>s.slice(0,22)).join(' · ')+'), aucun lien vers un autre site, l’avertissement');
ok(/Lecture Minotor \(règles\)/.test(nx.src)&&iaN===1&&await p.evaluate(()=>MTNX.iaKo===true),'sans clé sur le serveur : l’IA est demandée une fois, puis plus jamais ; la plaque dit « Lecture Minotor (règles) »');
if(mobile){const mob=await p.evaluate(()=>{const pl=document.querySelector('#mt-nx .mt-nx-p'),r=pl.getBoundingClientRect();
    const c=[...pl.querySelectorAll('button,a')].filter(e=>e.getClientRects().length).map(e=>{const q=e.getBoundingClientRect();return {c:(e.className||e.tagName)+'',w:Math.round(q.width),h:Math.round(q.height)}}).filter(x=>x.w<40||x.h<40);
    const out=[...pl.querySelectorAll('*')].filter(e=>{if(e.closest('svg'))return false;const q=e.getBoundingClientRect();return q.width&&(q.right>r.right+1||q.left<r.left-1)}).map(e=>e.className);
    return {l:Math.round(r.left),r:Math.round(r.right),b:Math.round(r.bottom),w:innerWidth,h:innerHeight,c,out:[...new Set(out)].slice(0,5)}});
  ok(mob.l===0&&mob.r===mob.w&&Math.abs(mob.b-mob.h)<=1&&!mob.c.length&&!mob.out.length,'au téléphone : une feuille en bas d’écran, des cibles d’au moins 40 px, rien ne déborde'
    +(mob.c.length?' · cibles : '+JSON.stringify(mob.c):'')+(mob.out.length?' · déborde : '+mob.out.join(', '):''));
}else ok(nx.geo.t>=0&&nx.geo.b<=nx.geo.h&&nx.geo.r-nx.geo.l<=720,'la plaque tient dans l’écran ('+(nx.geo.r-nx.geo.l)+' × '+(nx.geo.b-nx.geo.t)+' px)');
await p.screenshot({path:S+'shots/mt_news_'+W+'.png'});
// Le focus reste dans la plaque ; ← → passent au titre voisin du fil.
for(let i=0;i<14;i++)await p.keyboard.press('Tab');
ok(await p.evaluate(()=>document.querySelector('#mt-nx .mt-nx-p').contains(document.activeElement)),'Tab : le focus reste dans la plaque');
await p.focus('#mt-nx .mt-nx-p');const pos0=nx.pos;
await p.keyboard.press('ArrowRight');await p.waitForTimeout(200);const nx2=await nxLire();
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(200);const nx3=await nxLire();
ok(nx2.vu&&nx2.pos!==pos0&&/Oil steadies/.test(nx2.titre+nx2.vo)&&nx3.pos===pos0&&/Trump says/.test(nx3.titre+nx3.vo),'→ : le titre suivant du fil ('+pos0+' → '+nx2.pos+'), ← : retour');
await nxFermer();
let nf=await p.evaluate(()=>({vu:!document.getElementById('mt-nx').hidden,id:(document.activeElement||{dataset:{}}).dataset.id,mt:document.getElementById('mt').classList.contains('on'),inerte:document.getElementById('mt-grille').inert}));
ok(!nf.vu&&nf.id==='f4'&&nf.mt&&!nf.inerte,'Échap ferme la plaque : le focus revient au titre, la salle reste ouverte et répond');
// Au clavier, un chiffre publié (CPI) : réel, prévu, précédent, la surprise.
await filVoir('f6');await p.focus('.mt-fil-t[data-id="f6"]');await p.keyboard.press('Enter');await p.waitForTimeout(400);
nx=await nxLire();
const nbsp=x=>String(x||'').replace(/[\u00a0\u202f]/g,' ');
ok(nx.vu&&nx.niv==='Important'&&nx.thm==='Inflation'&&nbsp(nx.ch.join('|'))==='Réel0,4 %|Prévu0,3 %|Précédent0,4 %'&&/Au-dessus des attentes · \+0,1 pt · surprise nette/.test(nbsp(nx.sur))&&nx.v==='Plutôt défavorable'
  &&nbsp(nx.titre)==='Inflation (CPI) : 0,4 % sur un mois, au-dessus des attentes (0,3 %)'&&nx.h3[0]==='Ce qui s’est passé'&&/la pression sur les prix est plus forte que prévu/.test(nx.p[0])&&/^Ce que c’est : .*ménages/.test(nx.p[1])&&/rendements/.test(nx.p[3])
  &&/^Lecture sûre/.test(nx.cf)&&nx.mc.join(' › ')==='Inflation › Fed plus ferme › Rendements › Nasdaq'&&nx.mcAria==='Le mécanisme habituel'&&/\bnq\b/.test(nx.mcNq)&&/\bdef\b/.test(nx.mcNq)&&!nx.mcHors&&!nx.mcTete,
  'au clavier (Entrée), un chiffre publié : « '+nbsp(nx.titre)+' », réel / prévu / précédent, « '+nbsp(nx.sur)+' », '+nx.v+', « '+nx.cf+' », le mécanisme en capsules « '+nx.mc.join(' › ')+' » (la dernière « Nasdaq » à la couleur du verdict, rien ne déborde, aucun chevron en tête de ligne'+(mobile?', '+nx.mcRangs+' rangées':'')+(nx.mcTete?' · '+nx.mcTete+' chevron(s) seul(s)':'')+')');
ok(iaN===1,'un chiffre ne demande rien à l’IA');
await p.screenshot({path:S+'shots/mt_news_chiffre_'+W+'.png'});
await nxFermer();
// Avec la clé : l'explication enrichie par Claude (réponse simulée) remplace celle du lexique.
iaMode='ok';await p.evaluate(()=>{MTNX.iaKo=false;MTNX.ia={};MTNX.cache={}});
await filVoir('f0');await p.click('.mt-fil-t[data-id="f0"]');
await p.waitForFunction(()=>/Lecture enrichie par l’IA/.test((document.querySelector('#mt-nx .mt-nx-o')||{}).textContent||''),null,{timeout:5000}).catch(()=>{});
await p.waitForTimeout(450);// la réponse simulée arrive pendant l'entrée de la plaque : la capture attend qu'elle soit posée
nx=await nxLire();
ok(/Lecture enrichie par l’IA \(Claude\)/.test(nx.src)&&nx.p[0]===IA_E.en_bref&&nx.p[2]===IA_E.reaction&&nx.v==='Neutre'&&nx.titre===IA_E.titre_fr&&nx.p.includes(IA_E.surveiller)&&iaN===2&&nx.voile
  &&nx.nu[0]===IA_E.nuance&&nx.mc.join(' › ')==='Commandes de puces › Action Nvidia › Nasdaq'&&/^Lecture probable/.test(nx.cf),
  'avec la clé : l’explication de Claude remplace celle du lexique (texte, verdict, traduction, fiabilité « '+nx.cf+' », mécanisme, sa nuance en tête), et la plaque le dit');
await p.screenshot({path:S+'shots/mt_news_ia_'+W+'.png'});
await nxFermer();
const pil0=await p.evaluate(()=>(document.querySelector('.mt-fil li[data-id="f0"] .mt-nx-v')||{className:''}).className);
ok(/\bneu\b/.test(pil0),'dans le fil aussi, la pastille du titre suit la lecture de l’IA');
iaMode='cle';
// Le calendrier : une annonce tombée (le CPI) et une annonce à venir (le PPI de jeudi).
await voirCal();
const cpiId=await p.evaluate(()=>{const b=[...document.querySelectorAll('#mt-b-chrono .mt-cal-t')].find(b=>/^CPI m\/m/.test(b.textContent));return b?b.dataset.id:''});
await p.click('#mt-b-chrono .mt-cal-t[data-id="'+cpiId+'"]');await p.waitForTimeout(400);
nx=await nxLire();
ok(nx.vu&&/Annonce · impact fort/.test(nx.niv)&&/^Inflation \(CPI\) : 0,4 % sur un mois, au-dessus des attentes/.test(nbsp(nx.titre))&&/CPI m\/m · USD/.test(nx.vo)&&nbsp(nx.ch[0])==='Réel0,4 %'&&nx.v==='Plutôt défavorable'&&/^\d+ \/ \d+$/.test(nx.pos)&&!nx.lien,
  'un clic sur une annonce du calendrier, une fois tombée : ce que c’est, le réel lu dans le fil, '+nx.v+' ('+nx.pos+')');
await nxFermer();
const fc0=await p.evaluate(()=>(document.activeElement&&document.activeElement.getAttribute('data-mf'))||'');
ok(/^cal-t-/.test(fc0),'Échap : le focus revient à l’annonce du calendrier');
await p.click('.mt-cj-d[data-j="2026-10-15"]');await p.waitForTimeout(120);
const ppiId=await p.evaluate(()=>{const b=[...document.querySelectorAll('#mt-b-chrono .mt-cal-t')].find(b=>/^PPI m\/m/.test(b.textContent));return b?b.dataset.id:''});
await p.click('#mt-b-chrono .mt-cal-t[data-id="'+ppiId+'"]');await p.waitForTimeout(400);
nx=await nxLire();
ok(nx.v==='Selon le chiffre'&&nx.sc.length===2&&/\bdef\b/.test(nx.sc[0])&&/Plutôt défavorable/.test(nx.sc[0])&&/\bfav\b/.test(nx.sc[1])&&/Plutôt favorable/.test(nx.sc[1])&&nbsp(nx.ch[1])==='Prévu0,2 %'&&/à 14:30/.test(nx.ch[0]),
  'une annonce à venir (PPI) : « selon le chiffre » — au-dessus des attentes plutôt défavorable, en dessous plutôt favorable ; prévu 0.2%');
await p.screenshot({path:S+'shots/mt_news_annonce_'+W+'.png'});
await nxFermer();
await p.click('.mt-cj-d[data-j="2026-10-14"]');await p.waitForTimeout(120);
// Le chrono : « Comprendre ce chiffre » sur le groupe d'annonces qui vient de tomber.
await p.evaluate(()=>{const b=document.querySelector('#mt-b-chrono .mt-nx-cpr'),m=document.getElementById('mt');if(b)m.scrollTop+=b.getBoundingClientRect().top-200});await p.waitForTimeout(80);
const cl=await p.evaluate(()=>(document.querySelector('#mt-b-chrono .mt-nx-cpr')||{}).textContent||'');
await p.click('#mt-b-chrono .mt-nx-cpr');await p.waitForTimeout(400);
nx=await nxLire();
ok(cl==='Comprendre ce chiffre'&&nx.vu&&nx.pos==='1 / 3'&&/^Inflation \(CPI\)/.test(nx.titre),'le chrono : « '+cl+' » ouvre l’explication des annonces de la minute ('+nx.pos+')');
await p.keyboard.press('ArrowRight');await p.waitForTimeout(200);nx=await nxLire();
ok(/sous-jacente/.test(nx.titre)&&nx.v==='Neutre'&&/Conforme aux attentes/.test(nx.sur),'→ : le Core CPI, conforme aux attentes : neutre');
await nxFermer();
ok(await p.evaluate(()=>(document.activeElement&&document.activeElement.getAttribute('data-mf'))==='ch-cpr'),'Échap : le focus revient à « Comprendre ce chiffre »');
// Une annonce de la Fed (le communiqué) : « selon le ton », ses deux scénarios, une ampleur forte, jamais « peu d'effet ».
await p.evaluate(()=>mtNxOuvrir({k:'cine',id:'fomc-essai',e:{id:'fomc-essai',titre:'FOMC Statement',pays:'USD',ts:Date.now()+86400e3,impact:'High',prevu:'',prec:''},r:null},{liste:[]}));
await p.waitForTimeout(400);nx=await nxLire();
ok(nx.v==='Selon le ton'&&nx.sc.length===2&&/faucon/.test(nx.sc[0])&&/\bdef\b/.test(nx.sc[0])&&/colombe/.test(nx.sc[1])&&/\bfav\b/.test(nx.sc[1])&&nx.amp==='Forte'&&!nx.p.some(x=>/peu d’effet/.test(x))&&/communiqué/.test(nx.p.join(' '))&&!nx.mc.length&&nx.titre==='Communiqué de la Fed',
  'une annonce de la Fed (« '+nx.titre+' ») : « selon le ton » (faucon ▼ / colombe ▲), ampleur forte, jamais « peu d’effet »');
await nxFermer();
// « Ce qu'en dit le fil » : sous le CPI tombé, les titres du fil liés (le CPI sous-jacent, le Nasdaq qui recule…), chacun ouvre son explication.
await p.evaluate(()=>{const e=mtEvts().find(x=>/^CPI m\/m/.test(x.titre));if(e)mtNxOuvrir({k:'cal',id:e.id},{liste:[e.id]})});await p.waitForTimeout(400);
const lie=await p.evaluate(()=>({n:document.querySelectorAll('#mt-nx .mt-nx-li button').length,h:[...document.querySelectorAll('#mt-nx .mt-nx-s h3')].map(h=>h.textContent),
  t:[...document.querySelectorAll('#mt-nx .mt-nx-li button')].map(b=>b.textContent),nx:[...document.querySelectorAll('#mt-nx .mt-nx-li button')].map(b=>b.getAttribute('data-nx'))}));
ok(lie.n>=2&&lie.n<=4&&lie.h.includes('Ce qu’en dit le fil')&&lie.t.some(t=>/Core CPI|Nasdaq futures/.test(t))&&lie.nx.every((x,i)=>x==='rl'+i),'« Ce qu’en dit le fil » sous le CPI tombé : '+lie.n+' titres liés ('+lie.t.map(t=>t.slice(5,35)).join(' · ')+')');
await p.click('#mt-nx .mt-nx-li button[data-nx="rl0"]');await p.waitForTimeout(300);nx=await nxLire();
ok(nx.vu&&!/Annonce/.test(nx.niv)&&nx.pos==='1 / '+lie.n,'un titre lié ouvre son explication dans la même plaque (« '+nx.niv+' », '+nx.pos+', ‹ › entre les titres liés)');
await nxFermer();
// Le briefing cite le dernier titre urgent avec son verdict.
const bfp=await p.evaluate(()=>(document.querySelector('.mt-bf-l[data-vers="fil"] .mt-nx-v')||{textContent:''}).textContent);
ok(/Pour le Nasdaq : Non tranché/.test(bfp),'le briefing cite le dernier titre urgent avec sa pastille (un titre non tranché : « '+bfp+' »)');
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});

// ── Niveaux, mouvement attendu, poids lourds, briefing ──
const nv=await p.evaluate(()=>({nq:[...document.querySelectorAll('.mt-niv')[0].querySelectorAll('li:not(.mt-niv-e)')].map(l=>l.querySelector('code').textContent),
  prix:document.querySelector('.mt-niv li.prix b').textContent,dif:(document.querySelector('#mt-x-niveaux .mt-pil')||{}).textContent||'',
  mv:[...document.querySelectorAll('.mt-mv-h em')].map(e=>e.childNodes[0].textContent),mvp:document.querySelector('.mt-mv p').textContent,
  ld:document.querySelectorAll('.mt-lds li').length,res:[...document.querySelectorAll('.mt-res-c')].map(e=>e.textContent),proche:document.querySelectorAll('.mt-res-c.proche').length,
  bf:document.querySelector('.mt-bf-ph').textContent,bfc:getComputedStyle(document.querySelector('.mt-bf-ph')).color}));
ok(nv.nq.join(',')==='PDH,ONH,Prix,PDC,ONL,PDL'&&nv.prix==='31,000.00','l’échelle des niveaux NQ : '+nv.nq.join(' › '));
ok(await p.evaluate(()=>document.querySelectorAll('.mt-niv').length===1&&/^NQ/.test(document.querySelector('.mt-niv-h b').textContent)&&!/\bES\b/.test(document.querySelector('.mt-b-niveaux').textContent)),'les niveaux du jour : le NQ seul, plus l’ES');
ok(nv.dif==='','les niveaux ne disent plus le retard des cours (plus aucune mention « différé ») : « '+nv.dif+' »');
ok(nv.mv[0]==='±429 pts'&&/\+24 pts/.test(nv.mvp)&&/6 %/.test(nv.mvp),'mouvement attendu NQ : '+nv.mv[0]+' — '+nv.mvp);
ok(nv.ld===8&&nv.proche===1&&nv.res.some(r=>/demain soir/.test(r)),'poids lourds : 8, Nvidia publie demain : '+nv.res.join(' · '));
ok(/3 annonces à fort impact/.test(nv.bf)&&/±429 pts/.test(nv.bf)&&/^rgb\(255, 255, 255\)$/.test(nv.bfc),'le briefing, une phrase-titre neutre (blanche) : '+nv.bf);

// ── La carte thermique du Nasdaq 100, au design de Minotor (les logos des entreprises servis par Minotor, aucun widget) ──
await p.evaluate(()=>document.querySelector('.mt-b-carte').scrollIntoView({block:'center'}));
await p.waitForFunction(()=>document.querySelectorAll('.mt-b-carte .mt-hm-t').length>90,null,{timeout:6000}).catch(()=>{});
// Ce que la carte doit dire, calculé ici sur le relevé : GOOG compte dans GOOGL ; le pas des crans, le plus petit qui couvre
// 95 % des variations ; le cran d'une variation (3 = l'équilibre, de −0,5 à +0,5 %).
const HMV=ndx.rows.filter(x=>x.s!=='GOOG'),HMA=HMV.map(x=>Math.abs(x.pct)).sort((a,b)=>a-b);
const HMW=[.5,1,1.5,2,2.5,3,4,5,7.5,10,15,20].find(w=>.5+3*w>=HMA[Math.floor(.95*HMA.length)]);
const hmCran=v=>{const a=Math.abs(v);if(a<=.5)return 3;const n=Math.min(3,Math.ceil((a-.5)/HMW-1e-9));return v>0?3+n:3-n};
const HMT=['rgb(255, 69, 58)','rgb(187, 57, 50)','rgb(92, 40, 38)','rgb(58, 58, 60)','rgb(34, 79, 46)','rgb(42, 155, 71)','rgb(48, 209, 88)'];
const hmFr=(v,leg)=>(v<0?'−':v>0&&!leg?'+':'')+Math.abs(v).toLocaleString('fr-FR',leg?{maximumFractionDigits:2}:{minimumFractionDigits:2,maximumFractionDigits:2})+'%';
const hmLire=()=>p.evaluate(()=>{
  const z=document.querySelector('.mt-b-carte .mt-hm'),Z=z.getBoundingClientRect(),T=[...z.querySelectorAll('.mt-hm-t')],car=z.closest('.mt-carte');
  const dedans=T.every(t=>{const r=t.getBoundingClientRect();return r.left>=Z.left-1&&r.right<=Z.right+1&&r.top>=Z.top-1&&r.bottom<=Z.bottom+1});
  const aire=T.reduce((s,t)=>{const r=t.getBoundingClientRect();return s+r.width*r.height},0)/(Z.width*Z.height);
  const t=n=>T.find(x=>x.dataset.s===n),sc=z.querySelector('.mt-hm-sc'),fil=car.querySelector('.mt-hm-fil');
  return {n:T.length,syms:T.map(x=>x.dataset.s),dedans,aire:+aire.toFixed(3),zw:Z.width,
    secteurs:[...z.querySelectorAll('.mt-hm-h')].map(x=>x.getAttribute('aria-label').split(' :')[0]),
    entetes:[...z.querySelectorAll('.mt-hm-h span')].map(x=>x.textContent),
    nvda:t('NVDA')?{txt:t('NVDA').innerText.replace(/\s+/g,' '),w:t('NVDA').getBoundingClientRect().width,fs:parseFloat(getComputedStyle(t('NVDA')).fontSize),c:getComputedStyle(t('NVDA')).color,r:getComputedStyle(t('NVDA')).borderTopLeftRadius,fw:getComputedStyle(t('NVDA').querySelector('b')).fontWeight}:null,
    mu:t('MU')?t('MU').getBoundingClientRect().width:0,
    tons:Object.fromEntries(T.map(x=>[x.dataset.s,getComputedStyle(x).backgroundColor])),
    leg:[...car.querySelectorAll('.mt-hm-li')].map(b=>({t:b.querySelector('span').textContent,c:getComputedStyle(b).backgroundColor,on:b.getAttribute('aria-pressed'),tip:b.dataset.tip})),
    cadre:{bg:getComputedStyle(car).backgroundColor,bd:getComputedStyle(car).borderTopWidth},larg:(car.querySelector('.mt-hm-lt')||{}).textContent||'',lp:[...car.querySelectorAll('.mt-hm-lp i')].map(i=>i.className+':'+getComputedStyle(i).backgroundColor),
    sc:{w:sc.getBoundingClientRect().width,tr:sc.style.transform},fil:fil&&!fil.hidden?fil.innerText.replace(/\s+/g,' '):null,
    label:z.getAttribute('aria-label'),src:(document.querySelector('.mt-b-carte .mt-hm-sl')||{}).textContent||'',se:(document.querySelector('.mt-b-carte .mt-hm-se')||{}).textContent||'',
    st:(document.querySelector('.mt-b-carte .mt-hm-st')||{}).textContent||'',
    ae:document.activeElement&&(document.activeElement.className+'|'+(document.activeElement.dataset.k||'')),
    titres:document.querySelectorAll('.mt-b-carte [title]').length,
    autre:document.querySelectorAll('.mt-b-carte iframe,.mt-b-carte script,.mt-b-carte img:not(.mt-hm-lgo),.mt-b-carte a[href]').length,ext:document.querySelector('.mt-b-carte').innerHTML.match(/tradingview|financialjuice|forex ?factory|financialmodelingprep|parqet|logo\.dev|favicons/ig)}});
let hm=await hmLire();
ok(hm.n===100&&!hm.syms.includes('GOOG')&&hm.dedans&&hm.aire>.65&&!hm.autre&&!hm.ext&&!hm.titres,'la carte du Nasdaq 100 dessinée par Minotor : '+hm.n+' valeurs (Alphabet une fois), toutes dans la carte, '+Math.round(hm.aire*100)+' % de sa surface, les logos des entreprises servis par Minotor, ni lien, ni widget d’un autre site');
ok(['Technologie électronique','Services technologiques','Commerce de détail','Technologie de la santé'].every(x=>hm.secteurs.includes(x))&&hm.nvda&&hm.nvda.w>hm.mu
  &&hm.entetes.some(x=>/\.\.\.$/.test(x))&&hm.cadre.bg==='rgba(0, 0, 0, 0)'&&hm.cadre.bd==='0px'&&hm.nvda.r==='6px'
  &&hm.larg==='46 en hausse · 54 en baisse'&&hm.lp.join()==='lh:rgb(48, 209, 88),lb:rgb(255, 69, 58)',
  'rangée par secteur, chacun sous son en-tête « Secteur › » (« '+hm.entetes.slice(0,3).join(' », « ')+' »…, coupé en « ... » quand il est étroit) ; la surface suit la capitalisation (NVDA '+Math.round(hm.nvda&&hm.nvda.w)+' px, MU '+Math.round(hm.mu)+' px) ; à même le bloc, sans cadre, des cases arrondies ; en tête « '+hm.larg+' » et leur poids en barre pleine'+(hm.secteurs.includes('Technologie de la santé')&&hm.cadre.bg==='rgba(0, 0, 0, 0)'&&hm.nvda.r==='6px'&&hm.larg==='46 en hausse · 54 en baisse'?'':' — '+JSON.stringify({secteurs:hm.secteurs,cadre:hm.cadre,r:hm.nvda&&hm.nvda.r,larg:hm.larg,lp:hm.lp})));
const tonsOk=HMV.every(x=>hm.tons[x.s]===HMT[hmCran(x.pct)]);
const legAtt=[-(.5+2.5*HMW),-(.5+1.5*HMW),-(.5+.5*HMW),0,.5+.5*HMW,.5+1.5*HMW,.5+2.5*HMW].map(v=>hmFr(v,1));
ok(tonsOk&&hm.leg.map(x=>x.t).join(' ')===legAtt.join(' ')&&hm.leg.every((x,i)=>x.c===HMT[i]&&x.on==='true')&&hm.leg[2].tip==='−'+hmFr(.5+HMW,1)+' à −0,5%'
  &&/^NVDA −1,29%$/.test(hm.nvda.txt)&&hm.nvda.c==='rgb(255, 255, 255)'&&hm.nvda.fw==='600',
  'sept paliers pleins (ceux de la carte des séances) au pas de '+HMW+' % (Intel '+hmFr(-3.2)+' : '+hm.tons.INTC+') ; la légende « '+hm.leg.map(x=>x.t).join(' ')+' » ; la case de Nvidia : « '+(hm.nvda&&hm.nvda.txt)+' » en blanc ('+(hm.nvda&&hm.nvda.fs)+' px)');
ok(/plus forte hausse : Shopify \(\+4,90%\)/.test(hm.label)&&/plus forte baisse : Lumentum \(−9,78%\)/.test(hm.label)&&/46 en hausse, 54 en baisse/.test(hm.label)&&/Séance de New York/.test(hm.label)
  &&/^Carte Minotor · taille = capitalisation · couleur = variation (du jour|de la dernière séance) · mis à jour à \d\d:\d\d$/.test(hm.src)
  &&/^Séance de New York (fermée · (ouvre|rouvre) (\S+ )?à \d\d:\d\d|ouverte · ferme à \d\d:\d\d)$/.test(hm.se)&&/^(Fermé|Ouvert)$/.test(hm.st),
  'la carte se lit au lecteur d’écran (« '+hm.label.slice(0,70)+'… ») ; dessous, la séance de New York à l’heure de Paris (« '+hm.se+' », « '+hm.st+' » en tête) et la source : « '+hm.src+' »');
// Les logos des entreprises (31 octobre 2026) : servis par Minotor (api/marche q=logo), dans une pastille ronde blanche — au-dessus du
// symbole dans une grande case, à sa gauche dans une case large et basse, seuls dans une petite case — ; un logo qui manque devient un
// monogramme gris, et n'est pas redemandé.
await p.evaluate(()=>document.querySelector('.mt-b-carte').scrollIntoView({block:'center'}));
await p.waitForFunction(()=>{const L=[...document.querySelectorAll('.mt-b-carte .mt-hm-t .mt-hm-lgo')];return L.length>4&&L.every(i=>i.complete&&i.classList.contains('ok'))},null,{timeout:6000}).catch(()=>{});
await p.clock.runFor(400);await p.waitForTimeout(100);
const lgLire=()=>p.evaluate(()=>{
  const T=[...document.querySelectorAll('.mt-b-carte .mt-hm-t')];
  const L=T.map(t=>{const i=t.querySelector('.mt-hm-lgo'),r=t.getBoundingClientRect(),o={s:t.dataset.s,m:Math.min(r.width,r.height),txt:!!t.querySelector('b')};if(!i)return o;
    const q=i.getBoundingClientRect(),g=getComputedStyle(i);return Object.assign(o,{d:Math.round(q.width),ok:i.classList.contains('ok'),mono:i.classList.contains('mono'),alt:i.getAttribute('alt'),src:i.getAttribute('src'),
      dans:q.left>=r.left-.5&&q.right<=r.right+.5&&q.top>=r.top-.5&&q.bottom<=r.bottom+.5,op:g.opacity,cote:!!i.closest('.mt-hm-l1'),bg:g.backgroundColor,rad:g.borderTopLeftRadius})});
  return {L,ko:Object.keys(MT.logosEntKo||{}),nv:((T.find(t=>t.dataset.s==='NVDA')||{}).innerText||'').replace(/\s+/g,' ')};
});
let lg=await lgLire();
const avecL=()=>lg.L.filter(x=>x.d),GROS=['NVDA','AAPL','GOOGL','MSFT','AMZN','META','AVGO','TSLA'],nL0=avecL().length;
ok(GROS.filter(s=>lg.L.find(x=>x.s===s&&x.d)).length>=(mobile?5:8)&&!lg.L.some(x=>x.s==='GOOG')&&avecL().every(x=>x.alt===''&&(/^\/api\/marche\?q=logo&s=[A-Z0-9.\-]+&v=1$/.test(x.src)||/^data:image\/svg\+xml,/.test(x.src))),
  'les logos des entreprises dans la carte : '+nL0+' cases, dont les plus grosses ('+GROS.map(s=>s+(lg.L.find(x=>x.s===s&&x.d)?' ✓':' ·')).join(', ')+' ; Alphabet en GOOGL), servis par Minotor (api/marche q=logo), alt=""');
ok(avecL().every(x=>x.ok&&x.op==='1'&&x.dans&&x.d>=14&&x.d<=40&&x.bg==='rgb(255, 255, 255)'&&x.rad==='50%'),'chaque logo est chargé, dans une pastille ronde blanche de 14 à 40 px, dans le rectangle de sa case'
  +(avecL().every(x=>x.ok&&x.op==='1'&&x.dans&&x.d>=14&&x.d<=40)?'':' — '+JSON.stringify(avecL().filter(x=>!(x.ok&&x.op==='1'&&x.dans&&x.d>=14&&x.d<=40)).slice(0,3))));
const lgSeuls=avecL().filter(x=>!x.txt);
ok(lgSeuls.length>=(mobile?3:5)&&lgSeuls.every(x=>x.m>=20)&&!lg.L.some(x=>x.d&&!x.txt&&x.m<20)&&avecL().some(x=>x.txt&&!x.cote)&&lg.nv==='NVDA −1,29%',
  'au-dessus du symbole dans une grande case, seul dans une petite ('+lgSeuls.length+' cases de 20 px au moins), aucun sous 20 px ; le texte des cases ne change pas (« '+lg.nv+' »)');
const spx=lg.L.find(x=>x.s==='SPCX'),sp1=logosDem.SPCX||0;
await p.evaluate(()=>mtCarteDessiner(MT.carteZ,true));await p.waitForTimeout(200);
lg=await lgLire();const spx2=lg.L.find(x=>x.s==='SPCX');
ok(spx&&spx.d&&spx.mono&&spx.ok&&sp1===1&&lg.ko.includes('SPCX')&&spx2&&spx2.mono&&/^data:image\/svg\+xml,/.test(spx2.src)&&(logosDem.SPCX||0)===1,
  'SPCX, sans logo : le monogramme gris (l’initiale) ; un redessin de la carte ne le redemande pas ('+(logosDem.SPCX||0)+' demande)'+(spx&&spx.mono?'':' — '+JSON.stringify(spx)));
// Le survol d'une case : la case cerclée de blanc, son secteur d'un anneau ; la bulle de verre du bas dit le nom, la variation, le prix
// et la capitalisation.
const hmCase=s=>p.evaluate(s=>{const e=document.querySelector('.mt-b-carte .mt-hm-t[data-s="'+s+'"]');if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+Math.min(r.height/3,24)}},s);
let hc=await hmCase('NVDA');await p.mouse.move(hc.x,hc.y);await p.waitForTimeout(150);
await p.waitForFunction(()=>{const b=document.querySelector('.mt-b-carte .mt-hm-b');return b&&b.classList.contains('on')&&getComputedStyle(document.querySelector('.mt-b-carte .mt-hm-zm')).opacity==='1'},null,{timeout:2500}).catch(()=>{});
const hmBulle=()=>p.evaluate(()=>{const b=document.querySelector('.mt-b-carte .mt-hm-b'),Z=b.closest('.mt-hm').getBoundingClientRect(),r=b.getBoundingClientRect(),s=document.querySelector('.mt-b-carte .mt-hm-s[data-k="et"]');
  return {on:b.classList.contains('on'),lgo:!!b.querySelector('.mt-hm-bt>.mt-hm-lgo'),txt:b.innerText.replace(/\s+/g,' ').trim(),dedans:r.left>=Z.left-.5&&r.right<=Z.right+.5&&r.bottom<=Z.bottom+.5&&r.top>=Z.top-.5,anneau:s?getComputedStyle(s).outlineStyle+' '+getComputedStyle(s).outlineWidth:'',bf:getComputedStyle(b).backdropFilter,vc:(b.querySelector('.mt-hm-bi b.lb')||{}).className||'',
    zm:getComputedStyle(document.querySelector('.mt-b-carte .mt-hm-zm')).opacity}});
let hb=await hmBulle();
await p.locator('.mt-b-carte').screenshot({path:S+'shots/mt_carte_'+W+'.png'});
const NV=ndx.rows.find(x=>x.s==='NVDA'),hbAtt='NVDA '+NV.n+' Variation −1,29% Prix 226,32 $ Capitalisation '+Math.round(NV.cap/1e9).toLocaleString('fr-FR').replace(/\s/g,' ')+' Md$';
ok(hb.on&&hb.lgo&&hb.txt===hbAtt&&hb.dedans&&/^solid /.test(hb.anneau)&&/blur/.test(hb.bf)&&hb.vc==='lb'&&hb.zm==='1',
  'au survol de Nvidia : son secteur cerclé, la bulle de verre du bas avec son logo « '+hb.txt+' » (la variation en rouge), dans la carte ; + / − / recadrer paraissent'+(hb.on&&hb.txt===hbAtt&&hb.dedans&&/^solid /.test(hb.anneau)&&hb.zm==='1'?'':' — '+JSON.stringify(hb)+' attendu « '+hbAtt+' »'));
// La légende : un clic masque les valeurs d'un cran (la carte se repave sans elles), un second les rend.
const nC2=HMV.filter(x=>hmCran(x.pct)===2).length;
await p.evaluate(()=>document.querySelector('.mt-b-carte .mt-hm-li[data-i="2"]').click());await p.waitForTimeout(150);
let hm2=await hmLire();
await p.evaluate(()=>document.querySelector('.mt-b-carte .mt-hm-li[data-i="2"]').click());await p.waitForTimeout(150);
let hm3=await hmLire();
ok(nC2>5&&hm2.n===100-nC2&&hm2.leg[2].on==='false'&&hm2.leg[2].c==='rgba(0, 0, 0, 0)'&&hm2.dedans&&hm2.aire>.6&&hm3.n===100&&hm3.leg[2].on==='true',
  'la légende masque un palier ('+nC2+' valeurs en moins, la carte se repave : '+hm2.n+' cases, '+Math.round(hm2.aire*100)+' %) et le rend');
// Un secteur en grand : « ‹ Tous » puis le secteur, sa largeur en tête, ses seules valeurs, le focus sur « Tous » ; Échap revient, le focus sur l'en-tête.
await p.evaluate(()=>document.querySelector('.mt-b-carte .mt-hm-h[data-k="et"]').click());await p.waitForTimeout(150);
let hz=await hmLire();
const lgS=(await lgLire()).L.filter(x=>x.d);
const ET=await p.evaluate(()=>MT_HM_VAL.et.split(' '));
ok(lgS.length>=4&&lgS.every(x=>ET.includes(x.s)),'le secteur ouvert garde les logos de ses cases ('+lgS.length+')');
ok(hz.fil==='Tous Technologie électronique'&&/^\d+ en hausse · \d+ en baisse$/.test(hz.larg)&&hz.larg!==hm.larg&&hz.n>=20&&hz.syms.every(s=>ET.includes(s))&&!hz.secteurs.length&&/mt-hm-tous/.test(hz.ae)&&hz.dedans&&hz.aire>.9,
  'un clic sur l’en-tête ouvre le secteur en grand (« '+hz.fil+' », '+hz.n+' valeurs, « '+hz.larg+' », le focus sur « Tous »)');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
hz=await hmLire();
ok(hz.fil===null&&hz.n===100&&/mt-hm-h\|et$/.test(hz.ae)&&await p.evaluate(()=>MT.ouvert),'Échap ramène à tous les secteurs (le focus revient à l’en-tête), la salle reste ouverte'+(hz.fil===null&&/mt-hm-h\|et$/.test(hz.ae)?'':' — '+JSON.stringify({fil:hz.fil,n:hz.n,ae:hz.ae})));
await p.keyboard.press('Tab');await p.keyboard.press('Enter');await p.waitForTimeout(150);
hz=await hmLire();const k2=hz.fil;
await p.evaluate(()=>{const b=document.querySelector('.mt-b-carte .mt-hm-tous');b.focus();b.click()});await p.waitForTimeout(150);
const hz2=await hmLire();
ok(/^Tous /.test(k2||'')&&hz2.fil===null&&hz2.n===100,'au clavier : Tab puis Entrée ouvre le secteur suivant (« '+k2+' ») ; « ‹ Tous » ramène à la carte entière');
// Une case cliquée ouvre son secteur ; + agrandit (la carte glisse sous la souris), recadrer revient ; ⌘ / Ctrl + molette agrandit.
hc=await hmCase('MSFT');await p.mouse.click(hc.x,hc.y);await p.waitForTimeout(150);
hz=await hmLire();
await p.evaluate(()=>mtHmOuvrir(null));await p.waitForTimeout(100);
ok(hz.fil==='Tous Services technologiques','un clic sur une case ouvre son secteur (« '+hz.fil+' »)');
hc=await hmCase('NVDA');await p.mouse.move(hc.x,hc.y);
await p.evaluate(()=>document.querySelector('.mt-b-carte .mt-hm-zb[data-mf="hm-zp"]').click());await p.waitForTimeout(150);
let hk=await hmLire();
const nLZ=(await lgLire()).L.filter(x=>x.d).length;
ok(nLZ>nL0,'agrandie ×1,5, la carte montre plus de logos ('+nL0+' → '+nLZ+')');
const zr=await p.evaluate(()=>{const r=document.querySelector('.mt-b-carte .mt-hm').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
await p.mouse.move(zr.x,zr.y);await p.mouse.down();await p.mouse.move(zr.x+60,zr.y+30,{steps:4});await p.mouse.move(zr.x-80,zr.y-40,{steps:6});await p.mouse.up();await p.waitForTimeout(100);
const hk2=await hmLire(),glisse=await p.evaluate(()=>!document.querySelector('.mt-b-carte .mt-carte').classList.contains('ouvert'));
await p.evaluate(()=>document.querySelector('.mt-b-carte .mt-hm-zb[data-mf="hm-zc"]').click());await p.waitForTimeout(150);
const hk3=await hmLire();
await p.mouse.move(zr.x,zr.y);await p.keyboard.down('Control');await p.mouse.wheel(0,-120);await p.keyboard.up('Control');await p.waitForTimeout(150);
const hk4=await hmLire();
await p.evaluate(()=>mtHmZoomer(0));await p.waitForTimeout(100);
ok(Math.abs(hk.sc.w-1.5*hk.zw)<2&&hk.nvda.fs>=hm.nvda.fs&&hk2.sc.tr!==hk.sc.tr&&glisse&&Math.abs(hk3.sc.w-hk3.zw)<1&&hk4.sc.w>hk4.zw*1.2,
  '+ agrandit la carte (×1,5 : '+Math.round(hk.sc.w)+' px pour '+Math.round(hk.zw)+'), elle glisse sous la souris ('+hk2.sc.tr+') sans ouvrir de secteur ; recadrer revient ; Ctrl + molette agrandit ('+Math.round(hk4.sc.w)+' px)');

// ── La Fed (méthode FedWatch) et les obligations US : deux blocs ──
const txLire=()=>p.evaluate(()=>{const b=document.getElementById('mt-b-fed'),o=document.getElementById('mt-b-oblig'),q=s=>(b.querySelector(s)||{}).textContent||'';return {pil:(document.querySelector('#mt-x-fed .mt-pil')||{}).textContent||'',
  act:q('.mt-fed-act b'),pro:q('.mt-fed-pro'),leg:[...b.querySelectorAll('.mt-fed-3l span')].map(s=>s.textContent),dist:[...b.querySelectorAll('.mt-fed-d li')].map(l=>l.textContent),
  traj:[...b.querySelectorAll('.mt-fed-t>div:not(.mt-fed-th)')].map(r=>r.textContent),pts:b.querySelectorAll('.mt-fed-tr .pt').length,src:q('.mt-fed-src'),
  obl:[...o.querySelectorAll('.mt-obl .mt-obl-r')].map(l=>l.querySelector('.mt-obl-n b').textContent+' '+l.querySelector('.mt-obl-v').textContent+' '+l.querySelector('.mt-obl-d').textContent),
  sp:o.querySelectorAll('.mt-obl-r svg.mt-obl-sp polyline').length,pentes:[...o.querySelectorAll('.mt-pe')].map(k=>k.textContent),inv:o.querySelectorAll('.mt-pe.inv').length,
  courbe:o.querySelectorAll('.mt-cb polyline').length,graphe:o.querySelectorAll('#mt-ob-g canvas').length,etat:(document.querySelector('#mt-x-oblig .mt-pil')||{}).textContent||'',
  vides:[...b.querySelectorAll('.mt-vide b'),...o.querySelectorAll('.mt-ob-a>.mt-vide b,.mt-b-c>.mt-vide b')].map(e=>e.textContent),
  bf:(mtTauxBrief(Date.now())||{h:''}).h.replace(/<[^>]+>/g,'')}});
await p.waitForFunction(()=>document.querySelectorAll('#mt-ob-g canvas').length>0&&document.querySelectorAll('#mt-b-oblig .mt-cb polyline').length===3,null,{timeout:8000}).catch(()=>{});
let tx=await txLire();
ok(/^Fed 28 oct\. · 1[34] j \d+ h$/.test(tx.pil)&&tx.act==='3,75 – 4,00 %'&&/Statu quo\s*80 %/.test(tx.pro)&&/hier 82 % \(−2 pts\)/.test(tx.pro)&&/décision à 19:00/.test(tx.pro),
  'la Fed : '+tx.pil+' · fourchette '+tx.act+' · '+tx.pro);
ok(tx.leg.join(' | ')==='Baisse 0 % | Statu quo 80 %−2 | Hausse 20 %+2'&&tx.dist.length===2&&/^3,75 – 4,00 %actuelle80 %−2 pts$/.test(tx.dist[0])&&/^4,00 – 4,25 %20 %\+2 pts$/.test(tx.dist[1]),
  'baisse / statu quo / hausse et la distribution par fourchette, avec hier : '+tx.leg.join(' · ')+' — '+tx.dist.join(' · '));
ok(tx.traj.length===8&&tx.pts===9&&/^28 oct\..*\+5 pb3,75 – 4,00 % · 80 %$/.test(tx.traj[0])&&/^9 déc\.\*.*\+27 pb4,00 – 4,25 % · 72 %$/.test(tx.traj[1]),'la trajectoire attendue, réunion par réunion : '+tx.traj.slice(0,3).join(' · ')+'…');
ok(/^Estimation Minotor d’après les contrats fed funds \(méthode FedWatch\)/.test(tx.src)&&/pas l’outil du CME/.test(tx.src),'dit clairement : « '+tx.src.slice(0,90)+'… »');
// Les obligations : MarketWatch (relevé du 9 octobre) pour 2, 10 et 30 ans ; le 3 mois et le 5 ans à la clôture du Trésor.
ok(tx.obl.join(' | ')==='3 mois 4,250 % ▲ +2 pb | 2 ans 4,797 % ▲ +2,9 pb | 5 ans 5,020 % ▲ +3 pb | 10 ans 5,237 % ▲ +0,4 pb | 30 ans 5,602 % ▼ −0,6 pb'&&tx.sp===3&&/^À \d\d:\d\d$/.test(tx.etat),
  'les obligations, un bloc à part : '+tx.obl.join(' · ')+', courbes du jour, l’heure des rendements (« '+tx.etat+' »)');
ok(tx.graphe>0&&tx.courbe===3,'les obligations : le graphique (bougies de 5 min, d’office) et la courbe des taux (trois dates)');
ok(tx.pentes.length===3&&/^Pente 2 – 10 anss’aplatit \(−2,5 pb\)\+44 pb$/.test(tx.pentes[0])&&/^Pente 10 – 30 anss’aplatit \(−1 pb\)\+36,5 pb$/.test(tx.pentes[1])&&!tx.inv,'les pentes : '+tx.pentes.join(' · '));
ok(/^Fed le 28 oct\. : statu quo 80 % · 10 ans 5,237 % \(\+0,4 pb\)$/.test(tx.bf),'le briefing peut citer la Fed et le 10 ans : « '+tx.bf+' »');
await p.evaluate(()=>{MT.oblig.d.taux['2'].p=5.4;MT.oblSig='';mtRendreBloc('oblig')});tx=await txLire();
ok(tx.inv===1&&/Pente 2 – 10 anscourbe inversée/.test(tx.pentes[0])&&/−16,3 pb/.test(tx.pentes[0])&&/courbe 2 – 10 ans inversée/.test(tx.bf),'courbe inversée : signalée ('+tx.pentes[0]+')');
await p.evaluate(()=>{MT.oblig.d.taux['2'].p=4.797;MT.oblSig='';mtRendreBloc('oblig')});
await p.evaluate(()=>document.querySelector('.mt-b-oblig').scrollIntoView({block:'start'}));await p.waitForTimeout(80);
await p.screenshot({path:S+'shots/mt_taux_haut_'+W+'.png'});
// Les sources en panne : jamais un bloc cassé.
tauxKO=true;await p.evaluate(async()=>{MT.fed.d=null;MT.oblig.d=null;await Promise.all([mtFed(),mtOblig()])});tx=await txLire();
ok(tx.vides.filter(v=>/Source indisponible/.test(v)).length===2&&!tx.pil&&!tx.obl.length,'la Fed et les rendements muets : chaque bloc le dit, sans se casser');
tauxKO=false;await p.evaluate(async()=>{await Promise.all([mtFed(),mtOblig()])});tx=await txLire();
ok(tx.obl.length===5&&tx.act==='3,75 – 4,00 %','les sources reviennent : les blocs aussi');
agendaKO=true;await p.evaluate(async()=>{MT.agenda.evts=null;MT.agenda.faibles=null;MT.agenda.sem=null;MT.cal.jour=null;await mtAgenda()});let kS=await cal();
ok(/Le calendrier complet ne répond pas/.test(kS.src)&&kS.lignes.some(l=>/^14:30 USD CPI m\/m/.test(l))&&kS.sel==='2026-10-14','calendrier complet muet : les grandes dates du calendrier Minotor prennent le relais ('+kS.lignes.join(' | ')+')');
agendaKO=false;await p.evaluate(async()=>{await mtAgenda()});kS=await cal();
ok(kS.lignes.length>=8&&!/ne répond pas/.test(kS.src)&&/^Calendrier Minotor/.test(kS.src),'le calendrier complet revient (« '+kS.src.slice(0,40)+'… »)');
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});

// ── Attraper, poser, redimensionner ──
// Les places visées (les blocs y glissent en 0,3 s) : left, top, largeur et hauteur écrites par mtDisposer.
const plan=()=>p.evaluate(()=>{const o={};document.querySelectorAll('#mt-plan>.mt-b').forEach(b=>{const s=b.style;
  o[b.dataset.b]={x:Math.round(parseFloat(s.left)),y:Math.round(parseFloat(s.top)),w:Math.round(parseFloat(s.width)),h:Math.round(s.height==='auto'?b.offsetHeight:parseFloat(s.height))}});return o});
// Amener un bloc à l'écran et donner la position de son titre.
const titre=b=>p.evaluate(b=>{const m=document.getElementById('mt'),e=document.querySelector('.mt-b-'+b);m.scrollTop=Math.max(0,parseFloat(e.style.top)-260);
  const r=e.querySelector('h3').getBoundingClientRect();return {x:r.left+20,y:r.top+8}},b);
const prefMur=()=>p.evaluate(()=>{const P=JSON.parse(localStorage.getItem('jd-mt')||'{}');const o={};((P.mur||{}).blocs||[]).forEach(b=>o[b.b]=b);return o});
const chevauche=L=>{const k=Object.keys(L);for(const a of k)for(const b of k)if(a<b){const A=L[a],B=L[b];if(A.x<B.x+B.w-1&&B.x<A.x+A.w-1&&A.y<B.y+B.h-1&&B.y<A.y+A.h-1)return a+'/'+b}return ''};
// Migration : une ancienne disposition en colonnes devient une grille.
const mig=await p.evaluate(()=>{const d=mtDispoPropre({cols:[['fil'],['chrono','comptes'],['briefing']],caches:['carte']},'mur');return {n:d.blocs.length,fil:d.blocs.find(b=>b.b==='fil'),br:d.blocs.find(b=>b.b==='briefing'),c:d.caches}});
ok(mig.n===12&&mig.fil.x===0&&mig.fil.w===4&&mig.br.x===8&&mig.c[0]==='carte','ancienne disposition en colonnes reprise dans la grille');
if(!mobile){
  const L0=await plan();
  ok(!chevauche(L0)&&L0.briefing.y<L0.chrono.y&&L0.briefing.w>L0.chrono.w*2.5&&L0.chrono.y===L0.comptes.y&&L0.chrono.x<L0.comptes.x&&L0.comptes.x<L0.fil.x,
    'départ : le briefing en bandeau, trois colonnes dessous, aucun bloc ne se chevauche'+(chevauche(L0)?' ('+chevauche(L0)+' '+JSON.stringify(L0)+')':''));
  // Glisser le fil (à droite) tout en haut à gauche, par son titre
  const t=await titre('fil');
  await p.mouse.move(t.x,t.y);await p.mouse.down();
  const yH=await p.evaluate(()=>document.getElementById('mt-plan').getBoundingClientRect().top+10);
  for(let i=1;i<=12;i++)await p.mouse.move(t.x-(t.x-90)*i/12,t.y-(t.y-yH)*i/12);
  const pendant=await p.evaluate(()=>{const om=getComputedStyle(document.getElementById('mt-ombre')),m=(om.borderTopColor.match(/-?[\d.]+/g)||[]).map(Number),cf=MT_BLOCS.fil.c;
    const rgb=/^color\(/.test(om.borderTopColor)?m.slice(0,3):m.slice(0,3).map(v=>v/255),C=[0,2,4].map(i=>parseInt(cf.slice(i+1,i+3),16)/255);
    return {glisse:document.getElementById('mt').classList.contains('glisse'),ombre:om.display,prise:document.querySelector('.mt-b-fil').classList.contains('prise'),
      c:om.getPropertyValue('--mt-c').trim(),ecart:Math.max(...C.map((v,i)=>Math.abs(v-rgb[i]))),bord:om.borderTopColor}});
  await p.screenshot({path:S+'shots/mt_glisse_'+W+'.png'});
  await p.mouse.up();await p.waitForTimeout(450);
  const L1=await plan(),P1=await prefMur();
  ok(pendant.glisse&&pendant.ombre==='block'&&pendant.prise,'pendant le geste : le bloc suit la souris, une ombre montre sa place');
  ok(pendant.c.toUpperCase()===cBloc.fil.toUpperCase()&&pendant.ecart<.02,'l’ombre de dépôt prend la couleur du bloc tenu (orange du fil : '+pendant.bord+')');
  ok(P1.fil.x===0&&P1.fil.y===0&&L1.fil.x===L0.chrono.x&&L1.chrono.y>L1.fil.y&&!chevauche(L1),'le fil posé en haut à gauche, le chrono descend dessous (gardé)'+(chevauche(L1)?' '+chevauche(L1):''));
  ok(await p.evaluate(()=>!document.getElementById('mt').classList.contains('glisse')),'lâché : plus d’ombre');
  // Le clic qui suit un glisser ne déclenche rien, le suivant oui
  await p.click('.mt-b-fil .mt-b-x button:has-text("Important")');await p.waitForTimeout(80);
  ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('jd-mt')).filtre==='important'),'les boutons du titre marchent toujours (filtre du fil)');
  await p.click('.mt-b-fil .mt-b-x button:has-text("Tout")');await p.waitForTimeout(80);
  // Redimensionner la discipline par son coin : plus large, moins haut
  // (Les blocs glissent 0,3 s vers leur place quand un voisin change de hauteur — le fil vient d'être refiltré : on attend qu'ils soient posés.)
  await p.waitForTimeout(450);
  await p.evaluate(()=>{const m=document.getElementById('mt'),e=document.querySelector('.mt-b-discipline');m.scrollTop=Math.max(0,parseFloat(e.style.top)+e.offsetHeight-500)});await p.waitForTimeout(120);
  const c=await p.evaluate(()=>{const r=document.querySelector('.mt-b-discipline .mt-rz.se').getBoundingClientRect();return {x:r.left+11,y:r.top+11}});
  const avant=(await plan()).discipline,Pav=await prefMur(),dr=Pav.discipline.x+Pav.discipline.w,
    // Ses voisins de droite, côte à côte avec elle (vue partagée) : ils cèdent la place au lieu de descendre.
    faces=Object.keys(Pav).filter(b=>b!=='discipline'&&Pav[b].x===dr&&Math.min(Pav[b].y+Pav[b].h,Pav.discipline.y+Pav.discipline.h)-Math.max(Pav[b].y,Pav.discipline.y)>2);
  await p.mouse.move(c.x,c.y);await p.mouse.down();for(let i=1;i<=8;i++)await p.mouse.move(c.x+260*i/8,c.y-200*i/8);await p.mouse.up();await p.waitForTimeout(450);
  // (Plus étroit, un voisin qui suit son contenu s'allonge : celui du dessous, dans sa colonne, se décale d'autant — il reste à côté.)
  const L2=await plan(),P2=await prefMur(),haut=faces.slice().sort((a,b)=>Pav[a].y-Pav[b].y)[0],
    cedent=faces.length>0&&faces.every(b=>P2[b].x===Pav[b].x+1&&P2[b].w===Pav[b].w-1&&P2[b].x>=P2.discipline.x+P2.discipline.w)&&P2[haut].y===Pav[haut].y;
  ok(P2.discipline.w===Pav.discipline.w+1&&cedent&&!P2.discipline.auto&&L2.discipline.w>avant.w+100&&L2.discipline.h<avant.h-150&&!chevauche(L2),
    'le coin redimensionne : '+avant.w+'×'+avant.h+' → '+L2.discipline.w+'×'+L2.discipline.h+' ('+P2.discipline.w+' colonnes) ; '+faces.join(' et ')+', côte à côte, cède'+(faces.length>1?'nt':'')+' une colonne et reste'+(faces.length>1?'nt':'')+' à côté d’elle, sans passer dessous (vue partagée)'
    +(cedent?'':' '+JSON.stringify(faces.map(b=>[b,Pav[b],P2[b]]))));
  ok(await p.evaluate(()=>{const c=document.querySelector('.mt-b-discipline>.mt-b-c');return getComputedStyle(c).overflowY==='auto'}),'un bloc plus petit que son contenu défile à l’intérieur');
  await p.screenshot({path:S+'shots/mt_taille_'+W+'.png'});
  // Double-clic sur le coin : la hauteur suit de nouveau le contenu
  await p.evaluate(()=>{const m=document.getElementById('mt'),e=document.querySelector('.mt-b-discipline');m.scrollTop=Math.max(0,parseFloat(e.style.top)+e.offsetHeight-500)});await p.dblclick('.mt-b-discipline .mt-rz.se');await p.waitForTimeout(400);
  ok((await prefMur()).discipline.auto===true&&await p.evaluate(()=>{const e=document.querySelector('.mt-b-discipline');return e.style.height==='auto'&&!e.classList.contains('fixe')}),'double-clic sur le coin : la hauteur suit de nouveau le contenu');
  // Au clavier : la poignée
  const k0=(await prefMur()).mouvement;
  // (Plus large, il gagne une colonne occupée plus haut par la discipline : il peut alors redescendre sous elle.)
  await p.focus('.mt-b-mouvement .mt-poignee');await p.keyboard.press('ArrowUp');await p.waitForTimeout(300);
  const k1=await prefMur();
  await p.keyboard.press('Shift+ArrowRight');await p.waitForTimeout(400);
  const k2=await prefMur(),kc=chevauche(await plan()),kok=k1.mouvement.y<k0.y&&k2.mouvement.w===k0.w+1&&!kc;
  ok(kok,'au clavier : ↑ monte le bloc, Maj + → l’élargit'+(kok?'':' ('+JSON.stringify({avant:k0,haut:k1.mouvement,large:k2.mouvement,chevauche:kc})+')'));
  // Échap pendant un geste : tout revient
  const L3=await plan();
  for(let k=0;k<3;k++){const t2=await titre('niveaux');await p.mouse.move(t2.x,t2.y);await p.mouse.down();
    if(await p.evaluate(()=>!!(MT.prise&&MT.prise.o.b==='niveaux'))){for(let i=1;i<=6;i++)await p.mouse.move(t2.x+500*i/6,t2.y+40*i/6);break}
    await p.mouse.up();await p.waitForTimeout(300);}
  // Chrome cale les mouvements de souris sur l'image suivante, pas les touches : sur une machine chargée,
  // Échap arrivait avant que le geste ait commencé (et fermait la salle). On attend que le geste soit pris.
  await p.waitForFunction(()=>window.MT&&MT.glisse,null,{timeout:3000}).catch(()=>{});
  await p.keyboard.press('Escape');await p.mouse.up();await p.waitForTimeout(450);
  const L4=await plan();
  ok(L4.niveaux.x===L3.niveaux.x&&L4.niveaux.y===L3.niveaux.y&&await p.evaluate(()=>document.getElementById('mt').classList.contains('on')),'Échap pendant un geste : le bloc revient, la salle reste ouverte');
  // Fermer et rouvrir : la disposition est gardée
  await p.evaluate(()=>{mtFermer();MT.pref=null});await p.clock.runFor(400);await p.evaluate(()=>mtOuvrir());await p.waitForTimeout(400);await p.clock.runFor(1500);
  const L5=await plan();
  ok(Math.abs(L5.fil.x-L4.fil.x)<2&&Math.abs(L5.fil.y-L4.fil.y)<2&&Math.abs(L5.mouvement.w-L4.mouvement.w)<2,'rouverte, la salle garde la disposition');
}
// ── Personnaliser ──
await p.click('.mt-act .mt-perso-b');await p.waitForTimeout(150);
const e0=await p.evaluate(()=>({ed:document.getElementById('mt').classList.contains('edition'),ebs:document.querySelectorAll('.mt-ebs').length,panneau:!document.getElementById('mt-edit').hidden,
  fl:document.querySelectorAll('.mt-eb[aria-label="Monter"]').length}));
ok(e0.ed&&e0.ebs===12&&e0.panneau&&(mobile?e0.fl===12:e0.fl===0),'Personnaliser : '+(mobile?'monter, descendre et masquer':'masquer')+' sur chaque bloc');
await p.click('.mt-b-briefing .mt-eb[aria-label="Masquer ce bloc"]');await p.waitForTimeout(100);
if(mobile){
  const o0=await p.evaluate(()=>[...document.querySelectorAll('#mt-plan>.mt-b')].sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top).map(b=>b.dataset.b));
  await p.click('.mt-b-'+o0[1]+' .mt-eb[aria-label="Monter"]');await p.waitForTimeout(150);
  const o1=await p.evaluate(()=>[...document.querySelectorAll('#mt-plan>.mt-b')].sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top).map(b=>b.dataset.b));
  ok(o1[0]===o0[1]&&o1[1]===o0[0],'sur mobile, « Monter » passe le bloc devant : '+o1.slice(0,3).join(', '));
}else{
  await p.click('#mt-edit .mt-sw:has-text("Verrouiller")');await p.waitForTimeout(80);
  const Lv=await plan(),t3=await titre('fil');
  await p.mouse.move(t3.x,t3.y);await p.mouse.down();for(let i=1;i<=6;i++)await p.mouse.move(t3.x+500*i/6,t3.y+300*i/6);await p.mouse.up();await p.waitForTimeout(350);
  const Lv2=await plan();
  ok(Lv2.fil.x===Lv.fil.x&&Lv2.fil.y===Lv.fil.y&&await p.evaluate(()=>JSON.parse(localStorage.getItem('jd-mt')).verrou===true),'disposition verrouillée : plus rien ne bouge');
  await p.click('#mt-edit .mt-sw:has-text("Verrouiller")');await p.waitForTimeout(80);
}
const e1=await p.evaluate(()=>{const P=JSON.parse(localStorage.getItem('jd-mt')),ch=document.querySelector('#mt-edit .mt-chip-b'),pt=ch&&ch.querySelector('.mt-pt');
  return {caches:P.mur.caches,br:!!document.querySelector('.mt-b-briefing'),chip:!!ch,c:ch&&getComputedStyle(ch).getPropertyValue('--mt-c').trim(),pt:pt&&getComputedStyle(pt).backgroundColor,
    eb:[...document.querySelectorAll('.mt-eb')].map(b=>Math.min(b.getBoundingClientRect().width,b.getBoundingClientRect().height))}});
ok(e1.caches.includes('briefing')&&!e1.br&&e1.chip,'masquer : le bloc quitte la grille et attend dans « Masqués » (gardé)');
ok(e1.c&&e1.c.toUpperCase()===cBloc.briefing.toUpperCase()&&/rgb\(220, 223, 229\)/.test(e1.pt),'dans « Masqués », la pastille du bloc a sa couleur ('+e1.pt+')');
if(mobile)ok(e1.eb.length&&Math.min(...e1.eb)>=40,'au doigt, les boutons Monter / Descendre / Masquer font au moins 40 px ('+Math.min(...e1.eb)+')');
await p.screenshot({path:S+'shots/mt_edition_'+W+'.png'});
await p.click('#mt-edit .mt-bt.or');await p.waitForTimeout(100);
const e2=await p.evaluate(()=>({n:document.querySelectorAll('.mt-b').length,br:!!document.querySelector('.mt-b-briefing')}));
ok(e2.n===11&&!e2.br,'Terminé : le bloc masqué reste caché');
await p.click('.mt-act .mt-perso-b');await p.click('#mt-edit .mt-bt:has-text("Rétablir")');await p.click('#mt-edit .mt-bt.or');await p.waitForTimeout(400);
const L6=await plan(),P6=await prefMur();
ok(Object.keys(L6).length===12&&P6.fil.x===8&&P6.chrono.x===0&&P6.briefing.w===12&&!chevauche(L6),'Rétablir : la disposition d’origine revient');

// ── Colonne ──
if(!mobile){
  await p.click('.mt-rail button:has-text("Colonne")');await p.waitForTimeout(400);
  const co=await p.evaluate(()=>{const g=document.getElementById('mt-plan').getBoundingClientRect(),B=[...document.querySelectorAll('#mt-plan>.mt-b')].map(b=>b.getBoundingClientRect());
    return {w:Math.round(g.width),n:B.length,memes:B.every(r=>Math.abs(r.left-B[0].left)<1&&Math.abs(r.width-B[0].width)<1),f:JSON.parse(localStorage.getItem('jd-mt')).format,
      e:getComputedStyle(document.querySelector('.mt-rz.e')).display}});
  ok(co.memes&&co.w<=560&&co.n===10&&co.f==='colonne'&&co.e==='none','format Colonne : une colonne de '+co.w+' px, '+co.n+' blocs, seule la hauteur se règle');
  // Le calendrier assez large pour les codes des pays : chacun se lit en entier à côté de son drapeau, « Monde » (le globe des
  // réunions du FMI, pays « All », ajoutées le temps de la vérification : le relevé de la semaine n'en a pas ce jour-là) compris.
  const cdC=await p.evaluate(()=>{const A=MT.agenda,F=A.faibles||[];
    A.faibles=F.concat([{id:'essai-fmi',ts:Date.parse('2026-10-14T13:00:00Z'),pays:'All',impact:'Low',titre:'IMF Meetings',prevu:'',prec:''}]);mtRendreBloc('chrono');
    const R=[...document.querySelectorAll('#mt-b-chrono .mt-cal li .mt-cal-d')].filter(d=>d.getClientRects().length).map(d=>{const c=d.querySelector('code');
      return {t:c.textContent,ok:c.getClientRects().length>0&&c.scrollWidth<=c.clientWidth,glo:!!d.querySelector('svg.mt-glo')}});
    A.faibles=F;mtRendreBloc('chrono');return R});
  ok(cdC.length>=5&&cdC.some(c=>c.t==='Monde'&&c.glo)&&cdC.every(c=>c.ok),'en Colonne, le code de chaque pays se lit en entier à côté de son drapeau, « Monde » compris à côté du globe ('
    +[...new Set(cdC.map(c=>c.t+(c.ok?'':' coupé')))].join(', ')+')');
  await p.screenshot({path:S+'shots/mt_colonne_'+W+'.png'});
  await p.click('.mt-rail button:has-text("Mur")');await p.waitForTimeout(250);
}

// ══════════ L'assistant, suite ══════════
// ── Le plan du jour : l'équation du risque, ouverte par-dessus la salle ──
await calmer();
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.click('.mt-pj .mt-bt.or');await p.clock.runFor(700);await p.waitForTimeout(200);
const eq1=await p.evaluate(()=>{const e=document.getElementById('eq');return {on:!!e&&e.classList.contains('on'),z:e?+getComputedStyle(e).zIndex:0,zm:+getComputedStyle(document.getElementById('mt')).zIndex,vue:MTA.eqVue}});
ok(eq1.on&&eq1.z>eq1.zm&&eq1.vue,'« Valider mon plan » ouvre Ma stratégie par-dessus la salle ('+eq1.z+' > '+eq1.zm+')');
await p.keyboard.press('Escape');await p.clock.runFor(1300);await p.waitForTimeout(150);
const eq2=await p.evaluate(()=>({eq:document.getElementById('eq').classList.contains('on'),mt:document.getElementById('mt').classList.contains('on'),vue:MTA.eqVue}));
ok(!eq2.eq&&eq2.mt&&!eq2.vue,'Échap ferme l’équation : retour dans la salle, qui relit le plan');
// Une équation posée ce matin (v3) : le feu, la taille, et compte par compte le clip, la branche à attendre (un conseil),
// l'amplitude, l'heure.
await p.evaluate(()=>{const d=getUserData(),k=todayISO();d.rituals=d.rituals||{};
  d.rituals[k]={v:3,posee:Date.parse('2026-10-14T06:12:00Z'),feu:'prudence',score:13,marche:'NQ',accs:['MT-ALPHA','MT-APEX'],eq:{heure:'Prime time · 15:30 → 17:30',branche:'Attends T2 → T3'},n:{},
    cpt:{'MT-ALPHA':{clipsize:{val:2,c:2},branche:{c:2},amplitude:{val:65,c:65}},'MT-APEX':{clipsize:{val:1,c:1},branche:{c:3},amplitude:{val:60,c:60}}}};
  ['briefing','comptes'].forEach(mtRendreBloc);document.getElementById('mt').scrollTop=0});
await p.clock.runFor(500);await p.waitForTimeout(100);
const pl=await p.evaluate(()=>({pj:document.querySelector('.mt-pj').textContent,cls:document.querySelector('.mt-pj').className,
  cpt:[...document.querySelectorAll('.mt-cpt')].map(a=>({n:a.querySelector('.mt-cpt-n b').textContent,p:(a.querySelector('.mt-cpt-plan')||{}).textContent||''}))}));
ok(/prudence/.test(pl.cls)&&/Prudence · Demi-taille/.test(pl.pj)&&/13\/20/.test(pl.pj)&&/validé à 08:12/.test(pl.pj)&&/clip 1 à 2 contrats/.test(pl.pj)&&/attends T2 → T3/.test(pl.pj)
  &&/amplitude ≥ 60 pts/.test(pl.pj)&&/Prime time · 15:30 → 17:30/.test(pl.pj),'le plan du jour dans le briefing : '+pl.pj);
const pa=pl.cpt.find(x=>/Alpha/.test(x.n)),pp=pl.cpt.find(x=>/Apex/.test(x.n)),pt=pl.cpt.find(x=>/TPT/.test(x.n));
ok(pa&&pp&&pt&&/Ton plan/.test(pa.p)&&/2 contrats max/.test(pa.p)&&/attends T2/.test(pa.p)&&/amplitude ≥ 65 pts/.test(pa.p)&&/1 contrat max/.test(pp.p)&&/attends T3/.test(pp.p)&&!pt.p,
  'compte par compte : '+(pa&&pa.p)+' | '+(pp&&pp.p)+' (TPT, hors de l’équation : rien)');
// La branche comme l'équation la dit : au-delà de T4, une journée au stop, et une fiche v2 (la branche choisie, le conseil s'il était plus tard).
const brs=await p.evaluate(()=>{const P={feu:'prudence'};return [mtPlanMots(P,{c:4,au:true}).join(' · '),mtPlanMots(P,{c:0}).join(' · '),
  mtPlanMots(P,{t:2,c:3}).join(' · '),mtPlanMots(P,{t:3,c:3}).join(' · '),mtPlanBrN({c:4,au:true}),mtPlanBrN({c:0})]});
ok(brs[0]==='attends T4 ou au-delà'&&brs[1]==='aucune entrée aujourd’hui'&&brs[2]==='branche T2 (conseil : attends T3)'&&brs[3]==='attends T3'&&brs[4]===5&&brs[5]===null,
  'la branche en mots : '+brs.slice(0,4).join(' | '));
// Un jour de stop, la branche choisie quand même dans l'équation (c = 0, man) ; la taille dans le contrat de ta stratégie.
const brStop=await p.evaluate(()=>{const d=getUserData(),P0=d.eqProfil,R=[mtPlanMots({feu:'stop'},{c:0,man:true,tm:2,clip:1,clipC:0}).join(' · '),mtPlanBrN({c:0,man:true,tm:3}),mtPlanMots({feu:'stop'},{c:0}).join(' · ')];
  d.eqProfil=Object.assign({v:1},P0||{},{contrat:'micro'});R.push(mtPlanMots({feu:'vert'},{c:2,clip:3,clipC:2}).join(' · '));if(P0)d.eqProfil=P0;else delete d.eqProfil;return R});
ok(brStop[0]==='journée au stop · 1 contrat max (conseil : aucune entrée) · attends T2 (ton choix · conseil : aucune entrée)'&&brStop[1]===3&&brStop[2]==='aucune entrée aujourd’hui'
  &&brStop[3]==='3 micros max (conseil 2) · attends T2','un jour de stop, la branche choisie dans l’équation : « '+brStop[0]+' » ; en micro : « '+brStop[3]+' »');
await p.screenshot({path:S+'shots/mt_plan_'+W+'.png'});

// ── La pause anti-revanche ──
await p.click('.mt-act .mt-pause-b');await p.clock.runFor(400);await p.waitForTimeout(100);
let pz=await p.evaluate(()=>{const e=document.getElementById('mt-pause');return {vu:!e.hidden,n:(document.getElementById('mtp-n')||{}).textContent,ph:(document.getElementById('mtp-souffle')||{}).dataset.ph,
  t:(document.getElementById('mtp-ph')||{}).textContent,r:[...e.querySelectorAll('.mtp-r li')].map(l=>l.textContent),inerte:document.getElementById('mt-grille').inert,
  focus:!!document.activeElement&&document.activeElement.classList.contains('mtp-scene')}});
ok(pz.vu&&/^0?[45]:\d\d$/.test(pz.n)&&pz.ph==='in'&&pz.t==='Inspire'&&pz.inerte&&pz.focus,'la pause : 5 min, la respiration commence (« '+pz.t+' »), la salle derrière est inerte');
ok(pz.r.some(r=>/Pas de revenge trading/.test(r))&&pz.r.some(r=>/Ton plan : Prudence · demi-taille/.test(r)),'tes règles contre la revanche et ton plan : '+pz.r.join(' | '));
await p.clock.runFor(5200);await p.waitForTimeout(100);
pz=await p.evaluate(()=>({ph:document.getElementById('mtp-souffle').dataset.ph,t:document.getElementById('mtp-ph').textContent}));
ok(pz.ph==='out'&&pz.t==='Expire','5 s plus tard : expire');
// Un titre rouge pendant la pause : il attend la fin de la pause.
let tn=await p.evaluate(()=>Date.now());titres.push([tn-1000,'Fed Chair Powell to deliver unscheduled remarks at 16:00']);maintenant=tn;
await p.evaluate(()=>mtFil());await p.waitForTimeout(300);await p.clock.runFor(300);
f=await flash();
ok(!f.vu&&f.file===1,'un titre rouge arrivé pendant la pause attend');
await p.clock.runFor(900);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_pause_'+W+'.png'});
await p.click('#mt-pause .mtp-a .mt-bt:has-text("Terminer la pause")');await p.clock.runFor(400);await p.waitForTimeout(100);
const pzq=await p.evaluate(()=>{const o=document.querySelector('.jda-ov');return o?o.textContent:''});
ok(/Reprendre déjà/.test(pzq),'la finir plus tôt demande confirmation (fenêtre de l’app)');
await p.click('.jda-ov .jda-non');await p.clock.runFor(400);await p.waitForTimeout(100);
ok(await p.evaluate(()=>MTA.pause.on&&!document.getElementById('mt-pause').hidden),'« Continuer ma pause » : elle continue');
await p.clock.runFor(5*60e3);await p.waitForTimeout(100);
pz=await p.evaluate(()=>({t:document.getElementById('mtp-t').textContent,b:(document.querySelector('#mt-pause .mtp-a .mt-bt.or')||{}).textContent||''}));
ok(pz.t==='Pause terminée.'&&/Reprendre/.test(pz.b),'au bout du compte : « Pause terminée. », « Reprendre »');
await p.click('#mt-pause .mtp-a .mt-bt.or');await p.clock.runFor(700);await p.waitForTimeout(100);
await p.clock.runFor(600);await p.waitForTimeout(100);
f=await flash();
ok(await p.evaluate(()=>!MTA.pause.on&&document.getElementById('mt-pause').hidden&&!document.getElementById('mt-grille').inert)&&f.vu&&/Powell/.test(f.t),'la pause finie, la salle revient et le titre qui attendait passe');
// « Comprendre » sur le titre en grand : il rejoint le fil et son explication s'ouvre (les titres en grand attendent qu'elle se ferme).
await p.click('#mt-flash .mtf-cpr');await p.clock.runFor(500);await p.waitForTimeout(100);
let fcx=await nxLire();f=await flash();
ok(fcx.vu&&/Powell/.test(fcx.titre+fcx.vo)&&fcx.thm==='La Fed'&&fcx.niv==='Urgent'&&!f.vu&&await p.evaluate(()=>{const t=(MT.fil.titres||[]).find(x=>/Powell/.test(x.t));return !!t&&!!MT.fil.flashes[t.id]}),
  '« Comprendre » sur un titre en grand : il rejoint le fil et son explication s’ouvre ('+fcx.niv+', '+fcx.thm+', '+fcx.v+')');
await p.keyboard.press('Escape');await p.clock.runFor(500);await p.waitForTimeout(100);
fcx=await nxLire();
ok(!fcx.vu&&await p.evaluate(()=>document.getElementById('mt').classList.contains('on')),'Échap ferme l’explication, la salle reste ouverte');
await calmer();

// ── Les jalons de la séance et la lumière du moment ──
await p.clock.pauseAt(Date.parse('2026-10-14T13:25:10Z'));await p.clock.runFor(1100);await p.waitForTimeout(100);
let jt=await p.evaluate(()=>MTA.journal.map(j=>j.titre));
ok(jt.includes('Wall Street ouvre à 15:30'),'jalon, 5 min avant : « Wall Street ouvre à 15:30 »');
await p.clock.pauseAt(Date.parse('2026-10-14T13:30:05Z'));await p.clock.runFor(1100);await p.waitForTimeout(100);
jt=await p.evaluate(()=>MTA.journal.map(j=>j.titre));
const mo=await p.evaluate(()=>({m:document.getElementById('mt').dataset.moment,mo:document.querySelector('.mt-mo').textContent,cs:document.querySelector('.mt-bf-cs').textContent,
  avant:[...document.querySelectorAll('#mt-plan>.mt-b.avant')].map(b=>b.dataset.b).sort().join(','),balai:document.getElementById('mt-balai').classList.contains('go')}));
ok(jt.includes('Wall Street ouvre'),'jalon, à l’heure : « Wall Street ouvre »');
ok(mo.m==='ouverture'&&mo.mo==='Ouverture'&&/range d’ouverture/.test(mo.cs)&&mo.avant==='mouvement,niveaux'&&mo.balai,'la salle change avec le moment : '+mo.mo+' (« '+mo.cs+' »), un trait de lumière, mis en avant : '+mo.avant);
await p.clock.runFor(900);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_ouverture_'+W+'.png'});

// ── Les cassures de niveaux (cours différés d'environ 10 min) ──
cotes.cotes.NQ=cote(31380,30976);
await p.evaluate(()=>mtCotes());await p.waitForTimeout(300);await p.clock.runFor(300);
const jn=await p.evaluate(()=>MTA.journal.filter(j=>/^NQ passe/.test(j.titre)).map(j=>j.titre+' — '+j.texte));
ok(jn.some(t=>/NQ passe au-dessus du plus haut de la veille/.test(t)&&/PDH 31,369\.75/.test(t)&&!/différé/i.test(t)),'une cassure de niveau, sans « différé » : '+jn.join(' | '));
cotes.cotes.NQ=cote(31000,30976);

// ── Le direct estimé (séance de Wall Street) : NQ, ES et Dow d'après leur indice, toutes les 5 s ──
const dirLire=()=>p.evaluate(()=>({pil:(document.querySelector('#mt-x-niveaux .mt-pil')||{}).textContent||'',pilMv:(document.querySelector('#mt-x-mouvement .mt-pil')||{}).textContent||'',
  prix:document.querySelector('.mt-niv li.prix b').textContent,lib:document.querySelector('.mt-niv li.prix span').textContent,src:document.querySelector('.mt-b-niveaux .mt-src').textContent,
  tk:[...document.querySelectorAll('#mt-tick .mt-tk-l:first-child .mt-tk')].map(e=>e.dataset.k+'='+e.querySelector('b').textContent+(e.classList.contains('est')?'*':'')).join(' '),
  dif:(document.querySelector('#mt-tick .mt-tk-dif')||{}).textContent||'',mvp:document.querySelector('.mt-mv p').textContent,rail:document.querySelector('#mt-tick .mt-tk-rail')}));
const dirPose=async(nq,es)=>{direct={NQ:{p:nq,est:true,fut:31000,pc:30976,idx:nq-215.5,base:215.5},ES:{p:es,est:true,fut:7828.5,pc:7817.25,idx:es-47.75,base:47.75},
  YM:{p:47135,est:true,fut:47120,pc:47010,idx:46890,base:245}};await p.evaluate(()=>mtDirect());await p.waitForTimeout(250)};
await p.evaluate(()=>{window._rail=document.querySelector('#mt-tick .mt-tk-rail')});
await dirPose(31012.25,7831.5);
const d1=await dirLire();
ok(d1.pil==='Estimé en direct'&&d1.prix==='31,012.25'&&d1.lib==='Cours estimé en direct'&&/Nasdaq 100/.test(d1.src),'niveaux : le NQ estimé en direct ('+d1.prix+', « '+d1.pil+' »), les niveaux toujours tirés du future différé');
ok(/NQ=≈ 31,012\.25\*/.test(d1.tk)&&/ES=≈ 7,831\.50\*/.test(d1.tk)&&/YM=≈ 47,135\*/.test(d1.tk)&&/CL=61\.20(?!\*)/.test(d1.tk)&&d1.dif==='Direct estimé',
  'bandeau : NQ, ES et Dow estimés (≈), les autres cours différés ; « '+d1.dif+' »');
ok(d1.pilMv==='Estimé en direct'&&/\+36\.25 pts/.test(d1.mvp),'mouvement attendu au prix estimé : '+d1.mvp);
const jn0=await p.evaluate(()=>MTA.journal.length);
await dirPose(30940,7820);
const d2=await p.evaluate(()=>({mem:document.querySelector('#mt-tick .mt-tk-rail')===window._rail,nq:document.querySelector('#mt-tick .mt-tk[data-k="NQ"] b').textContent,
  j:MTA.journal.slice(0,MTA.journal.length).filter(j=>/^NQ passe en dessous/.test(j.titre)).map(j=>j.titre+' — '+j.texte)}));
ok(d2.mem&&d2.nq==='≈ 30,940.00','toutes les 5 s, les cotes du bandeau changent à leur place (le défilement ne repart pas du début)');
ok(d2.j.some(t=>/plus bas de la nuit/.test(t)&&/estimé en direct/.test(t))&&!d2.j.some(t=>/différé/.test(t)&&/plus bas de la nuit/.test(t)),'une cassure sur le cours estimé, dite « estimé en direct » : '+d2.j.join(' | '));
// Le passage du différé à l'estimé n'est pas une cassure (le premier estimé a remplacé 31 000 sans alerte).
ok(!(await p.evaluate(()=>MTA.journal.some(j=>/^NQ passe/.test(j.titre)&&/31,012\.25/.test(j.texte)))),'passer du cours différé à l’estimé ne fait pas d’alerte');
await p.locator('.mt-b-niveaux').screenshot({path:S+'shots/mt_direct_'+W+'.png'}).catch(e=>console.log('capture : '+e.message.split('\n')[0]));
await p.locator('#mt-tick').screenshot({path:S+'shots/mt_direct_bandeau_'+W+'.png'}).catch(()=>{});
// Un estimé de plus de 30 s ne sert plus : le cours différé revient, dit comme tel.
await p.evaluate(()=>{MT.direct.t=Date.now()-60000;mtDirectMaj()});await p.waitForTimeout(150);
const d3=await dirLire();
ok(d3.pil===''&&d3.prix==='31,000.00'&&d3.dif===''&&!/\*/.test(d3.tk),'estimé trop vieux (source muette) : retour au dernier cours, sans rien dire (« '+d3.pil+' »)');
direct=null;await p.evaluate(()=>{MT.direct.d=null;mtDirectMaj()});

// ── L'heure de flat : 15, 5 et 1 min avant ──
await calmer();
const fj=[];
for(const iso of ['2026-10-14T20:05:10Z','2026-10-14T20:15:10Z','2026-10-14T20:19:10Z']){
  await p.clock.pauseAt(Date.parse(iso));await p.clock.runFor(1100);await p.waitForTimeout(100);
  fj.push(await p.evaluate(()=>{const j=MTA.journal.find(x=>/flat/i.test(x.titre));return j?{t:j.titre,x:j.texte,ton:j.ton}:null}));
}
ok(fj[0]&&/^Flat à 22:20 · dans 15 min$/.test(fj[0].t)&&/Alpha Zero 50K : la firme veut que tu sois à plat à 22:20/.test(fj[0].x)&&!fj[0].ton,'15 min avant le flat d’Alpha : '+(fj[0]&&fj[0].t+' — '+fj[0].x));
ok(fj[1]&&/^Flat à 22:20 · dans 5 min$/.test(fj[1].t)&&fj[1].ton==='ambre','5 min avant : en ambre');
ok(fj[2]&&/^Mets-toi à plat · flat à 22:20$/.test(fj[2].t)&&fj[2].ton==='rouge','1 min avant : en rouge, « Mets-toi à plat »');
const blf=await p.evaluate(()=>{const b=[...document.querySelectorAll('#mt-bulles .mt-bl.rouge')].find(x=>/Mets-toi à plat/.test(x.textContent));return b?(b.querySelector('[data-mt-chrono]')||{}).textContent||'':null});
ok(blf&&/^00:[45]\d$/.test(blf),'la bulle rouge compte jusqu’au flat ('+blf+')');
await p.clock.runFor(800);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_flat_'+W+'.png'});
// Le soir, la prochaine annonce forte est demain : la carte du chrono se fait petite, le calendrier passe devant.
const chr=await p.evaluate(()=>{const c=document.querySelector('#mt-b-chrono .mt-ch');return {red:c.classList.contains('reduit'),grand:!!c.querySelector('.mt-ch-n'),
  n:(c.querySelector('.mt-ch-c span')||{}).textContent||'',q:(c.querySelector('.mt-ch-q')||{}).textContent||'',t:c.querySelector('.mt-ch-m')?c.querySelector('.mt-ch-m').getAttribute('data-tip'):'',h:Math.round(c.getBoundingClientRect().height)}});
ok(chr.red&&!chr.grand&&/^16:1\d:\d\d$/.test(chr.n)&&chr.q==='Demain à 14:30'&&/^Demain, jeudi 15 oct\. à 14:30/.test(chr.t)&&chr.h<=(mobile?100:80),'le soir, l’annonce de demain : la carte du chrono en petit ('+chr.h+' px, « '+chr.q+' », '+chr.n+')');

// ── Le journal du jour ──
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.click('#mt-x-briefing .mt-jr-b');await p.clock.runFor(500);await p.waitForTimeout(100);
const jr=await p.evaluate(()=>({n:document.querySelectorAll('#mt-jr li').length,t:[...document.querySelectorAll('#mt-jr li b')].map(b=>b.textContent),pil:document.querySelector('#mt-x-briefing .mt-jr-b').getAttribute('aria-expanded')}));
ok(jr.n>=9&&jr.pil==='true'&&['CPI et 2 autres à 14:30','À plat maintenant · Alpha Zero 50K','Pause de 5 min','Wall Street ouvre à 15:30','Wall Street ouvre','Flat à 22:20 · dans 15 min','Mets-toi à plat · flat à 22:20'].every(x=>jr.t.includes(x))
  &&jr.t.some(x=>/^NQ passe au-dessus/.test(x)),'le journal du jour : '+jr.n+' alertes ('+jr.t.slice(0,5).join(' · ')+'…)');
await p.screenshot({path:S+'shots/mt_journal_'+W+'.png'});
await p.click('#mt-jr li button >> nth=0');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!!document.querySelector('#mt-plan>.mt-b.mt-eclaire')),'une alerte du journal mène à son bloc');
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.keyboard.press('Escape');await p.waitForTimeout(100);
ok(await p.evaluate(()=>!MTA.jrOuv&&document.getElementById('mt').classList.contains('on')),'Échap replie le journal, la salle reste ouverte');

// ── Fermer à la main : le compte à rebours ne revient pas ──
await calmer();
await p.clock.pauseAt(Date.parse('2026-10-15T12:29:40Z'));await p.clock.runFor(1100);await p.waitForTimeout(100);
k=await cine();
ok(k.vu&&/PPI m\/m/.test(k.nom),'le lendemain, 20 s avant le PPI : le compte à rebours ('+k.n+' s)');
ok(await p.evaluate(()=>{const c=document.querySelector('#mt-b-chrono .mt-ch');return !!c&&!c.classList.contains('reduit')&&!!c.querySelector('.mt-ch-n')}),'le jour même, la grande carte du chrono est revenue');
await p.keyboard.press('Escape');await p.clock.runFor(1000);await p.waitForTimeout(100);
k=await cine();
ok(!k.vu&&!k.inerte&&(await p.evaluate(()=>Object.values(MTA.faits))).includes('echap'),'Échap le ferme, la salle répond');
await p.clock.runFor(4000);
k=await cine();
ok(!k.vu,'fermé à la main, il ne revient pas pour cette annonce');

// ── Personnaliser : essayer, régler ──
await calmer();
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.click('.mt-act .mt-perso-b');await p.waitForTimeout(150);
const as0=await p.evaluate(()=>({n:document.querySelectorAll('#mt-edit .mt-as').length,sw:[...document.querySelectorAll('#mt-edit .mt-as .mt-sw')].map(s=>s.getAttribute('aria-checked')),
  rails:[...document.querySelectorAll('#mt-edit .mt-as [role="radiogroup"]')].map(r=>r.getAttribute('aria-label')+'='+(r.querySelector('[aria-checked="true"]')||{}).textContent)}));
ok(as0.n===7&&as0.sw.length===5&&as0.sw.every(x=>x==='true')&&as0.rails.join('|')==='Délai avant l’annonce=30 s|Durée d’affichage=8 s|Durée de la pause=5 min','Personnaliser → Ton assistant : '+as0.rails.join(' · '));
await p.screenshot({path:S+'shots/mt_assistant_'+W+'.png'});
await p.click('#mt-edit .mt-as-b .mt-bt:has-text("Le compte à rebours")');await p.clock.runFor(1000);await p.waitForTimeout(100);
k=await cine();
ok(k.vu&&k.essai&&+k.n<=10&&+k.n>=8,'« Essayer » : un compte à rebours de 10 s marqué « Essai » ('+k.n+')');
await p.mouse.click(Math.round(W/2),H-12);await p.clock.runFor(1000);await p.waitForTimeout(100);
k=await cine();
ok(!k.vu,'un clic le ferme');
await p.click('#mt-edit .mt-as-b .mt-bt:has-text("Un titre urgent")');await p.clock.runFor(600);await p.waitForTimeout(100);
f=await flash();
ok(f.vu&&f.lbl==='Essai'&&!f.cpr&&!f.pil,'« Essayer » : un titre en grand marqué « Essai » (sans verdict ni « Comprendre » : il n’est pas réel)');
await p.click('#mt-flash .mtf-p .mtf-t');await p.clock.runFor(900);await p.waitForTimeout(100);
f=await flash();
ok(!f.vu,'un clic le ferme');
// « Comprendre ce chiffre » : le chiffre tombé en grand mène à son explication (un essai : CPI 0.4% pour 0.3% attendu).
await p.evaluate(()=>mtEssaiCine());await p.clock.runFor(10600);await p.clock.runFor(3200);await p.waitForTimeout(150);
k=await cine();
ok(k.vu&&k.etat==='chiffre'&&/^Pour le Nasdaq\s*Plutôt défavorable$/.test(k.nqv)&&k.cpr,'l’essai du compte à rebours : le chiffre tombé, son verdict pour le Nasdaq et « Comprendre ce chiffre »');
await p.click('#mt-cine .mtc-cpr');await p.clock.runFor(1200);await p.waitForTimeout(150);
k=await cine();let nxc=await nxLire();
ok(!k.vu&&nxc.vu&&/^Inflation \(CPI\) : 0,4 % sur un mois, au-dessus des attentes \(0,3 %\)$/.test(String(nxc.titre||'').replace(/[\u00a0\u202f]/g,' '))&&nbsp(nxc.ch[0])==='Réel0,4 %'&&nxc.v==='Plutôt défavorable'&&nxc.mc.join(' › ')==='Inflation › Fed plus ferme › Rendements › Nasdaq'&&!(nxc.nu||[]).some(t=>/trimestre suivant/.test(t))&&nxc.focus&&!nxc.pos,'« Comprendre ce chiffre » : la salle revient et l’explication du chiffre s’ouvre ('+nxc.v+', « '+nxc.mc.join(' › ')+' », jamais lu comme des résultats d’entreprise)');
await p.screenshot({path:S+'shots/mt_news_cine_'+W+'.png'});
await p.keyboard.press('Escape');await p.clock.runFor(500);await p.waitForTimeout(100);
ok(!(await nxLire()).vu&&await p.evaluate(()=>document.getElementById('mt').classList.contains('on')),'Échap la ferme, la salle reste ouverte');
await p.click('#mt-edit .mt-sw:has-text("Compte à rebours plein écran")');
await p.click('#mt-edit [role="radiogroup"][aria-label="Délai avant l’annonce"] button:has-text("45 s")');
const rg=await p.evaluate(()=>JSON.parse(localStorage.getItem('jd-mt')).as);
ok(rg.cine===false&&rg.delai===45,'les réglages de l’assistant sont gardés (compte à rebours coupé, délai 45 s)');
await p.click('#mt-edit .mt-sw:has-text("Compte à rebours plein écran")');
await p.click('#mt-edit [role="radiogroup"][aria-label="Délai avant l’annonce"] button:has-text("30 s")');
// Mouvement réduit : le compte à rebours garde ses informations, sans animation, et se ferme sur-le-champ.
const rm=await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');mtEssaiCine();const e=document.getElementById('mt-cine');
  return {entre:e.classList.contains('entre'),anim:getComputedStyle(e.querySelector('.mtc-voile')).animationName,balai:getComputedStyle(e.querySelector('.mtc-balai')).display,
    n:document.getElementById('mtc-n').textContent,nom:e.querySelector('.mtc-nom').textContent}});
await p.keyboard.press('Escape');
const rm2=await p.evaluate(()=>{const o={vu:!document.getElementById('mt-cine').hidden};document.documentElement.classList.remove('v2-calme');return o});
ok(!rm.entre&&rm.anim==='none'&&rm.balai==='none'&&rm.n==='10'&&/CPI m\/m/.test(rm.nom)&&!rm2.vu,'mouvement réduit : le compte à rebours garde ses informations, sans animation, et se ferme sur-le-champ');
await p.click('#mt-edit .mt-bt.or');await p.waitForTimeout(150);

// ── Rien ne déborde, plaques ouvertes (compte à rebours, titre, pause, bulles) ; au doigt, des cibles de 40 px ──
const horsEcran=()=>p.evaluate(()=>{const vw=innerWidth,out=[],st=document.createElement('style');
  st.textContent='#mt *,#mt *::before,#mt *::after{animation:none!important;transition:none!important}';document.head.appendChild(st);document.body.offsetWidth;
  document.querySelectorAll('#mt-cine *,#mt-flash *,#mt-pause *,#mt-bulles *').forEach(e=>{if(e.closest('svg,[aria-hidden="true"]'))return;const r=e.getBoundingClientRect();if(!r.width||!r.height)return;
    if(r.right>vw+1||r.left<-1)out.push((typeof e.className==='string'&&e.className||e.tagName)+' ['+Math.round(r.left)+'→'+Math.round(r.right)+']')});
  st.remove();const m=document.getElementById('mt');return {out:[...new Set(out)].slice(0,6),hx:m.scrollWidth>m.clientWidth+1}});
const petites=sel=>p.evaluate(sel=>{const st=document.createElement('style');st.textContent='#mt *,#mt *::before,#mt *::after{animation:none!important;transition:none!important}';document.head.appendChild(st);document.body.offsetWidth;
  const o=[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return {c:e.className,w:Math.round(r.width),h:Math.round(r.height)}}).filter(x=>x.w<40||x.h<40);st.remove();return o},sel);
await p.evaluate(()=>mtEssaiCine());await p.clock.runFor(1500);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_cine_essai_'+W+'.png'});
let hd=await horsEcran(),pc=mobile?await petites('#mt-cine .mtc-x'):[];
await p.keyboard.press('Escape');await p.clock.runFor(1000);
ok(!hd.out.length&&!hd.hx&&!pc.length,'le compte à rebours tient dans l’écran'+(hd.out.length?' : '+hd.out.join(', '):'')+(pc.length?' · cibles : '+JSON.stringify(pc):''));
await p.evaluate(()=>mtEssaiFlash());await p.clock.runFor(1200);await p.waitForTimeout(100);
hd=await horsEcran();pc=mobile?await petites('#mt-flash .mtf-x'):[];
await p.keyboard.press('Escape');await p.clock.runFor(900);
ok(!hd.out.length&&!hd.hx&&!pc.length,'le titre en grand tient dans l’écran'+(hd.out.length?' : '+hd.out.join(', '):'')+(pc.length?' · cibles : '+JSON.stringify(pc):''));
await p.click('.mt-act .mt-pause-b');await p.clock.runFor(1200);await p.waitForTimeout(100);
hd=await horsEcran();pc=mobile?await petites('#mt-pause .mtp-a .mt-bt'):[];
await p.evaluate(()=>mtPauseFermer(true));await p.clock.runFor(700);
ok(!hd.out.length&&!hd.hx&&!pc.length,'la pause tient dans l’écran'+(hd.out.length?' : '+hd.out.join(', '):'')+(pc.length?' · cibles : '+JSON.stringify(pc):''));
await p.evaluate(()=>['un','deux','trois'].forEach((x,i)=>mtAlerter({cle:'essai-bulle-'+x,b:['chrono','comptes','niveaux'][i],ton:['','ambre','rouge'][i],titre:'Une alerte '+x,texte:'Une phrase d’explication assez longue pour passer sur deux lignes dans la bulle.'})));
await p.clock.runFor(1200);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_bulles_'+W+'.png'});
hd=await horsEcran();pc=mobile?await petites('#mt-bulles .mt-bl-x,#mt-bulles .mt-bl-c'):[];
const nbl=(await bulles()).length;
ok(!hd.out.length&&!hd.hx&&!pc.length&&nbl===(W<=520?1:W<=860?2:3),'les bulles tiennent dans l’écran ('+nbl+' à la fois)'+(hd.out.length?' : '+hd.out.join(', '):'')+(pc.length?' · cibles : '+JSON.stringify(pc):''));
await calmer();
// La fin d'origine laisse de nouveau le temps s'écouler.
await p.clock.resume();

// ── Rien ne déborde, aucun texte coupé n'importe comment ──
const deb=await p.evaluate(()=>{const m=document.getElementById('mt'),out=[];
  m.querySelectorAll('.mt-b *').forEach(e=>{const r=e.getBoundingClientRect(),b=e.closest('.mt-b').getBoundingClientRect();if(r.width&&(r.right>b.right+1||r.left<b.left-1)&&!e.closest('.mt-fil,.mt-tk-rail,.mt-cal-rail,.mt-carte'))out.push(e.className||e.tagName)});
  return {out:[...new Set(out)].slice(0,8),hx:m.scrollWidth>m.clientWidth+1}});
ok(!deb.out.length&&!deb.hx,'rien ne déborde des blocs'+(deb.out.length?' : '+deb.out.join(', '):''));
const debB=await p.evaluate(()=>{const pl=document.getElementById('mt-plan').getBoundingClientRect();return [...document.querySelectorAll('#mt-plan>.mt-b')].filter(b=>{const r=b.getBoundingClientRect();return r.left<pl.left-1||r.right>pl.right+1||r.right>innerWidth}).map(b=>b.dataset.b)});
ok(!debB.length,'aucun bloc ne sort de la grille ni de l’écran'+(debB.length?' : '+debB.join(', '):''));
if(mobile){
  const cib=await p.evaluate(()=>[...document.querySelectorAll('#mt .mt-bt,#mt .mt-pil.bt,#mt .mt-rail.petit button,#mt .mt-it,#mt .mt-bf-l,#mt .mt-b-x .mt-lien,#mt .mt-jr li>button,#mt .mt-sw,#mt .mt-cj-d,#mt .mt-cj-fl,#mt .mt-cal-chip,#mt .mt-gr-h,#mt .mt-gr-tout')].filter(e=>e.getClientRects().length)
    .map(e=>({c:e.className.split(' ').slice(0,2).join('.'),h:Math.round(e.getBoundingClientRect().height),w:Math.round(e.getBoundingClientRect().width)})).filter(x=>x.h<40||x.w<40));
  ok(!cib.length,'au doigt, toutes les cibles font au moins 40 px'+(cib.length?' : '+cib.slice(0,6).map(x=>x.c+' '+x.w+'×'+x.h).join(', '):''));
}
// Mouvement réduit : la ligne du briefing mène au bloc sans glisser, l'éclat reste fixe.
const calme=await p.evaluate(async()=>{document.documentElement.classList.add('v2-calme');mtRendreBloc('briefing');document.getElementById('mt').scrollTop=0;
  const l=document.querySelector('button.mt-bf-l');if(!l)return null;const b=l.dataset.vers;l.click();await new Promise(r=>setTimeout(r,60));
  const l2=document.querySelector('button.mt-bf-l[data-vers="'+b+'"]')||l;
  const e=document.getElementById('mt-b-'+b),a=getComputedStyle(e,'::after'),o={b,ecl:e.classList.contains('mt-eclaire'),op:a.opacity,anim:a.animationName,tr:getComputedStyle(l2).transitionDuration};
  document.documentElement.classList.remove('v2-calme');return o});
ok(calme&&calme.ecl&&calme.op==='1'&&calme.anim==='none'&&/^0s/.test(calme.tr),'mouvement réduit : le bloc visé s’allume sans animation ('+JSON.stringify(calme)+')');

// Captures de chaque bloc et de toute la salle (hauteur dépliée)
for(const b of ['briefing','chrono','comptes','discipline','fil','niveaux','mouvement','fed','oblig','lourds','carte']){
  await p.evaluate(b=>document.querySelector('.mt-b-'+b).scrollIntoView({block:'start'}),b);await p.waitForTimeout(60);
  const r=await p.evaluate(b=>{const e=document.querySelector('.mt-b-'+b).getBoundingClientRect();return {x:e.x,y:Math.max(0,e.y),width:e.width,height:Math.min(e.height,innerHeight-Math.max(0,e.y))}},b);
  if(r.height>20)await p.screenshot({path:S+'shots/mt_'+b+'_'+W+'.png',clip:r});
}
await p.evaluate(()=>document.getElementById('mt').scrollTop=0);

// Rien de natif : ni title (les bulles sont maison), ni menu déroulant, ni case à cocher du navigateur (les rangées Pays et Impact du
// calendrier en vue, avec tous les pays, groupes dépliés).
await p.evaluate(()=>{mtPref().cal.dev=null;mtRendreBloc('chrono')});
const nat=await p.evaluate(()=>({titres:document.querySelectorAll('#mt [title]').length,selects:document.querySelectorAll('#mt select,#mt input[type="checkbox"],#mt input[type="radio"]').length,
  rangees:document.querySelectorAll('#mt-b-chrono .mt-cal-chip').length}));
await p.evaluate(()=>{mtPref().cal.dev=['USD'];mtRendreBloc('chrono')});
// ── Une fenêtre de l'app par-dessus : Échap la ferme elle, pas la salle ──
await p.evaluate(()=>{window.__r=jdConfirmer({titre:'Une question',texte:'Par-dessus le Mode Trading.'})});await p.clock.runFor(300);await p.waitForTimeout(100);
const dz=await p.evaluate(()=>{const o=document.querySelector('.jda-ov');return o&&+getComputedStyle(o).zIndex>+getComputedStyle(document.getElementById('mt')).zIndex});
await p.keyboard.press('Escape');await p.clock.runFor(400);await p.waitForTimeout(100);
const dz2=await p.evaluate(()=>({mt:document.getElementById('mt').classList.contains('on'),jda:!!document.querySelector('.jda-ov')}));
ok(dz&&dz2.mt&&!dz2.jda,'une fenêtre de l’app passe au-dessus, Échap la ferme sans quitter la salle');
// ── Échap ferme, le titre revient ──
await p.keyboard.press('Escape');await p.clock.runFor(400);await p.waitForTimeout(100);
const fe=await p.evaluate(()=>({on:document.getElementById('mt').classList.contains('on'),titre:document.title,cls:document.documentElement.className,scroll:getComputedStyle(document.body).overflow}));
ok(!fe.on&&!/⏱/.test(fe.titre)&&!/mt-/.test(fe.cls),'Échap ferme la salle, le titre revient');

// ── En production (sans essai), pas de bouton ──
const prod=await p.evaluate(()=>{const b=document.getElementById('mt-lance');return {vu:!b.hidden&&b.getClientRects().length>0,txt:b.textContent.trim()}});
ok(prod.vu&&prod.txt==='Mode Trading','le bouton est visible pour tous, sans sous-titre : « '+prod.txt+' »');

// ── Le menu : « Mode Trading » à la place de « Macroéconomie » ──
const menu=await p.evaluate(()=>{const n=document.querySelector('.nav-item[data-view="trading"]');
  return {txt:n?n.textContent.trim():'',ico:!!(n&&n.querySelector('svg')),macro:[...document.querySelectorAll('.nav-item')].some(x=>/Macro/.test(x.textContent))}});
ok(menu.txt==='Mode Trading'&&menu.ico&&!menu.macro,'le menu propose « Mode Trading » (icône écran), plus « Macroéconomie »');
if(W<860){await p.evaluate(()=>toggleSidebar());await p.waitForTimeout(400)}
await p.evaluate(()=>document.querySelector('.nav-item[data-view="trading"]').scrollIntoView({block:'center'}));
await p.click('.nav-item[data-view="trading"]');await p.waitForTimeout(400);await p.clock.runFor(1500);
ok(await p.evaluate(()=>document.getElementById('mt').classList.contains('on')&&!document.getElementById('sidebar').classList.contains('open')),'un clic dans le menu ouvre la salle (menu refermé)');
// ── La barre du haut : l'état du marché ne passe jamais sous les boutons (capture de l'utilisateur, 23 octobre 2026 :
// « Avant l'ouverture US » sous « Mur ») — de 1 700 à 861 px, avec l'état le plus long, rien ne se chevauche ni ne se coupe ──
if(W>=600){
  const larg=[1700,1600,1500,1440,1400,1366,1300,1281,1280,1200,1180,1100,1081,1080,1000,900,861],ko=[];
  for(const L of larg){
    await p.setViewportSize({width:L,height:H});await p.waitForTimeout(60);
    const r=await p.evaluate(()=>{
      const b=document.querySelector('#mt-etat b'),avant=b.textContent;b.textContent='Jour férié aux États-Unis';
      const eb=b.getBoundingClientRect(),a=document.querySelector('#mt-barre .mt-act').getBoundingClientRect(),hz=document.querySelector('#mt-barre .mt-heures').getBoundingClientRect();
      const chev=(eb.top<a.bottom&&eb.bottom>a.top&&eb.right>a.left+1)||(hz.top<a.bottom&&hz.bottom>a.top&&hz.right>a.left+1);
      const coupe=b.scrollWidth>b.clientWidth+1, hors=[...document.querySelectorAll('#mt-barre *')].some(x=>{const q=x.getBoundingClientRect();return q.width&&q.right>innerWidth+1});
      const bar=document.getElementById('mt-barre').getBoundingClientRect(),tk=document.querySelector('.mt-tick'),sous=tk?Math.round(tk.getBoundingClientRect().top-bar.bottom):0;
      b.textContent=avant;return {chev,coupe,hors,sous,h:Math.round(bar.height)};
    });
    if(r.chev||r.coupe||r.hors||r.sous<0)ko.push(L+' '+JSON.stringify(r));
  }
  await p.setViewportSize({width:W,height:H});await p.waitForTimeout(80);
  ok(!ko.length,'la barre du haut : l’état le plus long tient à côté des boutons de 1 700 à 861 px, rien ne se chevauche, ne se coupe ni ne sort'+(ko.length?' — '+ko.join(' · '):''));
  await p.setViewportSize({width:1000,height:H});await p.waitForTimeout(60);
  const deux=await p.evaluate(()=>{const e=document.getElementById('mt-etat').getBoundingClientRect(),a=document.querySelector('#mt-barre .mt-act').getBoundingClientRect(),bar=document.getElementById('mt-barre').getBoundingClientRect();
    return {deux:e.top>=a.bottom-2,dedans:e.bottom<=bar.bottom+1}});
  await p.setViewportSize({width:W,height:H});await p.waitForTimeout(80);
  ok(deux.deux&&deux.dedans,'à 1 000 px, l’état du marché passe sur une deuxième rangée de la barre ('+JSON.stringify(deux)+')');
}
await p.keyboard.press('Escape');await p.clock.runFor(400);await p.waitForTimeout(100);

ok(!natives.length,'aucune boîte native');
ok(nat.titres===0&&nat.selects===0&&nat.rangees===14,'rien de natif dans la salle : aucun title (bulles maison), aucun menu ni case du navigateur ('+JSON.stringify(nat)+')');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
