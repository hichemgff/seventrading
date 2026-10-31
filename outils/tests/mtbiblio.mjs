// La bibliothèque du Mode Trading et le bloc des obligations US :
// les fonctions Vercel (api/serie, api/macro, api/marche ?q=ndx|resultats100, api/taux ?q=oblig|histo|serie) sur des
// relevés réels sans réseau (mt-biblio.json, mtdonnees.mjs) ; les unités de temps des graphiques (5 min, 15 min, 1 h, 4 h,
// Jour, Semaine) sur des bougies fabriquées (mtfab.mjs) : leur étendue, le 4 h réuni comme sur les plateformes (le CME à
// 18:00 de New York, une action sur sa séance, la crypto sur minuit UTC, le reste à 18:00), les changements d'heure, le
// week-end, un trou de données, la dernière bougie de Yahoo remise à son pas, Jour et Semaine datés de leur jour de bourse ;
// puis la salle : la Fed et les obligations en deux blocs, les obligations (5 échéances, graphique à l'unité de temps,
// courbe des taux, pentes, inversion, retard dit), la bibliothèque (ouvrir, chercher, catégories, sous-catégories, aperçus
// vivants, ajouter, ajouter deux fois avec d'autres réglages, chaque type d'élément rendu sur les échantillons, retirer, gardé
// après réouverture), les unités (souris, clavier, réglage gardé, anciennes périodes reprises, ouverture sur les dernières
// bougies, glisser pour remonter le temps et la place gardée, la molette qui fait défiler la salle), les sources muettes,
// rien qui déborde, aucun title, rien de natif, cibles de 40 px au doigt, mouvement réduit.
//   node mtbiblio.mjs [1440 900]      (et 390 844 pour mobile ; JD_CLAIR=1 pour le mode clair)
import {createRequire} from 'module';
import {ouvrir,empireGros,S} from './base.mjs';
import {api,apiBib,BIB} from './mtdonnees.mjs';
import {yahooChart} from './mtfab.mjs';
const require=createRequire(import.meta.url);
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};

// ══════════ Les fonctions Vercel, sur les relevés réels ══════════
let r=await apiBib('serie.js',{s:'NQ=F',p:'1J'});
ok(r.st===200&&r.corps.b.length>200&&r.corps.b.every(b=>b.length===5&&b[2]>=b[3])&&r.corps.pc===30898.25&&/s-maxage=60/.test(r.cache),'api/serie : le NQ de la séance ('+r.corps.b.length+' bougies de 5 min, clôture d’avant '+r.corps.pc+')');
r=await apiBib('serie.js',{s:'NQ=F',p:'1A'});
ok(r.st===200&&r.corps.b.length>240&&r.corps.per==='1A'&&/s-maxage=3600/.test(r.cache),'api/serie : un an de séances ('+r.corps.b.length+'), cache d’une heure');
r=await apiBib('serie.js',{l:'NQ=F,ES=F,^VIX,XLK,ZZZ',p:'1J'});
ok(r.st===200&&Object.keys(r.corps.series).length===4&&r.corps.manque.join()==='ZZZ'&&r.corps.series['^VIX'].c.length>50,'api/serie (aperçus) : quatre symboles d’un coup, l’inconnu dans « manque »');
ok((await apiBib('serie.js',{l:Array.from({length:21},(_,i)=>'S'+i).join(','),p:'1J'})).st===400,'api/serie : plus de 20 symboles refusés');
ok((await apiBib('serie.js',{s:'ZZZ',p:'1M'})).st===404&&(await apiBib('serie.js',{s:'<x>',p:'1M'})).st===400,'api/serie : symbole introuvable → 404, symbole invalide → 400');
ok((await apiBib('serie.js',{s:'NQ=F',p:'1J'},['yahoo'])).st===502,'api/serie : Yahoo muet → 502');
r=await apiBib('taux.js',{q:'oblig'});
const OB=r.corps.taux;
ok(r.st===200&&['3m','2','5','10','30'].every(k=>OB[k]&&OB[k].src==='marketwatch'&&OB[k].s5.length>OB[k].s.length)&&OB['3m'].p===4.161&&OB['5'].p===4.983,
  'api/taux (obligations) : 3 mois '+OB['3m'].p+' %, 2 ans '+OB['2'].p+', 5 ans '+OB['5'].p+', 10 ans '+OB['10'].p+', 30 ans '+OB['30'].p+' ; cinq séances au pas de 15 min');
r=await apiBib('taux.js',{q:'oblig'},['mw']);
ok(r.st===200&&['3m','5','10'].every(k=>r.corps.taux[k].src==='yahoo'&&r.corps.taux[k].s5.length>r.corps.taux[k].s.length)&&['2','30'].every(k=>r.corps.taux[k].src==='tresor')&&r.corps.manque.includes('marketwatch'),
  'MarketWatch muet : Yahoo pour le 3 mois, le 5 et le 10 ans (^IRX, ^FVX, ^TNX), le Trésor pour le reste');
r=await apiBib('taux.js',{q:'oblig'},['mw','yahoo']);
ok(r.st===200&&['3m','2','5','10','30'].every(k=>r.corps.taux[k]&&r.corps.taux[k].src==='tresor')&&r.corps.taux['3m'].p===4.25&&r.corps.taux['5'].p===5.02,'MarketWatch et Yahoo muets : les cinq échéances du Trésor (3 mois 4,25 %, 5 ans 5,02 %)');
r=await apiBib('taux.js',{q:'histo',p:'1A'});
const HI=r.corps;
ok(r.st===200&&['3m','2','5','10','30'].every(k=>HI.taux[k].length>240)&&HI.courbe.mat.length===13&&HI.courbe.der.d==='2026-10-09'&&HI.courbe.m1.d==='2026-09-09'&&HI.courbe.a1.d==='2025-10-09'&&/s-maxage=10800/.test(r.cache),
  'api/taux (historique) : un an de clôtures du Trésor ('+HI.taux['10'].length+' séances), la courbe le '+HI.courbe.der.d+', un mois et un an plus tôt');
r=await apiBib('taux.js',{q:'histo',p:'5A'});
ok(r.st===200&&r.corps.taux['10'].length<120&&r.corps.taux['10'].every((x,i,a)=>!i||x[0]>a[i-1][0]),'api/taux (cinq ans) : en semaines ('+r.corps.taux['10'].length+' points), dans l’ordre');
ok((await apiBib('taux.js',{q:'histo',p:'1A'},['tresor'])).st===502,'api/taux (historique) : le Trésor muet → 502');
r=await apiBib('marche.js',{q:'ndx'});
ok(r.st===200&&r.corps.rows.length===101&&r.corps.hausse===47&&r.corps.baisse===54&&r.corps.rows.every(x=>typeof x.pct==='number'&&x.cap>0),'api/marche (Nasdaq 100) : 101 valeurs, 47 en hausse, 54 en baisse');
r=await apiBib('marche.js',{q:'resultats100'});
ok(r.st===200&&r.corps.resultats.length>=5&&r.corps.resultats.every(x=>x.sym&&x.date&&x.nom)&&r.corps.resultats[0].sym==='ASML','api/marche (résultats du Nasdaq 100) : '+r.corps.resultats.map(x=>x.sym+' '+x.date.slice(5)).slice(0,5).join(', '));
ok((await apiBib('marche.js',{q:'ndx'},['nasdaq'])).st===502,'api/marche : Nasdaq muet → 502');
r=await apiBib('macro.js',{l:'cpi,cpic,ppi,ppic,imp,pce,pcec,nfp,chomage,salaires,jolts,particip'});
const MA=r.corps.series;
ok(r.st===200&&!r.corps.manque.length&&MA.cpi.pts.slice(-1)[0].join()==='2026-08,334.131'&&MA.nfp.pts.slice(-1)[0].join()==='2026-09,159044'&&MA.pce.src==='dbnomics:bea'&&MA.cpi.src==='bls',
  'api/macro : inflation et emploi (BLS, BEA) — CPI août 334,131, NFP sept. 159 044 k');
r=await apiBib('macro.js',{l:'inscrits,pib,ventes,ip,mises,neufs,prixneufs,michigan,empire,effr,m2,bilan'});
const MB=r.corps.series;
ok(r.st===200&&!r.corps.manque.length&&MB.inscrits.f==='W'&&MB.pib.f==='Q'&&MB.ventes.src==='census'&&MB.mises.pts.slice(-1)[0].join()==='2026-08,1275'&&MB.prixneufs.pts.slice(-1)[0][1]===393700
  &&MB.michigan.pts.slice(-1)[0][1]===48.1&&MB.empire.pts.slice(-1)[0][1]===7.6&&MB.effr.extra.bas===3.75&&MB.bilan.f==='W',
  'api/macro : croissance, immobilier, confiance, Fed (DOL, Census en zip, Michigan, Empire State, EFFR, DBnomics)');
r=await apiBib('macro.js',{l:'pc,fg'});
ok(r.st===200&&r.corps.series.pc.pts.length>=5&&r.corps.series.pc.aux.Actions.length>=5&&r.corps.series.fg.extra.comp.length===7&&r.corps.series.fg.pts.length>200,'api/macro : ratio put / call du CBOE ('+r.corps.series.pc.pts.length+' séances) et Peur et avidité (7 composantes)');
r=await apiBib('macro.js',{l:'cpi,ventes,nfp'},['bls']);
ok(r.st===200&&r.corps.manque.join()==='cpi,nfp'&&r.corps.series.ventes,'une source muette ne fait tomber que ses séries (BLS muette : '+r.corps.manque.join(', ')+')');
ok((await apiBib('macro.js',{l:'cpi,nfp'},['bls'])).st===502&&(await apiBib('macro.js',{id:'xyz'})).st===400,'rien ne répond → 502 ; série inconnue → 400');

// ══════════ Les unités de temps : api/serie ?i=…, api/taux ?q=serie, sur des bougies fabriquées (mtfab.mjs) ══════════
// L'heure du relevé (HEURE_BIB) : lundi 12 octobre 2026, 23:30 à New York — le NQ est dans la séance Globex du mardi 13.
const SE=require('../../api/serie.js'),HB=Date.parse('2026-10-13T03:30:00Z');
const fNY=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
const NYH=ms=>fNY.format(new Date(ms)),UTH=ms=>new Date(ms).toISOString().slice(11,16);
const auPas=(B,ms)=>B.every((b,i)=>b[0]%ms===0&&(!i||b[0]>B[i-1][0]));
const jours=(B,A)=>new Set(B.map(b=>SE.jourDe(b[0],A))).size;
let u=await apiBib('serie.js',{s:'NQ=F',i:'5m'});
const ACME=SE.ancreDe({instrumentType:'FUTURE'});
ok(u.st===200&&u.corps.i==='5m'&&u.corps.ancre==='cme'&&auPas(u.corps.b,300e3)&&jours(u.corps.b,ACME)===5&&NYH(u.corps.b[0][0])==='18:00'&&u.corps.pc===30898.25
  &&u.corps.j.d==='2026-10-13'&&u.corps.j.v&&u.corps.p===30647.75&&/s-maxage=60,/.test(u.cache)&&!('per' in u.corps),
  'api/serie ?i=5m : le NQ en bougies de 5 min sur cinq séances ('+u.corps.b.length+', de 18:00 à New York), à leur pas, la clôture d’avant '+u.corps.pc+', la séance du '+u.corps.j.d+' ; cache d’une minute');
const der5=u.corps.b[u.corps.b.length-1];
ok(NYH(der5[0])==='23:25'&&der5[4]===30647.75,'la dernière bougie de Yahoo (datée 23:29:12, l’instant du dernier cours) rejoint celle de 23:25 : '+JSON.stringify(der5));
u=await apiBib('serie.js',{s:'NQ=F',i:'15m'});
ok(u.st===200&&auPas(u.corps.b,900e3)&&jours(u.corps.b,ACME)>=20&&/s-maxage=120,/.test(u.cache),'?i=15m : '+jours(u.corps.b,ACME)+' séances de 15 min (≈ 20), cache de 2 min');
u=await apiBib('serie.js',{s:'NQ=F',i:'1h'});
ok(u.st===200&&auPas(u.corps.b,3600e3)&&HB-u.corps.b[0][0]>85*864e5&&/s-maxage=300,/.test(u.cache),'?i=1h : trois mois d’heures ('+u.corps.b.length+' bougies, depuis le '+new Date(u.corps.b[0][0]).toISOString().slice(0,10)+'), cache de 5 min');
// Le 4 h : les bougies d'une heure de la même lecture, réunies par tranches ; chaque tranche = ses heures (ouverture de la
// première, plus haut, plus bas, clôture de la dernière). Contrôlé sur les heures brutes que donne la source.
const quatre=async(s,attendu,lire)=>{
  const r=await apiBib('serie.js',{s,i:'4h'}),B4=r.corps.b,brut=SE.graphe(yahooChart(s,'1y','60m',HB).chart.result[0]).b;
  const H=[...new Set(B4.map(b=>lire(b[0])))].sort();
  let juste=0,faux=[];for(let i=0;i<B4.length-1;i++){const M=brut.filter(x=>x[0]>=B4[i][0]&&x[0]<B4[i+1][0]);
    if(M.length&&M.length<=5&&B4[i][1]===M[0][1]&&B4[i][4]===M[M.length-1][4]&&B4[i][2]===Math.max(...M.map(x=>x[2]))&&B4[i][3]===Math.min(...M.map(x=>x[3])))juste++;else if(faux.length<3)faux.push(lire(B4[i][0])+':'+M.length)}
  return {r,B4,H,juste,faux,ok:r.st===200&&H.join(' ')===attendu&&juste===B4.length-1&&/s-maxage=600,/.test(r.cache)};
};
const q4nq=await quatre('NQ=F','02:00 06:00 10:00 14:00 18:00 22:00',NYH);
const hiver=q4nq.B4.some(b=>new Date(b[0]).getUTCMonth()===0),ete=q4nq.B4.some(b=>new Date(b[0]).getUTCMonth()===6);
ok(q4nq.ok&&hiver&&ete&&q4nq.r.corps.ancre==='cme'&&HB-q4nq.B4[0][0]>360*864e5,'?i=4h, un future du CME : '+q4nq.B4.length+' bougies sur un an, toutes à 18:00, 22:00, 02:00, 06:00, 10:00 ou 14:00 de New York (hiver comme été) ; chacune réunit exactement ses heures'+(q4nq.faux.length?' — '+q4nq.faux.join(', '):''));
let q4=await quatre('NVDA','09:30 13:30',NYH);
ok(q4.ok&&q4.r.corps.ancre==='seance','une action (NVDA) : sur sa séance, 09:30 et 13:30 de New York'+(q4.faux.length?' — '+q4.faux.join(', '):''));
q4=await quatre('BTC-USD','00:00 04:00 08:00 12:00 16:00 20:00',UTH);
ok(q4.ok&&q4.r.corps.ancre==='utc','la crypto (BTC) : sur minuit UTC (00:00, 04:00… UTC)'+(q4.faux.length?' — '+q4.faux.join(', '):''));
q4=await quatre('EURUSD=X','02:00 06:00 10:00 14:00 18:00 22:00',NYH);
ok(q4.ok&&q4.r.corps.ancre==='ny18','une devise (EUR/USD) : sur 18:00 de New York'+(q4.faux.length?' — '+q4.faux.join(', '):''));
u=await apiBib('serie.js',{s:'NQ=F',i:'1d'});
const dj=u.corps.b.map(b=>new Date(b[0]).toISOString().slice(0,10));
ok(u.st===200&&u.corps.b.every(b=>b[0]%864e5===432e5&&[1,2,3,4,5].includes(new Date(b[0]).getUTCDay()))&&dj.every((d,i)=>!i||d>dj[i-1])&&u.corps.b.length>480&&dj[dj.length-1]==='2026-10-13'
  &&u.corps.pc==null&&/s-maxage=1800,/.test(u.cache),'?i=1d : deux ans de séances ('+u.corps.b.length+'), chacune datée de son jour de bourse ; la séance en cours (Yahoo la date de 23:29 lundi) est celle du mardi '+dj[dj.length-1]);
u=await apiBib('serie.js',{s:'NQ=F',i:'1wk'});
ok(u.st===200&&u.corps.b.every(b=>new Date(b[0]).getUTCDay()===1)&&u.corps.b.length>500&&new Date(u.corps.b[u.corps.b.length-1][0]).toISOString().slice(0,10)==='2026-10-12'&&/s-maxage=21600,/.test(u.cache),
  '?i=1wk : dix ans de semaines ('+u.corps.b.length+'), chacune datée de son lundi ; cache de 6 h');
u=await apiBib('serie.js',{l:'NQ=F,ES=F,YM=F,RTY=F,ZZZ',i:'1h'});
ok(u.st===200&&u.corps.i==='1h'&&Object.keys(u.corps.series).length===4&&u.corps.manque.join()==='ZZZ'&&Object.values(u.corps.series).every(x=>x.c.length>1000&&auPas(x.c.map(z=>[z[0]]),3600e3)&&x.pc>0)&&/s-maxage=300,/.test(u.cache),
  'api/serie ?l=…&i=1h (la performance relative) : quatre marchés en heures, la dernière remise à son pas, l’inconnu dans « manque »');
u=await apiBib('serie.js',{l:'NQ=F',i:'4h'});
ok(u.st===200&&u.corps.series['NQ=F'].c.length===q4nq.B4.length&&u.corps.series['NQ=F'].c.every((z,i)=>z[0]===q4nq.B4[i][0]&&z[1]===q4nq.B4[i][4]),
  '?l=…&i=4h : la clôture de chaque tranche de 4 h, les mêmes que le graphique ('+u.corps.series['NQ=F'].c.length+')');
ok((await apiBib('serie.js',{s:'ZZZ',i:'5m'})).st===404&&(await apiBib('serie.js',{s:'NQ=F',i:'5m'},['yahoo'])).st===502,'?i= : symbole introuvable → 404, Yahoo muet → 502');
// Les rendements à l'unité (api/taux ?q=serie) : Yahoo pour le 10 ans (^TNX, sa séance), MarketWatch pour le 2 ans.
u=await apiBib('taux.js',{q:'serie',k:'10',i:'5m'});
ok(u.st===200&&u.corps.src==='yahoo'&&u.corps.s==='^TNX'&&u.corps.pc===5.237&&u.corps.p===5.198&&u.corps.j.d==='2026-10-12'&&auPas(u.corps.b,300e3)&&/s-maxage=60,/.test(u.cache),
  'api/taux ?q=serie (10 ans, 5 min) : Yahoo (^TNX), sa séance du '+u.corps.j.d+', clôture d’avant '+u.corps.pc+' %');
u=await apiBib('taux.js',{q:'serie',k:'2',i:'4h'});
ok(u.st===200&&u.corps.src==='marketwatch'&&u.corps.b.length>=20&&[...new Set(u.corps.b.map(b=>NYH(b[0])))].every(h=>['02:00','06:00','10:00','14:00','18:00','22:00'].includes(h)),
  'le 2 ans en 4 h : MarketWatch (cinq séances), réuni sur 18:00 de New York ('+u.corps.b.length+' bougies)');
u=await apiBib('taux.js',{q:'serie',k:'10',i:'15m'},['yahoo']);
ok(u.st===200&&u.corps.src==='marketwatch'&&auPas(u.corps.b,900e3),'Yahoo muet : le 10 ans vient de MarketWatch');
ok((await apiBib('taux.js',{q:'serie',k:'2',i:'5m'},['mw'])).st===502&&(await apiBib('taux.js',{q:'serie',k:'7',i:'5m'})).st===400&&(await apiBib('taux.js',{q:'serie',k:'10',i:'1d'})).st===400,
  'aucune source → 502 ; échéance inconnue ou Jour / Semaine (les clôtures du Trésor, q=histo) → 400');
u=await apiBib('taux.js',{q:'histo',p:'2A'});const u10=await apiBib('taux.js',{q:'histo',p:'10A'});
const sem10=u10.corps.taux['10'].map(x=>{const t=new Date(x[0]+'T12:00:00Z');return new Date(t-((t.getUTCDay()+6)%7)*864e5).toISOString().slice(0,10)});
ok(u.st===200&&u.corps.taux['10'].length>400&&u10.st===200&&new Set(sem10).size===sem10.length&&u10.corps.taux['10'].every((x,i,a)=>!i||x[0]>a[i-1][0]),
  'api/taux ?q=histo : 2A en séances ('+u.corps.taux['10'].length+', l’unité Jour), 10A en semaines ('+u10.corps.taux['10'].length+', l’unité Semaine)');
// Sur des bougies construites à la main : les changements d'heure, le week-end, un trou de données.
const A18={k:'ny18',tz:'America/New_York',base:1080};
const heures=(de,a,sauf)=>{const B=[];for(let t=Date.parse(de);t<=Date.parse(a);t+=3600e3)if(!sauf||!sauf(t))B.push([t,100+B.length,102+B.length,98+B.length,101+B.length]);return B};
const membres=(R,B,i)=>B.filter(x=>x[0]>=R[i][0]&&(i+1>=R.length||x[0]<R[i+1][0]));
const justes=(R,B)=>R.every((b,i)=>{const M=membres(R,B,i);return M.length&&b[1]===M[0][1]&&b[4]===M[M.length-1][4]&&b[2]===Math.max(...M.map(x=>x[2]))&&b[3]===Math.min(...M.map(x=>x[3]))});
let BH=heures('2026-10-31T18:00:00Z','2026-11-01T18:00:00Z'),RH=SE.agreger4h(BH,A18);
ok(RH.map(b=>NYH(b[0])).join(' ')==='14:00 18:00 22:00 02:00 06:00 10:00'&&membres(RH,BH,2).length===5&&justes(RH,BH),
  'retour à l’heure d’hiver (1er novembre 2026, 02:00 → 01:00) : les tranches restent à 22:00 et 02:00 ; celle de 22:00 a cinq heures');
BH=heures('2026-03-07T19:00:00Z','2026-03-08T16:00:00Z');RH=SE.agreger4h(BH,A18);
ok(RH.map(b=>NYH(b[0])).join(' ')==='14:00 18:00 22:00 03:00 06:00 10:00'&&membres(RH,BH,3).length===3&&justes(RH,BH),
  'passage à l’heure d’été (8 mars 2026, 02:00 n’existe pas) : la tranche de 02:00 commence à 03:00, avec trois heures');
BH=heures('2026-10-09T14:00:00Z','2026-10-12T03:00:00Z',t=>{const h=NYH(t),d=new Date(t-4*3600e3).getUTCDay();return d===6||(d===5&&h>='17:00')||(d===0&&h<'18:00')});
RH=SE.agreger4h(BH,ACME);
ok(RH.map(b=>NYH(b[0])).join(' ')==='10:00 14:00 18:00 22:00'&&membres(RH,BH,1).length===3&&new Date(RH[2][0]).getUTCDay()===0&&justes(RH,BH),
  'le week-end coupe : la tranche du vendredi 14:00 s’arrête à 17:00 (3 heures), la suivante s’ouvre dimanche à 18:00');
BH=heures('2026-10-12T04:00:00Z','2026-10-12T16:00:00Z',t=>['03:00','04:00','06:00','07:00','08:00','09:00'].includes(NYH(t)));
RH=SE.agreger4h(BH,ACME);
ok(RH.map(b=>NYH(b[0])).join(' ')==='22:00 02:00 10:00'&&membres(RH,BH,1).length===2&&justes(RH,BH),'un trou de données : la tranche de 02:00 garde ses deux heures, celle de 06:00 (vide) n’existe pas — rien n’est inventé');
const t25=Date.parse('2026-10-13T11:25:00Z');
let AF=SE.enUnite({b:[[t25-300e3,1,3,0,2],[t25,2,4,1,3],[t25+5*60e3+48e3,3,5,2,4]]},{instrumentType:'FUTURE',previousClose:1},'5m',HB).b;
const AF2=SE.enUnite({b:[[t25-300e3,1,3,0,2],[t25,2,4,1,3],[t25+3*60e3+10e3,3,6,.5,5]]},{instrumentType:'FUTURE',previousClose:1},'5m',HB).b;
ok(AF.length===3&&AF[2][0]===t25+300e3&&AF2.length===2&&AF2[1].join()===[t25,2,6,.5,5].join(),'la dernière bougie de Yahoo : 07:30:48 devient la bougie de 07:30 ; 07:28:10 rejoint celle de 07:25 (plus haut, plus bas, clôture)');
const PJ=SE.parJour([[Date.parse('2026-10-12T04:00:00Z'),1,2,0,1],[Date.parse('2026-10-12T22:30:00Z'),1,3,0,2]],ACME,false),PS=SE.parJour([[Date.parse('2026-10-05T04:00:00Z'),1,2,0,1],[Date.parse('2026-10-12T04:00:00Z'),1,2,0,1],[Date.parse('2026-10-12T22:30:00Z'),1,3,0,2]],ACME,true);
ok(PJ.map(b=>new Date(b[0]).toISOString().slice(0,10)).join()==='2026-10-12,2026-10-13'&&PS.length===2&&new Date(PS[1][0]).toISOString().slice(0,10)==='2026-10-12'&&PS[1][2]===3,
  'Jour : la séance qui s’ouvre lundi à 18:30 est celle du mardi ; Semaine : elle reste dans la semaine du lundi');
const fed=await api('taux.js',{q:'fed'});

// ══════════ La salle ══════════
const {p,errs,fin}=await ouvrir(8641,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const T0=Date.parse('2026-10-13T07:30:00Z');   // mardi 13 octobre, 09:30 à Paris
const ag={t:T0,evts:[{id:'c1',titre:'CPI m/m',pays:'USD',ts:Date.parse('2026-10-14T12:30:00Z'),impact:'High',prevu:'0.3%',prec:'0.4%'},
  {id:'c2',titre:'Unemployment Claims',pays:'USD',ts:Date.parse('2026-10-15T12:30:00Z'),impact:'Medium',prevu:'205K',prec:'198K'}],faibles:[],sem:[{de:'2026-10-11',a:'2026-10-17'}]};
const cote=(p,pc)=>({p,pc,pct:(p-pc)/pc*100,s:[pc,p]});
const cotes={t:T0,cotes:{NQ:cote(30640,30898),ES:cote(7840,7852),VIX:cote(15.2,15),VXN:cote(20.5,21.7),DXY:cote(102.4,102.2),US10Y:cote(5.24,5.27),GC:cote(4204,4140),CL:cote(92.4,88.3),BTC:cote(82850,82540)}};
const niveaux={t:T0,niveaux:{NQ:{jour:'2026-10-13',prix:30640,maj:Math.floor(T0/1000)-600,veille:{date:'2026-10-12',h:31100,b:30500,o:31000,c:30898},nuit:{h:30700,b:30550},ouverture:null,seance:null,ib:null}}};
const KO={serie:false,macro:false,taux:false,marche:false};
const memo={};
await p.route(/\/api\/(fil|agenda|marche|taux|serie|macro)/,async rt=>{
  const u=new URL(rt.request().url()),q=Object.fromEntries(u.searchParams),f=u.pathname.split('/').pop();
  const err=()=>rt.fulfill({status:502,contentType:'application/json',body:'{"erreur":"Source indisponible"}'});
  if(f==='fil')return rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:T0,titres:[{id:'a',t:'Treasury yields edge higher ahead of CPI',d:T0-600e3,l:'https://www.financialjuice.com'}]})});
  if(f==='agenda')return rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify(ag)});
  if(f==='taux'&&q.q==='fed')return KO.taux?err():rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify(fed.corps)});
  if(f==='marche'&&(q.q==='cotes'||!q.q))return rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify(cotes)});
  if(f==='marche'&&q.q==='niveaux')return rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify(niveaux)});
  if(f==='marche'&&q.q==='resultats')return rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:T0,resultats:[]})});
  if(KO[f])return err();
  const k=u.pathname+u.search;
  if(!memo[k]){const R=await apiBib(f+'.js',q);memo[k]={status:R.st,body:JSON.stringify(R.corps||{})}}
  rt.fulfill({status:memo[k].status,contentType:'application/json',body:memo[k].body});
});
await p.route(/tradingview/,r=>r.abort());
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};localStorage.removeItem('jd-mt')});
await p.clock.install({time:T0});
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(700);
await p.click('#mt-lance');await p.waitForTimeout(400);await p.clock.runFor(1600);await p.waitForTimeout(500);
const attendre=async(f,a,ms)=>{try{await p.waitForFunction(f,a,{timeout:ms||6000,polling:100});return true}catch(_){return false}};

// ── La Fed et les obligations : deux blocs ──
const s0=await p.evaluate(()=>({blocs:[...document.querySelectorAll('#mt-plan>.mt-b')].map(b=>b.dataset.b),c:{fed:getComputedStyle(document.getElementById('mt-b-fed')).getPropertyValue('--mt-c').trim(),
  oblig:getComputedStyle(document.getElementById('mt-b-oblig')).getPropertyValue('--mt-c').trim()},t:{fed:document.querySelector('#mt-b-fed h3').textContent,oblig:document.querySelector('#mt-b-oblig h3').textContent}}));
ok(s0.blocs.includes('fed')&&s0.blocs.includes('oblig')&&!s0.blocs.includes('taux')&&s0.blocs.length===11,'la Fed et les obligations US : deux blocs à part ('+s0.blocs.join(', ')+')');
ok(s0.t.fed==='La Fed'&&s0.t.oblig==='Les obligations US'&&s0.c.fed==='#A96A82'&&s0.c.oblig==='#9E7E60','deux couleurs d’identité : la Fed en framboise, les obligations en sépia');
// Une ancienne disposition avec « Les taux » : la Fed à sa place, les obligations dessous ; masqué, il masque les deux.
const mig=await p.evaluate(()=>{const d=mtDispoPropre({blocs:[{b:'taux',x:8,y:2,w:4,h:30,auto:true},{b:'fil',x:8,y:1,w:4}],caches:['taux']},'mur',{});
  const f=d.blocs.find(o=>o.b==='fed'),o=d.blocs.find(o=>o.b==='oblig');return {f,o,c:d.caches,n:d.blocs.length}});
ok(mig.f.x===8&&mig.f.y===2&&mig.o.x===8&&mig.o.y>mig.f.y&&mig.c.join()==='fed,oblig'&&mig.n===11,'l’ancien bloc « Les taux » devient la Fed et les obligations (masqué : les deux)');
const obl=()=>p.evaluate(()=>{const b=document.getElementById('mt-b-oblig'),q=s=>(b.querySelector(s)||{}).textContent||'';
  return {pil:q('.mt-b-x .mt-pil'),lignes:[...b.querySelectorAll('.mt-obl-r')].map(l=>l.querySelector('.mt-obl-n b').textContent+' '+l.querySelector('.mt-obl-v').textContent+' '+l.querySelector('.mt-obl-d').textContent),
    sel:(b.querySelector('.mt-obl-r[aria-checked="true"]')||{dataset:{}}).dataset.k,titre:q('.mt-ob-gt'),per:(b.querySelector('.mt-ob-gh .mt-rail button[aria-checked="true"]')||{}).textContent,
    rail:[...b.querySelectorAll('.mt-ob-gh .mt-rail button')].map(x=>x.textContent).join(' '),role:(b.querySelector('.mt-ob-gh .mt-rail')||{getAttribute:()=>''}).getAttribute('role'),
    canvas:b.querySelectorAll('#mt-ob-g canvas').length,leg:q('#mt-ob-g .mt-g-leg'),courbes:[...b.querySelectorAll('.mt-cb polyline')].map(x=>x.getAttribute('class')).join(','),
    vifs:b.querySelectorAll('.mt-cb>i.vif').length,legende:q('.mt-cb-l'),pentes:[...b.querySelectorAll('.mt-pe')].map(x=>x.textContent),inv:b.querySelectorAll('.mt-pe.inv').length,
    sp:b.querySelectorAll('.mt-pe .mt-sv polyline').length,src:q('.mt-src'),vides:[...b.querySelectorAll('.mt-vide b')].map(x=>x.textContent)}});
await attendre(()=>document.querySelectorAll('#mt-ob-g canvas').length>0&&document.querySelectorAll('#mt-b-oblig .mt-cb polyline').length===3);
let o=await obl();
ok(o.lignes.length===5&&o.lignes[0].startsWith('3 mois 4,161 %')&&o.lignes[2].startsWith('5 ans 4,983 %')&&o.lignes.every(l=>/ pb$|—$/.test(l)),'les cinq échéances : '+o.lignes.join(' · '));
ok(o.sel==='10'&&/^10 ans5,198 %▼ −3,9 pb sur la séance$/.test(o.titre)&&o.per==='5 min'&&o.rail==='5 min 15 min 1 h 4 h Jour Semaine'&&o.role==='radiogroup'&&o.canvas>0&&/5,198 %/.test(o.leg),
  'le graphique : le 10 ans en bougies de 5 min sur la séance, dessiné (Lightweight Charts), l’unité de temps en sélecteur ('+o.rail+'), sa légende ('+o.leg+')');
// Il s'ouvre sur les dernières bougies (de 100 à 200), la molette en est laissée à la salle.
const vueG=sel=>p.evaluate(s=>{const h=document.querySelector(s);const G=h&&MTG.liste.find(g=>g.hote===h);if(!G)return null;const ts=G.chart.timeScale(),r=ts.getVisibleLogicalRange(),o=G.chart.options();
  return {n:Math.round(r.to-r.from)+1,from:r.from,to:r.to,t:ts.getVisibleRange(),w:h.clientWidth,mol:o.handleScroll.mouseWheel||o.handleScale.mouseWheel,glisse:o.handleScroll.pressedMouseMove,doigtH:o.handleScroll.horzTouchDrag,doigtV:o.handleScroll.vertTouchDrag,mode:o.rightPriceScale.mode}},sel);
let vg=await vueG('#mt-ob-g .mt-g-c');
ok(vg&&vg.n>=99&&vg.n<=201&&!vg.mol&&vg.glisse&&vg.doigtH&&!vg.doigtV,'il s’ouvre sur ses '+(vg&&vg.n)+' dernières bougies (de 100 à 200) ; il se fait glisser (souris, doigt à l’horizontale), la molette et le geste vertical font défiler la salle');
ok(o.courbes==='a1,m1,der'&&o.vifs===5&&/Dernière clôture 9 oct\./.test(o.legende)&&/Il y a un mois 9 sept\./.test(o.legende)&&/Il y a un an 9 oct\. 2025/.test(o.legende)&&/En séance/.test(o.legende),
  'la courbe des taux : la dernière clôture, un mois et un an plus tôt, les cinq échéances en séance ('+o.legende+')');
ok(o.pentes.length===3&&/Pente 2 – 10 ans/.test(o.pentes[0])&&/\+42,4 pb/.test(o.pentes[0])&&/Pente 3 mois – 10 ans/.test(o.pentes[2])&&o.sp===3&&!o.inv,'les pentes et leur historique d’un an : '+o.pentes.map(t=>t.replace(/\s+/g,' ')).join(' | '));
ok(/MarketWatch/.test(o.src)&&/Trésor américain/.test(o.src)&&/9 oct\./.test(o.src)&&/^(Marché fermé.*|À \d\d:\d\d|Clôture du Trésor.*)$/.test(o.pil),'l’heure des rendements, jamais « différé » : pastille « '+o.pil+' », source : '+o.src.slice(0,110)+'…');
// Choisir une échéance (clic, puis clavier) et une période.
await p.click('#mt-b-oblig .mt-obl-r[data-k="2"]');await p.waitForTimeout(200);
await attendre(()=>document.querySelectorAll('#mt-ob-g canvas').length>0);
o=await obl();
ok(o.sel==='2'&&/^2 ans4,774 %/.test(o.titre),'un clic sur le 2 ans le met dans le graphique ('+o.titre+')');
await p.focus('#mt-b-oblig .mt-obl-r[data-k="2"]');await p.keyboard.press('ArrowDown');await p.waitForTimeout(250);
o=await obl();const fk=await p.evaluate(()=>document.activeElement&&document.activeElement.dataset.k);
ok(o.sel==='5'&&fk==='5','au clavier, ↓ passe au 5 ans (focus gardé)');
for(const [uni,mots] of [['15 min',/sur la séance$/],['1 h',/sur la séance$/],['4 h',/sur la séance$/],['Jour',/sur les 1\d\d séances affichées$/],['Semaine',/sur les \d+ semaines affichées$/]]){
  await p.click('#mt-b-oblig .mt-ob-gh .mt-rail button:has-text("'+uni+'")');await p.waitForTimeout(150);await p.clock.runFor(400);
  const vu=await attendre(()=>document.querySelectorAll('#mt-ob-g canvas').length>0);await p.clock.runFor(200);
  o=await obl();ok(vu&&o.per===uni&&o.canvas>0&&mots.test(o.titre.replace(/\s+/g,' ')),'unité '+uni+' : le graphique se dessine ('+o.titre.replace(/\s+/g,' ')+')');
  // Jour et Semaine : l'en-tête compte les bougies que le graphique montre, ni une de plus ni une de moins.
  if(uni==='Jour'||uni==='Semaine'){const v=await vueG('#mt-ob-g .mt-g-c'),m=/sur les (\d+)/.exec(o.titre);
    ok(v&&m&&+m[1]===v.n,'unité '+uni+' : l’en-tête compte les bougies affichées ('+(m&&m[1])+' dans l’en-tête, '+(v&&v.n)+' dans le graphique)')}
}
const pr=await p.evaluate(()=>JSON.parse(localStorage.getItem('jd-mt')).obl);
ok(pr.k==='5'&&pr.u==='1wk'&&!('per' in pr),'l’échéance et l’unité de temps sont gardées ('+JSON.stringify(pr)+')');
// Au clavier : ← → Début Fin choisissent l'unité, le focus suit.
await p.focus('#mt-b-oblig .mt-ob-gh .mt-rail button[aria-checked="true"]');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(200);await p.clock.runFor(300);
const kb1=await p.evaluate(()=>({sel:(document.querySelector('#mt-b-oblig .mt-ob-gh .mt-rail button[aria-checked="true"]')||{}).textContent,f:document.activeElement.textContent,t:document.activeElement.tabIndex}));
await p.keyboard.press('Home');await p.waitForTimeout(200);await p.clock.runFor(300);
const kb2=await p.evaluate(()=>({sel:(document.querySelector('#mt-b-oblig .mt-ob-gh .mt-rail button[aria-checked="true"]')||{}).textContent,f:document.activeElement.textContent}));
await p.keyboard.press('End');await p.waitForTimeout(200);await p.clock.runFor(300);
const kb3=await p.evaluate(()=>({sel:(document.querySelector('#mt-b-oblig .mt-ob-gh .mt-rail button[aria-checked="true"]')||{}).textContent,f:document.activeElement.textContent}));
ok(kb1.sel==='Jour'&&kb1.f==='Jour'&&kb1.t===0&&kb2.sel==='5 min'&&kb2.f==='5 min'&&kb3.sel==='Semaine'&&kb3.f==='Semaine','au clavier : ← passe à Jour, Début à 5 min, Fin à Semaine — le focus suit le choix');
// Survol : la courbe des taux dit les valeurs de l'échéance ; le graphique, la valeur sous le réticule.
const cb=await p.evaluate(()=>{const e=document.querySelector('#mt-b-oblig .mt-cb');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.left+r.width*.62,y:r.top+r.height/2}});
await p.mouse.move(cb.x,cb.y);await p.waitForTimeout(120);
const tip=await p.evaluate(()=>{const t=document.querySelector('#mt-b-oblig .mt-cb-tip');return {vu:document.querySelector('#mt-b-oblig .mt-cb').classList.contains('survol'),t:t.textContent}});
ok(tip.vu&&/Dernière clôture.*%/.test(tip.t)&&/Il y a un an/.test(tip.t),'survol de la courbe des taux : '+tip.t);
await p.click('#mt-b-oblig .mt-ob-gh .mt-rail button:has-text("1 h")');await attendre(()=>document.querySelectorAll('#mt-ob-g canvas').length>0);await p.waitForTimeout(300);
const leg0=await p.evaluate(()=>document.querySelector('#mt-ob-g .mt-g-leg').textContent);
const gb=await p.evaluate(()=>{const e=document.querySelector('#mt-ob-g .mt-g-c');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.left+r.width*.3,y:r.top+r.height*.5}});
await p.mouse.move(gb.x,gb.y);await p.waitForTimeout(250);await p.mouse.move(gb.x+3,gb.y+2);await p.waitForTimeout(250);
const leg1=await p.evaluate(()=>document.querySelector('#mt-ob-g .mt-g-leg').textContent);
ok(leg0!==leg1&&/%/.test(leg1),'survol du graphique : la légende suit le réticule (« '+leg0+' » → « '+leg1+' »)');
await p.mouse.move(4,4);
await p.setViewportSize({width:W,height:Math.max(H,1900)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/mtb_oblig_'+W+'.png',clip:await p.evaluate(()=>{const e=document.getElementById('mt-b-oblig');e.scrollIntoView({block:'start'});const r=e.getBoundingClientRect();return {x:r.x,y:Math.max(0,r.y),width:r.width,height:Math.min(r.height,innerHeight-Math.max(0,r.y))}})});
await p.setViewportSize({width:W,height:H});await p.waitForTimeout(300);
// Courbe inversée
await p.evaluate(()=>{MT.oblig.d.taux['2'].p=5.4;MT.oblSig='';mtRendreBloc('oblig')});o=await obl();
ok(o.inv===1&&/courbe inversée/.test(o.pentes[0]),'2 ans au-dessus du 10 ans : la pente 2 – 10 ans est inversée, en ambre');
await p.evaluate(()=>{MT.oblig.d.taux['2'].p=4.774;MT.oblSig='';mtRendreBloc('oblig')});
// Le briefing cite la Fed et les obligations, chacune à sa couleur.
const bf=await p.evaluate(()=>{mtRendreBloc('briefing');return {fb:(mtFedBrief(Date.now())||{h:''}).h.replace(/<[^>]+>/g,''),ob:(mtOblBrief()||{h:''}).h.replace(/<[^>]+>/g,''),
  l:[...document.querySelectorAll('.mt-bf-l')].map(l=>l.dataset.vers)}});
ok(/^Fed le 28 oct\. : statu quo \d+ %$/.test(bf.fb)&&/^10 ans 5,198 % \(−3,9 pb\)$/.test(bf.ob),'le briefing : « '+bf.fb+' » et « '+bf.ob+' »');

// ══════════ La bibliothèque ══════════
const bib=()=>p.evaluate(()=>{const o=document.getElementById('mt-bib');if(!o||o.hidden)return {vu:false};
  return {vu:true,cartes:[...o.querySelectorAll('.mt-bc')].map(c=>c.dataset.e),cats:[...o.querySelectorAll('.mt-bib-c')].map(c=>c.dataset.c+':'+c.querySelector('em').textContent+(c.getAttribute('aria-selected')==='true'?'*':'')),
    sous:[...o.querySelectorAll('.mt-bib-sous .mt-chip')].map(c=>c.textContent),msg:(o.querySelector('.mt-bib-msg.on')||{}).textContent||'',focus:document.activeElement&&(document.activeElement.id||document.activeElement.className),
    inerte:document.getElementById('mt-grille').inert,titres:[...o.querySelectorAll('.mt-bib-gt')].map(t=>t.textContent)}});
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.click('#mt .mt-bib-b');await p.clock.runFor(400);await p.waitForTimeout(200);
let B=await bib();
const nCat=await p.evaluate(()=>MT_CATS.length),nEl=await p.evaluate(()=>MT_BIB.length);
ok(B.vu&&B.focus==='mt-bib-q'&&B.inerte,'« Bibliothèque » ouvre le panneau : la recherche a le focus, la salle derrière est inerte');
ok(nEl>=100&&B.cartes.length===nEl&&B.cats.length===nCat+1&&B.cats[0]==='tout:'+nEl+'*'&&B.titres.length===nCat,'le catalogue : '+nEl+' éléments en '+nCat+' catégories ('+B.cats.join(' ')+')');
const parCat=await p.evaluate(()=>MT_CATS.map(c=>c.nom+' '+MT_BIB.filter(e=>e.cat===c.id).length).join(' · '));
console.log('     '+parCat);
// Couleurs : chaque catégorie a la sienne, reprise d'un bloc fixe ; jamais le vert, le rouge, l'ambre, l'or, le turquoise.
const cc=await p.evaluate(()=>MT_CATS.map(c=>({id:c.id,c:c.c,fixe:Object.keys(MT_BLOCS).find(b=>MT_BLOCS[b].c.toUpperCase()===c.c.toUpperCase())||''})));
ok(cc.every(c=>c.fixe)&&!cc.some(c=>/2FCB6E|F2555A|F5A524|D4AF37|14B8A6/i.test(c.c)),'chaque catégorie reprend la couleur d’un bloc fixe : '+cc.map(c=>c.id+'→'+c.fixe).join(', '));
await p.screenshot({path:S+'shots/mtb_bibliotheque_'+W+'.png'});
// Les aperçus vivants : de vraies courbes (Yahoo, macro, obligations) dès que la carte paraît.
await attendre(()=>document.querySelectorAll('#mt-bib .mt-bc[data-e="nq"] .mt-sv polyline').length>0&&document.querySelectorAll('#mt-bib .mt-bc[data-e="r10"] .mt-sv polyline').length>0,null,8000);
const ap=await p.evaluate(()=>{const c=e=>document.querySelector('#mt-bib .mt-bc[data-e="'+e+'"] .mt-bc-ap');return {nq:c('nq').textContent,nqsv:!!c('nq').querySelector('.mt-sv.pos,.mt-sv.neg'),r10:c('r10').textContent,ph:document.querySelector('#mt-bib .mt-bc[data-e="nq"] .mt-bc-ph').textContent}});
ok(ap.nqsv&&/30,6\d\d\.\d\d/.test(ap.nq)&&/5 j/.test(ap.nq)&&/5,198 %/.test(ap.r10),'les aperçus : le NQ sur 5 jours ('+ap.nq+'), le 10 ans ('+ap.r10+')');
ok(/trades/.test(ap.ph),'chaque carte dit à quoi elle sert : « '+ap.ph+' »');
// Chercher
await p.fill('#mt-bib-q','cpi');await p.waitForTimeout(150);B=await bib();
ok(B.cartes.includes('cpi')&&B.cartes.includes('cpic')&&B.cartes.length<=4&&B.cats.find(c=>c.startsWith('macro:')).includes(':'+B.cartes.length),'chercher « cpi » : '+B.cartes.join(', '));
await p.fill('#mt-bib-q','10 ans');await p.waitForTimeout(150);B=await bib();
ok(B.cartes.includes('r10')&&B.cartes.includes('zn'),'chercher « 10 ans » : '+B.cartes.join(', '));
await p.fill('#mt-bib-q','zzzzzz');await p.waitForTimeout(150);
ok(await p.evaluate(()=>/Rien ne correspond/.test(document.getElementById('mt-bib-g').textContent)),'rien ne correspond : le panneau le dit');
await p.fill('#mt-bib-q','');await p.waitForTimeout(150);
// Catégories : clic, flèches, sous-catégories
await p.click('#mt-bib-cats [data-c="taux"]');await p.waitForTimeout(150);B=await bib();
ok(B.cartes.length&&(await p.evaluate(()=>[...document.querySelectorAll('#mt-bib .mt-bc')].every(c=>mtBibEl(c.dataset.e).cat==='taux')))&&B.cats.find(c=>c.startsWith('taux')).endsWith('*'),'la catégorie « Taux » : '+B.cartes.length+' cartes');
await p.keyboard.press('ArrowRight');await p.waitForTimeout(120);B=await bib();
ok(B.cats.find(c=>c.endsWith('*')).startsWith('fed')&&await p.evaluate(()=>document.activeElement.dataset.c==='fed'),'au clavier, → passe à « La Fed »');
await p.click('#mt-bib-cats [data-c="macro"]');await p.waitForTimeout(150);B=await bib();
ok(B.sous.join(',')==='Inflation,Emploi,Croissance,Immobilier,Confiance','Macro US : les sous-catégories '+B.sous.join(', '));
await p.click('#mt-bib-sous .mt-chip:has-text("Emploi")');await p.waitForTimeout(150);B=await bib();
ok(B.cartes.includes('nfp')&&!B.cartes.includes('cpi'),'Emploi : '+B.cartes.join(', '));
await attendre(()=>document.querySelectorAll('#mt-bib .mt-bc[data-e="nfp"] .mt-bc-b rect').length>10,null,8000);
await p.screenshot({path:S+'shots/mtb_bibliotheque_macro_'+W+'.png'});
// Ajouter : le NQ, deux fois
await p.click('#mt-bib-cats [data-c="tout"]');await p.waitForTimeout(150);
await p.click('#mt-bib .mt-bc[data-e="nq"] .mt-bc-aj');await p.waitForTimeout(250);B=await bib();
const c1=await p.evaluate(()=>({pied:document.querySelector('#mt-bib .mt-bc[data-e="nq"] footer').textContent,inst:Object.values(mtPref().biblio).filter(i=>i.e==='nq').length,
  pref:Object.values(JSON.parse(localStorage.getItem('jd-mt')).biblio||{}).filter(i=>i.e==='nq').length,focus:document.activeElement.className}));
ok(c1.inst===1&&c1.pref===1&&/Déjà dans ta salle/.test(c1.pied)&&/Ajouter encore/.test(c1.pied)&&/est dans ta salle/.test(B.msg)&&/mt-bc-aj/.test(c1.focus),'« Ajouter » : le NQ est dans ta salle (gardé), la carte le dit, le focus reste sur le bouton');
await p.click('#mt-bib .mt-bc[data-e="nq"] .mt-bc-aj');await p.waitForTimeout(250);
const c2=await p.evaluate(()=>({pied:document.querySelector('#mt-bib .mt-bc[data-e="nq"] footer').textContent,cles:Object.keys(mtPref().biblio).filter(k=>mtPref().biblio[k].e==='nq')}));
ok(c2.cles.length===2&&/×2/.test(c2.pied),'ajouté deux fois : « '+c2.pied.replace(/\s+/g,' ')+' »');
// Échap ferme : la salle va au dernier ajouté, qui s'allume.
await p.keyboard.press('Escape');await p.clock.runFor(500);await p.waitForTimeout(250);
const f1=await p.evaluate(k=>({ferme:document.getElementById('mt-bib').hidden,on:document.getElementById('mt').classList.contains('on'),focus:document.activeElement&&document.activeElement.id,
  blocs:[...document.querySelectorAll('#mt-plan>.mt-b.mt-bib-bloc')].map(b=>b.dataset.b),inerte:document.getElementById('mt-grille').inert}),c2.cles[1]);
ok(f1.ferme&&f1.on&&!f1.inerte&&f1.focus==='mt-b-'+c2.cles[1]&&c2.cles.every(k=>f1.blocs.includes(k)),'Échap ferme la bibliothèque (pas la salle) : la salle va au bloc ajouté ('+f1.focus+')');
// Deux réglages différents : le premier en 5 min (d'office), le second en Jour et en bougies.
const [k1,k2]=c2.cles;
const cadre=k=>p.evaluate(k=>{const e=document.getElementById('mt-b-'+k);e.scrollIntoView({block:'start'});const r=e.getBoundingClientRect();return {x:r.x,y:Math.max(0,r.y),width:r.width,height:Math.min(r.height,innerHeight-Math.max(0,r.y))}},k);
const dessine=async k=>{await attendre(k=>document.querySelectorAll('#mt-b-'+k+' .mt-g-c canvas').length>0,k);await p.clock.runFor(300);await p.waitForTimeout(100)};
await dessine(k2);
await p.click('#mt-b-'+k2+' .mt-uni button:has-text("Jour")');await p.waitForTimeout(150);await p.clock.runFor(400);
await p.click('#mt-b-'+k2+' .mt-rail button:has-text("Bougies")');await p.waitForTimeout(150);await p.clock.runFor(400);
await dessine(k2);
const lireB=k=>p.evaluate(k=>{const e=document.getElementById('mt-b-'+k),q=s=>(e.querySelector(s)||{}).textContent||'';return {h:q('h3'),p:q('.mt-ac-h'),k:q('.mt-ac-k'),src:q('.mt-src'),
  u:q('.mt-uni button[aria-checked="true"]'),rail:[...e.querySelectorAll('.mt-uni button')].map(x=>x.textContent).join(' '),c:e.querySelectorAll('canvas').length,leg:q('.mt-g-leg')}},k);
let ta=await lireB(k1),tb=await lireB(k2);
const sto=await p.evaluate(([a,b])=>{const P=JSON.parse(localStorage.getItem('jd-mt')).biblio;return {a:P[a].r,b:P[b].r}},[k1,k2]);
ok(sto.a.u==='5m'&&sto.a.style==='ligne'&&!('per' in sto.a)&&sto.b.u==='1d'&&sto.b.style==='bougies'&&tb.c>0&&/sur les 1\d\d séances affichées/.test(tb.p)&&/sur la séance/.test(ta.p),
  'le même élément, deux réglages (gardés) : '+JSON.stringify(sto.a)+' / '+JSON.stringify(sto.b)+' — « '+tb.p+' »');
ok(/Le future Nasdaq 100/.test(ta.h)&&/^30,647\.75−250\.50 \(−0,81 %\)sur la séance$/.test(ta.p)&&/^Ouverture.*Clôture d’avant30,898\.25$/.test(ta.k)&&ta.rail==='5 min 15 min 1 h 4 h Jour Semaine'&&ta.c>0&&/bougies de 5 minutes/.test(ta.src),
  'le NQ en 5 min, d’office : '+ta.p+' — sa séance ('+ta.k+') — légende « '+ta.leg+' »');
vg=await vueG('#mt-b-'+k1+' .mt-g-c');
ok(vg&&vg.n>=99&&vg.n<=201&&!vg.mol&&vg.doigtH&&!vg.doigtV,'le NQ s’ouvre sur ses '+(vg&&vg.n)+' dernières bougies de 5 min, la molette laissée à la salle');
await p.screenshot({path:S+'shots/mtb_nq5m_'+W+'.png',clip:await cadre(k1)});
// Ses autres unités : 15 min, 1 h, 4 h (calé sur la journée du CME : 22:00 à New York, 04:00 à Paris), Semaine — l'heure de Paris.
for(const [uni,src,lg] of [['15 min',/bougies de 15 minutes/,/^13 oct\. 05:15/],['1 h',/bougies d’une heure/,/^13 oct\. 05:00/],
  ['4 h',/bougies de 4 heures, calées sur la journée du CME \(18:00 à New York\)/,/^13 oct\. 04:00/],['Semaine',/une bougie par semaine/,/^Semaine du 12 oct\. 2026/]]){
  await p.click('#mt-b-'+k1+' .mt-uni button:has-text("'+uni+'")');await p.waitForTimeout(150);await p.clock.runFor(400);await dessine(k1);
  ta=await lireB(k1);vg=await vueG('#mt-b-'+k1+' .mt-g-c');
  ok(ta.u===uni&&ta.c>0&&src.test(ta.src)&&lg.test(ta.leg)&&vg&&vg.n>=99&&vg.n<=201&&(uni==='Semaine'?/sur les 1\d\d semaines affichées/.test(ta.p)&&+/sur les (\d+)/.exec(ta.p)[1]===vg.n:/sur la séance$/.test(ta.p)),
    'le NQ en '+uni+' : '+(vg&&vg.n)+' bougies affichées, « '+ta.p.replace(/^.*\)/,'')+' », légende « '+ta.leg+' »');
  if(uni==='4 h'){await p.click('#mt-b-'+k1+' .mt-rail button:has-text("Bougies")');await p.waitForTimeout(150);await p.clock.runFor(400);await dessine(k1);
    await p.screenshot({path:S+'shots/mtb_nq4h_'+W+'.png',clip:await cadre(k1)});
    await p.click('#mt-b-'+k1+' .mt-rail button:has-text("Ligne")');await p.waitForTimeout(150);await p.clock.runFor(400);await dessine(k1)}
}
// Au clavier, dans la bibliothèque aussi : → passe à l'unité suivante, le focus suit.
await p.focus('#mt-b-'+k1+' .mt-uni button[aria-checked="true"]');await p.keyboard.press('Home');await p.waitForTimeout(150);await p.clock.runFor(300);
await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);await p.clock.runFor(300);
const kb4=await p.evaluate(k=>({sel:(document.querySelector('#mt-b-'+k+' .mt-uni button[aria-checked="true"]')||{}).textContent,f:document.activeElement.textContent,dans:!!document.activeElement.closest('#mt-b-'+k)}),k1);
ok(kb4.sel==='15 min'&&kb4.f==='15 min'&&kb4.dans,'au clavier : Début puis → choisissent 15 min, le focus reste sur le choix du bloc');
await p.keyboard.press('Home');await p.waitForTimeout(150);await p.clock.runFor(300);await dessine(k1);
// Glisser vers la droite remonte le temps : la période, la variation et les repères suivent ; la place est gardée.
await dessine(k2);
const gc=await p.evaluate(k=>{const e=document.querySelector('#mt-b-'+k+' .mt-g-c');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.left+r.width*.4,y:r.top+r.height*.5}},k2);
const av=await vueG('#mt-b-'+k2+' .mt-g-c'),tbAv=await lireB(k2);
await p.mouse.move(gc.x,gc.y);await p.mouse.down();await p.mouse.move(gc.x+60,gc.y,{steps:4});await p.mouse.move(gc.x+170,gc.y,{steps:6});await p.mouse.up();
await p.clock.runFor(300);await p.waitForTimeout(150);
const apv=await vueG('#mt-b-'+k2+' .mt-g-c'),tbAp=await lireB(k2);
const mem=await p.evaluate(k=>{const K=Object.keys(MTG.vues).find(x=>x.indexOf(k+'|')===0&&/\|1d$/.test(x));return K?MTG.vues[K]:null},k2);
ok(apv&&apv.from<av.from-12&&/^du \d+ \S+ \d{4} au \d+ \S+ \d{4}$/.test(tbAp.p.replace(/^.*\)/,''))&&tbAp.k!==tbAv.k&&mem&&!mem.d,
  'glisser vers la droite remonte le temps ('+Math.round(av.from-apv.from)+' séances) : « '+tbAp.p.replace(/^.*\)/,'')+' » ; les repères suivent ('+tbAp.k+')');
await p.screenshot({path:S+'shots/mtb_nqjour_glisse_'+W+'.png',clip:await cadre(k2)});
// Redessiné (un autre relevé), il reste sur les mêmes bougies.
await p.evaluate(k=>{document.getElementById('mt-c-'+k)._sig='';mtRendreBloc(k)},k2);await p.clock.runFor(300);await dessine(k2);
const rev=await vueG('#mt-b-'+k2+' .mt-g-c'),tbRe=await lireB(k2);
ok(rev&&JSON.stringify(rev.t)===JSON.stringify(apv.t)&&tbRe.p===tbAp.p&&tbRe.k===tbAp.k,'redessiné, il reste là où on l’a laissé ('+JSON.stringify(rev&&rev.t)+')');
// Une autre unité, puis la même : elle s'ouvre sur ses dernières bougies.
await p.click('#mt-b-'+k2+' .mt-uni button:has-text("1 h")');await p.clock.runFor(400);await dessine(k2);
await p.click('#mt-b-'+k2+' .mt-uni button:has-text("Jour")');await p.clock.runFor(400);await dessine(k2);
const rv=await vueG('#mt-b-'+k2+' .mt-g-c'),tbRv=await lireB(k2);
ok(rv&&/sur les 1\d\d séances affichées$/.test(tbRv.p)&&Math.abs(rv.to-av.to)<1,'choisir une unité l’ouvre sur ses dernières bougies (« '+tbRv.p.replace(/^.*\)/,'')+' »)');
// La molette sur le graphique fait défiler la salle ; le graphique ne bouge pas.
const mo=await p.evaluate(k=>{const e=document.querySelector('#mt-b-'+k+' .mt-g-c');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.left+r.width*.5,y:r.top+r.height*.5,st:document.getElementById('mt').scrollTop}},k1);
const vm0=await vueG('#mt-b-'+k1+' .mt-g-c');
await p.mouse.move(mo.x,mo.y);await p.mouse.wheel(0,-260);await p.clock.runFor(300);await p.waitForTimeout(300);
const st2=await p.evaluate(()=>document.getElementById('mt').scrollTop),vm1=await vueG('#mt-b-'+k1+' .mt-g-c');
ok(st2<mo.st-100&&JSON.stringify(vm0.t)===JSON.stringify(vm1.t),'la molette sur le graphique fait défiler la salle ('+Math.round(mo.st)+' → '+Math.round(st2)+' px), le graphique ne bouge pas');
await p.screenshot({path:S+'shots/mtb_nq_'+W+'.png',clip:await cadre(k2)});

// Chaque type d'élément, ajouté par le code, se dessine sur les échantillons.
const TYPES=['r10','courbe','p210','es','fedproba','fedtraj','effr','bilan','m2','vix','terme','pc','fg','cpi','nfp','inscrits','pib','ventes','mises','michigan','empire','ndxmv','ndxlg','res100','nvda','secteurs','gc','dxy','btc','monde','nikkei','relatif','correl','actif','libre','liste'];
const cles=await p.evaluate(L=>L.map(id=>mtBibAjouter(id)),TYPES);
await p.clock.runFor(800);
await attendre(L=>L.every(k=>{const e=document.getElementById('mt-c-'+k);return e&&!/Chargement…/.test(e.textContent)&&!e.querySelector('.mt-g-c.att')}),cles,15000);
await p.waitForTimeout(400);
const rendus=await p.evaluate(([L,T])=>L.map((k,i)=>{const e=document.getElementById('mt-b-'+k),c=document.getElementById('mt-c-'+k);
  return {id:T[i],ok:!!e&&!c.querySelector('.mt-vide')&&!/n’a pas pu/.test(c.textContent),canvas:c.querySelectorAll('canvas').length,svg:c.querySelectorAll('svg polyline').length,t:c.textContent.replace(/\s+/g,' ').slice(0,600),col:getComputedStyle(e).getPropertyValue('--mt-c').trim()}}),[cles,TYPES]);
const rates=rendus.filter(x=>!x.ok);
ok(!rates.length,'les '+TYPES.length+' types d’éléments se dessinent sur les échantillons'+(rates.length?' — en défaut : '+rates.map(x=>x.id+' « '+x.t+' »').join(' | '):''));
const graph=rendus.filter(x=>['r10','p210','es','effr','bilan','m2','vix','pc','fg','cpi','nfp','inscrits','pib','ventes','mises','michigan','empire','nvda','gc','dxy','btc','nikkei','relatif','correl','actif'].includes(x.id));
ok(graph.every(x=>x.canvas>0),'chaque graphique est dessiné (Lightweight Charts)'+(graph.some(x=>!x.canvas)?' — sans graphique : '+graph.filter(x=>!x.canvas).map(x=>x.id).join(', '):''));
const R=Object.fromEntries(rendus.map(x=>[x.id,x]));
ok(/Dernière · août 2026/.test(R.cpi.t)&&/\+0,4 %/.test(R.cpi.t)&&/Prochaine/.test(R.cpi.t)&&/mer\. 14 oct\. 14:30/.test(R.cpi.t),'le CPI : la dernière (août, sur un mois), la précédente, sur un an, la prochaine publication lue dans Forex Factory — '+R.cpi.t);
ok(/\+29 000/.test(R.nfp.t)&&/Pour le NQ/.test(R.nfp.t)&&/jeu\. 15 oct\./.test(R.inscrits.t),'le NFP en emplois créés ('+R.nfp.t.slice(0,80)+'…), les inscriptions et leur prochain jeudi');
ok(/0,91/.test(R.pc.t)&&/Peur|Neutre|Avidité/.test(R.fg.t)&&/46/.test(R.fg.t),'put / call ('+R.pc.t.slice(0,60)+') et Peur et avidité ('+R.fg.t.slice(0,60)+')');
ok(/47 en hausse/.test(R.ndxmv.t+R.ndxlg.t)&&/en hausse/.test(R.ndxlg.t)&&/ASML/.test(R.res100.t),'le Nasdaq 100 : hausses et baisses, largeur, résultats ('+R.res100.t.slice(0,60)+'…)');
// Les dix plus grosses valeurs de « La largeur du Nasdaq 100 » portent le logo de leur entreprise (31 octobre 2026 ; ici des
// monogrammes : aucun logo n'est servi) ; leur texte et leur bulle ne changent pas.
const lgB=await p.evaluate(k=>{const T=[...document.querySelectorAll('#mt-c-'+k+' .mt-la-t>span')];return {n:T.length,lg:T.filter(t=>t.firstElementChild&&t.firstElementChild.matches('img.mt-hm-lgo[alt=""]')).length,
  txt:T.map(t=>t.innerText.replace(/\s+/g,' ').trim()).join(' | '),tip:T.every(t=>/ : /.test(t.dataset.tip||'')&&!t.hasAttribute('title'))}},cles[TYPES.indexOf('ndxlg')]);
ok(lgB.n===10&&lgB.lg===10&&/^NVDA −1,3 %/.test(lgB.txt)&&lgB.tip,'les dix plus grosses valeurs du Nasdaq 100, chacune avec le logo de son entreprise au-dessus de son symbole (« '+lgB.txt.slice(0,48)+'… »)');
ok(R.terme.svg>=2&&/contango|Inversée|En contango/i.test(R.terme.t),'la structure par terme du VIX : '+R.terme.t.slice(0,80));
ok(/Technologie/.test(R.secteurs.t)&&/Nikkei|DAX/.test(R.monde.t),'les secteurs et le tour du monde');
ok(/le NQ et le 10 ans/.test(R.correl.t),'la corrélation glissante : '+R.correl.t.slice(0,100));
// Le 10 ans de la bibliothèque et la performance relative : à l'unité (1 h d'office), comme les actifs.
const kr=cles[TYPES.indexOf('r10')],kre=cles[TYPES.indexOf('relatif')];
let rr=await lireB(kr);
ok(rr.u==='1 h'&&/^5,198 %▼ −3,9 pbsur la séance$/.test(rr.p)&&/Yahoo \(\^TNX\)/.test(rr.src)&&/bougies d’une heure/.test(rr.src)&&rr.c>0,'le 10 ans, en 1 h d’office : « '+rr.p+' » — '+rr.src);
await p.click('#mt-b-'+kr+' .mt-uni button:has-text("Jour")');await p.waitForTimeout(150);await p.clock.runFor(400);await dessine(kr);
rr=await lireB(kr);
ok(rr.u==='Jour'&&/sur les 1\d\d séances affichées · −3,9 pb depuis hier$/.test(rr.p)&&/Clôtures officielles du Trésor/.test(rr.src)&&rr.c>0,'le 10 ans en Jour : « '+rr.p+' » — '+rr.src);
const relL=k=>p.evaluate(k=>{const e=document.getElementById('mt-b-'+k),G=MTG.liste.find(g=>e.contains(g.hote));return {u:(e.querySelector('.mt-uni button[aria-checked="true"]')||{}).textContent,
  rl:e.querySelector('.mt-rl').textContent,leg:e.querySelector('.mt-g-leg').textContent,mode:G&&G.chart.options().rightPriceScale.mode,src:e.querySelector('.mt-src').textContent,pil:(document.querySelector('#mt-x-'+k+' .mt-pil')||{}).textContent}},k);
let rl=await relL(kre);
ok(rl.u==='1 h'&&rl.mode===2&&/NQ [+−]\d,\d\d %/.test(rl.rl)&&/[+−]\d,\d\d %/.test(rl.leg)&&/^En tête : /.test(rl.pil)&&/première bougie affichée/.test(rl.src),
  'la performance relative, en 1 h : chaque marché en % depuis la première bougie affichée — '+rl.rl+' ; légende « '+rl.leg+' »');
const gr=await p.evaluate(k=>{const e=document.querySelector('#mt-b-'+k+' .mt-g-c');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.left+r.width*.4,y:r.top+r.height*.5}},kre);
await p.mouse.move(gr.x,gr.y);await p.mouse.down();await p.mouse.move(gr.x+90,gr.y,{steps:5});await p.mouse.move(gr.x+200,gr.y,{steps:6});await p.mouse.up();await p.clock.runFor(300);await p.waitForTimeout(150);
const rl2=await relL(kre);
ok(rl2.rl!==rl.rl&&/^En tête : /.test(rl2.pil),'glissée, elle repart de la nouvelle première bougie : '+rl2.rl);
const colOk=rendus.every(x=>{const E=TYPES[rendus.indexOf(x)];return x.col&&x.col.length===7});
ok(colOk,'chaque bloc de la bibliothèque porte la couleur de sa catégorie');
await p.screenshot({path:S+'shots/mtb_salle_'+W+'.png',fullPage:false});
for(const id of ['cpi','fg','ndxlg','secteurs','relatif','terme','courbe','liste']){
  const k=cles[TYPES.indexOf(id)];
  const clip=await p.evaluate(k=>{const e=document.getElementById('mt-b-'+k);e.scrollIntoView({block:'start'});const r=e.getBoundingClientRect();return {x:r.x,y:Math.max(0,r.y),width:r.width,height:Math.min(r.height,innerHeight-Math.max(0,r.y))}},k);
  if(clip.height>20)await p.screenshot({path:S+'shots/mtb_'+id+'_'+W+'.png',clip});
}
// Le graphique libre : un symbole inconnu, puis un vrai.
const kl=cles[TYPES.indexOf('libre')];
await p.evaluate(k=>{document.getElementById('mt-b-'+k).scrollIntoView({block:'start'})},kl);
await p.click('#mt-b-'+kl+' .mt-bb-r');await p.waitForTimeout(150);
await p.fill('#mt-b-'+kl+' .mt-bb-f input','zzz');await p.keyboard.press('Enter');await p.waitForTimeout(300);
await attendre(k=>/introuvable/.test(document.getElementById('mt-c-'+k).textContent),kl);
const li1=await p.evaluate(k=>({t:document.getElementById('mt-c-'+k).textContent,h:document.querySelector('#mt-b-'+k+' h3').textContent}),kl);
ok(/Symbole introuvable : ZZZ/.test(li1.t)&&li1.h==='ZZZ','le graphique libre : « ZZZ » est introuvable, le bloc le dit');
await p.click('#mt-b-'+kl+' .mt-bb-r');await p.waitForTimeout(150);
await p.fill('#mt-b-'+kl+' .mt-bb-f input','es');await p.keyboard.press('Enter');await p.waitForTimeout(300);
await attendre(k=>document.querySelectorAll('#mt-b-'+k+' canvas').length>0,kl);
const li2=await p.evaluate(k=>({h:document.querySelector('#mt-b-'+k+' h3').textContent,r:mtPref().biblio[k].r}),kl);
ok(li2.h==='ES'&&li2.r.sym==='ES=F','« es » devient ES=F : le graphique libre le trace ('+JSON.stringify(li2.r)+')');
// Les réglages se ferment avec Échap (le focus revient au bouton) ; la salle reste ouverte.
await p.click('#mt-b-'+kl+' .mt-bb-r');await p.waitForTimeout(150);
await p.keyboard.press('Escape');await p.waitForTimeout(150);
ok(await p.evaluate(k=>!document.querySelector('#mt-b-'+k+' .mt-bb-p')&&document.activeElement.classList.contains('mt-bb-r')&&document.getElementById('mt').classList.contains('on'),kl),'Échap ferme les réglages d’un bloc, pas la salle');

// Sources muettes : jamais un bloc cassé.
KO.serie=true;KO.macro=true;KO.marche=true;
await p.evaluate(()=>{Object.keys(MTB.serie).forEach(k=>{MTB.serie[k].t=0});Object.keys(MTB.macro).forEach(k=>{MTB.macro[k].t=0});MTB.ndx.t=0;mtBibMinute()});
await p.clock.runFor(300);await p.waitForTimeout(500);
const mu=await p.evaluate(([a,b,c])=>[a,b,c].map(k=>({pil:(document.querySelector('#mt-x-'+k+' .mt-pil')||{}).textContent||'',t:document.getElementById('mt-c-'+k).textContent.slice(0,60)})),[k1,cles[TYPES.indexOf('cpi')],cles[TYPES.indexOf('ndxmv')]]);
ok(mu.every(x=>/Source indisponible · \d\d:\d\d/.test(x.pil)),'sources muettes : les blocs gardent leurs données et le disent avec l’heure du dernier relevé ('+mu.map(x=>x.pil).join(' | ')+')');
const kv=await p.evaluate(()=>mtBibAjouter('vvix'));
await p.clock.runFor(300);await attendre(k=>/Source indisponible/.test(document.getElementById('mt-c-'+k).textContent),kv);
ok(await p.evaluate(k=>/Source indisponible pour le moment/.test(document.getElementById('mt-c-'+k).textContent),kv),'sans aucune donnée : « Source indisponible pour le moment »');
KO.serie=false;KO.macro=false;KO.marche=false;

// Retirer (Personnaliser, fenêtre de l'app)
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.click('.mt-act .mt-perso-b');await p.waitForTimeout(150);
const nAv=await p.evaluate(()=>Object.keys(mtPref().biblio).length);
await p.evaluate(k=>document.getElementById('mt-b-'+k).scrollIntoView({block:'center'}),kv);
await p.click('#mt-b-'+kv+' .mt-eb-x');await p.clock.runFor(300);await p.waitForTimeout(150);
const dlg=await p.evaluate(()=>{const o=document.querySelector('.jda-ov');return o?o.textContent:''});
await p.click('.jda-ov button:has-text("Retirer")');await p.clock.runFor(400);await p.waitForTimeout(200);
const ret=await p.evaluate(k=>({n:Object.keys(mtPref().biblio).length,bloc:!!document.getElementById('mt-b-'+k),pref:!!(JSON.parse(localStorage.getItem('jd-mt')).biblio||{})[k],
  dispo:JSON.parse(localStorage.getItem('jd-mt')).mur.blocs.some(o=>o.b===k)}),kv);
ok(/Retirer « Le VVIX » de ta salle/.test(dlg)&&ret.n===nAv-1&&!ret.bloc&&!ret.pref&&!ret.dispo,'retirer : une fenêtre de l’app le confirme, le bloc et ses réglages partent');
// Masquer une instance : elle attend dans « Masqués » avec la couleur de sa catégorie.
const kc=cles[TYPES.indexOf('cpi')];
await p.evaluate(k=>document.getElementById('mt-b-'+k).scrollIntoView({block:'center'}),kc);
await p.click('#mt-b-'+kc+' .mt-eb[aria-label="Masquer ce bloc"]');await p.waitForTimeout(150);
const ma=await p.evaluate(k=>{const c=[...document.querySelectorAll('#mt-edit .mt-chip-b')].find(x=>/L’inflation \(CPI\)/.test(x.textContent));return {chip:!!c,col:c&&getComputedStyle(c).getPropertyValue('--mt-c').trim(),bloc:!!document.getElementById('mt-b-'+k)}},kc);
ok(ma.chip&&ma.col==='#A852F1'&&!ma.bloc,'masquer une instance : elle attend dans « Masqués », au violet de la macro');
await p.click('#mt-edit .mt-chip-b:has-text("L’inflation (CPI)")');await p.waitForTimeout(150);
await p.click('#mt-edit .mt-bt.or');await p.waitForTimeout(200);
// Rouvrir : tout est gardé (instances, réglages, place).
const avant=await p.evaluate(()=>JSON.stringify(mtPref().biblio));
await p.evaluate(()=>{mtFermer();MT.pref=null});await p.clock.runFor(400);await p.evaluate(()=>mtOuvrir());await p.clock.runFor(1500);await p.waitForTimeout(300);
const apres=await p.evaluate(()=>({b:JSON.stringify(mtPref().biblio),blocs:document.querySelectorAll('#mt-plan>.mt-b.mt-bib-bloc').length,n:Object.keys(mtPref().biblio).length}));
ok(apres.b===avant&&apres.blocs===apres.n&&apres.n===TYPES.length+2,'rouverte, la salle garde les '+apres.n+' éléments et leurs réglages');
// Les réglages d'avant (des périodes) deviennent des unités de temps : 1 J → 5 min, 5 J → 15 min, 1 M → 1 h, 6 M → 4 h,
// 1 A → Jour, 5 A → Semaine ; ce qui se lit en séances (une pente) garde sa période.
const mig2=await p.evaluate(()=>{
  const P0=localStorage.getItem('jd-mt'),o=JSON.parse(P0);
  o.obl={k:'5',per:'6M'};
  o.biblio=Object.assign({},o.biblio,{'bib-ancien1':{e:'nq',r:{per:'1A',style:'bougies'},n:1},'bib-ancien2':{e:'r10',r:{per:'5J'},n:1},'bib-ancien3':{e:'relatif',r:{per:'1M',syms:['NQ=F','ES=F']},n:1},
    'bib-ancien4':{e:'libre',r:{per:'5A',sym:'AAPL'},n:1},'bib-ancien5':{e:'p210',r:{per:'5A'},n:1},'bib-ancien6':{e:'nvda',r:{per:'1J'},n:1}});
  localStorage.setItem('jd-mt',JSON.stringify(o));MT.pref=null;const P=mtPref(),B=P.biblio;
  const out={obl:P.obl,a1:B['bib-ancien1'].r,a2:B['bib-ancien2'].r,a3:B['bib-ancien3'].r,a4:B['bib-ancien4'].r,a5:B['bib-ancien5'].r,a6:B['bib-ancien6'].r};
  localStorage.setItem('jd-mt',P0);MT.pref=null;mtPref();return out});
ok(mig2.obl.u==='4h'&&mig2.obl.k==='5'&&!('per' in mig2.obl)&&mig2.a1.u==='1d'&&mig2.a1.style==='bougies'&&!('per' in mig2.a1)&&mig2.a2.u==='15m'&&!('per' in mig2.a2)&&mig2.a3.u==='1h'&&mig2.a3.syms.join()==='NQ=F,ES=F'
  &&mig2.a4.u==='1wk'&&mig2.a4.sym==='AAPL'&&mig2.a5.per==='5A'&&!('u' in mig2.a5)&&mig2.a6.u==='5m',
  'les réglages d’avant sont repris en unités : '+JSON.stringify(mig2));

// ── Rien ne déborde, rien de natif, au doigt 40 px ──
await p.clock.resume();await p.waitForTimeout(800);
const deb=await p.evaluate(()=>{const m=document.getElementById('mt'),out=[];
  m.querySelectorAll('.mt-b.mt-bib-bloc *, #mt-b-oblig *, #mt-b-fed *').forEach(e=>{if(e.closest('.mt-g-c,svg,.mt-sv-tip,.mt-cb-tip'))return;const r=e.getBoundingClientRect(),b=e.closest('.mt-b').getBoundingClientRect();
    if(r.width&&(r.right>b.right+1||r.left<b.left-1))out.push((e.closest('.mt-b').dataset.b)+' '+(typeof e.className==='string'?e.className:e.tagName))});
  return {out:[...new Set(out)].slice(0,8),hx:m.scrollWidth>m.clientWidth+1}});
ok(!deb.out.length&&!deb.hx,'rien ne déborde des blocs'+(deb.out.length?' : '+deb.out.join(', '):''));
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.click('#mt .mt-bib-b');await p.waitForTimeout(400);
const debB=await p.evaluate(()=>{const vw=innerWidth,vh=innerHeight,out=[];document.querySelectorAll('#mt-bib *').forEach(e=>{if(e.closest('svg'))return;const r=e.getBoundingClientRect();if(!r.width)return;
  const sc=e.closest('.mt-bib-g,.mt-bib-cats');if(!sc&&(r.right>vw+1||r.left<-1||r.bottom>vh+1))out.push(typeof e.className==='string'?e.className:e.tagName);
  if(sc&&sc.classList.contains('mt-bib-g')&&(r.right>sc.getBoundingClientRect().right+1))out.push('g:'+e.className)});
  const p=document.querySelector('.mt-bib-p').getBoundingClientRect();return {out:[...new Set(out)].slice(0,8),p:[Math.round(p.width),Math.round(p.height)],hx:document.querySelector('.mt-bib-g').scrollWidth>document.querySelector('.mt-bib-g').clientWidth+1}});
ok(!debB.out.length&&!debB.hx&&(mobile?debB.p[0]===W:true),'la bibliothèque tient dans l’écran ('+debB.p.join(' × ')+(mobile?', plein écran':'')+')'+(debB.out.length?' : '+debB.out.join(', '):''));
if(mobile){
  await p.screenshot({path:S+'shots/mtb_bibliotheque_mobile_'+W+'.png'});
  const cib=await p.evaluate(()=>[...document.querySelectorAll('#mt-bib .mt-bib-c,#mt-bib .mt-bc-aj,#mt-bib .mt-bib-x,#mt-bib .mt-bc-voir,#mt .mt-bb-r,#mt .mt-b.mt-bib-bloc .mt-rail button,#mt-b-oblig .mt-rail button,#mt-b-oblig .mt-obl-r')]
    .filter(e=>e.getClientRects().length).map(e=>({c:e.className.split(' ')[0]||e.tagName,w:Math.round(e.getBoundingClientRect().width),h:Math.round(e.getBoundingClientRect().height)})).filter(x=>x.h<40||x.w<40));
  ok(!cib.length,'au doigt, les cibles font au moins 40 px'+(cib.length?' : '+cib.slice(0,6).map(x=>x.c+' '+x.w+'×'+x.h).join(', '):''));
}
const nat=await p.evaluate(()=>({titres:document.querySelectorAll('#mt [title]').length,natifs:document.querySelectorAll('#mt select,#mt input[type="checkbox"],#mt input[type="radio"],#mt input[type="search"]').length}));
ok(nat.titres===0&&nat.natifs===0,'rien de natif : aucun title, aucun menu, aucune case, aucun champ de recherche du navigateur ('+JSON.stringify(nat)+')');
// Le focus reste dans le panneau (Tab, Maj + Tab).
await p.focus('#mt-bib .mt-bib-x');await p.keyboard.press('Shift+Tab');
ok(await p.evaluate(()=>!!document.activeElement.closest('#mt-bib')),'le focus reste dans la bibliothèque');
// Mouvement réduit : rien ne bouge.
await p.keyboard.press('Escape');await p.waitForTimeout(300);
const calme=await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');mtBibOuvrir();const o=document.getElementById('mt-bib'),r={a:getComputedStyle(o).animationName,b:getComputedStyle(o.querySelector('.mt-bib-p')).animationName};mtBibFermer();document.documentElement.classList.remove('v2-calme');return r});
ok(calme.a==='none'&&calme.b==='none','mouvement réduit : la bibliothèque s’ouvre sans animation');
ok(!natives.length,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
