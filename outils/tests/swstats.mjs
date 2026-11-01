// Les statistiques en mode Swing (outils/swing/sw-stats.js et sw-stats.css, 18 octobre 2026) : la page de tes positions,
// dessinée à la place de celle du scalping (#sws montrée, #st2 cachée et jamais détruite). Les chiffres recomptés ici, à
// part, sur les seize positions clôturées du trader de démonstration (swdemo.mjs + swdemo2.mjs) : le net (le brut moins
// les commissions de la firme, compte par compte), la réussite (10 sur 16), l'espérance en R, le profit factor,
// l'équilibre, le plus gros recul, la distribution des R, par actif, par sortie, les week-ends, la tenue, le stop au
// départ, les stops déplacés, à la main ou au plan, la thèse écrite, laisser courir, les comptes et les firmes ; la période
// et sa jumelle (30 jours, ce mois — une jumelle trop courte —, 3 mois, depuis le début) ; le filtre des comptes (souris,
// clavier, hors compte, une période vide) ; les onglets, les périodes et le pas de la courbe au clavier ; le viseur et les
// bulles ; le coach (la fuite la plus chère, sa règle du swing ajoutée une fois, mode:'swing', hors de la checklist du
// Scalping) ; Swing → Scalping → Swing (#st2 rendue telle quelle) ; la page vierge et « Ouvrir une position » ; le
// mouvement réduit ; rien de natif, aucun title, rien qui déborde, des cibles de 40 px au doigt, la palette d'Apple.
// La refonte des Statistiques, étape 9 (cahier §11.2) : la tuile « Une position en moyenne » (son étiquette « 0,7 fois ton risque de
// départ », sa définition R), les mots (P&L réalisé, plus grosse baisse, « N % pour ne pas perdre », « Tes positions, en R » et ses
// colonnes nommées en clair, « sem. du 7 sept. » — aucune étiquette S32), le verdict lu sur les chiffres posés sous lui (sa phrase
// dans la bulle du ⓘ), le coach qui ne compare un groupe à un autre qu'avec st2Tient, les deux signes (le souligné en pointillés, le
// ⓘ), la bulle qui reste au doigt (plus de minuterie) et sa fiche au second toucher, la rangée collée d'une ligne au téléphone qui
// s'efface en lisant, et ses deux feuilles (le sommaire, la période).
//   node swstats.mjs [1440 900]      (et 390 844, 360 740)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),doigt=W<=860,mobile=W<=640;
const {p,errs,fin}=await ouvrir(8531,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=async(n,plein)=>p.screenshot({path:S+'shots/sws_'+n+'_'+W+'.png',fullPage:!!plein});
const pause=async(ms=260)=>{await p.waitForTimeout(ms)};
// La période : le sélecteur segmenté à l'ordinateur ; au téléphone, la feuille de la rangée collée (étape 9).
const choisirPer=async code=>{
  if(mobile){await p.evaluate(()=>{const d=document.querySelector('#sws .sws-dk2');if(d)d.classList.remove('sws-cache')});
    await p.click('#sws .sws-dk-per');await pause(220);await p.click('#sws-pop [data-per="'+code+'"]')}
  else await p.click('#sws [data-per="'+code+'"]');
};
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);
await p.evaluate(SW_PLUS);

// ═══ 0. En Scalping : la page d'avant ═══
await p.evaluate(()=>switchView('stats'));await pause(2400);
const st2Lire=()=>p.evaluate(()=>{const s=document.getElementById('st2'),h=document.getElementById('sws');
  return {vis:!!s&&!s.hidden&&getComputedStyle(s).display!=='none',sws:!h||h.hidden||getComputedStyle(h).display==='none',txt:s.textContent,n:s.querySelectorAll('*').length,mode:jdMode()}});
const sc0=await st2Lire();
ok(sc0.mode==='scalping'&&sc0.vis&&sc0.sws&&sc0.n>50,'en Scalping : les Statistiques d’avant (#st2), rien du swing');

// ═══ 1. Les chiffres attendus, recomptés à part ═══
const R0=await p.evaluate(()=>{const d=getUserData(),A=d.accounts;
  const P=d.swing.positions.filter(x=>x.ferme).map(x=>JSON.parse(JSON.stringify(x)));
  const taux={};P.forEach(x=>(x.comptes||[]).forEach(k=>{taux[k+'|'+x.sym]=tvTauxB(tvBaremeDe(A[k]),{sym:x.sym},TV_FRAIS_DEFAUT)}));
  const cpt={};Object.keys(A).forEach(k=>{cpt[k]={firme:A[k].propFirm,nom:nomCompte(A[k]),mode:jdCompteMode(k)}});
  return {P,taux,cpt,auj:todayISO()}});
const PV={MNQ:2,MES:5,MGC:10};
const r2=v=>Math.round(v*100)/100;
const jour=s=>Math.round(Date.parse(s+'T00:00:00Z')/864e5);   // le numéro du jour (minuit UTC)
const samedis=(a,b)=>{let n=0;for(let x=jour(a)+1;x<jour(b);x++)if(new Date(x*864e5).getUTCDay()===6)n++;return n};
const dec=(s,n)=>new Date((jour(s)+n)*864e5).toISOString().slice(0,10);
const POS=R0.P.map(p=>{
  const dir=p.sens==='short'?-1:1, fut=!!PV[p.sym], pv=fut?PV[p.sym]:+p.pv||1, px=+p.ferme.prix, q=+p.qty||1, comptes=p.comptes||[];
  const b1=r2((px-p.entree)*dir*pv*q);
  const parC=comptes.map(k=>{const fr=r2(R0.taux[k+'|'+p.sym]*q);return {k,net:r2(b1-fr),frais:fr}});
  const s0=p.stop0!=null?+p.stop0:+p.stop;
  return {id:p.id,nom:fut?p.sym:(p.nom||p.y||p.sym),sens:p.sens==='short'?'short':'long',iso:p.ferme.date,h:p.ferme.heure,de:p.date,motif:p.ferme.motif,
    net:comptes.length?r2(parC.reduce((s,c)=>s+c.net,0)):b1,frais:r2(parC.reduce((s,c)=>s+c.frais,0)),parC,hors:!comptes.length,comptes,
    R:(px-p.entree)*dir/Math.abs(p.entree-s0),we:samedis(p.date,p.ferme.date),nuits:jour(p.ferme.date)-jour(p.date),
    bouge:(p.stops||[]).length,pm:(p.stops||[]).some(s=>+s.v===+p.entree),these:!!String(p.these||'').trim(),invalid:!!String(p.invalid||'').trim(),
    sansStop:p.stop0==null&&p.stop==null,c1:(p.cibles||[])[0],px,entree:+p.entree,dir,pv,q}});
const moy=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
const med=a=>{const s=a.slice().sort((x,y)=>x-y),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):null};
const ordre=L=>L.slice().sort((a,b)=>(a.iso+' '+a.h).localeCompare(b.iso+' '+b.h)||a.id.localeCompare(b.id));
function recul(L){let pic=0,cum=0,cur=null,best=null;ordre(L).forEach((x,i)=>{cum+=x.net;
    if(cum>=pic-0.005){if(cur){cur.fin=i;if(!best||cur.mt>best.mt)best=cur;cur=null}if(cum>pic)pic=cum}
    else{const b=pic-cum;if(!cur)cur={mt:b,bas:i,fin:-1};else if(b>cur.mt){cur.mt=b;cur.bas=i}}});
  if(cur&&(!best||cur.mt>best.mt))best=cur;return best?{mt:best.mt,rem:best.fin>=0?best.fin-best.bas:null}:{mt:0,rem:null}}
function att(L){
  const G=L.filter(x=>x.net>0),P=L.filter(x=>x.net<0),Rs=L.map(x=>x.R),RG=Rs.filter(v=>v>0),RP=Rs.filter(v=>v<0);
  const sg=G.reduce((s,x)=>s+x.net,0),sp=P.reduce((s,x)=>s+x.net,0),gR=moy(RG),pR=RP.length?Math.abs(moy(RP)):null;
  return {n:L.length,nG:G.length,nP:P.length,net:r2(sg+sp),pf:sp?sg/-sp:(sg>0?Infinity:null),esp:moy(Rs),gR,pR,eq:gR&&pR?1/(1+gR/pR):null,rec:recul(L),
    taux:L.length?G.length/L.length*100:null}}
const dans=(L,de,a)=>L.filter(x=>(!de||x.iso>=de)&&(!a||x.iso<=a));
const AUJ=R0.auj;
// Les formes affichées (les mêmes règles que la page : le dollar arrondi au-delà de 100 $, le R à une décimale)
const fM=(v,signe)=>{v=Math.abs(v)>=99.995?Math.round(v):Math.round(v*100)/100;const a=Math.abs(v),c=a<1000&&Math.round(a*100)%100!==0;
  return (v<0?'−':signe&&v>0?'+':'')+'$'+a.toLocaleString('en-US',{minimumFractionDigits:c?2:0,maximumFractionDigits:c?2:0})};
const fR=v=>{const a=Math.abs(v),d=a>0&&a<0.095?2:1,r=+a.toFixed(d);if(!r)return '0 R';
  return (v<0?'−':'+')+r.toLocaleString('fr-FR',{minimumFractionDigits:r%1?d:0,maximumFractionDigits:d})+' R'};
const fPct=v=>Math.round(v)+' %';
const fPf=v=>v===Infinity?'∞':v.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2});
const TOUT=att(POS);
ok(TOUT.n===16&&TOUT.nG===10&&TOUT.nP===6,'les données : 16 positions clôturées, 10 gagnantes, 6 perdantes (recomptées à part)');

// ═══ 2. En Swing : la page de tes positions, #st2 cachée et intacte ═══
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});st2Planifier()});await pause(900);
const sw1=await p.evaluate(()=>{const s=document.getElementById('st2'),h=document.getElementById('sws');
  return {h:!!h,vis:!!h&&!h.hidden&&getComputedStyle(h).display!=='none',casse:h&&h.getAttribute('data-casse'),st2:s.hidden&&getComputedStyle(s).display==='none',txt:s.textContent,
    voisin:!!h&&h.previousElementSibling===s,mot:(document.querySelector('#sws .st2-s-mot')||{}).textContent,per:SWS.per,code:window._swsD&&window._swsD.B.code}});
ok(sw1.h&&sw1.vis&&sw1.casse==='non'&&sw1.voisin,'en Swing : l’hôte #sws (data-casse="non"), posé juste après #st2');
ok(sw1.st2&&sw1.txt===sc0.txt,'#st2 est cachée, son contenu intact (jamais redessinée en Swing)');
ok(sw1.code==='30j'&&sw1.mot==='30 jours','par défaut : les 30 derniers jours (le mot géant de la période)');
await shot('haut');

// La période par défaut (30 jours) et sa jumelle
const L30=dans(POS,dec(AUJ,-29),AUJ), J30=dans(POS,dec(AUJ,-59),dec(AUJ,-30)), A30=att(L30), A30j=att(J30);
const v30=await p.evaluate(()=>{const D=window._swsD,q=s=>document.querySelector(s);
  return {n:D.L.length,n0:D.L0.length,net:+q('#sws-verdict .st2-net').getAttribute('data-v'),cmp:q('#sws-verdict .st2-s-cmp').textContent,court:!!q('#sws-verdict .st2-court'),
    cov:q('#sws-verdict .st2-cov').textContent,leg:q('#sws-verdict .st2-sc-leg').textContent,barres:document.querySelectorAll('#sws-verdict .st2-cb i[data-iso]').length,
    pts:(window._swsSc||{pts:[]}).pts.length}});
ok(v30.n===L30.length&&v30.n0===J30.length&&Math.abs(v30.net-A30.net)<.005,'30 jours : '+L30.length+' positions, net '+fM(A30.net,true)+' ; la jumelle : '+J30.length+' positions');
ok(v30.cmp.includes(fM(A30.net-A30j.net,true))&&/face aux 30 jours d’avant/.test(v30.cmp),'l’écart à la jumelle : '+fM(A30.net-A30j.net,true)+' face aux 30 jours d’avant');
ok(v30.leg.includes(fM(A30j.net,true))&&v30.barres===L30.length&&v30.pts===L30.length,'la courbe : une barre et un point par position, la jumelle dans la légende ('+fM(A30j.net,true)+')');
ok(v30.court===(L30.length<10)&&/9 positions clôturées/.test(v30.cov)&&v30.cov.includes('('+J30.length+' avant)'),'« Historique court » sous 10 positions, le nombre de positions et celles d’avant (« ('+J30.length+' avant) »)');
// Le verdict (cahier §3.4, en positions) : moins de 10 positions avec un R avant → une position ne se compare pas, le titre suit le P&L
const vv=await p.evaluate(()=>{const t=document.querySelector('#sws-verdict h2 .st2-tt-t'), i=t&&t.getAttribute('data-st');
  const d=document.createElement('div');if(i!=null)d.innerHTML=SWS_TIPS[+i].replace(/<\/div>/g,' </div>');
  return {titre:t?t.firstChild.textContent.trim():'',pq:!!(t&&t.querySelector('svg.st2-pq')),bulle:d.textContent.replace(/\s+/g,' '),
    sr:((document.querySelector('#sws-verdict .st2-ve-p.st2-sr')||{}).textContent||''),lab:((document.querySelector('#sws-verdict .st2-s-lab>span')||{}).textContent||'')}});
const dN30=Math.round(A30.net)-Math.round(A30j.net), tit30=Math.abs(dN30)<Math.max(50,0.05*Math.abs(Math.round(A30j.net)))?'Tu tiens ton niveau.':dN30>0?'Tu progresses.':'Tu recules.';
ok(vv.titre===tit30&&vv.pq&&/trop peu de positions avec un stop/.test(vv.bulle)&&vv.bulle.includes(fM(Math.abs(dN30)))&&vv.sr.length>20&&vv.bulle.includes(vv.sr.trim().slice(0,30)),
  'le verdict : « '+vv.titre+' » (le P&L : '+fM(dN30,true)+') ; sa phrase dans sa bulle (ⓘ) et pour un lecteur d’écran, sans comparer une position sur '+J30.length+' positions d’avant');
ok(vv.lab==='P&L réalisé · 30 derniers jours','l’étiquette du pupitre : « '+vv.lab+' »');

// ═══ 3. Depuis le début : tous les chiffres ═══
await choisirPer('tout');await pause(1800);   // (les chiffres du pupitre ont fini de compter)
const vt=await p.evaluate(()=>{const D=window._swsD,q=s=>document.querySelector(s),t=s=>((q(s)||{}).textContent||'').trim();
  return {code:D.B.code,n:D.S.n,nG:D.S.nG,net:D.S.net,esp:D.S.esp,pf:D.S.pf,eq:D.S.eq,dd:D.S.dd,dom:+q('#sws-verdict .st2-net').getAttribute('data-v'),
    tEsp:t('#sws-verdict .st2-kc-esp dd b'),tPf:t('#sws-verdict .st2-kc-pf dd b'),tReu:t('#sws-verdict .st2-kc-reu .st2-k-rv b'),tEq:t('#sws-verdict .st2-kc-reu .st2-k-e'),
    reuCls:(q('#sws-verdict .st2-kc-reu .st2-k-rv b')||{}).className||'',lab1:t('#sws-verdict .st2-kc-esp dt'),etq1:t('#sws-verdict .st2-kc-esp .st2-k-e'),etq2:t('#sws-verdict .st2-kc-pf .st2-k-e'),
    def1:!!q('#sws-verdict .st2-kc-esp dt .st2-def[data-def="r"]'),tip1:(()=>{const k=q('#sws-verdict .st2-kc-esp');return k?SWS_TIPS[+k.getAttribute('data-st')].replace(/<[^>]+>/g,' ').replace(/\s+/g,' '):''})(),
    rdef:ST2_DEF.r.d.replace(/&amp;/g,'&'),ligne:t('#sws-verdict .st2-ve-l'),
    tRec:t('#sws-verdict .st2-kc-rec dd b'),tRecL:t('#sws-verdict .st2-kc-rec dt'),tRecS:t('#sws-verdict .st2-kc-rec .st2-k-e'),mot:t('#sws-verdict .st2-s-mot'),chip:t('#sws-verdict .st2-s-cmp'),
    aria:[...document.querySelectorAll('#sws .st2-nav [data-nav]')].map(b=>b.getAttribute('aria-label'))}});
ok(vt.code==='tout'&&vt.n===16&&vt.nG===10&&Math.abs(vt.net-TOUT.net)<.005&&Math.abs(vt.dom-TOUT.net)<.005,'depuis le début : 16 positions, 10 gagnantes, net '+fM(TOUT.net,true)+' (le net de chaque compte, frais de la firme déduits)');
ok(Math.abs(vt.esp-TOUT.esp)<1e-9&&vt.tEsp===fR(TOUT.esp)&&vt.lab1==='Une position en moyenne','« Une position en moyenne » : '+fR(TOUT.esp)+' (la moyenne des R)');
ok(vt.etq1===fR(TOUT.esp).replace(/^[+−]/,'').replace(/\sR$/,'')+' fois ton risque de départ'&&vt.etq1.length<=32,'la tuile R : son étiquette en mots simples, « '+vt.etq1+' »');
ok(vt.def1&&vt.tip1.includes(vt.rdef)&&vt.tip1.indexOf(vt.rdef)<vt.tip1.indexOf('Une position te rapporte'),'la tuile R : son libellé souligné, sa bulle donne la définition du R (« 1 R = ce que tu risquais… ») puis la lecture');
// (finition, 1er novembre 2026 : « pour $1 perdu », le nombre tiré de la valeur affichée)
ok(vt.etq2===fM(TOUT.pf).replace(/^\+/,'')+' gagnés pour $1 perdu'||vt.etq2===fM(Math.round(TOUT.pf*100)/100)+' gagnés pour $1 perdu','le profit factor : « '+vt.etq2+' »');
ok(vt.ligne==='Sur tes 30 derniers jours','« Depuis le début » : le verdict se lit sur tes 30 derniers jours (la ligne grise au-dessus du titre)');
ok(Math.abs(vt.pf-TOUT.pf)<1e-9&&vt.tPf===fPf(TOUT.pf),'le profit factor : '+fPf(TOUT.pf));
ok(vt.tReu===fPct(TOUT.taux)&&Math.abs(vt.eq-TOUT.eq*100)<1e-9&&vt.tEq===fPct(TOUT.eq*100)+' pour ne pas perdre'&&!/st2-(up|dn)/.test(vt.reuCls),
  'les positions gagnantes : '+fPct(TOUT.taux)+' (en blanc), « '+vt.tEq+' » (1 ÷ (1 + gain moyen ÷ perte moyenne), en R)');
ok(Math.abs(vt.dd-TOUT.rec.mt)<.005&&vt.tRec===fM(-TOUT.rec.mt)&&vt.tRecL==='Plus grosse baisse'&&(TOUT.rec.rem!=null?vt.tRecS==='reprise en '+TOUT.rec.rem+' position'+(TOUT.rec.rem>1?'s':''):/^il reste \$[\d,.]+ à reprendre$/.test(vt.tRecS)),
  'la plus grosse baisse : '+fM(-TOUT.rec.mt)+', « '+vt.tRecS+' »');
ok(vt.mot==='Tout'&&/^30 derniers jours/.test(vt.chip),'« Depuis le début » : le mot géant « Tout », la pastille des 30 derniers jours');
// (au téléphone, le sommaire est une feuille : chaque partie y dit sa réponse courte ; on la lit comme les libellés de l'ordinateur)
if(mobile){await p.evaluate(()=>{const d=document.querySelector('#sws .sws-dk2');if(d)d.classList.remove('sws-cache')});await p.click('#sws .sws-dk-somm');await pause(250);
  vt.aria=await p.evaluate(()=>[...document.querySelectorAll('#sws-pop [data-nav]')].map(b=>{const t=b.querySelector('b').textContent,e=b.querySelector('em');return b.getAttribute('data-nav')==='verdict'?t:t+(e?' : '+e.textContent:'')}));
  await p.keyboard.press('Escape');await pause(150)}
// (finition, 1er novembre 2026 : « Comment se passent mes positions ? » — la réponse courte de Résultat nomme la meilleure semaine,
// ou le meilleur mois, comme la carte de « Mes trades »)
ok(vt.aria.length===7&&vt.aria[0]==='L’essentiel'&&/^Résultat : (meilleure semaine|meilleur mois|pire semaine|pire mois) [+−]\$/.test(vt.aria[1])&&/^Argent réel : /.test(vt.aria[2])&&/^Edge : positif/.test(vt.aria[3]),'le sommaire dit la réponse de chaque rubrique ('+vt.aria.slice(1,4).join(' | ')+')');

// Les rubriques, une à une (les plaques paraissent comme si on les avait vues)
const ouvrirRub=async id=>{await p.evaluate(id=>{swsOnglet(id,{});document.querySelectorAll('#sws .st2-pl.st2-rv').forEach(x=>swsVoir(x))},id);await pause(300)};
const tipsDe=sel=>p.evaluate(sel=>[...document.querySelectorAll(sel)].map(e=>{const i=e.getAttribute('data-st');
  return {lib:((e.querySelector('.st2-dv-l>span,em,.sws-li-t b,.st2-pf-n b')||{}).textContent||'').trim(),tip:i==null?'':SWS_TIPS[+i].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')}}),sel);
const net$=s=>{const m=/Net\s+([+−-]?\$[\d,.]+)/.exec(s);return m?m[1]:null};
const nPos=s=>{const m=/(\d+) positions?/.exec(s);return m?+m[1]:null};

// 3.1 Résultat : la distribution des R, la régularité, la meilleure et la pire
await ouvrirRub('gain');
const BINS=[[-1e9,-1+1e-9,'≤'],[-1+1e-9,1e-9],[1e-9,1-1e-9],[1-1e-9,2-1e-9],[2-1e-9,3-1e-9],[3-1e-9,1e9]];
const distA=BINS.map((b,i)=>POS.filter(x=>i===0?x.R<=b[1]:i===1?(x.R>b[0]&&x.R<=b[1]):(x.R>=b[0]&&x.R<b[1])).length);
const g1=await p.evaluate(()=>({dist:[...document.querySelectorAll('#sws-b-dist .sws-hi-c .sws-hi-z b')].map(b=>+b.textContent),
  lab:[...document.querySelectorAll('#sws-b-dist .sws-hi-l')].map(x=>x.textContent),ks:[...document.querySelectorAll('#sws-gain .st2-rub-ks dd')].map(x=>x.textContent.trim()),
  lec:(document.querySelector('#sws-b-dist p.st2-lec')||{}).textContent||'',reg:(document.querySelector('#sws-b-regu p.st2-lec')||{}).textContent||'',
  cols:document.querySelectorAll('#sws-b-regu .st2-dg-c').length,titre:((document.querySelector('#sws-b-dist h3 .st2-tt-t')||document.querySelector('#sws-b-dist h3')||{}).textContent||'').trim(),
  sem:[...document.querySelectorAll('#sws-b-regu .st2-jw-l')].map(x=>x.textContent.replace(/\s+/g,' ').trim()).filter(x=>x&&x!=='\u00a0'),
  hiAlign:(()=>{const z=[...document.querySelectorAll('#sws-b-dist .sws-hi-z')].map(e=>Math.round(e.getBoundingClientRect().bottom));return z.every(v=>Math.abs(v-z[0])<=1)})()}));
ok(JSON.stringify(g1.dist)===JSON.stringify(distA)&&g1.lab.join('|')==='−1 R ou pire (stop touché)|entre −1 et 0|jusqu’à 1 R|1 à 2 R|2 à 3 R|3 R et plus'&&g1.titre==='Tes positions, en R',
  'tes positions, en R : '+distA.join(' · ')+' ('+g1.lab.join(' · ')+')');
ok(g1.lec.includes(fR(med(POS.map(x=>x.R)))),'la moitié des positions font plus de '+fR(med(POS.map(x=>x.R)))+' (la médiane des R)');
const best=POS.slice().sort((a,b)=>b.net-a.net)[0], pire=POS.slice().sort((a,b)=>a.net-b.net)[0];
ok(g1.ks[0].startsWith('10')&&g1.ks[2]===fM(best.net,true)&&g1.ks[3]===fM(pire.net,true),'la meilleure position ('+fM(best.net,true)+', '+best.id+') et la pire ('+fM(pire.net,true)+', '+pire.id+')');
const semaines=new Set(POS.map(x=>{const j=jour(x.iso),w=new Date(j*864e5).getUTCDay();return j-((w+6)%7)}));
ok(g1.cols>=semaines.size&&/semaines? vertes?/.test(g1.reg),'la régularité, semaine par semaine : '+g1.cols+' colonnes, '+semaines.size+' semaines avec une clôture');
ok(g1.sem.length>=2&&g1.sem.every(x=>/^sem\. du \d+(er)? \p{L}+\.?$/u.test(x))&&!g1.sem.some(x=>/\bS\d\d\b/.test(x)),'chaque semaine se nomme par son lundi (« '+g1.sem[0]+' »), aucune étiquette S32');
ok(g1.hiAlign,'tes positions, en R : la ligne de zéro au même niveau dans chaque colonne, quelle que soit la hauteur de son étiquette');
// le pas de la courbe : par semaine, par mois, au clavier
await p.click('#sws-b-courbe [data-pas="sem"]');await pause(250);
const pas1=await p.evaluate(()=>({bars:!!document.querySelector('#sws-b-courbe .st2-co-bars'),f:document.activeElement&&document.activeElement.getAttribute('data-pas')}));
await p.keyboard.press('ArrowRight');await pause(250);
const pas2=await p.evaluate(()=>({pas:SWS.pas,f:document.activeElement&&document.activeElement.getAttribute('data-pas'),n:document.querySelectorAll('#sws-b-courbe .st2-bars rect').length}));
const mois=new Set(POS.map(x=>x.iso.slice(0,7)));
ok(pas1.bars&&pas2.pas==='mois'&&pas2.f==='mois'&&pas2.n===mois.size,'la courbe par semaine, puis par mois au clavier (→ : le focus suit, '+pas2.n+' mois)');
await p.click('#sws-b-courbe [data-pas="pos"]');await pause(250);
await shot('gain',true);

// 3.2 Edge : l'équation, long ou short, par actif, par jour d'entrée, par sortie
await ouvrirRub('edge');
const e1=await p.evaluate(()=>({eq:[...document.querySelectorAll('#sws-b-equation .st2-eq-t b')].map(b=>b.textContent.trim()),
  ls:[...document.querySelectorAll('#sws-b-ls .st2-ls-c em')].map(x=>x.textContent.trim()),lsB:[...document.querySelectorAll('#sws-b-ls .st2-ls-c b')].map(x=>x.textContent.trim())}));
const Rv=POS.map(x=>x.R),pG=Rv.filter(v=>v>0).length/16*100,pP=Rv.filter(v=>v<0).length/16*100;
ok(e1.eq.join('|')===[fPct(pG),fR(TOUT.gR).replace('+',''),fPct(pP),fR(-TOUT.pR).replace('−',''),fR(TOUT.esp)].join('|'),'l’équation de ton edge en R : '+e1.eq.join(' · '));
const LO=POS.filter(x=>x.sens==='long'),SH=POS.filter(x=>x.sens==='short');
ok(e1.ls.join('|')==='Longs · '+LO.length+'|Shorts · '+SH.length&&e1.lsB[0]===fM(att(LO).net,true)&&e1.lsB[1]===fM(att(SH).net,true),'long ou short : '+LO.length+' longs ('+fM(att(LO).net,true)+'), '+SH.length+' shorts ('+fM(att(SH).net,true)+')');
const parA={};POS.forEach(x=>{(parA[x.nom]=parA[x.nom]||[]).push(x)});
const actifs=await tipsDe('#sws-b-actif .st2-dv');
const okA=Object.keys(parA).every(k=>{const r=actifs.find(a=>a.lib===k);return r&&nPos(r.tip)===parA[k].length&&net$(r.tip)===fM(att(parA[k]).net,true)});
ok(okA&&actifs.length===Object.keys(parA).length,'par actif : '+Object.keys(parA).map(k=>k+' '+parA[k].length+' / '+fM(att(parA[k]).net,true)).join(' · '));
const LIB={cible:'À la cible',stop:'Au stop',invalid:'Thèse invalidée',main:'À la main'}, parS={};POS.forEach(x=>{(parS[x.motif]=parS[x.motif]||[]).push(x)});
const sorties=await tipsDe('#sws-b-sortie .st2-dv');
const sortiesB=await p.evaluate(()=>[...document.querySelectorAll('#sws-b-sortie .st2-dv>b')].map(b=>b.textContent.trim()));
const okS=Object.keys(parS).every(m=>{const i=sorties.findIndex(a=>a.lib===LIB[m]);return i>=0&&nPos(sorties[i].tip)===parS[m].length&&net$(sorties[i].tip)===fM(att(parS[m]).net,true)&&sortiesB[i]===fR(moy(parS[m].map(x=>x.R)))});
ok(okS&&sorties.length===4,'par sortie : '+Object.keys(parS).map(m=>LIB[m]+' '+parS[m].length+' · '+fR(moy(parS[m].map(x=>x.R)))).join(' · '));
const JRS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'], parJ={};POS.forEach(x=>{let w=new Date(jour(x.de)*864e5).getUTCDay();if(w===0)w=1;if(w===6)w=5;(parJ[w]=parJ[w]||[]).push(x)});
const jours=await p.evaluate(()=>[...document.querySelectorAll('#sws-b-jour .st2-dg-c')].map(c=>{const i=c.getAttribute('data-st');return i==null?'':SWS_TIPS[+i].replace(/<[^>]+>/g,' ')}));
const okJ=[1,2,3,4,5].every((w,i)=>{const l=parJ[w]||[];return l.length?(nPos(jours[i])===l.length&&jours[i].includes(fM(att(l).net,true))):/Aucune position/.test(jours[i])});
ok(okJ&&jours.length===5,'par jour d’entrée : '+[1,2,3,4,5].map(w=>JRS[w].slice(0,3)+' '+((parJ[w]||[]).length)).join(' · '));
await shot('edge',true);

// 3.3 Tenue : selon la tenue, les week-ends, les perdantes qui durent
await ouvrirRub('tenue');
const TEN=[[0,0,'Le jour même'],[1,2,'1 à 2 nuits'],[3,5,'3 à 5 nuits'],[6,10,'6 à 10 nuits'],[11,1e9,'Plus de 10 nuits']];
const tenues=await tipsDe('#sws-b-tenue .st2-dv');
const okT=TEN.every(t=>{const l=POS.filter(x=>x.nuits>=t[0]&&x.nuits<=t[1]),r=tenues.find(a=>a.lib===t[2]);return l.length?(r&&nPos(r.tip)===l.length):!r});
ok(okT,'selon la tenue : '+TEN.map(t=>t[2]+' '+POS.filter(x=>x.nuits>=t[0]&&x.nuits<=t[1]).length).join(' · '));
const WE=POS.filter(x=>x.we>0),NW=POS.filter(x=>!x.we);
const t2=await p.evaluate(()=>({we:[...document.querySelectorAll('#sws-b-we .st2-ls-c em')].map(x=>x.textContent.trim()),b:[...document.querySelectorAll('#sws-b-we .st2-ls-c b')].map(x=>x.textContent.trim()),
  hb:[...document.querySelectorAll('#sws-b-duree .st2-hb-l b')].map(x=>x.textContent.trim())}));
ok(t2.we.join('|')==='Gardées un week-end · '+WE.length+'|Sans week-end · '+NW.length&&t2.b[0]===fR(moy(WE.map(x=>x.R)))&&t2.b[1]===fR(moy(NW.map(x=>x.R))),
  'les week-ends : '+WE.length+' gardées ('+fR(moy(WE.map(x=>x.R)))+'), '+NW.length+' sans ('+fR(moy(NW.map(x=>x.R)))+')');
const nuitsG=med(POS.filter(x=>x.net>0).map(x=>x.nuits)),nuitsP=med(POS.filter(x=>x.net<0).map(x=>x.nuits));
const nu=v=>v<1?'le jour même':(Math.round(v*10)/10).toLocaleString('fr-FR')+' nuit'+(v>1?'s':'');
ok(t2.hb.join('|')===nu(nuitsG)+'|'+nu(nuitsP),'tes perdantes durent-elles plus longtemps : '+nu(nuitsG)+' pour une gagnante, '+nu(nuitsP)+' pour une perdante (médianes)');
await shot('tenue',true);

// 3.4 Exécution : le stop au départ, les stops déplacés, à la main ou au plan, la thèse, laisser courir
await ouvrirRub('exec');
const x1=await p.evaluate(()=>({stop:[...document.querySelectorAll('#sws-b-stop .st2-ls-c em')].map(x=>x.textContent.trim()),bouge:[...document.querySelectorAll('#sws-b-bouge .st2-ls-c em')].map(x=>x.textContent.trim()),
  bougeL:(document.querySelector('#sws-b-bouge p.st2-lec')||{}).textContent||'',main:[...document.querySelectorAll('#sws-b-main .st2-ls-c em')].map(x=>x.textContent.trim()),
  these:[...document.querySelectorAll('#sws-b-these .st2-dv')].map(d=>{const i=d.getAttribute('data-st');return (d.querySelector('.st2-dv-l>span')||{}).textContent+'='+(i==null?'':(/(\d+) position/.exec(SWS_TIPS[+i])||[])[1])}),
  courir:document.querySelectorAll('#sws-b-courir .sws-li').length,courirL:(document.querySelector('#sws-b-courir p.st2-lec')||{}).textContent||''}));
const MV=POS.filter(x=>x.bouge>0),PLAN=POS.filter(x=>['cible','stop','invalid'].includes(x.motif)),MAIN=POS.filter(x=>x.motif==='main');
ok(x1.stop.join('|')==='Avec un stop · '+POS.filter(x=>!x.sansStop).length+'|Sans stop · '+POS.filter(x=>x.sansStop).length,'le stop au départ : '+x1.stop.join(', '));
ok(x1.bouge.join('|')==='Stop déplacé · '+MV.length+'|Jamais déplacé · '+(16-MV.length)&&x1.bougeL.includes('dont '+MV.filter(x=>x.pm).length+' au point mort'),
  'les stops déplacés : '+MV.length+', dont '+MV.filter(x=>x.pm).length+' au point mort');
ok(x1.main.join('|')==='Au plan · '+PLAN.length+'|À la main · '+MAIN.length,'à la main ou au plan : '+PLAN.length+' au plan, '+MAIN.length+' à la main');
const TH={'Thèse et invalidation':POS.filter(x=>x.these&&x.invalid).length,'La thèse seule':POS.filter(x=>x.these&&!x.invalid).length,'L’invalidation seule':POS.filter(x=>!x.these&&x.invalid).length,'Rien d’écrit':POS.filter(x=>!x.these&&!x.invalid).length};
ok(x1.these.join('|')===Object.keys(TH).filter(k=>TH[k]).map(k=>k+'='+TH[k]).join('|'),'la thèse et l’invalidation : '+x1.these.join(', '));
// laisser courir : les gagnantes sorties à la main avant leur première cible
const CR=POS.filter(x=>x.net>0&&x.motif==='main'&&x.c1!=null&&(x.c1-x.px)*x.dir>0);
const crR=CR.reduce((s,x)=>s+(x.c1-x.px)*x.dir/Math.abs(x.entree-R0.P.find(p=>p.id===x.id).stop0),0),crU=CR.reduce((s,x)=>s+(x.c1-x.px)*x.dir*x.pv*x.q*Math.max(1,x.comptes.length),0);
ok(x1.courir===CR.length&&x1.courirL.includes(fR(crR).replace('+',''))&&x1.courirL.includes(fM(crU)),'laisser courir : '+CR.length+' gagnantes coupées avant la cible ('+CR.map(x=>x.id).join(', ')+'), il restait '+fR(crR).replace('+','')+', '+fM(crU));
await p.evaluate(()=>{const b=document.querySelector('#sws-b-bouge [data-det]');if(b)b.click()});await pause(200);
const det=await p.evaluate(()=>{const b=document.querySelector('#sws-b-bouge [data-det]'),z=document.getElementById('sws-d-bouge');
  return {e:b&&b.getAttribute('aria-expanded'),vis:!!z&&!z.hidden,n:z?z.querySelectorAll('.sws-li').length:0,garde:!!SWS.det.bouge}});
ok(det.e==='true'&&det.vis&&det.n===MV.length&&det.garde,'le détail des stops déplacés se déplie (aria-expanded, gardé) : '+det.n+' position');
await shot('exec',true);

// 3.5 Comptes : par compte, par prop firm
await ouvrirRub('comptes');
const parK={};POS.forEach(x=>x.parC.forEach(c=>{(parK[c.k]=parK[c.k]||{n:0,net:0,frais:0}),parK[c.k].n++,parK[c.k].net=r2(parK[c.k].net+c.net),parK[c.k].frais=r2(parK[c.k].frais+c.frais)}));
const lignes=await p.evaluate(()=>[...document.querySelectorAll('#sws-b-comptes .sws-cr')].map(r=>{const i=r.getAttribute('data-st');
  return {nom:r.querySelector('.st2-pf-n b').textContent,sous:r.querySelector('.st2-pf-n em').textContent,net:r.querySelector('.st2-pf-t b').textContent,frais:r.querySelector('.st2-pf-a b').textContent,tip:i==null?'':SWS_TIPS[+i].replace(/<[^>]+>/g,' ')}}));
const okK=Object.keys(parK).every(k=>{const l=lignes.find(x=>x.nom===R0.cpt[k].nom);return l&&l.sous.includes(parK[k].n+' position')&&net$(l.tip)===fM(parK[k].net,true)&&l.frais===fM(parK[k].frais)});
const hors=lignes.find(x=>x.nom==='Hors compte Minotor'),HO=POS.filter(x=>x.hors);
ok(okK&&lignes.length===Object.keys(parK).length+1,'par compte : '+Object.keys(parK).map(k=>R0.cpt[k].nom+' '+parK[k].n+' / '+fM(parK[k].net,true)+' / frais '+fM(parK[k].frais)).join(' · '));
ok(!!hors&&net$(hors.tip)===fM(att(HO).net,true)&&hors.frais==='—','hors compte Minotor : '+HO.length+' position, '+fM(att(HO).net,true)+', sans frais de firme');
const parF={};Object.keys(parK).forEach(k=>{const f=R0.cpt[k].firme;(parF[f]=parF[f]||{net:0,ids:new Set()}),parF[f].net=r2(parF[f].net+parK[k].net)});
POS.forEach(x=>x.parC.forEach(c=>parF[R0.cpt[c.k].firme].ids.add(x.id)));
const firmes=await p.evaluate(()=>[...document.querySelectorAll('#sws-b-firmes .sws-cr')].map(r=>({nom:r.querySelector('.st2-pf-n b').textContent,sous:r.querySelector('.st2-pf-n em').textContent,net:r.querySelector('.st2-pf-t b').textContent})));
ok(firmes.length===Object.keys(parF).length&&firmes.every(f=>{const k=Object.keys(parF).find(x=>f.nom.includes(x)||x.includes(f.nom));return k&&f.sous.includes(parF[k].ids.size+' position')}),
  'par prop firm : '+Object.keys(parF).map(f=>f+' '+parF[f].ids.size+' positions').join(' · '));
await shot('comptes',true);

// ═══ 4. Les autres périodes et leur jumelle ═══
const perLire=()=>p.evaluate(()=>{const D=window._swsD,q=s=>document.querySelector(s);return {code:D.B.code,n:D.L.length,n0:D.L0?D.L0.length:null,court:D.court,
  badge:[...document.querySelectorAll('#sws-verdict .st2-court')].map(x=>x.textContent.trim()),chip:((q('#sws-verdict .st2-s-cmp')||{}).textContent||'').trim(),mot:((q('#sws-verdict .st2-s-mot')||{}).textContent||'').trim()}});
await choisirPer('mois');await pause(500);
const pm=await perLire(), LM=dans(POS,AUJ.slice(0,8)+'01',AUJ), JM=dans(POS,'2026-09-01','2026-09-16');
ok(pm.n===LM.length&&pm.n0===JM.length&&pm.court&&pm.badge.join()==='Historique court'&&/septembre à la même date : 2 positions seulement/i.test(pm.chip)&&pm.mot==='Octobre',
  'ce mois : '+LM.length+' positions (une seule pastille, « Historique court ») ; septembre à la même date n’en a que '+JM.length+' : aucun écart calculé');
ok(await p.evaluate(()=>!/[▲▼]|trop court/.test(document.querySelector('#sws-verdict .st2-ks').textContent)),'une période courte ou une jumelle trop courte : les écarts des chiffres clés se taisent (plus de « trop court »)');
ok(await p.evaluate(()=>{const t=document.querySelector('#sws-verdict h2 .st2-tt-t');return !!t&&/^Tu (gagnes|perds)\.|^À l’équilibre\./.test(t.textContent.trim())}),'une jumelle de moins de 3 positions : le verdict dit ce que la période a fait (« Tu gagnes. »)');
await choisirPer('3m');await pause(500);
const p3=await perLire();
ok(p3.n===dans(POS,dec(AUJ,-89),AUJ).length&&p3.n0===0&&/Rien sur les 3 mois d’avant/.test(p3.chip),'3 mois : '+p3.n+' positions, rien sur les 3 mois d’avant');
// au clavier : la flèche choisit la période voisine, le focus la suit (au téléphone : la feuille, ↓ puis Entrée)
if(!mobile){
  await p.focus('#sws .sws-per [aria-checked="true"]');await p.keyboard.press('ArrowRight');await pause(500);
  const pk=await p.evaluate(()=>({code:window._swsD.B.code,f:document.activeElement&&document.activeElement.getAttribute('data-per'),ch:document.querySelector('#sws .sws-per [aria-checked="true"]').getAttribute('data-per')}));
  ok(pk.code==='an'&&pk.f==='an'&&pk.ch==='an','les périodes au clavier (→) : « Cette année », le focus sur elle');
}else{
  await p.focus('#sws .sws-dk-per');await p.keyboard.press('Enter');await pause(250);
  const pk0=await p.evaluate(()=>({f:document.activeElement&&document.activeElement.getAttribute('data-per'),n:document.querySelectorAll('#sws-pop [data-per]').length,
    feuille:(()=>{const r=document.getElementById('sws-pop').getBoundingClientRect();return r.bottom>innerHeight-40&&r.left<=12&&r.right>=innerWidth-12})()}));
  await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await pause(500);
  const pk=await p.evaluate(()=>({code:window._swsD.B.code,f:document.activeElement&&document.activeElement.className,lab:document.querySelector('#sws .sws-dk-per .sws-dk-l').textContent,pop:!!document.getElementById('sws-pop')}));
  ok(pk0.f==='3m'&&pk0.n===5&&pk0.feuille&&pk.code==='an'&&!pk.pop&&/sws-dk-per/.test(pk.f)&&pk.lab==='Cette année','au téléphone, la période en feuille au bas de l’écran : Entrée l’ouvre sur « 3 mois », ↓ Entrée choisit « Cette année », le focus revient au bouton');
}
await choisirPer('tout');await pause(500);

// ═══ 5. Le filtre des comptes ═══
await p.click('#sws-cf');await pause(250);
const f0=await p.evaluate(()=>{const pop=document.getElementById('sws-pop');if(!pop)return null;const r=pop.getBoundingClientRect();
  return {k:[...pop.querySelectorAll('.sws-po')].map(x=>x.getAttribute('data-k')),g:[...pop.querySelectorAll('.sws-po-g')].map(x=>x.textContent),
    f:document.activeElement&&document.activeElement.getAttribute('data-k'),exp:document.getElementById('sws-cf').getAttribute('aria-expanded'),dans:r.left>=0&&r.right<=innerWidth+.5&&r.top>=0&&r.bottom<=innerHeight+.5,
    role:pop.getAttribute('role'),or:[...pop.querySelectorAll('.sws-po-ok')].map(i=>getComputedStyle(i).color)}});
const swingK=Object.keys(R0.cpt).filter(k=>R0.cpt[k].mode!=='scalping');
ok(!!f0&&f0.role==='listbox'&&f0.k[0]==='tous'&&f0.k[f0.k.length-1]==='hors'&&f0.k.length===swingK.length+2&&swingK.every(k=>f0.k.includes(k))&&!f0.k.includes('LUC-1-C')&&!f0.k.includes('MFF-1-F'),
  'le filtre : tous tes comptes, tes comptes en swing (pas ceux du scalping), hors compte ('+(f0?f0.k.join(', '):'—')+')');
ok(!!f0&&f0.g.join('|')==='Challenges|Financés|Ailleurs'&&f0.f==='tous'&&f0.exp==='true'&&f0.dans,'rangés par phase, le focus sur le choix en vigueur, la liste dans l’écran');
ok(!!f0&&f0.or.every(c=>c==='rgb(255, 255, 255)'),'la coche du choix en vigueur est blanche (pas l’or des listes d’autrefois)');
await shot('filtre');
await p.click('#sws-pop .sws-po[data-k="TRD-1-F"]');await pause(500);
const TRD=POS.filter(x=>x.comptes.includes('TRD-1-F'));
const f1=await p.evaluate(()=>({k:SWS.k,n:window._swsD.L.length,net:window._swsD.S.net,lab:document.querySelector('#sws-cf .sws-cf-l').textContent,pop:!!document.getElementById('sws-pop'),
  f:document.activeElement&&document.activeElement.id,cov:document.querySelector('#sws-verdict .st2-cov').textContent}));
ok(f1.k==='TRD-1-F'&&f1.n===TRD.length&&Math.abs(f1.net-parK['TRD-1-F'].net)<.005&&f1.lab==='Tradeify 50K'&&!f1.pop&&f1.f==='sws-cf'&&/Tradeify 50K/.test(f1.cov),
  'un compte : Tradeify 50K, '+TRD.length+' positions, '+fM(parK['TRD-1-F'].net,true)+' (sa part), le focus rendu au bouton');
// au clavier : Entrée ouvre, ↓ descend, Entrée choisit ; Échap ferme et rend le focus
await p.focus('#sws-cf');await p.keyboard.press('Enter');await pause(250);
const k0=await p.evaluate(()=>document.activeElement&&document.activeElement.getAttribute('data-k'));
await p.keyboard.press('End');await pause(80);
const k1=await p.evaluate(()=>document.activeElement&&document.activeElement.getAttribute('data-k'));
await p.keyboard.press('Enter');await pause(500);
const fh=await p.evaluate(()=>({k:SWS.k,n:window._swsD.L.length,net:window._swsD.S.net,f:document.activeElement&&document.activeElement.id,lab:document.querySelector('#sws-cf .sws-cf-l').textContent}));
ok(k0==='TRD-1-F'&&k1==='hors'&&fh.k==='hors'&&fh.n===HO.length&&Math.abs(fh.net-att(HO).net)<.005&&fh.f==='sws-cf'&&fh.lab==='Hors compte Minotor',
  'au clavier : Entrée ouvre la liste sur le choix en vigueur, Fin, Entrée choisit « Hors compte Minotor » ('+HO.length+' position, '+fM(att(HO).net,true)+')');
await p.keyboard.press('Enter');await pause(200);
await p.keyboard.press('Escape');await pause(200);
const fe=await p.evaluate(()=>({pop:!!document.getElementById('sws-pop'),f:document.activeElement&&document.activeElement.id,e:document.getElementById('sws-cf').getAttribute('aria-expanded')}));
ok(!fe.pop&&fe.f==='sws-cf'&&fe.e==='false','Échap ferme la liste et rend le focus au bouton');
// une période sans position pour ce compte
await p.evaluate(()=>{swsFiltre('APX-1-C');swsPer('mois')});await pause(500);
const pv=await p.evaluate(()=>({vide:window._swsD.periodeVide,t:(document.querySelector('#sws-verdict h2')||{}).textContent,b:[...document.querySelectorAll('#sws-verdict .st2-vide-b button')].map(x=>x.textContent),
  faire:!!document.getElementById('sws-faire'),rub:(document.querySelector('#sws-gain .st2-vide-r b')||{}).textContent}));
ok(pv.vide&&/^Rien en octobre/.test(pv.t)&&pv.b.includes('Depuis le début')&&!pv.faire&&/Aucune position clôturée/.test(pv.rub||''),'une période vide pour un compte : « '+pv.t+' », « Depuis le début », pas de coach');
await p.evaluate(()=>{const b=[...document.querySelectorAll('#sws-verdict .st2-vide-b button')].find(x=>x.textContent==='Depuis le début');b.click()});await pause(500);
const APX=POS.filter(x=>x.comptes.includes('APX-1-C'));
ok(await p.evaluate(n=>window._swsD.B.code==='tout'&&window._swsD.L.length===n,APX.length),'« Depuis le début » : les '+APX.length+' positions de l’Apex 50K #1');
await p.evaluate(()=>swsFiltre('tous'));await pause(400);

// ═══ 6. Une seule page qui défile : les six rubriques l'une sous l'autre, le sommaire au clavier et au défilement ═══
const pg=await p.evaluate(()=>{const h=document.getElementById('sws');return {rubs:[...h.querySelectorAll(':scope>section.st2-rubq')].map(s=>s.id).join(),
  onglets:h.querySelectorAll('[role=tab]:not(.a2-rail [role=tab]),[role=tabpanel],#sws-rub,.st2-rub-pied').length,
  nav:[...h.querySelectorAll('.st2-nav [data-nav]')].map(b=>b.getAttribute('data-nav')).join(),bouton:[...h.querySelectorAll('.st2-nav [data-nav]')].every(b=>!b.hasAttribute('role')&&b.tabIndex===0),
  vue:[...h.querySelectorAll('.stm-vue [data-stm-vue]')].map(b=>b.textContent.trim()).join('·')}});
ok(pg.rubs==='sws-gain,sws-argent,sws-edge,sws-tenue,sws-exec,sws-comptes'&&pg.onglets===0,'les six rubriques dans la page, l’une sous l’autre : ni onglet, ni panneau, ni flèche');
ok(pg.vue==='Mes positions·Le marché','« Mes positions · Le marché » à côté du titre');
const posee=async()=>{await pause(500);for(let i=0,y0=-1;i<24;i++){const y=await p.evaluate(()=>scrollY);if(y===y0)break;y0=y;await pause(250)}};
// la partie lue : le pouce du sommaire à l'ordinateur ; au téléphone, le bouton de la rangée collée qui la nomme
const navOn=()=>p.evaluate(()=>{const sb=document.querySelector('#sws .sws-dk-somm');if(sb){const l=sb.querySelector('.sws-dk-l').textContent;return (SWS_SOMM.filter(s=>s.tab===l)[0]||{}).id||l}
  return [...document.querySelectorAll('#sws .st2-nav [data-nav].on')].map(b=>b.getAttribute('data-nav')).join()});
if(!mobile){
  ok(pg.nav==='verdict,gain,argent,edge,tenue,exec,comptes'&&pg.bouton,'le sommaire : L’essentiel puis les six rubriques, des boutons simples');
  await p.evaluate(()=>{window.scrollTo(0,0);document.querySelector('#sws .st2-nav [data-nav="gain"]').focus({preventScroll:true})});
  await p.keyboard.press('Tab');await p.keyboard.press('Tab');await pause(80);
  const o1=await p.evaluate(()=>document.activeElement&&document.activeElement.getAttribute('data-nav'));
  await p.keyboard.press('Enter');await posee();
  const o2=await p.evaluate(()=>{const s=document.getElementById('sws-edge');return {top:swsDocY(s)-scrollY,bas:swsDockBas(),f:document.activeElement&&document.activeElement.getAttribute('data-nav')}});
  ok(o1==='edge','Tab passe d’un bouton du sommaire au suivant');
  ok(o2.top>=o2.bas&&o2.top<=o2.bas+40&&(await navOn())==='edge'&&o2.f==='edge','Entrée amène « Où est mon edge ? » sous la barre, le pouce s’y pose, le focus reste au sommaire');
}else{
  // Au téléphone (étape 9) : la rangée collée d'une ligne — la partie lue ▾ (la feuille du sommaire), la période ▾ —, sans rail
  ok(!pg.nav,'au téléphone, plus de rail du sommaire dans la barre collée');
  await p.evaluate(()=>window.scrollTo(0,0));await pause(400);
  const dk0=await p.evaluate(()=>{const d=document.querySelector('#sws .st2-dock'),r=d.getBoundingClientRect();
    return {h:Math.round(r.height),b:[...d.querySelectorAll('button')].map(b=>b.className.replace(/sws-dk-b /,'')+':'+Math.round(b.getBoundingClientRect().height)),rails:d.querySelectorAll('[data-st2-rail],.st2-nav,[role=radiogroup]').length,
      tete:!!document.querySelector('#sws header.sws-tete #sws-cf')&&!!document.querySelector('#sws header.sws-tete .stm-vue')}});
  ok(dk0.h<=56&&dk0.b.join()==='sws-dk-somm:40,sws-dk-per:40'&&!dk0.rails&&dk0.tete,'au téléphone, la barre collée : une seule rangée de '+dk0.h+' px (la partie lue, la période ; 40 px chacune), l’en-tête (« Mes positions · Le marché », « Tous tes comptes ») défile avec la page');
  await p.click('#sws .sws-dk-somm');await pause(260);
  const so=await p.evaluate(()=>{const pop=document.getElementById('sws-pop'),r=pop.getBoundingClientRect();
    return {o:[...pop.querySelectorAll('[data-nav]')].map(b=>b.getAttribute('data-nav')).join(),em:[...pop.querySelectorAll('[data-nav] em')].length,f:document.activeElement&&document.activeElement.getAttribute('data-nav'),
      bas:r.bottom>innerHeight-40&&r.left<=12&&r.right>=innerWidth-12,role:pop.getAttribute('role'),exp:document.querySelector('#sws .sws-dk-somm').getAttribute('aria-expanded')}});
  ok(so.o==='verdict,gain,argent,edge,tenue,exec,comptes'&&so.em===7&&so.f==='verdict'&&so.bas&&so.role==='listbox'&&so.exp==='true','la feuille du sommaire au bas de l’écran : chaque partie et sa réponse courte, le focus sur la partie lue');
  await p.click('#sws-pop [data-nav="edge"]');await posee();
  const o2=await p.evaluate(()=>{const s=document.getElementById('sws-edge');return {top:swsDocY(s)-scrollY,bas:swsDockBas(),pop:!!document.getElementById('sws-pop'),cache:document.querySelector('#sws .sws-dk2').classList.contains('sws-cache')}});
  ok(o2.top>=o2.bas-2&&o2.top<=o2.bas+40&&(await navOn())==='edge'&&!o2.pop&&!o2.cache,'un toucher amène « Où est mon edge ? » sous la rangée collée, restée visible, qui dit « Edge »');
  // elle s'efface quand on lit vers le bas, revient dès qu'on remonte
  await p.evaluate(()=>window.scrollBy(0,320));await pause(160);await p.evaluate(()=>window.scrollBy(0,320));await pause(450);
  const c1=await p.evaluate(()=>({c:document.querySelector('#sws .sws-dk2').classList.contains('sws-cache'),bas:swsDockBas(),top:parseFloat(getComputedStyle(document.querySelector('#sws .st2-dock')).top)}));
  await p.evaluate(()=>window.scrollBy(0,-200));await pause(450);
  const c2=await p.evaluate(()=>document.querySelector('#sws .sws-dk2').classList.contains('sws-cache'));
  ok(c1.c&&Math.abs(c1.bas-c1.top)<1&&!c2,'la rangée collée s’efface quand on lit vers le bas (le bas de la barre redevient son haut), revient dès qu’on remonte');
}
await p.evaluate(()=>{const s=document.getElementById('sws-exec');window.scrollTo(0,swsDocY(s)-swsDockBas()+20)});await pause(500);
ok((await navOn())==='exec','en défilant, '+(mobile?'la rangée collée nomme':'le pouce suit')+' la partie lue (« Exécution »)');
await p.evaluate(()=>window.scrollTo(0,0));await pause(500);
ok((await navOn())==='verdict','en haut : « L’essentiel »');

// ═══ 7. Le viseur du pupitre, les bulles ═══
await p.evaluate(()=>document.querySelector('#sws-verdict .st2-sc').scrollIntoView({block:'center'}));await pause(250);
const sc=await p.evaluate(()=>{const r=document.querySelector('#sws-verdict .st2-sc').getBoundingClientRect();return {x:r.left+r.width*.5,y:r.top+r.height*.5}});
await p.mouse.move(sc.x,sc.y);await pause(150);
const vi=await p.evaluate(()=>{const t=document.getElementById('sws-tt');return {on:t.classList.contains('on'),txt:t.textContent,lie:document.querySelectorAll('#sws-verdict .st2-cb i.lie').length}});
ok(vi.on&&/Position \d+ · clôturée le/.test(vi.txt)&&/Cumul/.test(vi.txt)&&vi.lie===1,'le viseur : la position la plus proche, son cumul, sa barre allumée');
await p.mouse.move(2,H-2);await pause(100);
// (une touche d'abord : le focus vient du clavier — la bulle suit alors l'élément quand la page défile pour le montrer)
await p.keyboard.press('Shift');await p.focus('#sws-verdict .st2-kc-esp');await pause(150);
const bu=await p.evaluate(()=>{const t=document.getElementById('sws-tt');return {on:t.classList.contains('on'),txt:t.textContent}});
ok(bu.on&&/Une position en moyenne/.test(bu.txt)&&/ce que tu risquais à l’entrée/.test(bu.txt)&&/Entrée : sa fiche du dictionnaire/.test(bu.txt),'au clavier, un chiffre clé montre sa bulle (sa définition, ce qu’il compte, « Entrée : sa fiche du dictionnaire »)');
await p.evaluate(()=>document.activeElement.blur());

// ═══ 8. Swing → Scalping → Swing ═══
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});st2Planifier()});await pause(2400);
const sc1=await st2Lire();
ok(sc1.mode==='scalping'&&sc1.vis&&sc1.sws&&sc1.txt===sc0.txt&&sc1.n===sc0.n,'retour au Scalping : #sws cachée, #st2 redessinée telle qu’avant (même texte, mêmes éléments)');
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});st2Planifier()});await pause(700);
const sw2=await p.evaluate(()=>{const h=document.getElementById('sws');return {vis:!h.hidden,per:window._swsD.B.code,st2:document.getElementById('st2').hidden}});
ok(sw2.vis&&sw2.st2&&sw2.per==='tout','de nouveau en Swing : la page des positions, telle qu’on l’avait laissée (période)');

// ═══ 9. Le coach : la fuite la plus chère et sa règle du swing, une fois ═══
await p.evaluate(()=>window.scrollTo(0,0));await pause(150);
const co=await p.evaluate(()=>{const D=window._swsD,f=swsAFaire(D),b=document.querySelector('#sws-faire .st2-or');
  return {id:f&&f.id,type:f&&f.type,regle:f&&f.regle,or:document.querySelectorAll('#sws-faire .st2-or').length,b:b&&b.textContent,
    garde:(document.querySelector('#sws-faire .st2-ct.force h3')||{}).textContent,fuites:D.cts.fuites.map(c=>c.id)}});
ok(co.id==='courir'&&co.type==='fuite'&&co.regle==='Laisser courir jusqu’au plan'&&co.or===1&&co.b==='Ajouter à ma Discipline',
  'à faire : la fuite la plus chère (« '+co.id+' » : '+co.fuites.join(', ')+'), sa règle du swing, une seule action dorée');
ok(!!co.garde,'à garder : « '+co.garde+' »');
await p.click('#sws-faire .st2-or');await pause(60);
await p.evaluate(()=>{const b=document.querySelector('#sws-faire .st2-or');if(b)b.click()});await pause(400);
const nb=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.trim()==='Ajouter').length);
ok(nb===1,'« Ajouter à ma Discipline » : une seule fenêtre maison, même cliqué deux fois');
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.textContent.trim()==='Ajouter');b&&b.click()});await pause(500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/Compris/.test(x.textContent));b&&b.click()});await pause(400);
const rg=await p.evaluate(()=>{const L=(getUserData().risk.regles||[]).filter(r=>r.label==='Laisser courir jusqu’au plan'),k=todayISO(),sw=riskItems(k).map(x=>x.label);
  const b=[...document.querySelectorAll('#sws-faire button')].find(x=>/Dans tes règles/.test(x.textContent));
  jdModeChoisir('scalping',{sans:1});const sc=riskItems(k).map(x=>x.label);jdModeChoisir('swing',{sans:1});
  return {n:L.length,mode:L[0]&&L[0].mode,desc:L[0]&&L[0].desc,sw:sw.includes('Laisser courir jusqu’au plan'),sc:sc.includes('Laisser courir jusqu’au plan'),deja:!!b&&b.disabled}});
ok(rg.n===1&&rg.mode==='swing'&&/sans raison écrite/.test(rg.desc||''),'la règle entre une fois dans la Discipline, en mode Swing, avec le texte de la bibliothèque du swing');
ok(rg.sw&&!rg.sc,'elle est dans la checklist du soir du Swing, pas dans celle du Scalping');
ok(rg.deja,'le bouton devient « ✓ Dans tes règles », désactivé');
// « Voir la preuve » mène au bloc qui le prouve
const lien=await p.evaluate(()=>{const b=document.querySelector('#sws-faire .st2-ct.faire [data-aller]');return b?b.textContent.trim():''});
// (la page a fini de se redessiner après la bascule des modes ; puis le défilement doux jusqu'à ce qu'il se pose : un redessin
// pendant un défilement doux l'arrête en route)
await pause(700);
await p.evaluate(()=>{const b=document.querySelector('#sws-faire .st2-ct.faire [data-aller]');b&&b.click()});await posee();
const vd=await p.evaluate(()=>{const b=document.getElementById('sws-b-courir');const r=b&&b.getBoundingClientRect();return {exec:!!b&&!!b.closest('#sws-exec'),vu:!!r&&r.top<innerHeight&&r.bottom>0}});
ok(lien==='Voir la preuve'&&vd.exec&&vd.vu,'« Voir la preuve » amène « Laisser courir » (Exécution) à l’écran');

// ═══ 9 bis. Le coach ne compare un groupe à un autre qu'avec un écart qui tient (cahier §5.1 et §11.2 : st2Tient, 10 positions au
// moins de chaque côté, 30 pour « Solide ») — le sens, l'actif, le jour d'entrée ═══
const cmp=await p.evaluate(()=>{const D=window._swsD, ids=D.cts.tous.map(c=>c.id);
  const lec=id=>((document.querySelector('#'+id+' p.st2-lec')||{}).textContent||'');
  const fi=[...document.querySelectorAll('#sws-faire .st2-fi')].map(x=>x.textContent);
  // un jeu construit : 24 longs à −$100, 24 shorts à +$100 (au bruit près), puis 8 shorts seulement
  const mkP=(i,sens,net)=>({id:'t'+sens+i,net:net,sens:sens,nom:'MNQ',fut:true,comptes:['A'],R:net/100,we:0,these:'t',invalid:'i',motif:'cible',nuits:2,sansStop:false,bouge:0,
    de:'2026-10-0'+(1+i%5),iso:'2026-10-0'+(2+i%5),h:'15:00',p:{ferme:{motif:'cible',prix:1},sens:sens,entree:1,cibles:[]},parC:[{k:'A',net:net,frais:0}]});
  const jeu=n=>{const L=[];for(let i=0;i<24;i++)L.push(mkP(i,'long',-100+(i%7)*9-27));for(let i=0;i<n;i++)L.push(mkP(i,'short',100+(i%5)*11-22));return {L:L,B:{sur:'sur le test'},vierge:false,periodeVide:false}};
  const K1=swsCoach(jeu(24)), s1=K1.fuites.filter(c=>c.id==='sens')[0], f1=K1.forces.filter(c=>c.id==='sens+')[0];
  const K2=swsCoach(jeu(8));
  return {ids,jour:lec('sws-b-jour'),actif:lec('sws-b-actif'),fi,
    s1:s1?{niv:s1.niveau,u:s1.fig.u,v:s1.fig.v,sous:s1.sous,titre:s1.titre}:null,f1:f1?{niv:f1.niveau,u:f1.fig.u}:null,
    k2:K2.tous.filter(c=>/^sens/.test(c.id)).length}});
ok(!cmp.ids.some(id=>/^(sens|actif|jour)\+?$/.test(id)),'sur les données du test (16 positions), aucune comparaison de groupes ne tient : ni sens, ni actif, ni jour d’entrée dans le coach ('+cmp.ids.join(', ')+')');
ok(!/te coûte|te rapporte|meilleur terrain/.test(cmp.jour+' '+cmp.actif),'les blocs « Par jour d’entrée » et « Par actif » décrivent sans cause (« '+cmp.jour.trim()+' » ; « '+cmp.actif.trim()+' »)');
ok(cmp.fi.length&&cmp.fi.every(t=>/^(Solide|À confirmer|À surveiller) · \d+ (positions?|gagnantes?|perdantes?)$/.test(t)),'les pastilles du coach : le niveau, le nombre de cas et leur unité ('+cmp.fi.join(' | ')+')');
ok(!!cmp.s1&&cmp.s1.niv==='confirmer'&&cmp.s1.u==='de plus que tes shorts'&&/^−\$/.test(cmp.s1.v)&&/par position à l’achat, contre/.test(cmp.s1.sous)&&!!cmp.f1&&cmp.f1.u==='de plus que tes longs',
  'un jeu construit (24 longs perdants, 24 shorts gagnants) : « '+(cmp.s1&&cmp.s1.titre)+' » (À confirmer : moins de 30 de chaque côté), son chiffre « '+(cmp.s1&&cmp.s1.v)+' · '+(cmp.s1&&cmp.s1.u)+' », ses deux moyennes dans sa bulle ; et sa force inverse');
ok(cmp.k2===0,'avec 8 shorts seulement, aucune comparaison : il en faut 10 de chaque côté');

// ═══ 10. Rubrique par rubrique, détails ouverts : rien ne déborde, cibles de 40 px, la palette d'Apple ═══
const RUBS=['gain','argent','edge','tenue','exec','comptes'];
for(const id of RUBS){
  await p.evaluate(id=>{swsOnglet(id,{});document.querySelectorAll('#sws .st2-pl.st2-rv').forEach(x=>swsVoir(x));
    document.querySelectorAll('#sws-'+id+' [data-det][aria-expanded="false"]').forEach(b=>b.click());window.scrollTo(0,0)},id);await pause(350);
  const deb=await p.evaluate(()=>[...document.querySelectorAll('#sws *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('.st2-nav,.a2-rail,[data-st2-rail],.st2-s-mot,.st2-sr')})
    .map(e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)+' '+Math.round(e.getBoundingClientRect().right)).slice(0,8));
  ok(!deb.length,id+' : rien ne déborde à '+W+' px'+(deb.length?' : '+deb.join(' ; '):''));
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' : pas de défilement horizontal de la page');
  if(doigt){
    const petits=await p.evaluate(()=>[...document.querySelectorAll('#sws button,#sws [role=tab],#sws [role=radio]')].filter(b=>{if(b.closest('[hidden]')||!b.offsetParent)return false;
      const r=b.getBoundingClientRect();return r.width&&(r.height<39.5||r.width<39.5)}).map(b=>(b.textContent.trim()||b.getAttribute('aria-label')||b.className).slice(0,24)+' '+Math.round(b.getBoundingClientRect().width)+'×'+Math.round(b.getBoundingClientRect().height)).slice(0,8));
    ok(!petits.length,id+' : au doigt, cibles d’au moins 40 px'+(petits.length?' : '+petits.join(' | '):''));
  }
  const pal=await p.evaluate(()=>{
    const rgba=s=>(String(s).match(/rgba?\([^)]+\)/g)||[]).map(x=>{const v=x.replace(/rgba?\(|\)/g,'').split(/[ ,\/]+/).filter(Boolean).map(Number);return {r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1}});
    const teinte=c=>{if(!c)return '';const mx=Math.max(c.r,c.g,c.b),mn=Math.min(c.r,c.g,c.b);if(mx-mn<40)return '';return c.g===mx&&c.g-c.r>60?'vert':c.r===mx&&c.r-c.g>60?'rouge':c.r>200&&c.g>150&&c.b<120?'or':''};
    const GAIN=/[▲↑+∞]|\d|gagn|positi|au-dessus|vertes?\b/i, PERTE=/[▼↓−-]|\d|perd|négati|en dessous|perte|stop/i;
    const nom=e=>((e.getAttribute&&e.getAttribute('class'))||e.tagName).toString().slice(0,30);
    const bad=[];
    document.querySelectorAll('#sws *').forEach(e=>{if(e.closest('.jd-flogo')||!e.getClientRects().length)return;const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.15)return;
      if(/radial-gradient/.test(c.backgroundImage)&&rgba(c.backgroundImage).some(x=>x.a>=.1&&teinte(x)))bad.push('matière certificat '+nom(e));
      if(e instanceof SVGElement)return;
      const own=[...e.childNodes].filter(k=>k.nodeType===3).map(k=>k.nodeValue).join('').trim(), t=teinte(rgba(c.color)[0]);
      if(own&&(t==='vert'||t==='rouge')&&!(t==='vert'?GAIN:PERTE).test(own)&&!/^[+−\-]?[$€%., \s]?$/.test(own))bad.push('texte '+t+' sans chiffre « '+own.slice(0,30)+' »');
      const bords=['Top','Right','Bottom','Left'].filter(k=>(parseFloat(c['border'+k+'Width'])||0)>=.8&&c['border'+k+'Style']!=='none'&&teinte(rgba(c['border'+k+'Color'])[0]));
      if(bords.length)bad.push('bordure colorée '+nom(e));
      const bg=rgba(c.backgroundColor)[0], r=e.getBoundingClientRect();
      if(bg&&teinte(bg)==='or'&&bg.a>.85&&!e.closest('.st2-or'))bad.push('or plein '+nom(e));
      if(bg&&(teinte(bg)==='vert'||teinte(bg)==='rouge')&&bg.a>.04&&bg.a<.9&&Math.min(r.width,r.height)<=14&&Math.max(r.width,r.height)<200)bad.push('marque translucide '+nom(e));
      ['::before','::after'].forEach(ps=>{const q=getComputedStyle(e,ps);if(q.content==='none'||q.display==='none')return;const h=parseFloat(q.height)||0,w=parseFloat(q.width)||0;
        if(h>0&&h<=3.5&&w>=Math.min(60,r.width*.5)&&teinte(rgba(q.backgroundColor)[0]))bad.push('liseré '+ps+' '+nom(e))});
    });
    return [...new Set(bad)]});
  ok(!pal.length,id+' : le style d’Apple (le vert et le rouge pour un gain ou une perte, pleins ; ni liseré, ni bordure colorée, ni or plein, ni matière certificat)'+(pal.length?' : '+pal.slice(0,6).join(' | '):''));
  // le français : rien de cassé dans le texte ni dans les bulles
  const fr=await p.evaluate(()=>{const t=document.getElementById('sws').innerText+' '+SWS_TIPS.join(' ').replace(/<[^>]+>/g,' ');
    return [...new Set(t.match(/NaN|undefined|Infinity|\bnull\b|\[object|−−|\+−|−\+|\bà les |sur depuis|\b1 positions\b/g)||[])]});
  ok(!fr.length,id+' : le français (ni NaN, ni undefined, ni « 1 positions »)'+(fr.length?' : '+fr.join(' | '):''));
  if(id==='exec')await shot('exec_det',true);
}
ok(await p.evaluate(()=>!document.querySelector('#view-stats [title],#view-stats select,#view-stats input,#view-stats textarea,#sws-pop [title]')),'aucun title, rien de natif dans la page');

// ═══ 11. Le mouvement réduit : tout est là d'emblée ═══
const calme=await p.evaluate(async()=>{document.documentElement.classList.add('v2-calme');window.stEntree=1;renderStats();swsPer('3m');swsOnglet('gain',{});await new Promise(r=>setTimeout(r,250));
  const an=document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest('#sws')&&a.playState==='running'});
  const rv=[...document.querySelectorAll('#sws .st2-pl')].filter(x=>!x.classList.contains('fini')).length;
  document.documentElement.classList.remove('v2-calme');return {an:an.length,rv,net:document.querySelector('#sws-verdict .st2-net').textContent}});
ok(calme.an===0&&calme.rv===0&&/\$/.test(calme.net),'en mouvement réduit : aucune animation, chaque plaque déjà posée, le net écrit tel quel');
await p.evaluate(()=>swsPer('tout'));await pause(300);

// ═══ 11 bis. Une seule position clôturée : le singulier, partout ═══
await p.evaluate(()=>{const d=getUserData();window._swsTout=d.swing.positions;d.swing.positions=d.swing.positions.filter(x=>!x.ferme||x.id==='f16');swsFiltre('tous');swsPer('tout');renderStats()});await pause(400);
const un=await p.evaluate(async()=>{const out=[];
  for(const id of ['gain','argent','edge','tenue','exec','comptes']){swsOnglet(id,{});document.querySelectorAll('#sws .st2-pl.st2-rv').forEach(x=>swsVoir(x));await new Promise(r=>setTimeout(r,60));
    const t=document.getElementById('sws').innerText+' '+SWS_TIPS.join(' ').replace(/<[^>]+>/g,' ');
    (t.match(/\b1\s(?:positions|gagnantes|perdantes|comptes|semaines|nuits|week-ends|firmes|font|ont|sorties|gardées|clôturées)\b|NaN|undefined|Infinity|\bnull\b|\[object/g)||[]).forEach(x=>out.push(id+' : '+x))}
  const n=window._swsD.L.length;getUserData().swing.positions=window._swsTout;return {out:[...new Set(out)],n}});
ok(un.n===1&&!un.out.length,'une seule position clôturée : le singulier partout, rien de cassé'+(un.out.length?' : '+un.out.join(' | '):''));
await p.evaluate(()=>{swsOnglet('gain',{});renderStats()});await pause(300);

// ═══ 11 ter. Les écarts : la règle de « Mes trades » (refonte des Statistiques, étape 4 — cahier §8) ═══
// La flèche dit le sens du chiffre. Un écart en dollars prend la couleur de son signe (vert ▲ +, rouge ▼ −) ; l'espérance en R
// (des multiples du risque : de l'argent) aussi ; les termes de l'équation, sans dollar, sont gris (st2-ng). L'écart des
// dépenses se lit sur la dépense écrite en négatif : une dépense qui grossit donne ▼ rouge.
await p.evaluate(()=>{swsPer('30j');renderStats()});await pause(500);
const ec=await p.evaluate(()=>{const h=document.getElementById('sws'), fl=i=>/^[▲▼]/.test(i.textContent.trim()), R=i=>!!i.closest('.st2-kc-esp,.st2-eq-r');
  const tous=[...h.querySelectorAll('i.st2-up,i.st2-dn,i.st2-ng,i.st2-eg,i.st2-nv')].filter(fl);
  const bad=tous.filter(i=>{const t=i.textContent.trim(), c=i.className, usd=/\$/.test(t);
    if(/st2-up/.test(c))return !/^▲ \+/.test(t)||(!usd&&!R(i));
    if(/st2-dn/.test(c))return !/^▼ −/.test(t)||(!usd&&!R(i));
    return usd||R(i)||!/st2-ng/.test(c)}).map(i=>i.className+' '+i.textContent.trim());
  // les dépenses : moins de dépenses qu'avant, de l'argent en plus (▲ +, vert) ; plus de dépenses, ▼ − rouge ; « avant » en négatif
  const dep=h.querySelector('#sws-argent .st2-kc-dep .st2-dl'), A=swsArg(window._swsD), c=A&&A.c, c0=A&&A.c0;
  const dD=c&&c0?st2R(c0.dep)-st2R(c.dep):null, att=dD==null?null:Math.abs(dD)<Math.max(25,0.05*st2R(c0.dep))?'= stable':(dD>0?'▲ +':'▼ −')+st2M(Math.abs(dD));
  return {n:tous.length,bad,esp:tous.filter(R).length,ng:tous.filter(i=>/st2-ng/.test(i.className)).length,dep:dep?dep.textContent.replace(/\s+/g,' ').trim():'',depC:dep&&dep.querySelector('i')?dep.querySelector('i').className:'',
    att:att==null?null:att+' · avant '+(c0.dep>0?st2M(-c0.dep):'$0'),cls:dD==null||att==='= stable'?'st2-eg':dD>0?'st2-up':'st2-dn'}});
ok(!ec.bad.length,'les écarts du Swing suivent la règle de « Mes trades » : en dollars et en R, la couleur de leur signe ; le reste en gris ('+ec.n+' écarts, '+ec.esp+' en R, '+ec.ng+' gris)'+(ec.bad.length?' : '+ec.bad.slice(0,4).join(' | '):''));
ok(ec.att!=null&&ec.dep===ec.att&&ec.depC===ec.cls,'les dépenses : l’écart se lit sur la dépense écrite en négatif (« '+ec.dep+' », '+ec.depC+(ec.dep===ec.att?'':' ; attendu « '+ec.att+' », '+ec.cls)+')');

// ═══ 12 bis. Les deux signes et la bulle au doigt (cahier §4.4, §11.2 — le geste de « Mes trades ») ═══
await p.evaluate(()=>{swsPer('tout');window.scrollTo(0,0);renderStats()});await pause(500);
const sg=await p.evaluate(async()=>{
  const h=document.getElementById('sws'), txt=e=>e.textContent.replace(/\s+/g,' ').trim(), out={def:[],parts:{},pq:[],longues:[]};
  // tout ce qui se déplie (les détails) : les soulignés y sont lus aussi
  h.querySelectorAll('[data-det][aria-expanded="false"]').forEach(b=>b.click());
  h.querySelectorAll('.st2-def[data-def]').forEach(d=>{const id=d.getAttribute('data-def');
    if(!ST2_DEF[id])out.def.push('terme inconnu : '+id);
    if(d.closest('button,h1,h2,h3,h4,.ap-badge,.st2-court'))out.def.push('dans un bouton, un titre ou une pastille : '+txt(d));
    if(d.getAttribute('role')==='button'&&(d.tabIndex!==0||!d.hasAttribute('data-st')||d.getAttribute('aria-label')!==ST2_DEF[id].t.replace(/&amp;/g,'&')+' : définition'))out.def.push('terme seul mal formé : '+txt(d));
    if(!d.getAttribute('role')&&!d.closest('[data-st]'))out.def.push('libellé sans bulle : '+txt(d));
    const P=d.closest('#sws-verdict,#sws-faire,section.st2-rubq'), pid=P?(P.id==='sws-faire'?'sws-verdict':P.id):'?';
    (out.parts[pid]=out.parts[pid]||[]).push(id)});
  // le ⓘ : dans chaque titre qui porte une explication
  h.querySelectorAll('.st2-bl-h h3 .st2-tt-t[data-st],#sws-verdict h2 .st2-tt-t').forEach(t=>{if(!t.querySelector('svg.st2-pq'))out.pq.push(txt(t))});
  const nPq=h.querySelectorAll('svg.st2-pq').length;
  SWS_TIPS.forEach(x=>{const d=document.createElement('div');d.innerHTML=x;const n=d.textContent.replace(/\s+/g,' ').trim().length;if(n>280)out.longues.push(n+' : '+d.textContent.slice(0,50))});
  const deux=Object.keys(out.parts).filter(k=>out.parts[k].length!==new Set(out.parts[k]).size);
  return {def:out.def,deux,parts:out.parts,pq:out.pq,nPq,longues:out.longues,min:!/setTimeout/.test(String(swsBrancher)),
    r:!!h.querySelector('#sws-edge .st2-def[data-def="r"]'),these:!!h.querySelector('#sws-exec .st2-def[data-def="these"]'),invalid:!!h.querySelector('#sws-exec .st2-def[data-def="invalid"]'),
    tenue:!!h.querySelector('#sws-tenue .st2-def[data-def="tenue"]'),n:h.querySelectorAll('.st2-def[data-def]').length}});
ok(!sg.def.length&&!sg.deux.length,'les soulignés en pointillés ('+sg.n+') : des termes connus, bien formés, jamais dans un bouton, un titre ni une pastille, une fois par terme et par partie'+(sg.def.length||sg.deux.length?' : '+sg.def.concat(sg.deux).slice(0,4).join(' | '):''));
ok(sg.r&&sg.these&&sg.invalid&&sg.tenue,'le R défini dans Edge, « thèse » et « invalidation » dans Exécution, « tenue » dans Tenue');
ok(!sg.pq.length&&sg.nPq>=8,'le ⓘ dans chaque titre qui porte une explication ('+sg.nPq+')'+(sg.pq.length?' — sans : '+sg.pq.slice(0,3).join(' | '):''));
ok(!sg.longues.length,'aucune bulle de plus de 280 caractères'+(sg.longues.length?' : '+sg.longues.slice(0,3).join(' | '):''));
ok(sg.min,'plus aucune minuterie de bulle au doigt (swsBrancher n’a plus de setTimeout)');
// Au doigt : la bulle reste ouverte (5,2 s), toucher encore le même élément ouvre sa fiche (un espion sur dicoOuvrir) ; toucher
// ailleurs, hors de la page ou défiler la ferme. (La souris du test part dans un coin, hors de la page : après un défilement, le
// navigateur rejoue un mouvement de la souris immobile, qui ouvrirait la bulle de ce qu'elle survole.)
await p.mouse.move(1,1);await pause(100);
const dg=await p.evaluate(async()=>{
  const pause=ms=>new Promise(r=>setTimeout(r,ms)), tt=document.getElementById('sws-tt'), on=()=>tt.classList.contains('on');
  const appels=[], vrai=window.dicoOuvrir;window.dicoOuvrir=id=>{appels.push(id)};
  const tape=el=>{const r=el.getBoundingClientRect(), x=r.left+Math.min(18,r.width/2), y=r.top+Math.min(10,r.height/2);
    el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',clientX:x,clientY:y}));
    el.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x,clientY:y}))};
  const k=document.querySelector('#sws-verdict .st2-kc-esp');k.scrollIntoView({block:'center'});await pause(300);
  tape(k);await pause(80);
  const un={on:on(),def:tt.textContent.includes('ce que tu risquais à l’entrée'),touche:/Touche encore : sa fiche du dictionnaire/.test(tt.textContent),appels:appels.length};
  await pause(5200);const reste=on();
  tape(k);await pause(80);const deux={appels:appels.slice(),ferme:!on()};
  tape(k);await pause(60);const r1=on();
  tape(document.querySelector('#sws-verdict .st2-s-lab')||document.getElementById('sws-verdict'));await pause(60);const ailleurs=!on();
  tape(k);await pause(60);const r2=on();
  (document.getElementById('sidebar')||document.body).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));await pause(60);const dehors=!on();
  tape(k);await pause(60);const r3=on();
  window.scrollBy(0,40);await pause(250);const defile=!on();
  // un terme seul dans une réponse : un toucher, sa définition ; un second, sa fiche
  const a=document.querySelector('#sws-exec .st2-def[data-def="these"][role="button"]');a.scrollIntoView({block:'center'});await pause(300);appels.length=0;
  tape(a);await pause(80);const a1={on:on(),def:tt.textContent.includes('Pourquoi tu entres'),appels:appels.length};
  tape(a);await pause(80);const a2=appels.slice();
  window.dicoOuvrir=vrai;
  return {un,reste,deux,r1,ailleurs,r2,dehors,r3,defile,a1,a2}});
ok(dg.un.on&&dg.un.def&&dg.un.touche&&!dg.un.appels&&dg.reste,'au doigt : un toucher sur « Une position en moyenne » ouvre sa bulle (la définition du R, « Touche encore : sa fiche du dictionnaire »), encore ouverte après 5,2 s');
ok(dg.deux.appels.join()==='r-multiple'&&dg.deux.ferme,'toucher encore la même tuile ouvre la fiche du R (dicoOuvrir(« r-multiple »)), la bulle se range');
ok(dg.r1&&dg.ailleurs&&dg.r2&&dg.dehors&&dg.r3&&dg.defile,'toucher ailleurs dans la page, hors de la page, ou défiler ferme la bulle '+JSON.stringify([dg.r1,dg.ailleurs,dg.r2,dg.dehors,dg.r3,dg.defile]));
ok(dg.a1.on&&dg.a1.def&&!dg.a1.appels&&dg.a2.join()==='these-invalidation','« thèse » soulignée dans une réponse : un toucher, sa définition ; un second, sa fiche (« these-invalidation »)');
// Au clavier : le focus ouvre la bulle, Échap la ferme, Entrée ouvre la fiche
await p.evaluate(()=>{const k=document.querySelector('#sws-verdict .st2-kc-esp');k.scrollIntoView({block:'center'});window.__appels=[];window.__dico=window.dicoOuvrir;window.dicoOuvrir=id=>window.__appels.push(id)});
await pause(250);await p.keyboard.press('Shift');await p.evaluate(()=>document.querySelector('#sws-verdict .st2-kc-esp').focus());await pause(120);
const kb1=await p.evaluate(()=>{const t=document.getElementById('sws-tt');return {on:t.classList.contains('on'),entree:/Entrée : sa fiche du dictionnaire/.test(t.textContent)}});
await p.keyboard.press('Escape');await pause(100);
const kb2=await p.evaluate(()=>!document.getElementById('sws-tt').classList.contains('on')&&document.activeElement===document.querySelector('#sws-verdict .st2-kc-esp'));
await p.keyboard.press('Enter');await pause(120);
const kb3=await p.evaluate(()=>{const a=window.__appels.slice();window.dicoOuvrir=window.__dico;return a});
ok(kb1.on&&kb1.entree&&kb2&&kb3.join()==='r-multiple','au clavier : le focus ouvre la bulle (« Entrée : sa fiche du dictionnaire »), Échap la ferme, Entrée ouvre la fiche du R');
await p.evaluate(()=>{document.activeElement&&document.activeElement.blur();window.scrollTo(0,0)});

// ═══ 12. La page vierge : aucune position clôturée ═══
await p.evaluate(()=>{const d=getUserData();window._swsGarde=d.swing.positions;d.swing.positions=d.swing.positions.filter(x=>!x.ferme);window.stEntree=1;renderStats()});await pause(600);
const vg=await p.evaluate(()=>({v:!!document.getElementById('sws-vierge'),t:(document.querySelector('#sws-vierge h2')||{}).textContent,b:[...document.querySelectorAll('#sws-vierge .st2-vi-b button')].map(x=>x.textContent.trim()),
  or:document.querySelectorAll('#sws-vierge .st2-or').length,nav:!!document.querySelector('#sws .st2-nav')}));
ok(vg.v&&/naîtront de tes positions/.test(vg.t)&&vg.b[0]==='Ouvrir une position'&&vg.or===1&&!vg.nav,'la page vierge : ce qui se lira ici, « Ouvrir une position » (la seule action dorée), pas d’onglets');
await shot('vierge');
await p.click('#sws-vierge [data-sws-act="ouvrir"]');await pause(1100);
const ov=await p.evaluate(()=>({v:currentView,f:document.getElementById('sw-f')&&document.getElementById('sw-f').classList.contains('on'),t:typeof SWF!=='undefined'&&SWF.o&&SWF.o.type}));
ok(ov.v==='home'&&ov.f&&ov.t==='pos','« Ouvrir une position » : le cockpit, la feuille d’une position ouverte');
await p.evaluate(()=>{if(typeof swfFermer==='function')swfFermer(true);getUserData().swing.positions=window._swsGarde});await pause(200);

ok(!natives.length,'aucune boîte native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,5).join(' | '):''));
await fin();
