// Le calendrier en mode Swing (outils/swing/sw-kal.js, 18 octobre 2026), sur le trader de démonstration (SW_DONNEES +
// SW_PLUS, le vendredi 16 octobre 2026 à 15:20 de Paris). Tout ce qui se compte est recalculé à part, ici, sur les positions
// elles-mêmes (le brut ; les frais du barème de la firme sur un future) :
// - la mesure « Positions » : chaque case vaut le net des positions clôturées ce jour-là (une position copiée compte ses
//   deux nets), « N clôturées · R » ; la colonne Semaine (son net, son R, la coche du plan posé) ; le pupitre (le net du mois,
//   l'anneau gagnantes / perdantes, meilleure · pire, le R, la tenue, les week-ends) ; le repère d'une position ouverte ;
// - les traits des positions : chaque position de son entrée à sa sortie (aujourd'hui pour une ouverte), ses jours, sa
//   couleur, trois couloirs sans chevauchement et « +N » ; le survol allume toute la position, un clic ouvre le jour sur elle ;
// - les annonces du swing (celles du cockpit, swEvenements) ; la portée (une phase, un compte : sa part seulement) ;
//   l'année ; le panneau du jour (clôturées, couraient, annonces, plan, Discipline ; un clic ouvre la fiche du compte) ;
// - « Argent réel » : les seules lignes du swing (un compte du swing ou des deux modes, une ligne notée Swing), au clavier ;
// - les couches, le relief, le mouvement réduit ; la bascule qui rend le calendrier du Scalping, inchangé (le même HTML) ;
//   rien de natif, aucun title, aucun conseil, rien qui déborde.
//   node swkal.mjs [1440 900]      (et 390 844, 360 740)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8571,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=async(n,full)=>p.screenshot({path:S+'shots/swk_'+n+'_'+W+'.png',fullPage:!!full});
const pause=async(ms=260)=>{await p.waitForTimeout(ms)};
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
await p.evaluate(()=>{
  try{localStorage.removeItem('jd-kal');localStorage.removeItem('jd-kal-sw')}catch(_){}
  // Le plan de cette semaine (S42), posé lundi.
  getUserData().swing.plans['2026-S42']={feu:'ambre',s:6.2,posee:'09:12',jour:'2026-10-12',forme:1};
  // Le modèle du test, écrit à part : les nets, le R, les jours, les parts d'une portée.
  const r2=v=>Math.round(v*100)/100, PV={MNQ:2,MES:5,MGC:10};
  const ph=a=>a.phase==='funded'?(a.live?'live':'funded'):'challenge';
  const plus=(iso,n)=>{const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
  const ecart=(a,b)=>Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/864e5);
  const T=window.__t={r2,plus,ecart,
    fR:v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1).replace('.',',')+' R',
    // Les nets d'une position clôturée, compte par compte.
    nets(p){const A=getUserData().accounts,dir=p.sens==='short'?-1:1,fut=PV[p.sym]!=null,pv=fut?PV[p.sym]:+p.pv,q=+p.qty||1;
      const brut=r2((+p.ferme.prix-p.entree)*dir*pv*q), ks=(p.comptes||[]).filter(k=>A[k]);
      if(!ks.length)return [{k:null,ph:null,net:brut}];
      return ks.map(k=>({k,ph:ph(A[k]),net:r2(brut-(fut?r2(tvTauxB(tvBaremeDe(A[k]),{sym:p.sym},TV_FRAIS_DEFAUT)*q):0))}))},
    R(p){const s0=p.stop0!=null?+p.stop0:+p.stop,r=Math.abs(p.entree-s0);return r?(+p.ferme.prix-p.entree)*(p.sens==='short'?-1:1)/r:null},
    choisis(p,po){const L=T.nets(p);return po==='tout'?L:po.startsWith('c:')?L.filter(x=>x.k===po.slice(2)):L.filter(x=>x.ph===po)},
    part(p,po){return r2(T.choisis(p,po).reduce((s,x)=>s+x.net,0))},
    dans(p,po){if(po==='tout')return true;const ks=(p.comptes||[]).filter(k=>getUserData().accounts[k]);
      return po.startsWith('c:')?ks.includes(po.slice(2)):ks.some(k=>ph(getUserData().accounts[k])===po)},
    pos(){return getUserData().swing.positions.filter(p=>p&&/^\d{4}-\d{2}-\d{2}$/.test(p.date||''))},
    // Les positions clôturées de [de, a], jour par jour (leur date de clôture) : net, nombre, R.
    jours(de,a,po){const J={};T.pos().forEach(p=>{if(!p.ferme)return;const iso=p.ferme.date;if(iso<de||iso>a||!T.dans(p,po))return;
      const j=J[iso]||(J[iso]={net:0,n:0,R:0,nR:0,ids:[]});j.net=r2(j.net+T.part(p,po));j.n++;const R=T.R(p);if(R!=null){j.R+=R;j.nR++}j.ids.push(p.id)});return J},
    // Une ligne de la comptabilité est du swing : son compte est du swing ou des deux modes ; sans compte, notée Swing.
    swing(r){const MODE={'tradeify 50k':'swing','apex 50k #1':'deux','apex 50k #2':'deux','tpt 50k':'swing','topstep 100k':'swing','mff 50k':'scalping','lucid 50k':'scalping'};
      const a=String(r.account||'').trim().toLowerCase();return a?MODE[a]==='swing'||MODE[a]==='deux':r.mode==='swing'},
    argent(de,a){const d=getUserData(),J={};let pay=0,dep=0;
      d.accounting.payouts.forEach(r=>{const iso=String(r.date).slice(0,10);if(iso<de||iso>a||!T.swing(r))return;pay+=+r.amount||0;J[iso]=(J[iso]||0)+(+r.amount||0)});
      d.accounting.expenses.forEach(r=>{const iso=String(r.date).slice(0,10);if(iso<de||iso>a||!T.swing(r))return;dep+=+r.price||0;J[iso]=(J[iso]||0)-(+r.price||0)});
      return {pay,dep,net:pay-dep,J}},
    num:t=>{t=String(t||'').replace(/\s/g,'');if(!/\d/.test(t))return null;const neg=/^[−-]/.test(t),k=/k$/.test(t);let v=parseFloat(t.replace(/[^\d.]/g,''));if(k)v*=1000;return neg?-v:v}
  };
});

// ═══ 0. Le mode Scalping : le calendrier d'avant, gardé pour la fin ═══
await p.evaluate(()=>{KAL.vue='mois';KAL.portee='tout';KAL.mesure='pl';KAL.relief=false;calMonth=null;switchView('calendar')});await pause(900);
const avant=await p.evaluate(()=>{kalFermer();kalRendre();const h=document.getElementById('kal');
  return {html:h.innerHTML,cls:h.className,mode:jdMode(),mes:[...h.querySelectorAll('.kal-mes button')].map(b=>b.textContent).join('|'),sur:h.querySelector('.kal-sur').textContent,
    coucheNoms:[...h.querySelectorAll('.kal-couches button')].map(b=>b.textContent).join('|')}});
ok(avant.mode==='scalping'&&!/\bswk\b/.test(avant.cls)&&avant.mes==='P&L de trading|Argent réel'&&avant.sur==='Trading'&&!/swk-/.test(avant.html)&&!/Positions/.test(avant.coucheNoms),
  'mode Scalping : le calendrier d’avant (« P&L de trading · Argent réel », ni traits ni couche Positions)');

// ═══ 1. Le mode Swing : le mois, sa mesure « Positions » ═══
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});renderCalendar()});await pause(1600);
const m0=await p.evaluate(()=>{const h=document.getElementById('kal');
  return {cls:h.className,sur:h.querySelector('.kal-sur').textContent,mes:[...h.querySelectorAll('.kal-mes button')].map(b=>b.textContent+':'+b.getAttribute('aria-checked')).join('|'),
    couches:[...h.querySelectorAll('.kal-couches button')].map(b=>b.textContent+':'+b.getAttribute('aria-pressed')).join('|'),per:h.querySelector('.kal-per').textContent,
    kal:KAL.mesure+'/'+KAL.portee}});
ok(/\bswk\b/.test(m0.cls)&&m0.sur==='Swing'&&m0.per==='Octobre 2026','mode Swing : le calendrier du swing (« Swing », octobre 2026)');
ok(m0.mes==='Positions:true|Argent réel:false','la mesure : « Positions · Argent réel », Positions par défaut');
ok(m0.couches==='Positions:true|Argent:true|Jalons:true|Discipline:true|Annonces:true|Notes:true','les couches du swing : Positions, Argent, Jalons, Discipline, Annonces, Notes');
await shot('01_mois',true);

const cas=await p.evaluate(()=>{
  const T=__t, isos=[...document.querySelectorAll('#kal .kal-j')].map(b=>b.dataset.iso), J=T.jours(isos[0],isos[isos.length-1],'tout');
  const faux=[];let n=0;
  document.querySelectorAll('#kal .kal-j').forEach(b=>{
    const iso=b.dataset.iso, j=J[iso], pl=b.querySelector('.kal-j-pl'), s=b.querySelector('.kal-j-s');
    if(!j){if(pl)faux.push(iso+' a un net');return}
    n++;
    if(!pl||Math.abs(+pl.dataset.v-j.net)>.011)faux.push(iso+' net '+(pl&&pl.dataset.v)+' ≠ '+j.net);
    const att=j.n+' clôturée'+(j.n>1?'s':'')+(j.nR?' · '+T.fR(j.R):'');
    if(!s||s.textContent!==att)faux.push(iso+' « '+(s&&s.textContent)+' » ≠ « '+att+' »');
    const c=j.net>0?'pos':j.net<0?'neg':'eq';if(!b.classList.contains(c))faux.push(iso+' sans la classe '+c);
  });
  const j14=J['2026-10-14'];
  return {faux,n,nJ:Object.keys(J).length,j14:j14&&j14.ids.sort().join(),s14:document.querySelector('#kal .kal-j[data-iso="2026-10-14"] .kal-j-s').textContent};
});
ok(!cas.faux.length&&cas.n===cas.nJ&&cas.n>=5,'chaque case = le net des positions clôturées ce jour-là, « N clôturées · R » ('+cas.n+' jours)'+(cas.faux.length?' '+JSON.stringify(cas.faux.slice(0,4)):''));
ok(cas.j14==='f16,f3'&&/^2 clôturées · \+2,6 R$/.test(cas.s14),'le 14 octobre : deux positions clôturées, leur R (« '+cas.s14+' »)');

const sem=await p.evaluate(()=>{
  const T=__t, faux=[];let lus=0;
  document.querySelectorAll('#kal .kal-ligne').forEach(l=>{
    const isos=[...l.querySelectorAll('.kal-j')].map(b=>b.dataset.iso), dedans=isos.filter(i=>i.startsWith('2026-10'));
    const J=dedans.length?T.jours(dedans[0],dedans[dedans.length-1],'tout'):{};
    let net=0,n=0,R=0,nR=0;Object.values(J).forEach(j=>{net+=j.net;n+=j.n;R+=j.R;nR+=j.nR});
    const b=l.querySelector('.kal-sem b').textContent, em=l.querySelector('.kal-sem em').textContent, jours=Object.keys(J).length;
    const attB=jours?kalM(net,true):'—', attE=jours?n+' clôturée'+(n>1?'s':'')+(nR?' · '+T.fR(R):''):'';
    if(b!==attB||em!==attE)faux.push(isos[0]+' « '+b+' / '+em+' » ≠ « '+attB+' / '+attE+' »');
    const pl=l.querySelector('.kal-sem .swk-plan'), S42=isos[0]==='2026-10-12';
    if(!!pl!==S42)faux.push(isos[0]+(S42?' sans':' avec')+' la coche du plan');
    if(pl&&!/le lundi 12 octobre à 09:12 · Prudence · demi-taille · 6,2 \/ 10/.test(pl.dataset.tip||''))faux.push('bulle du plan : '+pl.dataset.tip);
    lus++;
  });
  return {faux,lus};
});
ok(!sem.faux.length&&sem.lus>=5,'la colonne Semaine : le net et le R des positions clôturées dans le mois ; la coche du plan posé (S42) et sa bulle'+(sem.faux.length?' '+JSON.stringify(sem.faux):''));

const pu=await p.evaluate(()=>{
  const T=__t, auj=todayISO(), L=T.pos().filter(p=>p.ferme&&p.ferme.date.startsWith('2026-10'));
  const nets=L.map(p=>({p,net:T.part(p,'tout')})), net=T.r2(nets.reduce((s,x)=>s+x.net,0)), g=nets.filter(x=>x.net>0).length, pe=nets.filter(x=>x.net<0).length;
  const best=nets.slice().sort((a,b)=>b.net-a.net)[0], pire=nets.slice().sort((a,b)=>a.net-b.net)[0];
  const R=L.reduce((s,p)=>s+T.R(p),0), nu=L.map(p=>T.ecart(p.date,p.ferme.date)), moy=nu.reduce((s,v)=>s+v,0)/nu.length;
  // Les week-ends du mois passés : chaque samedi, les positions entrées avant et encore là (ouvertes : jusqu'à aujourd'hui).
  let w=0,e=0,n=0;for(let j=1;j<=31;j++){const s='2026-10-'+String(j).padStart(2,'0');if(new Date(s+'T12:00:00Z').getUTCDay()!==6||s>auj)continue;w++;
    const c=T.pos().filter(p=>p.date<s&&(p.ferme?s<p.ferme.date:true)).length;if(c){e++;n+=c}}
  const q=s=>document.querySelector('#kal .kal-salle '+s);
  const bp=[...document.querySelectorAll('#kal .swk-i-bp button')].map(b=>({v:T.num(b.querySelector('b').textContent),s:b.querySelector('small').textContent,p:b.dataset.p}));
  return {net,v:+q('.kal-k.vedette .kal-nb').dataset.v,lib:q('.kal-k.vedette .kal-v-t span').textContent,pct:q('.swk-i-pos .kal-k-a b').textContent,attPct:Math.round(g/L.length*100)+'%',
    gp:q('.swk-i-pos em').textContent,attGp:g+' gagnante'+(g>1?'s':'')+' · '+pe+' perdante'+(pe>1?'s':''),
    bp,best:{v:best.net,id:best.p.id,s:best.p.sym},pire:{v:pire.net,id:pire.p.id,s:pire.p.sym},
    r:q('.swk-i-r b').textContent,attR:T.fR(R),t:q('.swk-i-t b').textContent,attT:moy.toFixed(1).replace('.',',')+(moy>=2?'nuits':'nuit'),te:q('.swk-i-t em').textContent,long:Math.max(...nu),
    we:q('.swk-i-we b').textContent,attWe:e+'/ '+w,wee:q('.swk-i-we em').textContent,n,
    ar:q('.kal-i-ar .kal-nb')?+q('.kal-i-ar .kal-nb').dataset.v:null,attAr:T.argent('2026-10-01','2026-10-31').net,anneau:!!q('.swk-i-pos .ap-an,.swk-i-pos svg')};
});
ok(Math.abs(pu.v-pu.net)<.011&&/^Positions · Octobre 2026$/.test(pu.lib),'le pupitre : le net du mois des positions clôturées ('+pu.v+' = '+pu.net+')');
ok(pu.pct===pu.attPct&&pu.gp===pu.attGp&&pu.anneau,'l’anneau des positions clôturées : '+pu.pct+' (« '+pu.gp+' »)');
ok(pu.bp.length===2&&pu.bp[0].p===pu.best.id&&Math.abs(pu.bp[0].v-pu.best.v)<1&&pu.bp[0].s===pu.best.s&&pu.bp[1].p===pu.pire.id&&Math.abs(pu.bp[1].v-pu.pire.v)<1,
  'meilleure · pire position : '+pu.best.s+' '+pu.bp[0].v+' · '+pu.pire.s+' '+pu.bp[1].v);
ok(pu.r===pu.attR,'le R du mois : '+pu.r);
ok(pu.t===pu.attT&&pu.te==='la plus longue : '+pu.long+' nuits','la tenue moyenne : '+pu.t+' (« '+pu.te+' »)');
ok(pu.we===pu.attWe&&pu.wee===pu.n+' positions gardées un week-end','les week-ends exposés : '+pu.we+' (« '+pu.wee+' »)');
ok(pu.ar===pu.attAr,'l’argent réel du swing dans le pupitre : '+pu.ar);

// ═══ 2. Les positions en traits ═══
const tr=await p.evaluate(()=>{
  const T=__t, auj=todayISO(), faux=[];let vis=0,tot=0,plusN=0;
  const P=T.pos().map(p=>({id:p.id,de:p.date,a:p.ferme?p.ferme.date:auj,ouv:!p.ferme,net:p.ferme?T.part(p,'tout'):null}));
  document.querySelectorAll('#kal .kal-ligne').forEach(l=>{
    const wk=l.querySelector('.kal-j').dataset.iso, fin=T.plus(wk,6), segs=P.filter(x=>x.de<=fin&&x.a>=wk);
    const I=[...l.querySelectorAll('.swk-tr i')], pn=l.querySelector('.swk-tr-n'), cache=pn?+pn.textContent.slice(1):0;
    tot+=segs.length;vis+=I.length;plusN+=cache;
    if(I.length+cache!==segs.length)faux.push(wk+' : '+I.length+' + '+cache+' ≠ '+segs.length);
    if(cache&&I.length<3)faux.push(wk+' : « +'+cache+' » avec un couloir libre');
    const lanes={};
    I.forEach(i=>{
      const x=segs.find(s=>s.id===i.dataset.p);if(!x){faux.push(wk+' : '+i.dataset.p+' n’a rien à faire là');return}
      const c0=T.ecart(wk,x.de<wk?wk:x.de), c1=T.ecart(wk,x.a>fin?fin:x.a), gc=i.style.gridColumn.replace(/\s/g,''), row=+i.style.gridRow;
      if(gc!==(c0+1)+'/'+(c1+2))faux.push(x.id+' '+gc+' ≠ '+(c0+1)+'/'+(c1+2));
      if(!(row>=1&&row<=3))faux.push(x.id+' couloir '+row);
      const c=x.ouv?'ouv':x.net>0?'pos':x.net<0?'neg':'nul';if(!i.classList.contains(c))faux.push(x.id+' sans '+c);
      if(i.classList.contains('deb')!==(x.de>=wk))faux.push(x.id+' entrée');
      if(i.classList.contains('fin')!==(x.a<=fin))faux.push(x.id+' sortie');
      if(i.dataset.j!==x.a)faux.push(x.id+' mène au '+i.dataset.j);
      (lanes[row]=lanes[row]||[]).push([c0,c1]);
    });
    Object.values(lanes).forEach(L=>{L.sort((a,b)=>a[0]-b[0]);for(let k=1;k<L.length;k++)if(L[k][0]<=L[k-1][1])faux.push(wk+' : deux traits se chevauchent')});
  });
  const t3=document.querySelector('#kal .swk-tr i[data-p="f3"]');
  return {faux,vis,tot,plusN,tip:t3&&t3.dataset.tip};
});
ok(!tr.faux.length&&tr.vis>=8&&tr.plusN>=1&&tr.vis+tr.plusN===tr.tot,'les traits : chaque position de son entrée à sa sortie (aujourd’hui si elle court), sa couleur, trois couloirs sans chevauchement et « +N » ('+tr.vis+' traits, +'+tr.plusN+')'+(tr.faux.length?' '+JSON.stringify(tr.faux.slice(0,5)):''));
ok(/^MNQ short ×1 · 5 oct\. → 14 oct\. · \+\$1,07\d · \+1,4 R$/.test(tr.tip||''),'la bulle d’un trait : « '+tr.tip+' »');

const ent=await p.evaluate(()=>{
  const faux=[];
  document.querySelectorAll('#kal .kal-j').forEach(b=>{
    const iso=b.dataset.iso, P=__t.pos().filter(p=>p.date===iso), court=p=>['MNQ','MES','MGC'].includes(p.sym)?p.sym:(p.nom||p.sym);
    const att=P.slice(0,2).map(p=>(p.sens==='short'?'▼':'▲')+' '+court(p)).concat(P.length>2?['+'+(P.length-2)]:[]).join('|');
    const lu=[...b.querySelectorAll('.swk-ent i')].map(i=>i.textContent).join('|');
    if(lu!==att)faux.push(iso+' « '+lu+' » ≠ « '+att+' »');
  });
  return {faux,l15:document.querySelector('#kal .kal-j[data-iso="2026-10-15"]').getAttribute('aria-label')};
});
ok(!ent.faux.length,'le repère gris d’une position ouverte ce jour-là (▲ long, ▼ short, l’actif)'+(ent.faux.length?' '+JSON.stringify(ent.faux.slice(0,4)):''));
ok(/^jeudi 15 octobre : 2 positions ouvertes \(MNQ long, MES short\)$/.test(ent.l15),'la case le dit à un lecteur d’écran : « '+ent.l15+' »');

const ev=await p.evaluate(()=>{
  const isos=[...document.querySelectorAll('#kal .kal-j')].map(b=>b.dataset.iso), E={};
  swEvenements(isos[0],isos[isos.length-1],{indices:true,cl:swTrade('CL'),gc:swTrade('GC')}).forEach(e=>(E[e.iso]=E[e.iso]||[]).push(e));
  const faux=[];let n=0;
  document.querySelectorAll('#kal .kal-j').forEach(b=>{
    const iso=b.dataset.iso, L=E[iso]||[], pil=[...b.querySelectorAll('.swk-ev:not(.plus)')], pl=b.querySelector('.swk-ev.plus'), cache=pl?+pl.textContent.slice(1):0;
    if(pil.length+cache!==L.length){faux.push(iso+' '+(pil.length+cache)+' ≠ '+L.length);return}
    const tips=pil.map(x=>x.dataset.tip).concat(pl?pl.dataset.tip.split(' ; '):[]);
    L.forEach(e=>{if(!tips.includes(e.det||e.lib))faux.push(iso+' sans « '+(e.det||e.lib)+' »')});
    n+=L.length;
  });
  const t=iso=>[...document.querySelectorAll('#kal .kal-j[data-iso="'+iso+'"] .swk-ev')].map(x=>x.textContent).join('|');
  return {faux,n,o16:t('2026-10-16'),f28:t('2026-10-28'),c14:t('2026-10-14'),ff:/forex ?factory|financial ?juice|tradingview/i.test(document.getElementById('kal').outerHTML)};
});
ok(!ev.faux.length&&ev.n>=6,'les annonces du swing (celles du cockpit) en pastilles grises, toutes dans la case ou sa bulle ('+ev.n+')'+(ev.faux.length?' '+JSON.stringify(ev.faux.slice(0,4)):''));
ok(/OPEX/.test(ev.o16)&&/Fed/.test(ev.f28)&&/CPI/.test(ev.c14)&&!ev.ff,'l’OPEX le 16, la Fed le 28, le CPI le 14 ; aucune source nommée');

// ═══ 3. Le survol et le clic d'un trait ═══
await p.hover('#kal .swk-tr i[data-p="f14"]');await pause(200);
const sv=await p.evaluate(()=>({vise:document.getElementById('kal').classList.contains('swk-vise'),lie:[...document.querySelectorAll('#kal .swk-tr i.lie')].map(i=>i.dataset.p),
  n14:document.querySelectorAll('#kal .swk-tr i[data-p="f14"]').length}));
ok(sv.vise&&sv.n14===2&&sv.lie.length===2&&sv.lie.every(x=>x==='f14'),'survoler une position l’allume toute (ses deux semaines), les autres passent au sombre');
await p.click('#kal .swk-tr i[data-p="f14"]');await pause(500);
const cl=await p.evaluate(()=>({sel:KAL.sel,on:document.getElementById('kal-p').classList.contains('on'),vise:[...document.querySelectorAll('#kal-p .swk-p-pos.vise')].map(b=>b.dataset.p)}));
ok(cl.sel==='2026-10-07'&&cl.on&&cl.vise.join()==='f14','un clic ouvre le jour de sa clôture (7 octobre), sa ligne en vue');
await p.mouse.move(5,H-5);
await p.evaluate(()=>kalFermer());
await p.click('#kal .swk-tr i[data-p="p3"] >> nth=-1');await pause(500);
const cl2=await p.evaluate(()=>({sel:KAL.sel,vise:[...document.querySelectorAll('#kal-p .swk-p-pos.vise')].map(b=>b.dataset.p),h:[...document.querySelectorAll('#kal-p .kal-p-s h4')].map(h=>h.textContent)}));
ok(cl2.sel===await p.evaluate(()=>todayISO())&&cl2.vise.join()==='p3'&&cl2.h.some(t=>/^Couraient/.test(t)),'une position ouverte : le clic ouvre aujourd’hui, sa ligne parmi celles qui couraient');
await p.evaluate(()=>kalFermer());

// ═══ 4. Le panneau du jour ═══
await p.click('#kal .kal-j[data-iso="2026-10-14"]');await pause(500);
const pa=await p.evaluate(()=>{
  const T=__t, P=document.getElementById('kal-p'), iso='2026-10-14', auj=todayISO();
  const clo=T.pos().filter(p=>p.ferme&&p.ferme.date===iso).map(p=>({id:p.id,net:T.part(p,'tout')})).sort((a,b)=>b.net-a.net);
  const cou=T.pos().filter(p=>p.date<iso&&(p.ferme?p.ferme.date>iso:iso<=auj)).map(p=>p.id).sort();
  const sec=t=>[...P.querySelectorAll('.kal-p-s')].find(s=>s.querySelector('h4').textContent.startsWith(t));
  const lignes=s=>s?[...s.querySelectorAll('.swk-p-pos')]:[];
  const lc=lignes(sec('Clôturées')), lco=lignes(sec('Couraient'));
  const ev=sec('Ce qui attendait tes positions'), plan=sec('Plan de la semaine');
  return {swk:P.classList.contains('swk-p'),net:P.querySelector('.kal-p-net b').textContent,netA:kalM(clo.reduce((s,x)=>s+x.net,0)),
    clo:lc.map(b=>b.dataset.p).join(),cloA:clo.map(x=>x.id).join(),nets:lc.map(b=>__t.num(b.querySelector('.swk-p-d em').textContent)),netsA:clo.map(x=>x.net),
    cou:lco.map(b=>b.dataset.p).sort().join(),couA:cou.join(),ouv:!!sec('Ouvertes ce jour'),
    ev:ev?ev.textContent:'',plan:plan?plan.textContent:'',lampe:plan?[...plan.querySelectorAll('.swk-feu i.on')].map(i=>i.className).join():'',
    disc:!!sec('Discipline'),note:!!P.querySelector('textarea.kal-p-note'),k:lc[0]&&lc[0].dataset.k,
    conseil:/\b(achète|achetez|vends|vendez|il faut acheter|il faut vendre)\b/i.test(P.textContent),titles:P.querySelectorAll('[title]').length,
    ff:/forex ?factory|financial ?juice|tradingview/i.test(P.outerHTML)};
});
ok(pa.swk&&pa.net===pa.netA&&pa.clo===pa.cloA&&pa.nets.every((v,i)=>Math.abs(v-pa.netsA[i])<1),'le panneau du 14 : le net des positions ('+pa.net+'), les clôturées de la meilleure à la pire ('+pa.clo+')');
ok(pa.cou===pa.couA&&!pa.ouv,'celles qui couraient ('+pa.cou+'), aucune ouverte ce jour-là');
ok(/CPI/.test(pa.ev)&&/Plan posé le lundi 12 octobre à 09:12/.test(pa.plan)&&/Prudence/.test(pa.plan)&&/l-ambre/.test(pa.lampe),'ce qui attendait tes positions (le CPI), le plan de la semaine et son feu (Prudence)');
ok(pa.disc&&pa.note&&!pa.conseil&&!pa.titles&&!pa.ff,'la Discipline et la note ; aucun conseil, aucun title, aucune source nommée');
await shot('02_jour');
if(mobile){
  const pt=await p.evaluate(()=>[...document.querySelectorAll('#kal-p button,#kal-p textarea')].filter(b=>b.offsetParent).map(b=>(b.textContent.trim()||b.getAttribute('aria-label')||b.className).slice(0,18)+' '+Math.round(b.getBoundingClientRect().height)).filter(t=>+t.split(' ').pop()<40));
  ok(!pt.length,'au doigt : les lignes et les boutons du panneau font 40 px au moins'+(pt.length?' '+JSON.stringify(pt):''));
}
await p.click('#kal-p .swk-p-pos[data-p="f3"]');await pause(900);
const fi=await p.evaluate(()=>({v:currentView,t:(document.getElementById('acc-page-title')||{}).textContent||'',on:document.getElementById('kal-p').classList.contains('on'),k:typeof currentAccount!=='undefined'?currentAccount:''}));
ok(fi.v==='account'&&fi.k==='APX-2-C'&&!fi.on,'un clic sur une position clôturée ouvre la fiche de son compte (Apex 50K #2), le panneau se ferme');
await p.evaluate(()=>switchView('calendar'));await pause(900);
ok(await p.evaluate(()=>document.getElementById('kal').classList.contains('swk')),'retour au calendrier : toujours celui du swing');

// ═══ 5. La portée : une phase, un compte (sa part) ═══
const pv=async po=>p.evaluate(po=>{kalPortee(po);const T=__t,k=calKey(),J=T.jours(k+'-01',k+'-31',po);
  return {v:+document.querySelector('#kal .kal-k.vedette .kal-nb').dataset.v,att:T.r2(Object.values(J).reduce((s,j)=>s+j.net,0)),n:Object.values(J).reduce((s,j)=>s+j.n,0),
    on:(document.querySelector('#kal .kal-portee button.on')||{}).textContent||'',kp:KAL.portee,sw:SWK.portee,
    traits:[...new Set([...document.querySelectorAll('#kal .swk-tr i')].map(i=>i.dataset.p))].sort().join()}},po);
const pc=await pv('challenge'), pf=await pv('funded'), pl=await pv('live');
ok(Math.abs(pc.v-pc.att)<.011&&pc.n===2&&pc.on==='Challenges'&&pc.kp==='tout'&&pc.sw==='challenge','portée Challenges : la part de leurs comptes ('+pc.v+', '+pc.n+' positions) ; la portée du Scalping ne bouge pas');
ok(Math.abs(pf.v-pf.att)<.011&&pf.n===2&&!/p4/.test(pf.traits)&&/f14/.test(pf.traits),'portée Financés : '+pf.v+' ; une position hors compte n’y est pas');
ok(pl.v===0&&pl.n===0,'portée Live : aucune position');
await p.evaluate(()=>{kalPortee('tout');calMonth='2026-08';kalRendre()});await pause(400);
await p.click('#kal .kal-cpt-b');await p.waitForSelector('#kal-cpt');
const menu=await p.evaluate(()=>({k:[...document.querySelectorAll('#kal-cpt button[data-k]')].map(b=>b.dataset.k).sort().join(),sel:document.querySelectorAll('#kal-cpt select,#kal select').length}));
ok(menu.k==='APX-1-C,APX-2-C,TOP-1-C,TPT-1-F,TRD-1-F'&&!menu.sel,'« Un compte » : la liste maison des comptes du swing (ni Lucid ni MFF, du Scalping)');
await p.click('#kal-cpt button[data-k="APX-1-C"]');await pause(400);
const un=await p.evaluate(()=>{const T=__t,v=+document.querySelector('#kal .kal-k.vedette .kal-nb').dataset.v,J=T.jours('2026-08-01','2026-08-31','c:APX-1-C'),Jt=T.jours('2026-08-01','2026-08-31','tout');
  const f9=T.pos().find(p=>p.id==='f9');
  return {v,att:T.r2(Object.values(J).reduce((s,j)=>s+j.net,0)),f9un:T.part(f9,'c:APX-1-C'),f9tout:T.part(f9,'tout'),
    v27:+(document.querySelector('#kal .kal-j[data-iso="2026-08-27"] .kal-j-pl')||{dataset:{}}).dataset.v,sw:SWK.portee,b:document.querySelector('#kal .kal-cpt-b').textContent.trim()}});
ok(Math.abs(un.v-un.att)<.011&&Math.abs(un.v27-un.f9un)<.011&&Math.abs(un.f9tout-2*un.f9un)<1&&un.sw==='c:APX-1-C'&&un.b==='Apex 50K #1',
  'un compte (Apex 50K #1, août) : sa part seulement — la position copiée sur les deux Apex y compte un net ('+un.v27+'), pas deux');
await p.evaluate(()=>kalPortee('tout'));await pause(300);
const tout8=await p.evaluate(()=>({v27:+document.querySelector('#kal .kal-j[data-iso="2026-08-27"] .kal-j-pl').dataset.v,att:__t.part(__t.pos().find(p=>p.id==='f9'),'tout')}));
ok(Math.abs(tout8.v27-tout8.att)<.011,'tous les comptes : la position copiée compte ses deux nets ('+tout8.v27+')');

// ═══ 6. L'année ═══
await p.evaluate(()=>kalVue('annee'));await pause(600);
const an=await p.evaluate(()=>{
  const T=__t, faux=[];let tot=0;
  document.querySelectorAll('#kal .kal-mo').forEach((b,i)=>{
    const k='2026-'+String(i+1).padStart(2,'0'), J=T.jours(k+'-01',k+'-31','tout'), L=Object.values(J), net=T.r2(L.reduce((s,j)=>s+j.net,0)), n=L.reduce((s,j)=>s+j.n,0);
    tot+=net;
    const e=b.querySelector('.kal-mo-h em').textContent, pp=b.querySelector('.kal-mo-p').textContent;
    const attE=n?kalM(net,true):'—', attP=n?n+' position'+(n>1?'s':''):'Aucune position';
    if(e!==attE||pp!==attP)faux.push(k+' « '+e+' / '+pp+' » ≠ « '+attE+' / '+attP+' »');
    const pts=b.querySelectorAll('.kal-mo-g i.pos,.kal-mo-g i.neg,.kal-mo-g i.eq').length;if(pts!==L.length)faux.push(k+' '+pts+' jours ≠ '+L.length);
  });
  return {faux,n:document.querySelectorAll('#kal .kal-mo').length,v:+document.querySelector('#kal .kal-k.vedette .kal-nb').dataset.v,tot:T.r2(tot),
    lib:document.querySelector('#kal .kal-k.vedette>span').textContent};
});
ok(an.n===12&&!an.faux.length,'l’année : chaque mois à son net de positions, « N positions », un point par jour de clôture'+(an.faux.length?' '+JSON.stringify(an.faux.slice(0,3)):''));
ok(Math.abs(an.v-an.tot)<.011&&an.lib==='Positions 2026','l’année entière : '+an.v);
await shot('03_annee',true);
await p.evaluate(()=>document.querySelectorAll('#kal .kal-mo')[9].click());await pause(500);
ok(await p.evaluate(()=>KAL.vue==='mois'&&calKey()==='2026-10'&&document.getElementById('kal').classList.contains('swk')),'un clic sur octobre : son mois, dans le swing');

// ═══ 7. Les couches, le relief ═══
const couche=async k=>p.evaluate(k=>{kalCouche(k);const h=document.getElementById('kal');
  const r={tr:h.querySelectorAll('.swk-tr').length,ent:h.querySelectorAll('.swk-ent').length,ev:h.querySelectorAll('.swk-ev').length,ar:!!h.querySelector('.kal-i-ar'),pay:h.querySelectorAll('.kal-pay,.kal-dep').length,stock:JSON.parse(localStorage.getItem('jd-kal-sw')||'{}').couches};
  kalCouche(k);return r},k);
const cP=await couche('pos'), cM=await couche('macro'), cA=await couche('argent');
ok(!cP.tr&&!cP.ent&&cP.stock&&cP.stock.pos===false,'couche Positions éteinte : ni traits ni repères (le choix est gardé à part, jd-kal-sw)');
ok(!cM.ev&&cA.ar===false&&!cA.pay,'couche Annonces éteinte : aucune pastille ; couche Argent éteinte : ni l’instrument ni les payouts des cases');
ok(await p.evaluate(()=>KAL.couches.argent===true&&KAL.couches.macro===true),'les couches du Scalping ne bougent pas');
const rl=await p.evaluate(()=>{const was=KAL.relief;KAL.relief=false;kalRelief();const n=document.querySelectorAll('#kal .kal-tour').length,J=__t.jours('2026-10-01','2026-10-31','tout');kalRelief();KAL.relief=was;return {n,att:Object.keys(J).length}});
ok(rl.n===rl.att,'le relief : une tour par jour de clôture ('+rl.n+')');

// ═══ 8. Argent réel, au clavier ═══
await p.focus('#kal .kal-mes button[aria-checked="true"]');await p.keyboard.press('ArrowRight');await pause(700);
const ar=await p.evaluate(()=>{
  const T=__t, A=T.argent('2026-10-01','2026-10-31'), tout=T.argent('2000-01-01','2026-10-31'), q=s=>document.querySelector('#kal '+s);
  const faux=[];
  document.querySelectorAll('#kal .kal-j:not(.hors)').forEach(b=>{const pl=b.querySelector('.kal-j-pl'),v=A.J[b.dataset.iso];
    if(v==null){if(pl)faux.push(b.dataset.iso+' a un montant');return}
    if(!pl||Math.abs(+pl.dataset.v-v)>.011)faux.push(b.dataset.iso+' '+(pl&&pl.dataset.v)+' ≠ '+v)});
  const f=jdFiltreLignes('swing',getUserData()), exp=getUserData().accounting.expenses;
  return {mes:SWK.mesure,kal:KAL.mesure,foc:document.activeElement&&document.activeElement.textContent+':'+document.activeElement.getAttribute('aria-checked'),
    v:+q('.kal-k.vedette .kal-nb').dataset.v,att:A.net,lib:q('.kal-k.vedette .kal-v-t span').textContent,rt:+q('.kal-i-rt .kal-nb').dataset.v,attRt:tout.net,
    pa:+q('.kal-i-pa .kal-nb').dataset.v,dep:+q('.kal-i-de .kal-nb').dataset.v,attPa:A.pay,attDep:-A.dep,faux,
    socle:exp.filter(f).map(r=>r.id).sort().join(),modele:exp.filter(T.swing).map(r=>r.id).sort().join(),
    stock:JSON.parse(localStorage.getItem('jd-kal-sw')||'{}').mesure,stockSc:JSON.parse(localStorage.getItem('jd-kal')||'{}').mesure||'pl'};
});
ok(ar.mes==='argent'&&ar.kal==='pl'&&ar.foc==='Argent réel:true'&&ar.stock==='argent'&&ar.stockSc==='pl','→ : « Argent réel » (le focus suit ; gardé pour le swing seulement)');
ok(ar.socle===ar.modele,'les lignes du swing : un compte du swing ou des deux modes, une ligne notée Swing ('+ar.modele+')');
ok(ar.v===ar.att&&/^Argent réel · Octobre 2026$/.test(ar.lib)&&!ar.faux.length,'octobre en argent réel : '+ar.v+' (sans le Lucid ni la ligne d’aucun mode), chaque case son net'+(ar.faux.length?' '+JSON.stringify(ar.faux):''));
ok(ar.rt===ar.attRt&&ar.pa===ar.attPa&&ar.dep===ar.attDep,'ta rentabilité depuis le début '+ar.rt+', payouts '+ar.pa+', dépenses '+ar.dep);
await shot('04_argent',true);
await p.click('#kal .kal-j[data-iso="2026-10-08"]');await pause(500);
ok(await p.evaluate(()=>document.querySelector('#kal-p .kal-p-net span').textContent==='Argent réel'&&/Payout · TPT 50K/.test(document.getElementById('kal-p').textContent)),'le panneau du jour s’ouvre sur l’argent réel (le payout du TPT)');
await p.evaluate(()=>kalFermer());
await p.evaluate(()=>kalVue('annee'));await pause(500);
const ara=await p.evaluate(()=>({v:+document.querySelector('#kal .kal-k.vedette .kal-nb').dataset.v,att:__t.argent('2026-01-01','2026-12-31').net,lib:document.querySelector('#kal .kal-k.vedette>span').textContent}));
ok(ara.v===ara.att&&ara.lib==='Argent réel 2026','l’année en argent réel du swing : '+ara.v);
await p.evaluate(()=>kalVue('mois'));await pause(400);
const cl3=[];
for(const k of ['Home','End','ArrowLeft']){await p.focus('#kal .kal-mes button[aria-checked="true"]');await p.keyboard.press(k);await pause(400);cl3.push(await p.evaluate(()=>SWK.mesure+':'+(document.activeElement&&document.activeElement.textContent)))}
ok(cl3.join()==='pl:Positions,argent:Argent réel,pl:Positions','Début, Fin, ← : la mesure suit au clavier, le focus aussi ('+cl3.join(' · ')+')');

// ═══ 9. Le mouvement réduit, l'écran ═══
const calme=await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');window.kalEntree=1;kalRendre();
  const i=document.querySelector('#kal .swk-tr i'), r={anim:getComputedStyle(i).animationName,cls:document.getElementById('kal').classList.contains('kal-anim')};
  document.documentElement.classList.remove('v2-calme');return r});
ok(calme.anim==='none'&&!calme.cls,'mouvement réduit : rien ne bouge');
await p.evaluate(()=>window.scrollTo(0,0));await pause(200);
const ec=await p.evaluate(m=>{
  const h=document.getElementById('kal'), larg=document.documentElement.scrollWidth<=innerWidth+1;
  // (une bulle invisible du viseur, posée au bout de la courbe, ne compte pas)
  const dehors=[];h.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&e.offsetParent&&(r.right>innerWidth+1||r.left<-1)&&getComputedStyle(e).opacity!=='0'&&!e.closest('.kal-portee,.kal-couches,.kal-bg,.kal-barre'))dehors.push(e.className)});
  const tt=h.querySelectorAll('[title]').length+document.querySelectorAll('#kal-p [title],#kal-cpt [title]').length, nat=h.querySelectorAll('select,input[type=checkbox],input[type=radio]').length;
  const conseil=/\b(achète|achetez|vends|vendez)\b/i.test(h.textContent);
  const petits=m?[...h.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>{const r=b.getBoundingClientRect();return (b.textContent.trim()||b.getAttribute('aria-label')||'').slice(0,14)+' '+Math.round(r.width)+'×'+Math.round(r.height)}).filter(t=>{const q=t.split(' ').pop().split('×');return +q[0]<40||+q[1]<40}):[];
  return {larg,dehors:[...new Set(dehors)].slice(0,4),tt,nat,conseil,petits};
},mobile);
ok(ec.larg&&!ec.dehors.length,'rien ne déborde'+(ec.dehors.length?' '+JSON.stringify(ec.dehors):''));
ok(!ec.tt&&!ec.nat&&!ec.conseil,'aucun title, rien de natif, aucun conseil');
const t0=await p.evaluate(()=>{const T=[];for(let i=0;i<3;i++){const a=performance.now();kalRendre();kalPanneau('2026-10-14',true);T.push(performance.now()-a);kalFermer()}return Math.round(Math.min(...T))});
ok(t0<300,'le mois et le panneau du jour se dessinent en '+t0+' ms');
if(mobile)ok(!ec.petits.length,'au doigt : chaque bouton du calendrier fait 40 px au moins'+(ec.petits.length?' '+JSON.stringify(ec.petits.slice(0,8)):''));

// ═══ 10. La bascule : le calendrier du Scalping, inchangé ═══
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});kalFermer();KAL.vue='mois';KAL.relief=false;calMonth=null;renderCalendar()});await pause(400);
const apres=await p.evaluate(()=>{kalRendre();const h=document.getElementById('kal');return {html:h.innerHTML,cls:h.className,p:document.getElementById('kal-p')?document.getElementById('kal-p').className:''}});
ok(apres.html===avant.html&&apres.cls===avant.cls,'retour au Scalping : le calendrier d’avant, au caractère près');
await p.click('#kal .kal-j:not(.hors)');await pause(400);
ok(await p.evaluate(()=>{const P=document.getElementById('kal-p');return P.classList.contains('on')&&!P.classList.contains('swk-p')&&!P.querySelector('.swk-p-pos')}),'son panneau du jour est celui du Scalping');
await p.evaluate(()=>kalFermer());
ok(!natives.length,'aucune boîte native');
ok(!errs.length,'aucune erreur dans la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
