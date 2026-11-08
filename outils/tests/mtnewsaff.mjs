// Les news expliquées : le sens mesuré et le marché qui tranche (outils/trading/news-affiche.js, 31 octobre 2026).
// Demande de l'utilisateur : « il faut améliorer CONSIDÉRABLEMENT les explications concernant les news, beaucoup d'erreurs »,
// puis « je n'utiliserai pas l'API de Claude pour les news, mais améliore ça quand même, trouve un moyen ».
//   node mtnewsaff.mjs [1440 900]      (et 390 844 ; JD_CLAIR=1 devant pour le mode clair ; JD_SANS_PAGE=1 : la partie 1 seule)
// Ce qu'il vérifie :
//  1. Sans navigateur (vm, comme mtnews.mjs) — LE GARDE-FOU : à chaque lancement, la mesure du moteur du moment sur le jeu
//     scellé (mt-news-scelle.json : 200 cas écrits à l'aveugle, jamais utilisés pour régler le moteur), par nature et par
//     nature × fiabilité ; ÉCHOUE si une catégorie ouverte (MT_NX_A.regle) passe sous la règle (15 cas, 95 % de lectures
//     acceptables, aucun sens à l'envers), si la mesure n'est plus la mesure figée (mt-news-neufs.json, MT_NX_A.mesure : la
//     plaque l'affiche), si le jeu scellé a changé, ou si un de ses titres apparaît ailleurs dans les tests ou les notes (même
//     à la ponctuation près) ; les cas révélés (décrits hors du jeu) sortent de la mesure dès que le moteur change.
//     Puis : les lectures que le contexte de la Fed décide restent fermées ; un chiffre étranger et un titre en prose hors des
//     États-Unis, deux natures fermées (la Banque du Japon, une détente avec la Chine) ; la pastille « Non tranché » (jamais
//     « le titre est ambigu ») ; les deux lectures (jamais un chiffre inventé, jamais le mécanisme d'un sens) ; le marché qui
//     tranche sur des bougies fabriquées (le seuil, à l'inverse, trop tôt, trop tard, marché fermé, source muette, l'heure de
//     New York et son changement d'heure, la fenêtre d'un titre tombé en fin de bougie, une autre nouvelle mêlée au quart
//     d'heure — le CPI, une décision de la Banque du Japon —, jamais une ligne de la même publication : le rapport sur
//     l'emploi, le PIB, l'ISM) ; une plaque qui ne se contredit pas.
//  2. Dans la page (horloge de Playwright) : les pastilles du fil (« Non tranché » hors des catégories ouvertes, les chiffres
//     gardent leur sens), la marque du marché (rien avant 3 minutes, ni sous le seuil, ni marché fermé, ni source muette, ni
//     quand une annonce se mêle au quart d'heure), une seule série du NQ pour tout le fil, la plaque (la carte « Non tranché »,
//     ce qui a été mesuré, les deux lectures, la ligne du marché, « à l'inverse », « n'a pas tranché », « impossible d'isoler »),
//     le titre en grand et le briefing, rien de natif, aucun title, rien ne déborde, le clair.
import fs from 'fs';import vm from 'vm';import crypto from 'crypto';
import {ouvrir,empireGros,S} from './base.mjs';
import {api,apiBib} from './mtdonnees.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600,clair=process.env.JD_CLAIR==='1';
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const info=m=>console.log('     '+m);
const lire=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');

// ══════════ 1. Sans navigateur ══════════
const NEWS=lire('../trading/news.js'),AFF=lire('../trading/news-affiche.js'),TRJ=lire('../trading/trading.js');
// L'horloge de la partie 1 : un mercredi en pleine séance (14 octobre 2026, 15:00 UTC), pour que rien ne dépende de l'heure du
// lancement (les bougies fabriquées sautent la pause des futures, de 21:00 à 22:00 UTC) ; le titre des bougies tombe à 14:31.
const FIXE=Date.parse('2026-10-14T15:00:00Z');
const ctx={MT_ICO:{},console,MT:{fed:{d:null},fil:{titres:[],fr:{},rouges:{}},oblig:{},cotes:{},resultats:{},__evts:[]}};
vm.createContext(ctx);
vm.runInContext('Date.now=function(){return '+FIXE+'};',ctx);
vm.runInContext(/var MT_PAYS=\{[\s\S]*?\};/.exec(TRJ)[0]+'\n'
  +'function mtFedReunions(now){var D=MT.fed.d;return D?D.reunions:[]}function mtProba(p){return Math.round(p*100)+" %"}function mtDateC(iso){return iso}\n'
  +'function mtGet(){return new Promise(function(){})}function mtMarche(){return {etat:MT.__etat||"us"}}function mtIco(){return ""}'
  +'function mtCalEvts(){return MT.__evts||[]}function mtNomCourt(e){return e?String(e.titre).replace(/\\s+m\\/m$/i,"").slice(0,24):""}'
  +'function esc(x){return String(x==null?"":x).replace(/[&<>"\']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;","\'":"&#39;"}[c]})}'
  +'function mtHM(t){var d=new Date(t);return ("0"+d.getUTCHours()).slice(-2)+":"+("0"+d.getUTCMinutes()).slice(-2)}'
  +'function mtPct(x){return (x>0?"+":x<0?"−":"")+Math.abs(x).toFixed(2).replace(".",",")+" %"}\n'
  +NEWS+'\n'+AFF,ctx,{filename:'news.js+news-affiche.js'});
const REG={inflation:{hausse:.55,statu:.45,baisse:0},croissance:{baisse:.82,statu:.18,hausse:0},equilibre:{statu:.86,hausse:.1,baisse:.04}};
const regime=k=>{ctx.MT.fed.d=k?{reunions:[Object.assign({date:'2026-12-09',veille:{}},REG[k])]}:null};
const lireT=(t,f,r)=>ctx.mtNxLire(t,f||'',{rouge:!!r}),evt=(e,r)=>ctx.mtNxLireEvt(e,r||null);
const AX=vm.runInContext('MT_NX_A',ctx),RG=AX.regle;
const SCEL_TXT=lire('./mt-news-scelle.json'),SCEL=JSON.parse(SCEL_TXT).cas,FIG=JSON.parse(lire('./mt-news-neufs.json')),BAT=JSON.parse(lire('./mt-news-cas.json')),REELS=JSON.parse(lire('./mt-news.json'));
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const pc=(j,n)=>n?Math.round(j/n*1000)/10+' %':'—';
const envers=(v,acc)=>(v==='favorable'&&acc.includes('defavorable')&&!acc.includes('favorable'))||(v==='defavorable'&&acc.includes('favorable')&&!acc.includes('defavorable'));

// ── Le jeu scellé reste scellé : le même fichier, aucun de ses titres ailleurs dans les tests ni dans les notes (la batterie de
//    réglage, un témoin, des données), même à la ponctuation ou à la casse près ; aucune de ses annonces dans la batterie ──
const nz=s=>String(s==null?'':s).replace(/[‘’]/g,"'").replace(/[^\p{L}\p{N}%'\s]/gu,' ').replace(/\s+/g,' ').trim().toLowerCase();
const fmt=(v,u)=>v==null||v===''?'':String(v)+(u||'');
const sigCal=(titre,a,p,q)=>[titre,a,p,q].map(nz).join('|');
const bc=new Set(BAT.cal.map(c=>sigCal(c.e.titre,(c.r||{}).actuel,(c.r||{}).prevu||c.e.prevu,(c.r||{}).prec||c.e.prec)));
const DIR=new URL('./',import.meta.url).pathname,NOTES=new URL('../../.claude/rules/',import.meta.url).pathname;
const arbo=(d,r)=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?(/^(?:node_modules|shots|fcache)$/.test(x.name)?[]:arbo(d+x.name+'/',r+x.name+'/')):[r+x.name]);
const TXT=arbo(DIR,'').filter(f=>/\.(?:mjs|js|json|md|txt|py|rules|html?|csv)$/.test(f)&&!/^mt-news-(?:scelle|neufs)\.json$/.test(f)).map(f=>[f,DIR+f])
  .concat(fs.existsSync(NOTES)?fs.readdirSync(NOTES).filter(f=>/\.md$/.test(f)).map(f=>['.claude/rules/'+f,NOTES+f]):[]);
const CORPUS=TXT.map(([f,p])=>[f,' '+nz(fs.readFileSync(p,'utf8'))+' ']);
const ouTitre=c=>{const n=' '+nz(c.t)+' ';return CORPUS.filter(([,s])=>s.includes(n)).map(([f])=>f)};
const fuites=[],communs=[];
SCEL.forEach(c=>{if(c.t){const L=ouTitre(c);if(L.includes('mt-news-cas.json'))communs.push(c.id);if(L.length&&!FIG.deja[c.id])fuites.push(c.id+' ('+L.join(', ')+')')}
  else if(bc.has(sigCal(c.evt.titre,fmt(c.evt.reel,c.evt.unite),fmt(c.evt.prevu,c.evt.unite),fmt(c.evt.prec,c.evt.unite)))){communs.push(c.id);if(!FIG.deja[c.id])fuites.push(c.id+' (mt-news-cas.json)')}});
const dejaF=Object.keys(FIG.deja||{}),idsBat=BAT.fil.concat(BAT.cal).concat(BAT.regimes.flatMap(R=>R.cas)).map(c=>c.id||'').filter(i=>/^sc\d{3}$/i.test(i));
ok(sha(SCEL_TXT)===FIG.jeu.sha256&&SCEL.length===200&&new Set(SCEL.map(c=>c.id)).size===200,'le jeu scellé n’a pas changé (200 cas, empreinte '+sha(SCEL_TXT).slice(0,12)+'… ; une étiquette se conteste, elle ne se corrige pas dans le fichier)');
ok(TXT.length>=150&&TXT.some(([f])=>f==='mt-news-cas.json')&&!fuites.length&&JSON.stringify(communs.slice().sort())===JSON.stringify(dejaF.slice().sort())&&!idsBat.length,
  'aucun titre du jeu scellé ailleurs ('+TXT.length+' fichiers des tests et des notes, à la ponctuation et à la casse près) ni aucune de ses annonces dans la batterie de réglage'
  +(dejaF.length?' (sauf '+dejaF.map(k=>k+' = '+FIG.deja[k]).join(', ')+', identiques à des cas de la batterie écrits avant lui : hors de la mesure)':'')
  +(fuites.length?' — FUITES : '+fuites.join(' ; '):'')+(idsBat.length?' — identifiants : '+idsBat.join(', '):''));
// Les cas révélés (décrits hors du jeu : un rapport, un témoin) comptent tant que le moteur n'a pas changé depuis qu'ils l'ont été
// (FIG.reveles.moteur) ; dès qu'il change, ils sortent de la mesure — le moteur a pu être réglé en les connaissant.
const REV=FIG.reveles||{cas:{}},revHors=!!REV.moteur&&sha(NEWS)!==REV.moteur,horsMesure=c=>!!(FIG.deja||{})[c.id]||(revHors&&!!REV.cas[c.id]);
ok(Object.keys(REV.cas).length>=10&&Object.keys(REV.cas).every(k=>SCEL.some(c=>c.id===k)&&!(FIG.deja||{})[k]),Object.keys(REV.cas).length+' cas révélés (décrits hors du jeu) : '
  +(revHors?'le moteur a changé depuis, ils sortent de la mesure':'comptés tant que news.js reste '+String(REV.moteur).slice(0,12)+'…, hors de la mesure dès qu’il change'));

// ── La mesure du moteur du moment sur le jeu scellé : par nature, et par nature|fiabilité ──
const lireScelle=c=>{if(c.evt){const e=c.evt,ev={id:'cal-'+c.id,titre:e.titre,pays:e.pays,impact:e.impact,ts:FIXE-600e3,prevu:fmt(e.prevu,e.unite),prec:fmt(e.prec,e.unite)};
  return evt(ev,{actuel:fmt(e.reel,e.unite),prevu:ev.prevu,prec:ev.prec})}return lireT(c.t,c.f,c.r)};
function mesurer(k){
  regime(k||'');const M={},L=[];
  SCEL.filter(c=>!horsMesure(c)).forEach(c=>{const A=lireScelle(c),acc=c.exp.v,v=A.verdict,j=acc.includes(v),e=envers(v,acc),cat=ctx.mtNxACat(A);
    [cat.split('|')[0],cat].forEach(q=>{const m=M[q]||(M[q]=[0,0,0]);if(j)m[0]++;m[1]++;if(e)m[2]++});
    L.push({id:c.id,cat,vu:ctx.mtNxASensVu(A),inc:ctx.mtNxAIncertain(A),v,juste:j,envers:e,pen:!!(A.lec||{}).pen,A,c})});
  regime('');return {M,L};
}
const {M:MS,L:LS}=mesurer('');
// Figer la mesure (8 novembre 2026) : JD_MESURE_JSON=<fichier> écrit la mesure du moteur du moment — des comptes par catégorie,
// jamais un cas (la règle d'or du jeu scellé) —, à recopier dans mt-news-neufs.json et MT_NX_A.mesure.
if(process.env.JD_MESURE_JSON)fs.writeFileSync(process.env.JD_MESURE_JSON,JSON.stringify({mesure:MS,cas:LS.length,moteur:sha(NEWS),affiches:LS.filter(x=>x.vu).length,
  affichesJustes:LS.filter(x=>x.vu&&x.juste).length,envers:LS.filter(x=>x.envers).length,nonTranchesEnvers:LS.filter(x=>x.inc&&x.envers).length}));
const passe=k=>{const m=MS[k];return !!m&&m[1]>=AX.minCas&&m[0]/m[1]>=AX.juste&&!m[2]};
const cle=k=>k.split('|')[0]+(k.includes('|')?'1':'0')+k;
const cats=[...new Set([...Object.keys(MS),...Object.keys(FIG.mesure||{}),...Object.keys(RG)])].sort((a,b)=>cle(a).localeCompare(cle(b)));
info('La mesure sur le jeu scellé ('+LS.length+' cas), moteur du moment — [acceptables/cas, à l’envers] ; ▲▼ = ouverte, ⇕ = « Non tranché »');
cats.forEach(k=>{const m=MS[k]||[0,0,0],f=(FIG.mesure||{})[k];
  info('  '+(RG[k]?'▲▼ ':'⇕  ')+(k.includes('|')?'   '+k:k).padEnd(26)+(m[0]+'/'+m[1]).padEnd(7)+pc(m[0],m[1]).padEnd(8)+(m[2]?m[2]+' à l’envers':'').padEnd(13)+(f&&JSON.stringify(f)!==JSON.stringify(m)?'figée '+f.join('/'):''))});
// LE GARDE-FOU : chaque catégorie ouverte tient la règle avec le moteur du moment.
const ouvertes=Object.keys(RG).filter(k=>RG[k]),sous=ouvertes.filter(k=>!passe(k));
ok(AX.juste===.95&&AX.minCas===15&&FIG.regle.juste===AX.juste&&FIG.regle.minCas===AX.minCas&&FIG.regle.envers===0&&ouvertes.length&&!sous.length,
  'le garde-fou : chaque catégorie ouverte tient la règle sur le jeu scellé avec le moteur du moment (au moins 15 cas, 95 % de lectures acceptables, aucun sens à l’envers) — '
  +ouvertes.map(k=>k+' '+(MS[k]||[0,0]).slice(0,2).join('/')+((MS[k]||[])[2]?' ('+MS[k][2]+' à l’envers)':'')).join(', ')+(sous.length?' — SOUS LA RÈGLE : '+sous.join(', ')+' (fermer la catégorie, ou corriger le moteur sans regarder le jeu scellé)':''));
// La mesure figée (mt-news-neufs.json) et celle que la plaque affiche (MT_NX_A.mesure) sont celles du moteur du moment.
const differe=(F)=>[...new Set([...Object.keys(F||{}),...Object.keys(MS)])].filter(k=>JSON.stringify((F||{})[k])!==JSON.stringify(MS[k]));
const dF=differe(FIG.mesure),dA=differe(AX.mesure);
ok(!dF.length&&!dA.length&&JSON.stringify([...FIG.ouvertes].sort())===JSON.stringify([...ouvertes].sort()),
  'la mesure figée (mt-news-neufs.json) et celle que la plaque affiche (MT_NX_A.mesure) sont celles du moteur du moment, et la règle ouvre ce que dit la mesure figée ('+FIG.ouvertes.join(', ')+')'
  +(dF.length||dA.length?' — à refaire et à figer : '+[...new Set(dF.concat(dA))].map(k=>k+' '+JSON.stringify(MS[k]||null)).join(', '):''));
info(sha(NEWS)===FIG.moteur.sha256?'moteur mesuré : news.js '+FIG.moteur.sha256.slice(0,12)+'… (celui du moment)':'news.js a changé depuis la mesure figée ('+FIG.moteur.sha256.slice(0,12)+'… → '+sha(NEWS).slice(0,12)+'…) : la mesure refaite le juge ci-dessus');
{const L=cats.filter(k=>!RG[k]&&passe(k));if(L.length)info('passeraient la règle, à ouvrir avec l’utilisateur : '+L.join(', '))}
// Les sens affichés parmi les cas du jeu scellé : aucun à l'envers.
{const vus=LS.filter(x=>x.vu),faux=vus.filter(x=>!x.juste),inc=LS.filter(x=>x.inc);
  // Autant de sens affichés que de cas dans les catégories ouvertes de la mesure figée.
  const attendus=[...new Set(Object.keys(FIG.mesure).map(k=>k.split('|')[0]))].reduce((n,k)=>n+(RG[k]?FIG.mesure[k][1]:Object.keys(FIG.mesure).filter(q=>q.startsWith(k+'|')&&RG[q]).reduce((m,q)=>m+FIG.mesure[q][1],0)),0);
  ok(vus.length>=40&&vus.length===attendus&&vus.filter(x=>x.juste).length/vus.length>=AX.juste&&!vus.some(x=>x.envers),'parmi les '+LS.length+' cas du jeu scellé, '+vus.length+' montrent leur sens (les catégories ouvertes de la mesure figée : '+attendus+') : '
    +vus.filter(x=>x.juste).length+' acceptables ('+pc(vus.filter(x=>x.juste).length,vus.length)+'), '+(vus.some(x=>x.envers)?vus.filter(x=>x.envers).length:'aucun')+' à l’envers'+(faux.length?' — non acceptés : '+faux.map(x=>x.id+' '+x.v).join(', '):'')
    +' ; '+inc.length+' disent « Non tranché », dont '+inc.filter(x=>x.envers).length+' qui auraient été à l’envers');}
// Le contexte de la Fed : un chiffre dont le contexte a décidé le sens n'a jamais été mesuré (le jeu scellé le suppose inconnu).
{const R=['inflation','croissance','equilibre'].map(k=>{const {L}=mesurer(k),P=L.filter(x=>x.pen);return {k,P,ko:P.filter(x=>!x.inc).map(x=>x.id),env:P.filter(x=>x.envers).length}});
  ok(R.every(r=>r.P.length&&!r.ko.length)&&R.some(r=>r.env),'le sens décidé par le contexte de la Fed reste « Non tranché » ('+R.map(r=>r.k+' : '+r.P.length+' lectures, '+r.env+' à l’envers des étiquettes').join(' ; ')+')'
    +(R.some(r=>r.ko.length)?' — affichés : '+R.map(r=>r.ko.join(' ')).join(' '):''));}
// Les vrais titres du fil (13 octobre 2026) : combien des titres à pastille (urgents et importants) disent « Non tranché ».
{const R=REELS.reels.map(x=>lireT(x.t,x.f,x.r)).filter(A=>A.niv==='urgent'||A.niv==='important'),ri=R.filter(A=>ctx.mtNxAIncertain(A));
  info('vrais titres du fil (mt-news.json) : '+ri.length+' « Non tranché » sur '+R.length+' titres à pastille ('+pc(ri.length,R.length)+') ; leur sens : '
    +[...new Set(R.filter(A=>!ctx.mtNxAIncertain(A)).map(A=>ctx.mtNxANature(A)))].join(', '));
  ok(R.length>=20&&R.filter(A=>!ctx.mtNxAIncertain(A)).every(A=>RG[ctx.mtNxANature(A)]||RG[ctx.mtNxACat(A)]),'parmi les vrais titres du fil, seuls ceux des catégories ouvertes gardent leur sens');}
// Un chiffre ou une annonce d'un autre pays, et un titre en prose que le moteur dit hors des États-Unis : deux natures fermées
// (« etranger », « etranger-prose ») — réunies, elles passaient la règle sans qu'aucune n'ait ses 15 cas (relecture finale du
// 31 octobre). Une détente avec la Chine, une hausse surprise de la Banque du Japon (au fil, au calendrier) : « Non tranché »,
// sans « tensions » ni « aucun lien direct avec le Nasdaq » ; un autre chiffre étranger garde « peu d'effet ».
{regime('');const mel=LS.concat(BAT.fil.slice(0,800).map(c=>({id:c.id,A:lireT(c.t,c.f,c.r)}))).filter(x=>ctx.mtNxANature(x.A)==='etranger'&&!(x.A.kind==='cal'||(x.A.lec||{}).type==='chiffre')).map(x=>x.id);
  const plaque=A=>{const O=ctx.mtNxLecture(A,{});O.tr=null;O.inc=ctx.mtNxAIncertain(A);if(O.inc)ctx.mtNxADeuxSens(A,O);return {O,carte:ctx.mtNxACarteHTML(A,O,'').replace(/<[^>]+>/g,'|'),pil:ctx.mtNxPilHTML(A,{})}};
  const Ac=lireT('China ends military exercises around Taiwan'),Ab=lireT('BoJ Interest Rate Decision Actual 0.75% (Forecast 0.50%, Previous 0.50%)'),
    Ae=evt({id:'boj',titre:'BoJ Policy Rate',pays:'JPY',ts:FIXE-600e3,impact:'High',prevu:'0.50%',prec:'0.50%'},{actuel:'0.75%',prevu:'0.50%',prec:'0.50%'}),
    Ai=lireT('German Ifo Business Climate Actual 87.4 (Forecast 88.0, Previous 87.7)');
  const c=plaque(Ac),b=plaque(Ab),e=plaque(Ae),i=plaque(Ai);
  ok(!mel.length&&!RG.etranger&&!RG['etranger-prose']&&ctx.mtNxANature(Ac)==='etranger-prose'&&c.O.inc&&!/tension/i.test(c.O.sens)&&c.O.scen&&c.O.scen.length===2&&/ne tranche pas une nouvelle de l’étranger/.test(c.carte)
    &&[Ab,Ae,Ai].every(A=>ctx.mtNxANature(A)==='etranger'&&ctx.mtNxAIncertain(A))&&[b,e].every(x=>x.O.nq===AX.etrBc&&/ne tranche pas un chiffre ou une annonce d’un autre pays/.test(x.carte)&&!/lien direct/.test(x.carte+x.O.nq)&&!x.O.scen)
    &&/^Un chiffre publié pour /.test(b.O.sens)&&/^BoJ Policy Rate : une annonce pour le Japon\.$/.test(e.O.sens)&&i.O.nq!==AX.etrBc&&/peu d’effet/.test(i.O.nq)&&/non tranché par Minotor \(chiffres et annonces d’autres pays : /.test(b.pil),
    'un chiffre étranger et un titre en prose hors des États-Unis : deux natures fermées (« etranger » : des chiffres et des annonces seulement'+(mel.length?' — en prose : '+mel.slice(0,6).join(', '):'')
    +') ; une détente avec la Chine : « Non tranché », « '+c.O.sens+' », ses deux lectures ; la Banque du Japon à 0,75 % (fil et calendrier) : « Non tranché », « '+b.O.nq.slice(0,62)+'… »');}

// La pastille : « Non tranché », jamais « le titre est ambigu ».
{const P=(A,o)=>ctx.mtNxPilHTML(A,o||{}),t=h=>h.replace(/<[^>]+>/g,'');
  const pr=lireT("Fed's Logan pours cold water on hopes for a December rate cut",'',true),ch=lireT('US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%)'),neu=lireT('Heavy snow disrupts flights at Chicago O\'Hare');
  const hp=P(pr,{clic:true}),hc=P(ch,{clic:true}),hs=P({verdict:'favorable'},{sansTip:true,long:true,sansSr:true}),hn=P(neu,{});
  const ia=Object.assign({},pr,{src:'ia',verdict:'defavorable'}),hi=P(ia,{});
  const gl=AX.glyphe,G=vm.runInContext('MT_NX_V',ctx);
  ok(/^<span class="mt-nx-v inc" data-tip="Pour le Nasdaq : non tranché par Minotor \(propos de la Fed : sa lecture n’y est pas assez sûre\) · ampleur habituelle \w+ · La Fed · un clic sur le titre pour comprendre">/.test(hp)
    &&t(hp)==='Pour le Nasdaq : Non tranché'&&hp.includes(gl)&&!Object.values(G).some(V=>hp.includes(V.g))&&gl!==G.neutre.g&&gl!==G.double.g,
    'des propos de la Fed : « Non tranché » (⇕ gris, ni ● ni ◆), sa bulle dit pourquoi (« '+((/data-tip="([^"]*)"/.exec(hp)||[])[1]||'').split(' · ')[0]+' ») — '+pr.verdict+' pour le moteur, lecture '+pr.lec.conf);
  ok(/class="mt-nx-v def"/.test(hc)&&t(hc)==='Pour le Nasdaq : Défavorable'&&/class="mt-nx-v fav"/.test(hs)&&t(hs)==='Plutôt favorable'&&/class="mt-nx-v def"/.test(hi)&&/mt-nx-v inc/.test(hn),
    'un chiffre américain garde son sens (CPI ▼), le scénario du compte à rebours aussi (▲), et la lecture de l’IA (jamais mesurée, inactive) ; un titre sans signal ne tranche pas');
  ok(/^Explication : non tranché par Minotor pour le Nasdaq \(propos de la Fed : sa lecture n’y est pas assez sûre\)\.$/.test(ctx.mtNxDire(pr))&&/plutôt défavorable/.test(ctx.mtNxDire(ch)),'le lecteur d’écran : « '+ctx.mtNxDire(pr)+' »');
  // Jamais « ce titre peut se lire dans les deux sens » ni « ambigu » : c'est la lecture de Minotor qui n'est pas assez sûre.
  const ko=[];regime('');
  LS.concat(BAT.fil.slice(0,600).map(c=>({id:c.id,A:lireT(c.t,c.f,c.r)}))).forEach(x=>{const A=x.A;if(!ctx.mtNxAIncertain(A))return;
    const O=ctx.mtNxLecture(A,{inverse:true});O.tr=null;O.inc=true;ctx.mtNxADeuxSens(A,O);
    const tx=[P(A,{clic:true}),ctx.mtNxDire(A),O.sens,O.nq,ctx.mtNxACarteHTML(A,O,'')].join(' ');
    if(/(?:se lire|lu) dans les deux sens|ambigu|sens incertain/i.test(tx))ko.push(x.id)});
  ok(!ko.length&&!/se lire dans les deux sens|ambigu|Sens incertain|lus? justes?|titres? de test/i.test(AFF.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'')),'jamais « ce titre peut se lire dans les deux sens » ni « ambigu » (bulle, lecteur d’écran, carte, réaction habituelle) ; « bien lus » sur des « titres d’essai », plus « lus justes » sur des « titres de test »'+(ko.length?' — '+ko.slice(0,8).join(', '):''));}
// Un chiffre d'activité que le contexte de la Fed fait pencher : « Non tranché », ses deux lectures, le contexte sans son penchant.
{regime('inflation');const A=lireT('US Nonfarm Payrolls Actual 263K (Forecast 140K, Previous 120K)','',true),O=ctx.mtNxLecture(A,{});O.tr=null;O.inc=ctx.mtNxAIncertain(A);if(O.inc)ctx.mtNxADeuxSens(A,O);
  const tip=(/data-tip="([^"]*)"/.exec(ctx.mtNxPilHTML(A,{}))||[])[1]||'',carte=ctx.mtNxACarteHTML(A,O,'').replace(/<[^>]+>/g,'|');
  regime('');const A0=lireT('US Nonfarm Payrolls Actual 263K (Forecast 140K, Previous 120K)','',true);
  ok(A.lec.pen&&A.verdict==='defavorable'&&O.inc&&/contexte de la Fed, jamais mesuré/.test(tip)&&!O.mc&&O.scen&&O.scen.length===2&&/^S’il rassure sur l’économie$/.test(O.scen[0].t)&&O.scen[0].v==='favorable'
    &&/^S’il fait craindre l’inflation$/.test(O.scen[1].t)&&/^Selon ce que le marché craint le plus/.test(O.nq)&&O.nu.some(x=>/^La Fed penche vers une hausse de taux \(55 %[^)]*\)\.$/.test(x))&&!O.nu.some(x=>/un chiffre fort pèse/.test(x))
    &&/Chiffre d’activité lu selon le contexte de la Fed · jamais mesuré sur des titres d’essai/.test(carte)&&/ce chiffre pèse sur le Nasdaq ou le soutient\./.test(carte)&&!ctx.mtNxAIncertain(A0)&&A0.verdict==='double',
    'un NFP fort quand la Fed penche vers une hausse : le moteur dit ▼ « selon le contexte », jamais mesuré → « Non tranché », ses deux lectures (« '+O.scen.map(s=>s.t).join(' » ▲ · « ')+' » ▼), le contexte sans son penchant ; sans contexte : ◆ (mesuré)');}

// Les deux lectures d'un titre non tranché : le sujet seul, les réactions habituelles des deux sens, aucun mécanisme, aucun
// chiffre inventé (un nombre vient du titre, du poids d'une valeur dans le Nasdaq 100 ou d'une année citée).
{const ko=[],num=s=>(String(s).replace(/Nasdaq 100/g,'Nasdaq').match(/\d+(?:[.,]\d+)?/g)||[]);let n2=0;
  regime('');
  LS.filter(x=>x.c.t).map(x=>x.c).concat(BAT.fil.slice(0,400)).forEach(c=>{const A=lireT(c.t,c.f,c.r);if(!ctx.mtNxAIncertain(A))return;
    const O=ctx.mtNxLecture(A,{inverse:true});O.tr=null;O.inc=true;ctx.mtNxADeuxSens(A,O);
    // Des résultats chiffrés gardent la phrase du moteur (l'écart calculé : « +2 200,0 % », vérifié par mtnews.mjs) : hors du compte.
    const txt=[ctx.mtNxANature(A)==='resultats'?'':O.sens,O.nq].concat((O.scen||[]).map(s=>s.t+' '+s.x)).join(' '),pb=[];
    if(O.mc)pb.push('mécanisme');
    if(O.scen){n2++;if(O.scen.length!==2||O.scen[0].v!=='favorable'||O.scen[1].v!=='defavorable'||O.scen.some(s=>!/^D’habitude|^Le marché|^La volatilité/.test(s.x)))pb.push('lectures '+JSON.stringify(O.scen.map(s=>s.v)))}
    if(ctx.mtNxANature(A)!=='resultats'&&/se montre plutôt|plutôt « (?:colombe|faucon) » :|une surprise « |penche vers|plutôt une (?:bonne|mauvaise) nouvelle|sans pencher|sans signal net/.test(O.sens))pb.push('sujet « '+O.sens+' »');
    if(O.nu.some(x=>/^Le marché réagit à l’inverse|^La tournure compte|^La condition est exigeante|garder les taux inchangés/.test(x)))pb.push('nuance d’un sens');
    num(txt).forEach(x=>{const v=x.replace(',','.');if(!c.t.includes(x)&&!c.t.includes(v)&&!/^(?:19|20)\d\d$/.test(x)&&+v!==A.poids&&!(A.mv&&+v===A.mv))pb.push('nombre '+x)});
    if(/achète|vends|achat|vente/i.test(txt))pb.push('conseil');
    if(pb.length)ko.push(c.id+' '+c.t.slice(0,50)+' → '+pb.join(', '))});
  ok(!ko.length&&n2>=50,'les deux lectures ('+n2+' titres) : le sujet sans le ton, ▲ puis ▼ avec leurs réactions habituelles, aucun mécanisme, aucun chiffre inventé, aucun conseil'
    +(ko.length?' — '+ko.slice(0,8).join(' | ')+(ko.length>8?' … (+'+(ko.length-8)+')':''):''));
  const A=lireT("Fed's Logan pours cold water on hopes for a December rate cut"),O=ctx.mtNxLecture(A,{});O.tr=null;O.inc=true;ctx.mtNxADeuxSens(A,O);
  // (8 novembre 2026 : le sujet dit précisément, sans le ton — « parle d’une baisse de taux en décembre »)
  ok(/^Logan, de la Fed, parle d’une baisse de taux en décembre\.$/.test(O.sens)&&/« colombe »/.test(O.scen[0].t)&&/« faucon »/.test(O.scen[1].t)&&/^Selon la façon dont le marché le lit\. D’habitude, il tranche/.test(O.nq),
    'Logan : « '+O.sens+' » ; « '+O.scen[0].t+' » ▲ · « '+O.scen[1].t+' » ▼ ; « '+O.nq.slice(0,40)+'… »');
  const Am=lireT('Micron Q1 EPS $1.79 vs. Est. $1.75; Q2 EPS Guidance $1.43 vs. Est. $1.92','',true),Om=ctx.mtNxLecture(Am,{});Om.tr=null;Om.inc=ctx.mtNxAIncertain(Am);if(Om.inc)ctx.mtNxADeuxSens(Am,Om);
  const cm=ctx.mtNxACarteHTML(Am,Om,'').replace(/<[^>]+>/g,'|');
  ok(Om.inc&&/1,79 \$/.test(Om.sens)&&Om.scen&&/salue la publication/.test(Om.scen[0].t)&&/la prévision et la réaction de l’action/.test(cm)&&/Résultats d’entreprise chiffrés · \d+ bien lus sur \d+ titres d’essai(?:, \d+ à l’envers)?/.test(cm),
    'des résultats chiffrés (Micron : BPA battu, prévision manquée) ne tranchent plus : leurs chiffres tels quels, « '+(Om.scen||[{}])[0].t+' » / « '+(Om.scen||[{},{}])[1].t+' », ce qui a été mesuré');}

// Le marché tranche : des bougies de 5 min fabriquées (le NQ), relatives à maintenant.
{const R=AX.rx,now=FIXE,M5=3e5,j0=Math.floor(now/M5)*M5,N=2*288+40,B=[];
  // Deux jours de bougies calmes (±0,05 %), sans la pause des futures ; puis la fenêtre du titre.
  for(let k=N;k>0;k--){const t=j0-k*M5,pu=new Date(t).getUTCHours()===21;if(pu)continue;const o=B.length?B[B.length-1][4]:25000,e=.0005*Math.sin(k*1.7);B.push([t,o,o*(1+Math.abs(e)),o*(1-Math.abs(e)),+(o*(1+e)).toFixed(4)])}
  const RX=vm.runInContext('MTNX.rx',ctx),pose=b=>{RX[R.sym]={t:now,d:{b,p:b[b.length-1][4],maj:now}}};
  const t0=j0-6*M5+60e3;   // un titre une minute après le début d'une bougie, il y a 29 minutes : le quart d'heure est passé
  const i0=B.findIndex(b=>b[0]<=t0&&t0<b[0]+M5),fen=(pct,dec)=>{const b=B.map(x=>x.slice()),a=i0+(dec||0),o=b[a][1];for(let m=0;m<3;m++){const oo=m?b[a+m-1][4]:o,c=o*(1+pct/100*(m+1)/3);b[a+m]=[b[a+m][0],oo,Math.max(oo,c),Math.min(oo,c),c]}
    for(let m=a+3;m<b.length;m++){const c0=b[m-1][4],r=b[m][4]/b[m][1];b[m]=[b[m][0],c0,c0*1.0002,c0*.9998,c0*r]}return b};
  pose(B);const X0=ctx.mtNxATranche({kind:'fil',niv:'important',d:t0});
  ok(X0&&X0.complet&&!X0.net&&X0.n===3&&X0.deb===B[i0][0]&&X0.sigma>.03&&X0.sigma<.08&&Math.abs(X0.seuil-Math.max(.2,2.5*X0.sigma*Math.sqrt(3)))<1e-12,'le seuil : max(0,20 %, 2,5 × l’écart habituel d’une bougie ('
    +(X0&&X0.sigma.toFixed(3))+' %) × √3) = '+(X0&&X0.seuil.toFixed(3))+' % ; un marché calme ne tranche pas');
  const s=X0.seuil;
  // Un titre anodin (ni important, ni urgent, ni chiffre, ni résultats) ne se voit jamais prêter le mouvement (8 novembre 2026).
  ok(ctx.mtNxATranche({kind:'fil',d:t0})===null&&ctx.mtNxATranche({kind:'fil',d:t0,niv:'',lec:{type:'theme'}})===null,'un titre anodin : aucune lecture du marché, jamais le mouvement prêté');
  pose(fen(-(s-.01)));const Xa=ctx.mtNxATranche({kind:'fil',niv:'important',d:t0});
  pose(fen(-(s+.005)));const Xb=ctx.mtNxATranche({kind:'fil',niv:'important',d:t0});
  pose(fen(s+.3));const Xc=ctx.mtNxATranche({kind:'fil',niv:'important',d:t0});
  ok(Xa&&!Xa.net&&Xb&&Xb.net&&Xb.sens==='defavorable'&&Xc&&Xc.net&&Xc.sens==='favorable','sous le seuil (−'+(s-.01).toFixed(3)+' %) : rien ; au seuil (−'+(s+.005).toFixed(3)+' %) : ▼ ; au-dessus (+'+(s+.3).toFixed(2)+' %) : ▲');
  // Un titre tombé après la 3e minute de sa bougie : la fenêtre part de la suivante (pas trois minutes d'avant le titre).
  {const tt=B[i0][0]+4*60e3;pose(fen(.9,1));const Xt=ctx.mtNxATranche({kind:'fil',niv:'important',d:tt}),tt2=B[i0][0]+2*60e3+59e3,Xu=ctx.mtNxATranche({kind:'fil',niv:'important',d:tt2});
    ok(Xt&&Xt.deb===B[i0+1][0]&&Xt.net&&Xu&&Xu.deb===B[i0][0],'un titre tombé à la 4e minute de sa bougie : la fenêtre part de la bougie suivante (un titre à 2 min 59 s : de la sienne)');}
  // La ligne de la plaque : « Le marché l'a lu », « à l'inverse » d'un sens affiché, « n'a pas tranché ».
  const Ach=Object.assign(lireT('US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%)'),{kind:'fil',d:t0}),Apr=Object.assign(lireT("Fed's Logan pours cold water on hopes for a December rate cut"),{kind:'fil',d:t0});
  const ligne=(A,X)=>ctx.mtNxATrHTML(A,{tr:X,inc:ctx.mtNxAIncertain(A)}).replace(/<[^>]+>/g,'');
  const l1=ligne(Ach,Xc),l2=ligne(Apr,Xb),l3=ligne(Ach,X0);
  ok(/^Le marché l’a lu à l’inverse : plutôt favorable · NQ \+\d,\d\d % dans le quart d’heure après\s\d\d:\d\d$/.test(l1)&&/^Le marché l’a lu : plutôt défavorable · NQ −0,\d\d % dans le quart d’heure après\s\d\d:\d\d$/.test(l2)
    &&/^Le marché n’a pas tranché · NQ [+−]?0,\d\d % dans le quart d’heure après\s\d\d:\d\d, dans son bruit habituel$/.test(l3)&&!/différé|retard|achète|vends/i.test(l1+l2+l3),
    'la ligne de la plaque : « '+l1+' » · « '+l2+' » · « '+l3+' »');
  // Le fil : la marque d'un titre non tranché, une fois la réaction nette ; sa réaction en entier pour le lecteur d'écran.
  pose(fen(-.6));ctx.MT.fil.titres=[];const mk=ctx.mtNxMetaHTML(Object.assign({},Apr,{niv:'urgent'}));
  ok(/<span class="mt-nx-v inc"[^>]*>.*?<\/span><\/span><span class="mt-nx-a-mk def" data-tip="Le marché l’a lu : plutôt défavorable · NQ −0,\d\d % dans le quart d’heure après\s\d\d:\d\d">/.test(mk)&&/>Marché<\/span><\/span>/.test(mk)
    &&/<span class="mt-sr">Le marché l’a lu : plutôt défavorable, NQ −0,\d\d % dans le quart d’heure après\s\d\d:\d\d<\/span>/.test(mk),
    'dans le fil : « Non tranché » puis la marque « ▼ Marché » ; sa variation et son heure aussi pour le lecteur d’écran, pas seulement dans la bulle');
  ok(/^Explication : non tranché par Minotor pour le Nasdaq \(propos de la Fed : sa lecture n’y est pas assez sûre\) ; le marché l’a lu : plutôt défavorable, NQ −0,\d\d % dans le quart d’heure après\s\d\d:\d\d\.$/.test(ctx.mtNxDire(Apr)),
    'le lecteur d’écran d’un titre que le marché a tranché : « '+ctx.mtNxDire(Apr)+' »');
  // Une autre nouvelle dans le même quart d'heure : le CPI à 14:30, un titre en prose à 14:31 — aucune marque, rien de retenu.
  {const tc=t0-60e3,A=Object.assign({},Apr,{niv:'urgent',id:'w1'});ctx.MT.__evts=[{id:'cpi',titre:'CPI m/m',pays:'USD',ts:tc,impact:'High',prevu:'0.3%',prec:'0.4%'}];
    const X=ctx.mtNxATranche(A),mkm=ctx.mtNxMetaHTML(A),lm=ligne(A,X),dm=ctx.mtNxDire(A),O=ctx.mtNxLecture(A,{});O.tr=X;O.inc=true;ctx.mtNxADeuxSens(A,O);const cm=ctx.mtNxACarteHTML(A,O,'').replace(/<[^>]+>/g,'|');
    // Le CPI lui-même (le titre du fil à 14:30:04) : la même publication que l'annonce, rien ne s'y mêle.
    const Ac=Object.assign(lireT('US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%)'),{kind:'fil',d:tc+4e3,id:'c1'}),Xcpi=ctx.mtNxATranche(Ac);
    // Un autre chiffre important à la même minute (les ventes au détail) : il s'y mêle.
    ctx.MT.fil.titres=[{id:'j1',t:'US Retail Sales MoM Actual 0.9% (Forecast 0.3%, Previous 0.1%)',d:tc+5e3}];const Xcpi2=ctx.mtNxATranche(Ac);
    // Le même orateur, deux titres : ils ne se mêlent pas ; un autre titre urgent, si.
    ctx.MT.__evts=[];ctx.MT.fil.titres=[{id:'w2',t:"Fed's Logan: I'd need to see clear evidence before backing another cut",d:t0+120e3,r:1}];const Xw=ctx.mtNxATranche(Object.assign({},A,{qui:'Logan'}));
    ctx.MT.fil.titres.push({id:'tr',t:'Trump says he will impose 100% tariffs on semiconductors',d:t0+150e3,r:1});const Xt2=ctx.mtNxATranche(Object.assign({},A,{qui:'Logan'}));
    ctx.MT.fil.titres=[];
    ok(X&&X.net&&X.melee&&mkm.indexOf('mt-nx-a-mk')<0&&/^Impossible d’isoler ce titre · le marché a bougé avec l’annonce « Inflation \(CPI\) » de \d\d:\d\d · NQ −0,\d\d % dans le quart d’heure après\s\d\d:\d\d$/.test(lm)
      &&!O.scen.some(s=>s.on)&&/le marché a bougé avec d’autres nouvelles/.test(cm)&&!/le marché l’a lu/.test(dm)
      &&Xcpi&&Xcpi.net&&!Xcpi.melee&&Xcpi2&&Xcpi2.melee&&/^le chiffre « [^»]+ » de \d\d:\d\d$/.test(Xcpi2.melee.avec)&&Xw&&!Xw.melee&&Xt2&&Xt2.melee&&/titre urgent/.test(Xt2.melee.avec),
      'le CPI à 14:30, un titre en prose à 14:31 : aucune marque, « '+lm.split(' · NQ')[0]+' », aucune lecture retenue ; le CPI du fil et celui du calendrier ne se mêlent pas, les ventes au détail à la même minute si (« '+(Xcpi2&&Xcpi2.melee?Xcpi2.melee.avec:'—')+' ») ; le même orateur ne se mêle pas à lui-même, un autre titre urgent si');}
  // La même publication, même de familles différentes : le rapport sur l'emploi (NFP, salaire horaire, chômage), au fil et au
  // calendrier ; le PIB, son prix et le PCE du trimestre ; l'ISM et ses prix payés — aucun « Impossible d'isoler » entre eux. Les
  // ventes au détail à la même minute s'y mêlent ; le chômage du Canada (pas une banque centrale), non.
  {const tc=t0-60e3,lf=(id,t,dt)=>({id,t,d:tc+dt,r:1}),lu=x=>Object.assign(lireT(x.t,'',true),{kind:'fil',d:x.d,id:x.id}),U=(id,titre,p,q,pays)=>({id,titre,pays:pays||'USD',ts:tc,impact:'High',prevu:p,prec:q});
    const pub=L=>{ctx.MT.fil.titres=L;return L.map(x=>ctx.mtNxATranche(lu(x)))},seul=X=>!!X&&X.net&&!X.melee,dit=L=>L.map(X=>X?X.melee?X.melee.avec:X.net?'lu':'pas net':'rien').join(' / ');
    const emp=[lf('e1','US Nonfarm Payrolls Actual 263K (Forecast 140K, Previous 120K)',4e3),lf('e2','US Average Hourly Earnings MoM Actual 0.5% (Forecast 0.3%, Previous 0.3%)',5e3),lf('e3','US Unemployment Rate Actual 4.1% (Forecast 4.3%, Previous 4.3%)',6e3)];
    ctx.MT.__evts=[U('nfp','Non-Farm Employment Change','140K','120K'),U('ahe','Average Hourly Earnings m/m','0.3%','0.3%'),U('ur','Unemployment Rate','4.3%','4.3%'),U('cad','Unemployment Rate','6.9%','6.9%','CAD')];
    const Xe=pub(emp),Xc=[ctx.mtNxATranche(evt(ctx.MT.__evts[0],{actuel:'263K',prevu:'140K',prec:'120K'})),ctx.mtNxATranche(evt(ctx.MT.__evts[1],{actuel:'0.5%',prevu:'0.3%',prec:'0.3%'}))];
    const Xr=pub(emp.concat([lf('e4','US Retail Sales MoM Actual 0.9% (Forecast 0.3%, Previous 0.1%)',5e3)]))[0];ctx.MT.__evts=[];
    const Xg=pub([lf('g1','US GDP QoQ Adv Actual 2.8% (Forecast 2.5%, Previous 3.0%)',4e3),lf('g2','US GDP Price Index QoQ Adv Actual 3.6% (Forecast 2.9%, Previous 2.1%)',5e3),lf('g3','US Core PCE Prices QoQ Adv Actual 2.9% (Forecast 2.7%, Previous 2.6%)',6e3)]);
    const Xi=pub([lf('i1','US ISM Manufacturing PMI Actual 47.9 (Forecast 49.4, Previous 49.1)',4e3),lf('i2','US ISM Manufacturing Prices Paid Actual 69.7 (Forecast 62.0, Previous 64.8)',5e3)]);
    ctx.MT.fil.titres=[];
    ok(Xe.every(seul)&&Xc.every(seul)&&Xr&&Xr.melee&&/^le chiffre « Ventes au détail » de \d\d:\d\d$/.test(Xr.melee.avec)&&Xg.every(seul)&&Xi.every(seul),
      'la même publication ne se mêle pas, même de familles différentes : le NFP, le salaire horaire et le chômage (au fil, au calendrier, avec le chômage du Canada à la même minute), le PIB, son prix et le PCE du trimestre, l’ISM et ses prix payés ; les ventes au détail à la même minute, si (« '+(Xr&&Xr.melee?Xr.melee.avec:'—')+' »)'
      +[['emploi',Xe.concat(Xc)],['PIB',Xg],['ISM',Xi]].filter(([,L])=>!L.every(seul)).map(([n,L])=>' — '+n+' : '+dit(L)).join(''));}
  // La Banque du Japon à 14:30 (une annonce à fort impact, puis sa ligne du fil, sans niveau), Logan à 14:31 : le marché a bougé
  // avec elle — aucune marque ; la ligne et l'annonce de la Banque du Japon ne se mêlent pas l'une à l'autre ; une annonce
  // étrangère qui n'est pas une banque centrale (le chômage du Canada) ne se mêle à rien.
  {const tc=t0-60e3,A=Object.assign({},Apr,{niv:'urgent',id:'w1'}),boj={id:'boj',titre:'BoJ Policy Rate',pays:'JPY',ts:tc,impact:'High',prevu:'0.50%',prec:'0.50%'},lb={id:'b1',t:'BoJ Interest Rate Decision Actual 0.75% (Forecast 0.50%, Previous 0.50%)',d:tc+3e3};
    ctx.MT.__evts=[boj];ctx.MT.fil.titres=[];const X1=ctx.mtNxATranche(A),mk1=ctx.mtNxMetaHTML(A),l1=ligne(A,X1),d1=ctx.mtNxDire(A);
    ctx.MT.__evts=[];ctx.MT.fil.titres=[lb];const X2=ctx.mtNxATranche(A);
    ctx.MT.__evts=[boj];const Ab=Object.assign(lireT(lb.t),{kind:'fil',d:lb.d,id:'b1'}),Xb=ctx.mtNxATranche(Ab),Xbe=ctx.mtNxATranche(evt(boj,{actuel:'0.75%',prevu:'0.50%',prec:'0.50%'}));
    // L'heure d'une décision de la Banque du Japon est approximative au calendrier : même quatre minutes après sa ligne, c'est la même.
    ctx.MT.__evts=[Object.assign({},boj,{ts:tc+4*60e3})];const Xb8=ctx.mtNxATranche(Ab);
    ctx.MT.__evts=[{id:'cad',titre:'Unemployment Rate',pays:'CAD',ts:tc,impact:'High',prevu:'6.9%',prec:'6.9%'}];ctx.MT.fil.titres=[];const X3=ctx.mtNxATranche(A);
    // La BCE à 14:15 et sa conférence à 14:45 (la fin de la fenêtre) ne se mêlent pas au CPI de 14:30 ; sa conférence à 14:40, si.
    const Ac=Object.assign(lireT('US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%)'),{kind:'fil',d:tc+4e3,id:'c1'}),bce=(id,titre,ts)=>({id,titre,pays:'EUR',ts,impact:'High',prevu:'',prec:''});
    ctx.MT.__evts=[bce('bce','Main Refinancing Rate',tc-15*60e3),bce('bcp','ECB Press Conference',tc+15*60e3)];
    const X4=[ctx.mtNxATranche(Ac),ctx.mtNxATranche(evt({id:'cpi',titre:'CPI m/m',pays:'USD',ts:tc,impact:'High',prevu:'0.3%',prec:'0.4%'},{actuel:'0.4%',prevu:'0.3%',prec:'0.4%'}))];
    ctx.MT.__evts=[bce('bcp','ECB Press Conference',tc+10*60e3)];const X5=ctx.mtNxATranche(Ac);
    ctx.MT.__evts=[];ctx.MT.fil.titres=[];
    ok(X1&&X1.net&&X1.melee&&mk1.indexOf('mt-nx-a-mk')<0&&!/le marché l’a lu/.test(d1)&&/^Impossible d’isoler ce titre · le marché a bougé avec l’annonce « BoJ Policy Rate » de \d\d:\d\d · NQ /.test(l1)
      &&X2&&X2.melee&&/^la décision de taux de la Banque du Japon de \d\d:\d\d$/.test(X2.melee.avec)&&Xb&&Xb.net&&!Xb.melee&&Xb8&&Xb8.net&&!Xb8.melee&&Xbe&&Xbe.net&&!Xbe.melee&&X3&&X3.net&&!X3.melee
      &&X4.every(X=>X&&X.net&&!X.melee)&&X5&&X5.melee&&/^l’annonce « ECB Press Conference » de \d\d:\d\d$/.test(X5.melee.avec)
      &&ctx.mtNxAFam(lireT('BOJ RAISES POLICY RATE TO 0.75%',''))==='bc-JPY'&&ctx.mtNxAFam(lireT("Fed's Waller: the ECB cut gives us room to wait",''))==='',
      'la Banque du Japon à 14:30, Logan à 14:31 : aucune marque, « '+l1.split(' · NQ')[0]+' » ; avec sa ligne du fil seule (sans niveau) : « '+(X2&&X2.melee?X2.melee.avec:'—')
      +' » ; la ligne et l’annonce de la Banque du Japon ne se mêlent pas l’une à l’autre, même à quatre minutes ; le chômage du Canada ne se mêle à rien ; la BCE à 14:15 et sa conférence à 14:45 ne se mêlent pas au CPI de 14:30 (au fil et au calendrier), sa conférence à 14:40 si ; un titre d’ailleurs qui nomme la Banque du Japon est de sa famille, pas un titre de la Fed qui parle de la BCE');}
  // Une plaque qui ne se contredit pas : le CPI ▼, le quart d'heure ▼, puis un marché reparti dans l'autre sens.
  {const O=ctx.mtNxLecture(Ach,{inverse:true}),av=O.nu.some(x=>/^Le marché réagit à l’inverse de l’habitude/.test(x));O.tr=Xb;O.inc=false;ctx.mtNxAAccord(Ach,O);
    const O2=ctx.mtNxLecture(Ach,{inverse:true});O2.tr=Xc;O2.inc=false;ctx.mtNxAAccord(Ach,O2);
    ok(av&&!O.nu.some(x=>/^Le marché réagit à l’inverse/.test(x))&&O.nu.includes('Depuis, le marché est reparti dans l’autre sens.')&&O2.nu.some(x=>/^Le marché réagit à l’inverse de l’habitude/.test(x)),
      'un sens affiché que le quart d’heure a suivi : plus « réagit à l’inverse de l’habitude », mais « Depuis, le marché est reparti dans l’autre sens. » ; à l’inverse dès le quart d’heure, la nuance reste');}
  // Trop tôt, trop tard, en cours, marché fermé, source muette, l'écart de la même heure.
  pose(fen(-.6));
  const tard=ctx.mtNxATranche({kind:'fil',niv:'important',d:now-25*3600e3}),tot=ctx.mtNxATranche({kind:'fil',niv:'important',d:now-2*60e3});
  const pause=B.find(b=>new Date(b[0]).getUTCHours()===20&&new Date(b[0]).getUTCMinutes()===55),ferme=pause?ctx.mtNxATranche({kind:'fil',niv:'important',d:pause[0]+5*M5+60e3}):'?';
  const encours=(()=>{const b=fen(.9).slice(0,i0+2);RX[R.sym]={t:now,d:{b,p:b[b.length-1][4],maj:b[b.length-1][0]+120e3}};return ctx.mtNxATranche({kind:'fil',niv:'important',d:t0})})();
  delete RX[R.sym];const muet=ctx.mtNxATranche({kind:'fil',niv:'important',d:t0});
  ok(tard===null&&tot===null&&ferme===null&&encours&&!encours.complet&&encours.n===2&&encours.net&&muet===null,
    'rien avant 3 minutes ni après 24 h ; rien quand le marché était fermé à l’instant du titre (la pause des futures) ; en cours : « depuis » ; source muette : rien');
  // L'écart habituel de la même heure les jours d'avant : une heure agitée (l'ouverture) relève le seuil même après trois heures calmes.
  {const b=B.map(x=>x.slice()),h=new Date(b[i0][0]).getUTCHours(),mi=new Date(b[i0][0]).getUTCMinutes();
    for(let m=0;m<i0;m++){const d=new Date(b[m][0]);if(b[m][0]<b[i0][0]-12*3600e3&&Math.abs((d.getUTCHours()*60+d.getUTCMinutes())-(h*60+mi))<=30){const o=b[m][1],c=o*(1+.004*(m%2?1:-1));b[m]=[b[m][0],o,Math.max(o,c),Math.min(o,c),c]}}
    pose(b);const Xh=ctx.mtNxATranche({kind:'fil',niv:'important',d:t0});
    ok(Xh&&Xh.sigma>X0.sigma*3&&Xh.seuil>s,'l’écart habituel de la même heure les jours d’avant (une heure agitée) relève le seuil : '+(Xh&&Xh.seuil.toFixed(2))+' % au lieu de '+s.toFixed(2)+' %');}
  // La même heure se compte à New York : la semaine où New York passe à l'heure d'hiver (dimanche 1er novembre 2026), le lundi
  // 2 à 9:31 (14:31 UTC) se compare à l'ouverture des jours d'avant (13:30 UTC), pas à 14:30 UTC (10:30 à New York).
  {const B2=[],d0=Date.parse('2026-10-26T00:00:00Z'),fin=Date.parse('2026-11-02T14:30:00Z');let c=25000,k=0;
    for(let t=d0;t<=fin;t+=M5,k++){if(new Date(t).getUTCHours()===21)continue;const ny=ctx.mtNxANy(t),ouv=ny>=540&&ny<=600,e=(ouv&&t<fin-12*3600e3?.002:.0003)*(k%2?1:-1),o=c;c=o*(1+e);B2.push([t,o,Math.max(o,c),Math.min(o,c),c])}
    const iA=B2.findIndex(b=>b[0]===Date.parse('2026-11-02T14:30:00Z')),iB=B2.findIndex(b=>b[0]===Date.parse('2026-11-02T13:30:00Z'));
    const sA=ctx.mtNxASigma(B2,iA),sB=ctx.mtNxASigma(B2,iB);
    ok(ctx.mtNxANy(Date.parse('2026-10-30T13:30:00Z'))===570&&ctx.mtNxANy(Date.parse('2026-11-02T14:30:00Z'))===570&&sA>.2&&sB<.06,
      'la même heure se compte à New York : le lundi 2 novembre 2026 (heure d’hiver), 9:30 à New York = 14:30 UTC se compare à l’ouverture des jours d’avant (13:30 UTC) — écart '+sA.toFixed(3)+' % ; 13:30 UTC (8:30 à New York) : '+sB.toFixed(3)+' %');}
  // Une annonce passée (son chiffre tombé) ; une annonce de la Fed passée ; une annonce à venir : rien.
  pose(fen(-.6));
  const Ae=evt({id:'cpi',titre:'CPI m/m',pays:'USD',ts:t0,impact:'High',prevu:'0.3%',prec:'0.4%'},{actuel:'0.4%',prevu:'0.3%',prec:'0.4%'}),Xe=ctx.mtNxATranche(Ae);
  const Af=evt({id:'fomc',titre:'FOMC Statement',pays:'USD',ts:t0,impact:'High',prevu:'',prec:''}),Xf=ctx.mtNxATranche(Af);
  const Av=evt({id:'ppi',titre:'PPI m/m',pays:'USD',ts:now+3600e3,impact:'High',prevu:'0.2%',prec:'0.1%'}),Xv=ctx.mtNxATranche(Av);
  ok(Xe&&Xe.net&&Xe.sens==='defavorable'&&Xf&&Xf.net&&Xv===null,'une annonce tombée et un communiqué de la Fed passé ont leur lecture du marché ; une annonce à venir, aucune');
  ctx.MT.__evts=[];delete RX[R.sym];}
regime('');
// JD_SANS_PAGE=1 : la mesure et le moteur seulement (quelques secondes, sans navigateur).
if(process.env.JD_SANS_PAGE==='1')process.exit(process.exitCode||0);

// ══════════ 2. Dans la page ══════════
const T0=Date.parse('2026-10-14T15:10:00Z');            // mercredi 14 octobre 2026, 17:10 à Paris, 11:10 à New York (séance US)
let maintenant=T0,serieKO=false;const nSerie={};
const M5=3e5,cpi=Date.parse('2026-10-14T12:30:00Z'),ism=Date.parse('2026-10-14T13:00:00Z');
const titres=[
  // [instant, titre, rouge]
  [cpi+4000,'US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%)',0],
  [T0-95*60e3,"Fed's Logan pours cold water on hopes for a December rate cut",1],
  [T0-60*60e3,'Trump says new tariffs on chips are coming soon',1],
  [T0-30*60e3,'European stocks drift as traders await earnings',0],
  [T0-2*60e3,"Fed's Waller: rate cuts still appropriate if inflation keeps cooling",1],
  [Date.parse('2026-10-13T21:20:00Z'),'White House says chip tariffs will go to 50%',1],
  // une minute après l'ISM des services (15:00 à Paris) : le marché bouge, mais avec l'annonce — impossible d'isoler le titre
  [ism+60e3,"Fed's Bowman: labor market risks argue for further easing",1]
];
const fil=()=>({t:maintenant,rg:true,titres:titres.map(([d,t,r],i)=>Object.assign({id:'a'+i,t,d,l:''},r?{r:1}:{})).filter(x=>x.d<=maintenant).sort((a,b)=>b.d-a.d)});
// Le NQ en bougies de 5 min depuis le lundi : calme (±0,05 %), sans la pause des futures (21:00–22:00 UTC) ; les réactions : le CPI
// +0,57 % (à l'inverse de son ▼), l'ISM des services +0,66 % (Bowman une minute après), Logan −0,6 %, Trump plat, Waller +0,5 % une fois passé.
const reactions=[[cpi,.19],[ism,.22],[T0-95*60e3,-.2],[T0-60*60e3,.004],[T0-2*60e3,.25]];
function bougies(jusqua){
  const B=[],deb=Date.parse('2026-10-12T00:00:00Z');let c=25000;
  for(let t=deb,k=0;t+M5<=jusqua+M5;t+=M5,k++){if(new Date(t).getUTCHours()===21)continue;if(t>jusqua)break;
    const o=c,R=reactions.find(([r0])=>t>=Math.floor(r0/M5)*M5&&t<Math.floor(r0/M5)*M5+3*M5),e=R?R[1]/100:.0005*Math.sin(k*1.7);
    c=+(o*(1+e)).toFixed(2);B.push([t,o,Math.max(o,c)+.25,Math.min(o,c)-.25,c])}
  return B;
}
const fed=await api('taux.js',{q:'fed'}),ob=await api('taux.js',{q:'oblig'});
const {p,errs,fin}=await ouvrir(8931,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const sp=(a,b,n=24)=>Array.from({length:n},(_,i)=>+(a+(b-a)*i/(n-1)).toFixed(2));
const cote=(q,pc)=>({p:q,pc,pct:(q-pc)/pc*100,s:sp(pc,q)});
const cotes=()=>({t:maintenant,cotes:{NQ:cote(25150,25000),ES:cote(6800,6790),YM:cote(47120,47010),RTY:cote(2611.4,2598.2),VIX:cote(16.2,16.9),DXY:cote(98.42,98.6),US10Y:cote(4.12,4.1),GC:cote(4102.5,4088),CL:cote(61.2,62.05),BTC:cote(81704,80950)}});
const memo={};
await p.route(/\/api\/(fil|agenda|marche|taux|serie|macro|explique)/,async rt=>{
  const u=new URL(rt.request().url()),q=Object.fromEntries(u.searchParams),f=u.pathname.split('/').pop();
  const json=(b,st)=>rt.fulfill({status:st||200,contentType:'application/json',body:JSON.stringify(b)});
  if(f==='fil')return json(fil());
  if(f==='explique')return json({ia:false,raison:'cle'});
  if(f==='agenda')return json({t:maintenant,evts:[{id:'cpi',titre:'CPI m/m',pays:'USD',ts:cpi,impact:'High',prevu:'0.3%',prec:'0.4%'},{id:'ism',titre:'ISM Services PMI',pays:'USD',ts:ism,impact:'High',prevu:'51.0',prec:'50.8'}],faibles:[],sem:[{de:'2026-10-11',a:'2026-10-17'}]});
  if(f==='taux'&&q.q==='fed')return json(fed.corps);
  if(f==='taux'&&q.q==='oblig')return json(ob.corps);
  if(f==='marche'&&(q.q==='cotes'||!q.q))return json(cotes());
  if(f==='marche'&&q.q==='direct')return json({t:maintenant});
  if(f==='serie'&&q.i==='5m'&&/^(?:NQ=F|\^NDX)$/.test(q.s)){nSerie[q.s]=(nSerie[q.s]||0)+1;
    if(serieKO)return json({erreur:'Source indisponible'},502);
    const B=bougies(maintenant);return json({t:maintenant,i:'5m',s:q.s,nom:q.s,p:B[B.length-1][4],pc:25000,maj:maintenant,b:B})}
  const k=u.pathname+u.search;
  if(!memo[k]){const R=await apiBib(f+'.js',q);memo[k]={status:R.st,body:JSON.stringify(R.corps||{})}}
  rt.fulfill({status:memo[k].status,contentType:'application/json',body:memo[k].body});
});
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};localStorage.removeItem('jd-mt')});
await p.clock.install({time:T0});
const tic=async ms=>{await p.clock.runFor(ms||1200);await p.waitForTimeout(250);await p.clock.runFor(300)};
const calmer=async()=>{await p.evaluate(()=>{MTA.bulles.vis.slice().forEach(b=>mtBulleFermer(b.id));MTA.bulles.file=[];MTA.flash.file=[];if(MTA.flash.cur)mtFlashFermer(true,true)});await p.clock.runFor(600)};
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(800);
await p.click('#mt-lance');await p.waitForTimeout(400);await p.clock.runFor(1500);
await calmer();await tic(3000);
// Le fil en entier (filtre « Tout »), en vue.
const voirFil=async()=>{await p.evaluate(()=>{const P=mtPref();P.filtre='tout';mtGarder();mtRendreBloc('fil');const b=document.getElementById('mt-b-fil'),m=document.getElementById('mt');if(b&&m)m.scrollTop+=b.getBoundingClientRect().top-70});await p.waitForTimeout(150)};
await voirFil();
const filLire=()=>p.evaluate(()=>[...document.querySelectorAll('.mt-fil li')].map(l=>{const v=l.querySelector('.mt-nx-v'),mk=l.querySelector('.mt-nx-a-mk');
  return {id:l.dataset.id,v:v?((v.className.match(/\b(fav|def|neu|dbl|inc)\b/)||[''])[0]):'',vt:v?v.textContent:'',tip:v?v.getAttribute('data-tip')||'':'',
    mk:mk?mk.className.replace('mt-nx-a-mk','').trim():'',mkt:mk?mk.textContent:'',mktip:mk?mk.getAttribute('data-tip')||'':''}}));
let F=await filLire();const fv=id=>F.find(x=>x.id===id)||{};
ok(fv('a0').v==='def'&&fv('a1').v==='inc'&&fv('a2').v==='inc'&&fv('a4').v==='inc'&&fv('a5').v==='inc'&&fv('a6').v==='inc'&&!fv('a3').v&&/Non tranché$/.test(fv('a1').vt)
  &&/^Pour le Nasdaq : non tranché par Minotor \(propos de la Fed : sa lecture n’y est pas assez sûre\) · /.test(fv('a1').tip)&&!F.some(x=>/deux sens|ambigu/.test(x.tip)),
  'le fil : les titres hors des catégories ouvertes disent « Non tranché » (Logan, Trump, Waller, la Maison-Blanche, Bowman), sa bulle dit pourquoi, le CPI garde son ▼ ('+['a0','a1','a2','a3','a4','a5','a6'].map(i=>i+':'+(fv(i).v||'—')).join(' ')+')');
ok(fv('a1').mk==='def'&&/Le marché l’a lu : plutôt défavorable/.test(fv('a1').mkt)&&/^Le marché l’a lu : plutôt défavorable · NQ −0,\d\d % dans le quart d’heure après\s15:3\d$/.test(fv('a1').mktip)
  &&!fv('a2').mk&&!fv('a4').mk&&!fv('a5').mk&&!fv('a0').mk&&!fv('a6').mk,
  'la marque du marché : Logan ▼ (« '+fv('a1').mktip+' ») ; rien pour Trump (sous le seuil), Waller (moins de 3 minutes), la Maison-Blanche (marché fermé), Bowman (l’ISM tombé une minute avant), ni le CPI (son sens est affiché)');
ok((nSerie['NQ=F']||0)>=1&&(nSerie['NQ=F']||0)<=2,'une seule série du NQ pour tout le fil ('+(nSerie['NQ=F']||0)+' demande)');
await p.screenshot({path:S+'shots/mtnewsaff_fil_'+W+(clair?'_clair':'')+'.png',clip:await p.evaluate(()=>{const b=document.getElementById('mt-b-fil').getBoundingClientRect();return {x:Math.max(0,b.x),y:Math.max(0,b.y),width:Math.min(b.width,innerWidth),height:Math.min(b.height,innerHeight-Math.max(0,b.y))}})});
// Le style : la pastille d'Apple, le ⇕ gris (ni le ● neutre, ni l'orange du ◆), la marque sans capsule.
const sty=await p.evaluate(()=>{const v=document.querySelector('.mt-fil .mt-nx-v.inc'),n=document.querySelector('.mt-fil .mt-nx-v.def'),g=v.querySelector('svg'),mk=document.querySelector('.mt-nx-a-mk'),cs=e=>getComputedStyle(e);
  return {bg:cs(v).backgroundColor,bd:cs(v).borderTopWidth,col:cs(v).color,fill:cs(g).fill,nfill:cs(n.querySelector('svg')).fill,mkbg:cs(mk).backgroundColor,mkfill:cs(mk.querySelector('svg')).fill,mkcol:cs(mk).color,
    h:Math.round(v.getBoundingClientRect().height),hm:Math.round(mk.getBoundingClientRect().height)}});
const gris=c=>{const m=(c||'').match(/rgba?\((\d+), (\d+), (\d+)/);return m&&Math.max(+m[1],+m[2],+m[3])-Math.min(+m[1],+m[2],+m[3])<=8};
ok(gris(sty.fill)&&gris(sty.bg)&&sty.bd==='0px'&&sty.fill!==sty.nfill&&gris(sty.mkbg)&&sty.hm===20&&(clair?/rgb\((52, 199, 89|255, 59, 48|36, 138, 61|215, 0, 21)\)/:/rgb\((48, 209, 88|255, 69, 58)\)/).test(sty.mkfill)&&sty.h===20,
  'au style d’Apple : la capsule grise sans bordure, le ⇕ gris ('+sty.fill+'), la marque dans une petite capsule grise ('+sty.mkbg+'), son ▼ rouge plein ('+sty.mkfill+')');

// La plaque d'un titre non tranché que le marché a tranché (Logan).
const nxLire=()=>p.evaluate(()=>{const pl=document.querySelector('#mt-nx .mt-nx-p');if(!pl||document.getElementById('mt-nx').hidden)return {vu:false};const q=s=>(pl.querySelector(s)||{}).textContent||'';
  const r=pl.getBoundingClientRect(),c=pl.querySelector('.mt-nx-c').getBoundingClientRect();
  return {vu:true,v:q('.mt-nx-vt b'),vcls:(pl.querySelector('.mt-nx-vd')||{className:''}).className,sous:q('.mt-nx-vt>span:not(.mt-nx-cf)'),cf:q('.mt-nx-cf'),cftip:(pl.querySelector('.mt-nx-cf')||{getAttribute:()=>''}).getAttribute('data-tip')||'',cfVu:(()=>{const e=pl.querySelector('.mt-nx-cf');if(!e)return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.height>=12&&c.visibility!=='hidden'&&+c.opacity>.5})(),
    amp:q('.mt-nx-amp b'),tr:q('.mt-nx-a-tr'),trA:(pl.querySelector('.mt-nx-a-tr')||{dataset:{}}).dataset.a||'',trCls:(pl.querySelector('.mt-nx-a-tr')||{className:''}).className,
    trAvant:(()=>{const a=pl.querySelector('.mt-nx-a-tr'),b=pl.querySelector('.mt-nx-vd');return !!a&&!!b&&!!(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING)})(),
    mc:pl.querySelectorAll('.mt-nx-mc').length,sc:[...pl.querySelectorAll('.mt-nx-sc')].map(s=>s.className.replace('mt-nx-sc','').trim()+'|'+s.textContent),
    p:[...pl.querySelectorAll('.mt-nx-s>p')].map(x=>x.textContent),h3:[...pl.querySelectorAll('.mt-nx-s h3')].map(h=>h.textContent),txt:pl.textContent,
    titles:pl.querySelectorAll('[title]').length,
    hors:[...pl.querySelectorAll('.mt-nx-c *')].filter(e=>{if(e.closest('svg'))return false;const q=e.getBoundingClientRect();return q.width&&(q.right>c.right+1||q.left<c.left-1)}).map(e=>e.className).slice(0,5),
    l:Math.round(r.left),rr:Math.round(r.right),b:Math.round(r.bottom),w:innerWidth,h:innerHeight}});
const ouvrirNx=async id=>{await p.evaluate(id=>{const b=document.querySelector('.mt-fil-t[data-id="'+id+'"]'),m=document.getElementById('mt'),u=b.closest('.mt-fil');
  if(u)u.scrollTop+=b.getBoundingClientRect().top-u.getBoundingClientRect().top-30;m.scrollTop+=b.getBoundingClientRect().top-innerHeight/2},id);await p.waitForTimeout(80);
  await p.click('.mt-fil-t[data-id="'+id+'"]');await p.clock.runFor(600);await p.waitForTimeout(250);await p.clock.runFor(400)};
const fermerNx=async()=>{await p.keyboard.press('Escape');await p.clock.runFor(400);await p.waitForTimeout(150)};
await ouvrirNx('a1');
let nx=await nxLire();
ok(nx.vu&&nx.v==='Non tranché'&&/\binc\b/.test(nx.vcls)&&nx.sous==='Minotor ne tranche pas ; le marché, lui, a tranché.'&&/^Propos de la Fed · \d+ bien lus sur \d+ titres d’essai(?:, \d+ à l’envers)?$/.test(nx.cf)&&nx.cfVu
  &&/sur au moins 15 titres d’essai écrits à l’aveugle/.test(nx.cftip)&&/chiffres américains publiés \(\d+ sur \d+\)/.test(nx.cftip)&&!!nx.amp&&!nx.mc&&!/deux sens|ambigu/.test(nx.txt),
  'la plaque de Logan : la carte « Non tranché » — pourquoi, en clair (« '+nx.sous+' »), et ce qui a été mesuré, lisible sans survol (« '+nx.cf+' ») —, l’ampleur habituelle, aucun mécanisme');
ok(nx.trA==='net'&&/\bdef\b/.test(nx.trCls)&&nx.trAvant&&/^Le marché l’a lu : plutôt défavorable · NQ −0,\d\d % dans le quart d’heure après\s15:3\d$/.test(nx.tr),'en tête du verdict : « '+nx.tr+' »');
ok(nx.sc.length===2&&/^fav( on)?\|S’il est lu « colombe »/.test(nx.sc[0])&&/^def on\|S’il est lu « faucon ».*Lu ainsi par le marché.*Plutôt défavorable/.test(nx.sc[1])
  &&/^Logan, de la Fed, parle d’une baisse de taux en décembre\.$/.test(nx.p[0])&&/il a retenu la lecture marquée/.test(nx.txt)&&!/se montre plutôt « colombe »/.test(nx.txt),
  'les deux lectures (« colombe » ▲, « faucon » ▼ « Lu ainsi par le marché »), le sujet sans le ton (« '+nx.p[0]+' »)');
ok(!nx.titles&&!nx.hors.length&&!/différé|retard|achète|vends/i.test(nx.txt)&&(mobile?nx.l===0&&nx.rr===nx.w&&Math.abs(nx.b-nx.h)<=1:true),'rien de natif, aucun title, rien ne déborde'+(nx.hors.length?' · '+nx.hors.join(', '):'')+(mobile?', la feuille en bas d’écran':''));
await p.screenshot({path:S+'shots/mtnewsaff_plaque_'+W+(clair?'_clair':'')+'.png'});
// ← → : le titre voisin, Trump (sous le seuil, le quart d'heure passé) : « Le marché n'a pas tranché ».
await p.focus('#mt-nx .mt-nx-p');await p.keyboard.press('ArrowRight');await p.clock.runFor(300);await p.waitForTimeout(200);
nx=await nxLire();if(!/Trump/.test(nx.txt)){await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowLeft');await p.clock.runFor(300);await p.waitForTimeout(200);nx=await nxLire()}
ok(/Trump/.test(nx.txt)&&nx.v==='Non tranché'&&nx.trA==='egal'&&/^Le marché n’a pas tranché · NQ [+−]?0,0\d % dans le quart d’heure après\s16:1\d, dans son bruit habituel$/.test(nx.tr)
  &&nx.sc.length===2&&/droits de douane reculent/.test(nx.sc[0])&&!/Lu ainsi par le marché/.test(nx.txt)&&/^Trump (?:évoque|annonce|envisage) des droits de douane sur les puces\.$/.test(nx.p[0]),
  'Trump : « '+nx.tr+' » ; ses deux lectures ; « '+nx.p[0]+' »');
await fermerNx();
// Le CPI : son ▼ affiché, le marché à l'inverse.
await ouvrirNx('a0');nx=await nxLire();
ok(nx.v==='Plutôt défavorable'&&nx.mc===1&&nx.trA==='inverse'&&/^Le marché l’a lu à l’inverse : plutôt favorable · NQ \+0,5\d % dans le quart d’heure après\s14:30$/.test(nx.tr)&&nx.trAvant
  &&/^Chiffres américains publiés : sur \d+ titres d’essai, écrits à l’aveugle et jamais utilisés pour régler le moteur, \d+ bien lus, aucun à l’envers\.$/.test(nx.cftip),
  'un chiffre garde son sens et son mécanisme ; le marché l’a lu à l’inverse, la plaque le dit franchement (« '+nx.tr+' ») ; la bulle de sa fiabilité dit ce qui a été mesuré');
await p.screenshot({path:S+'shots/mtnewsaff_inverse_'+W+(clair?'_clair':'')+'.png'});
await fermerNx();
// La Maison-Blanche (pendant la pause des futures) : aucune ligne du marché.
await ouvrirNx('a5');nx=await nxLire();
ok(nx.v==='Non tranché'&&!nx.tr&&nx.sc.length===2,'un titre tombé pendant la pause des futures : « Non tranché », ses deux lectures, aucune ligne du marché');
await fermerNx();
// Bowman, une minute après l'ISM des services : le marché a bougé, mais pas pour ce seul titre.
await ouvrirNx('a6');nx=await nxLire();
ok(nx.v==='Non tranché'&&nx.trA==='melee'&&/^Impossible d’isoler ce titre · le marché a bougé avec l’annonce « [^»]+ » de 15:00 · NQ \+0,6\d % dans le quart d’heure après\s15:01$/.test(nx.tr)
  &&nx.sous==='Minotor ne tranche pas, et le marché a bougé avec d’autres nouvelles.'&&!/Lu ainsi par le marché/.test(nx.txt)&&!nx.sc.some(x=>/ on\|/.test(x)),
  'une minute après une annonce : « '+nx.tr+' », aucune lecture retenue');
await p.screenshot({path:S+'shots/mtnewsaff_melee_'+W+(clair?'_clair':'')+'.png'});
await fermerNx();
// Waller : moins de 3 minutes, rien ; puis la réaction (+0,75 %) : la marque et la ligne arrivent (l'horloge avance).
await ouvrirNx('a4');nx=await nxLire();
ok(nx.v==='Non tranché'&&!nx.tr,'Waller, deux minutes après le titre : rien de la part du marché');
await fermerNx();
// Quatorze minutes d'un coup (l'horloge saute, comme un écran rouvert) : le fil se relit, la série du NQ revient.
maintenant=T0+14*60e3;await p.clock.fastForward(14*60e3);await p.waitForTimeout(400);await p.clock.runFor(31000);await p.waitForTimeout(400);await p.clock.runFor(31000);await p.waitForTimeout(400);await calmer();await voirFil();
F=await filLire();
ok(fv('a4').mk==='fav'&&/^Le marché l’a lu : plutôt favorable · NQ \+0,\d\d % (?:depuis|dans le quart d’heure après)\s17:0\d$/.test(fv('a4').mktip)&&fv('a1').mk==='def',
  'quatorze minutes plus tard : Waller reçoit sa marque « ▲ Marché » (« '+fv('a4').mktip+' »), Logan garde la sienne');
ok((nSerie['NQ=F']||0)<=10,'la série du NQ : '+(nSerie['NQ=F']||0)+' demandes en un quart d’heure (toutes les deux minutes au plus)');
await ouvrirNx('a4');nx=await nxLire();
ok(nx.trA==='net'&&/plutôt favorable/.test(nx.tr)&&/^fav on\|.*Lu ainsi par le marché/.test(nx.sc[0]),'sa plaque : « '+nx.tr+' », la lecture « colombe » marquée');
await fermerNx();
// La source se tait : plus de marque ni de ligne, rien ne casse.
serieKO=true;await p.evaluate(()=>{delete MTNX.rx['NQ=F'];mtRendreBloc('fil')});await p.clock.runFor(2500);await p.waitForTimeout(300);
F=await filLire();
ok(!F.some(x=>x.mk)&&F.find(x=>x.id==='a1').v==='inc','la source se tait : plus aucune marque, les pastilles restent');
serieKO=false;
// Le titre en grand et le briefing : la pastille « Non tranché ».
const bf=await p.evaluate(()=>{const v=document.querySelector('.mt-bf-l[data-vers="fil"] .mt-nx-v');return v?v.className+'|'+v.textContent:''});
ok(/\binc\b/.test(bf)&&/Non tranché$/.test(bf),'le briefing cite le dernier titre urgent avec « Non tranché » ('+bf.split('|')[1]+')');
titres.push([T0+15*60e3,"Fed's Hammack: Markets are getting ahead of themselves on rate cuts",1]);maintenant=T0+15*60e3+3000;
await p.evaluate(()=>mtFil());await p.clock.runFor(1200);await p.waitForTimeout(300);await p.clock.runFor(800);
const fl=await p.evaluate(()=>{const e=document.getElementById('mt-flash');return {vu:!e.hidden,pil:(e.querySelector('.mtf-tete .mt-nx-v')||{className:'',textContent:''}).className+'|'+(e.querySelector('.mtf-tete .mt-nx-v')||{textContent:''}).textContent}});
ok(fl.vu&&/\binc\b/.test(fl.pil)&&/Non tranché$/.test(fl.pil),'le titre en grand porte « Non tranché » ('+fl.pil.split('|')[1]+')');
await p.screenshot({path:S+'shots/mtnewsaff_flash_'+W+(clair?'_clair':'')+'.png'});
await calmer();
// Rien de natif dans la salle, rien qui déborde dans le fil.
const nat=await p.evaluate(()=>({titres:document.querySelectorAll('#mt [title]').length,selects:document.querySelectorAll('#mt select,#mt input[type="checkbox"],#mt input[type="radio"]').length,
  tasse:[...document.querySelectorAll('.mt-fil li')].filter(l=>{const r=l.getBoundingClientRect();return [...l.querySelectorAll('*')].some(c=>{if(c.closest('svg')||c.classList.contains('mt-sr'))return false;const q=c.getBoundingClientRect();return q.width&&(q.right>r.right+1||q.bottom>r.bottom+1)})}).map(l=>l.dataset.id),
  lrg:document.documentElement.scrollWidth<=innerWidth}));
ok(!nat.titres&&!nat.selects&&!natives.length&&!nat.tasse.length&&nat.lrg,'rien de natif (aucun title, aucune liste ni case native, aucune fenêtre du navigateur), rien ne déborde du fil'+(nat.tasse.length?' · '+nat.tasse.join(', '):''));
// La Communauté suit la même règle : une news jointe à une publication (publier.js, cmVerdictDe) dit « Non tranché » là où le Mode
// Trading le dit ; un chiffre américain garde son sens ; une publication garde le sens écrit quand elle a été publiée.
const cm=await p.evaluate(()=>{
  const prose=mtNxLire('Fed’s Logan: Would find it difficult to support another rate cut in December','',{rouge:true});
  const cpi=mtNxLire('US CPI MoM Actual 0.5% (Forecast 0.3%, Previous 0.3%)','',{rouge:true});
  const ev=typeof mtNxLireEvt==='function'?mtNxLireEvt({titre:'CPI m/m',pays:'USD',impact:'High',reel:'0.5%',prevu:'0.3%',prec:'0.3%',ts:Date.now()-6e4},null):null;
  const h=cmVerdictHTML('inc',true);
  return {prose:cmVerdictDe(prose),proseInc:mtNxAIncertain(prose),cpi:cmVerdictDe(cpi),cpiV:cpi.verdict,ev:ev?cmVerdictDe(ev):'',evV:ev?ev.verdict:'',
    h:h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(),cls:/cm-ev-p inc/.test(h),ancien:cmVerdictHTML('double').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()};
});
ok(cm.prose==='inc'&&cm.proseInc&&cm.cpi===cm.cpiV&&cm.cpi!=='inc'&&(!cm.ev||cm.ev===cm.evV)&&/Non tranché/.test(cm.h)&&cm.cls&&/double tranchant/i.test(cm.ancien),
  'la Communauté suit la règle : un propos de la Fed joint à un post dit « '+cm.h+' », le CPI garde « '+cm.cpi+' », l’annonce « '+cm.ev+' », un post d’avant garde son sens (« '+cm.ancien+' »)');
ok(!errs.length,'aucune erreur dans la page'+(errs.length?' · '+errs.slice(0,3).join(' | '):''));
await fin();
