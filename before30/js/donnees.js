/* ════════════════════════════════════════════════════════════════════
   BEFORE 30 — les données et les calculs
   Les mêmes données qu'à l'époque où Before 30 vivait dans Minotor
   Trading : le champ « before30 » du document users/{uid}. Rien n'a changé
   de forme — pockets, mouvements, objectifs, échéance, taux — pour que
   l'historique se relise tel quel. Tout se recalcule depuis les
   mouvements : rien n'est stocké deux fois.
   ════════════════════════════════════════════════════════════════════ */
'use strict';

const POCKETS=[
  {id:'jedusor',    l:'Minotor Trading',     sub:'Reset des comptes',          pct:20},
  {id:'charges',    l:'Charges mensuelles',  sub:'Loyer, courses, abonnements',pct:30},
  {id:'ponctuelles',l:'Dépenses ponctuelles',sub:'Imprévus, réparations',      pct:10},
  {id:'loisirs',    l:'Loisirs',             sub:'Sorties, plaisir',           pct:10},
  {id:'fed',        l:'FED',                 sub:'Mis de côté, matelas',       pct:30}
];
/* Une teinte par pocket, qui la suit partout (carte, anneau, calendrier).
   L'or reste à la pocket Minotor Trading : c'est le lien avec le trading.
   Ni vert ni rouge : ils disent ce qui entre et ce qui sort. */
const TEINTES={jedusor:'#D4AF37',charges:'#4D9DFF',ponctuelles:'#A98BFF',loisirs:'#F26BC9',fed:'#C9D3E3'};
const B30_DATE_DEFAUT='2027-02-24';
const B30_TAUX_DEFAUT=1.13345;   // 1 € = 1,13345 $US
const B30_TAUX_MAJ='2026-10-01';
/* Before 30 tient des finances personnelles : il n'appartient qu'à son
   propriétaire. Le vrai verrou reste la règle Firestore (chacun ne lit que
   son propre document) ; cette liste ne fait que dire poliment non. */
const B30_EMAILS=['hichemgff@gmail.com'];

/* ── Petits outils ── */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,9)}
function clone(o){return JSON.parse(JSON.stringify(o))}
const PARIS_JOUR=new Intl.DateTimeFormat('fr-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'});
/* L'heure de référence est celle de Paris, comme dans Minotor. */
function auj(){return PARIS_JOUR.format(new Date())}
function dt(iso){return new Date(String(iso).slice(0,10)+'T00:00:00')}
function isoDe(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function cap1(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1)}
function moisLabel(k){
  if(!/^\d{4}-\d{2}/.test(String(k||'')))return '—';
  return cap1(new Date(+k.slice(0,4),+k.slice(5,7)-1,1).toLocaleDateString('fr-FR',{month:'long',year:'numeric'}));
}
function moisCourt(k){
  return new Date(+k.slice(0,4),+k.slice(5,7)-1,1).toLocaleDateString('fr-FR',{month:'short'}).replace('.','');
}
function jourCourt(iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(iso||'')))return '—';
  return dt(iso).toLocaleDateString('fr-FR',{day:'2-digit',month:'short'});
}
function jourLong(iso){
  return cap1(dt(iso).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}));
}
function moisDecale(k,n){
  var y=+k.slice(0,4), m=+k.slice(5,7)+n;
  y+=Math.floor((m-1)/12); m=((m-1)%12+12)%12+1;
  return y+'-'+String(m).padStart(2,'0');
}
function semaineIso(iso){
  const d=dt(iso); d.setDate(d.getDate()+3-((d.getDay()+6)%7));
  const s1=new Date(d.getFullYear(),0,4);
  return 1+Math.round(((d-s1)/864e5-3+((s1.getDay()+6)%7))/7);
}

/* L'argent de Before 30 se lit en euros, à la française. */
function espace(s){return String(s).replace(/ /g,' ')}
function eur(v){
  var n=Number(v)||0; if(Math.abs(n)<0.005)n=0;   // un résidu d'arrondi n'est pas un négatif
  return (n<0?'−':'')+espace(Math.abs(n).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2}))+' €';
}
function eurC(v){
  var n=Number(v)||0; if(Math.abs(n)<0.5)n=0;
  return (n<0?'−':'')+espace(Math.abs(Math.round(n)).toLocaleString('fr-FR'))+' €';
}
function eurS(v){   // signé : « +1 200 € », « −85 € »
  const n=Number(v)||0; return (n>0.5?'+':'')+eurC(n);
}
function usd(v){return '$'+espace(Math.round(Number(v)||0).toLocaleString('en-US'))}
function nbFr(v,d){return espace((Number(v)||0).toLocaleString('fr-FR',{maximumFractionDigits:d==null?2:d}))}
function pctFr(v){return Math.round(Number(v)||0)+' %'}
function lireNombre(v){
  const s=String(v==null?'':v).replace(/[\s  €$]/g,'').replace(',','.').replace('−','-');
  if(s===''||s==='-')return null;
  const n=parseFloat(s); return isFinite(n)?n:null;
}

/* ── La forme des données (identique à celle de Minotor) ── */
function forme(B){
  if(!B||typeof B!=='object')B={};
  if(!B.date)B.date=B30_DATE_DEFAUT;
  if(!B.pockets||typeof B.pockets!=='object')B.pockets={};
  POCKETS.forEach(function(p){
    if(!B.pockets[p.id])B.pockets[p.id]={target:0};
    if(typeof B.pockets[p.id].target!=='number')B.pockets[p.id].target=0;
    if(typeof B.pockets[p.id].pct!=='number')B.pockets[p.id].pct=p.pct;
  });
  if(!Array.isArray(B.moves))B.moves=[];
  if(typeof B.taux!=='number'||B.taux<=0)B.taux=B30_TAUX_DEFAUT;
  if(B.tauxMaj!==B30_TAUX_MAJ){B.taux=B30_TAUX_DEFAUT;B.tauxMaj=B30_TAUX_MAJ}
  if(!Array.isArray(B.goals))B.goals=[];
  B.goals.forEach(function(g){
    if(!g.portee)g.portee='mois';
    if(!g.mesure)g.mesure='epargne';
    if(!g.scope)g.scope='all';
    if(typeof g.target!=='number')g.target=0;
    if(g.portee==='mois'&&!g.mois)g.mois=auj().slice(0,7);
  });
  return B;
}
function pocket(id){return POCKETS.find(function(p){return p.id===id})||{id:id,l:id,sub:''}}

/* Chaque pocket vaut la somme de ses lignes. La répartition d'un payout a
   lieu à sa saisie, en vraies lignes (auto:true) : rien n'est réparti à la volée. */
function calc(B){
  const soldes={}, entrees={}, sorties={}, n={};
  POCKETS.forEach(function(p){soldes[p.id]=0;entrees[p.id]=0;sorties[p.id]=0;n[p.id]=0});
  B.moves.forEach(function(m){
    if(soldes[m.pocket]===undefined)return;
    const v=Number(m.amount)||0;
    soldes[m.pocket]+=v; n[m.pocket]++;
    if(v>0)entrees[m.pocket]+=v; else sorties[m.pocket]+=-v;
  });
  const totalSolde=POCKETS.reduce(function(s,p){return s+soldes[p.id]},0);
  const totalCible=POCKETS.reduce(function(s,p){return s+(Number(B.pockets[p.id].target)||0)},0);
  const sommePct=POCKETS.reduce(function(s,p){return s+(Number(B.pockets[p.id].pct)||0)},0);
  var jours=null;
  if(/^\d{4}-\d{2}-\d{2}$/.test(B.date))jours=Math.round((dt(B.date)-dt(auj()))/864e5);
  // Le premier jour suivi : le point de départ de la route (pour l'anneau du temps).
  var debut=null;
  B.moves.forEach(function(m){const d=String(m.date||'').slice(0,10);if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&(!debut||d<debut))debut=d});
  var tempsFait=null;
  if(debut&&jours!=null){
    const total=Math.round((dt(B.date)-dt(debut))/864e5);
    if(total>0)tempsFait=Math.max(0,Math.min(1,1-jours/total));
  }
  return {B:B,soldes:soldes,entrees:entrees,sorties:sorties,n:n,sommePct:sommePct,
          totalSolde:totalSolde,totalCible:totalCible,jours:jours,debut:debut,tempsFait:tempsFait};
}
function echeanceCourte(B){return dt(B.date).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}).replace('.','')}
function echeanceLongue(B){return dt(B.date).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}

/* Un virement entre deux pockets n'est pas une dépense : l'argent a changé de
   poche, il n'a pas quitté le patrimoine. On les reconnaît par paire — un
   montant qui sort d'une pocket et le même qui entre dans une autre, le même jour. */
function internes(moves){
  const interne={}, parJour={};
  moves.forEach(function(m){const k=String(m.date||'').slice(0,10);if(k)(parJour[k]=parJour[k]||[]).push(m)});
  Object.keys(parJour).forEach(function(k){
    const jour=parJour[k], pris={};
    jour.forEach(function(a){
      const va=Number(a.amount)||0;
      if(pris[a.id]||va>=0)return;
      const jumeau=jour.find(function(b){
        const vb=Number(b.amount)||0;
        return !pris[b.id]&&b.id!==a.id&&b.pocket!==a.pocket&&vb>0&&Math.abs(vb+va)<0.005;
      });
      if(jumeau){pris[a.id]=pris[jumeau.id]=true;interne[a.id]=interne[jumeau.id]=true}
    });
  });
  return interne;
}
/* Le train de vie, mois par mois, sans les virements internes. Le mois en
   cours est écarté des moyennes : à mi-parcours il tirerait tout vers le bas. */
function flux(R){
  const B=R.B, interne=internes(B.moves), mois={};
  B.moves.forEach(function(m){
    if(interne[m.id])return;
    const k=String(m.date||'').slice(0,7);
    if(!/^\d{4}-\d{2}$/.test(k))return;
    if(!mois[k])mois[k]={e:0,s:0,pockets:{}};
    const v=Number(m.amount)||0;
    if(v>0)mois[k].e+=v;
    else{mois[k].s+=-v;mois[k].pockets[m.pocket]=(mois[k].pockets[m.pocket]||0)+(-v)}
  });
  const cles=Object.keys(mois).sort(), courant=auj().slice(0,7);
  const complets=cles.filter(function(k){return k<courant});
  const base=complets.length?complets:cles;
  const moy=function(c){return base.length?base.reduce(function(a,k){return a+mois[k][c]},0)/base.length:0};
  const sortieM=moy('s'), entreeM=moy('e'), netM=entreeM-sortieM;
  const parPocket={};
  base.forEach(function(k){Object.keys(mois[k].pockets).forEach(function(p){parPocket[p]=(parPocket[p]||0)+mois[k].pockets[p]})});
  Object.keys(parPocket).forEach(function(p){parPocket[p]/=(base.length||1)});
  const autonomie=sortieM>0?R.totalSolde/sortieM:null;
  const moisRest=R.jours!=null?R.jours/30.44:null;
  const arrivee=moisRest!=null?R.totalSolde+netM*Math.max(0,moisRest):null;
  return {R:R,mois:mois,cles:cles,complets:complets,base:base,sortieM:sortieM,entreeM:entreeM,netM:netM,
          parPocket:parPocket,autonomie:autonomie,moisRest:moisRest,arrivee:arrivee,fiable:complets.length,interne:interne};
}
/* Le pont avec Minotor Trading : la comptabilité du trading, lue et jamais
   écrite d'ici. Les payouts sont en dollars, la vie en euros. */
function pont(F,compta){
  const c=compta||{};
  const taux=Number(F.R.B.taux)||B30_TAUX_DEFAUT;
  const enEuros=function(v){return (Number(v)||0)/taux};
  const pays=(c.payouts||[]).filter(function(r){return Number(r.amount)>0});
  const deps=(c.expenses||[]).filter(function(r){return Number(r.price)>0});
  const totalPay=pays.reduce(function(a,r){return a+enEuros(r.amount)},0);
  const totalDep=deps.reduce(function(a,r){return a+enEuros(r.price)},0);
  const moyen=pays.length?totalPay/pays.length:0;
  const jourM=F.sortieM/30.44;
  const m=auj().slice(0,7);
  const payMois=pays.filter(function(r){return String(r.date||'').slice(0,7)===m}).reduce(function(a,r){return a+enEuros(r.amount)},0);
  const sortMois=F.mois[m]?F.mois[m].s:0;
  // Les payouts des six derniers mois, en euros, pour la petite frise.
  const six=[];for(var i=5;i>=0;i--){const k=moisDecale(m,-i);six.push({k:k,v:pays.filter(function(r){return String(r.date||'').slice(0,7)===k}).reduce(function(a,r){return a+enEuros(r.amount)},0)})}
  return {taux:taux,n:pays.length,nDeps:deps.length,totalPay:totalPay,totalDep:totalDep,net:totalPay-totalDep,
          moyen:moyen,couvre:jourM>0?moyen/jourM:null,parMois:moyen>0?F.sortieM/moyen:null,
          payMois:payMois,sortMois:sortMois,part:sortMois>0?payMois/sortMois*100:null,six:six};
}
/* Les paliers : la droite qui va du premier mois suivi jusqu'à la cible à
   l'échéance — le mécanisme d'un objectif de challenge, appliqué au capital. */
function paliers(F){
  const R=F.R, cible=R.totalCible;
  if(!cible||F.moisRest==null)return null;
  const parMois={};
  R.B.moves.forEach(function(m){const k=String(m.date||'').slice(0,7);if(/^\d{4}-\d{2}$/.test(k))parMois[k]=(parMois[k]||0)+(Number(m.amount)||0)});
  const ks=Object.keys(parMois).sort();
  if(!ks.length)return null;
  const fin=String(R.B.date||'').slice(0,7);
  const ecart=function(a,b){return (+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5,7)-+a.slice(5,7))};
  const depart=ks[0], n=ecart(depart,fin);
  if(n<=0)return null;
  var c=0; const reel={};
  ks.forEach(function(k){c+=parMois[k];reel[k]=c});
  const capDepart=reel[depart], courant=auj().slice(0,7), lignes=[];
  for(var i=1;i<=n;i++){
    const k=moisDecale(depart,i), palier=capDepart+(cible-capDepart)*(i/n);
    var atteint=null;
    if(k<=courant){atteint=capDepart;ks.forEach(function(x){if(x<=k)atteint=reel[x]})}
    lignes.push({mois:k,palier:palier,atteint:atteint,ecart:atteint==null?null:atteint-palier,passe:k<courant,encours:k===courant});
  }
  return {lignes:lignes,depart:depart,capDepart:capDepart,cible:cible,parMois:(cible-capDepart)/n};
}
/* Une sortie, dite en jours de retard sur l'échéance. Sous un seuil, on se tait :
   commenter chaque café serait du harcèlement, pas de l'aide. */
const SEUIL_JOURS=50;
function enJours(montant,F){
  const m=Math.abs(Number(montant)||0);
  if(m<SEUIL_JOURS||!F||!(F.netM>0))return null;
  return m/(F.netM/30.44);
}
function duree(mois){
  if(mois==null||!isFinite(mois))return '—';
  if(mois>=24)return (mois/12).toFixed(1).replace('.',',')+' ans';
  const m=Math.floor(mois), j=Math.round((mois-m)*30.44);
  if(m<1)return j+' jour'+(j>1?'s':'');
  return m+' mois'+(j>2?' '+j+' j':'');
}

/* ── Les objectifs : trois façons de tenir l'argent réel ── */
const MESURES={
  epargne:{l:'Mettre de côté',c:'De côté',sens:'up',sub:'somme des entrées'},
  plafond:{l:'Ne pas dépasser',c:'Plafond',sens:'down',sub:'somme des sorties'},
  solde:{l:'Atteindre un solde',c:'Solde',sens:'up',sub:'solde de la pocket'}
};
function objectifValeur(g,R){
  const B=R.B;
  const dans=function(m){
    if(g.scope!=='all'&&m.pocket!==g.scope)return false;
    if(g.portee==='mois')return String(m.date||'').slice(0,7)===g.mois;
    return true;
  };
  if(g.mesure==='solde'){
    if(g.portee==='horizon')return g.scope==='all'?R.totalSolde:R.soldes[g.scope];
    const fin=g.mois+'-31';
    return B.moves.filter(function(m){return (g.scope==='all'||m.pocket===g.scope)&&String(m.date||'').slice(0,10)<=fin})
      .reduce(function(s,m){return s+(Number(m.amount)||0)},0);
  }
  var t=0;
  B.moves.forEach(function(m){
    if(!dans(m))return;
    const v=Number(m.amount)||0;
    if(g.mesure==='epargne'&&v>0)t+=v;
    if(g.mesure==='plafond'&&v<0)t+=-v;
  });
  return t;
}
function objectifEtat(g,R){
  const cur=objectifValeur(g,R), cible=Number(g.target)||0;
  const pct=cible>0?Math.max(0,Math.min(100,cur/cible*100)):0;
  const plafond=g.mesure==='plafond';
  const done=plafond?(cible>0&&cur<=cible):(cible>0&&cur>=cible);
  const over=plafond&&cible>0&&cur>cible;
  var txt;
  if(!cible)txt='Fixe un montant';
  else if(over)txt=eurC(cur-cible)+' au-dessus';
  else if(plafond)txt=eurC(Math.max(0,cible-cur))+' de marge';
  else txt=done?'Objectif atteint':eurC(Math.max(0,cible-cur))+' restants';
  return {cur:cur,cible:cible,pct:pct,done:done,over:over,txt:txt};
}

/* Les mouvements jour par jour : entrées et sorties d'une même journée
   restent deux barres ; le cumul suit toujours le solde. */
function seriesJour(moves,max){
  const parJour={};
  (moves||[]).forEach(function(m){
    const k=String(m.date||'').slice(0,10)||auj();
    const v=Number(m.amount)||0;
    if(!parJour[k])parJour[k]={e:0,s:0};
    if(v>0)parJour[k].e+=v; else if(v<0)parJour[k].s+=-v;
  });
  const isos=Object.keys(parJour).sort();
  var cum=0;
  const tout=isos.map(function(k){cum+=parJour[k].e-parJour[k].s;return {iso:k,e:parJour[k].e,s:parJour[k].s,cum:cum}});
  return max&&tout.length>max?tout.slice(-max):tout;
}

/* ════════════════════════════════════════════════════════════════════
   L'IMPORT D'UN RELEVÉ BANCAIRE — on lit l'en-tête et on devine, on montre
   ce qu'on a compris, et rien ne s'écrit avant que ce soit confirmé.
   ════════════════════════════════════════════════════════════════════ */
function impSeparateur(lignes){
  const cands=[';',',','\t','|'];
  var best=';', score=-1;
  cands.forEach(function(c){
    const cnt={};
    lignes.slice(0,30).forEach(function(l){const n=l.split(c).length-1;if(n>0)cnt[n]=(cnt[n]||0)+1});
    Object.keys(cnt).forEach(function(n){const sc=cnt[n]*100+Math.min(+n,20);if(sc>score){score=sc;best=c}});
  });
  return best;
}
function impEstData(l){
  var d=false, m=false;
  l.forEach(function(c){if(!d&&impDate(c))d=true;if(!m&&impMontant(c)!=null)m=true});
  return d&&m;
}
function impEntete(table){
  const cnt={};
  table.forEach(function(l){const n=l.length;if(n>1)cnt[n]=(cnt[n]||0)+1});
  var larg=0, n=-1;
  Object.keys(cnt).forEach(function(k){if(cnt[k]>n||(cnt[k]===n&&+k>larg)){n=cnt[k];larg=+k}});
  if(!larg)return {idx:-1,larg:0};
  for(var i=0;i<table.length;i++){
    if(table[i].length!==larg)continue;
    if(!impEstData(table[i]))return {idx:i,larg:larg};
    break;
  }
  return {idx:-1,larg:larg};
}
function impCsv(texte,sep){
  const out=[]; var ligne=[], champ='', quote=false;
  const t=String(texte).replace(/\r\n/g,'\n').replace(/\r/g,'\n');
  for(var i=0;i<t.length;i++){
    const c=t[i];
    if(quote){if(c==='"'){if(t[i+1]==='"'){champ+='"';i++}else quote=false}else champ+=c}
    else if(c==='"')quote=true;
    else if(c===sep){ligne.push(champ);champ=''}
    else if(c==='\n'){ligne.push(champ);champ='';out.push(ligne);ligne=[]}
    else champ+=c;
  }
  ligne.push(champ);
  if(ligne.some(function(x){return String(x).trim()!==''}))out.push(ligne);
  return out;
}
function impMontant(v){
  var s=String(v==null?'':v).trim();
  if(!s)return null;
  var neg=/^\(.*\)$/.test(s)||/-|−/.test(s);
  s=s.replace(/[^\d.,]/g,'');
  if(!s)return null;
  const dp=s.lastIndexOf('.'), vp=s.lastIndexOf(',');
  if(dp>=0&&vp>=0){if(vp>dp)s=s.replace(/\./g,'').replace(',','.');else s=s.replace(/,/g,'')}
  else if(vp>=0)s=(s.length-vp-1)<=2?s.replace(',','.'):s.replace(/,/g,'');
  else if(dp>=0&&(s.length-dp-1)>2)s=s.replace(/\./g,'');
  const n=parseFloat(s);
  if(!isFinite(n))return null;
  return neg?-Math.abs(n):n;
}
const MOIS_FR=['janvier','fevrier','mars','avril','mai','juin','juillet','aout','septembre','octobre','novembre','decembre'];
const MOIS_EN=['january','february','march','april','may','june','july','august','september','october','november','december'];
function impNorm(s){
  return String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}
function impMoisNum(tok){
  const t=impNorm(tok).replace(/\s/g,'');
  if(!t||t.length<3)return 0;
  for(var i=0;i<12;i++)if(MOIS_FR[i].indexOf(t)===0||MOIS_EN[i].indexOf(t)===0)return i+1;
  return 0;
}
function impDate(v){
  const s=String(v==null?'':v).trim();
  if(!s)return null;
  var m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(m)return m[1]+'-'+m[2]+'-'+m[3];
  m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
  if(m){
    var a=m[3]; if(a.length===2)a='20'+a;
    const mo=m[2].padStart(2,'0'), j=m[1].padStart(2,'0');
    if(+mo>=1&&+mo<=12&&+j>=1&&+j<=31)return a+'-'+mo+'-'+j;
  }
  m=s.match(/^(\d{1,2})\s+([^\s\d]+)\.?\s+(\d{4})/);
  if(m){const mo=impMoisNum(m[2]);if(mo&&+m[1]>=1&&+m[1]<=31)return m[3]+'-'+String(mo).padStart(2,'0')+'-'+m[1].padStart(2,'0')}
  return null;
}
const IMP_COLS={
  date:['date','date operation','date d operation','date de valeur','date valeur','booking date','value date','transaction date','completed date','datum'],
  label:['libelle','libelle operation','description','intitule','nom','details','detail','objet','reference','beneficiaire','contrepartie','payee','merchant','narrative','communication','motif','title'],
  amount:['montant','montant eur','amount','value','betrag','somme','montant de l operation'],
  debit:['debit','debits','sortie','retrait','withdrawal','paid out','out'],
  credit:['credit','credits','entree','depot','deposit','paid in','in']
};
function impDevineCols(entetes,lignes){
  const norm=entetes.map(impNorm);
  const trouve=function(cles){
    for(var i=0;i<norm.length;i++)if(cles.indexOf(norm[i])>=0)return i;
    for(var j=0;j<norm.length;j++)for(var k=0;k<cles.length;k++){
      const cle=cles[k]; if(cle.length<4)continue;
      if((' '+norm[j]+' ').indexOf(' '+cle+' ')>=0||norm[j].indexOf(cle)>=0)return j;
    }
    return -1;
  };
  const c={date:trouve(IMP_COLS.date),label:trouve(IMP_COLS.label),amount:trouve(IMP_COLS.amount),debit:trouve(IMP_COLS.debit),credit:trouve(IMP_COLS.credit)};
  if(c.debit===c.amount)c.debit=-1;
  if(c.credit===c.amount)c.credit=-1;
  const ech=lignes.slice(0,25);
  const taux=function(i,f){if(i<0||!ech.length)return 0;var ok=0;ech.forEach(function(l){if(f(l[i])!=null)ok++});return ok/ech.length};
  if(c.date<0)for(var i=0;i<entetes.length;i++)if(taux(i,impDate)>=.8){c.date=i;break}
  if(c.amount<0&&c.debit<0&&c.credit<0)for(var j=entetes.length-1;j>=0;j--)if(j!==c.date&&taux(j,impMontant)>=.8){c.amount=j;break}
  if(c.label<0){
    var best=-1, len=0;
    for(var k=0;k<entetes.length;k++){
      if(k===c.date||k===c.amount||k===c.debit||k===c.credit)continue;
      var t=0; ech.forEach(function(l){t+=String(l[k]||'').trim().length});
      const moy=ech.length?t/ech.length:0;
      if(moy>len&&moy>3){len=moy;best=k}
    }
    c.label=best;
  }
  return c;
}
function impLigne(l,c,inverse){
  const d=impDate(l[c.date]);
  if(!d)return null;
  var v=null;
  if(c.amount>=0)v=impMontant(l[c.amount]);
  if(v==null&&(c.debit>=0||c.credit>=0)){
    const de=c.debit>=0?impMontant(l[c.debit]):null, cr=c.credit>=0?impMontant(l[c.credit]):null;
    if(de!=null&&de!==0)v=-Math.abs(de); else if(cr!=null&&cr!==0)v=Math.abs(cr);
  }
  if(v==null||v===0)return null;
  return {date:d,label:c.label>=0?String(l[c.label]||'').trim():'',amount:inverse?-v:v};
}
/* L'empreinte d'une ligne : un second passage du même relevé n'écrit rien deux fois. */
function impSig(p,r){return p+'|'+r.date+'|'+Number(r.amount).toFixed(2)+'|'+impNorm(r.label).slice(0,40)}

/* ── Un relevé en PDF : on lit la géométrie, jamais l'ordre du texte. ── */
const PDF_VER='3.11.174';
const PDF_URL='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/'+PDF_VER+'/pdf.min.js';
const PDF_WORKER='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/'+PDF_VER+'/pdf.worker.min.js';
var pdfChargement=null;
function pdfCharger(){
  if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
  if(pdfChargement)return pdfChargement;
  pdfChargement=new Promise(function(ok,ko){
    const sc=document.createElement('script'); sc.src=PDF_URL;
    sc.onload=function(){if(!window.pdfjsLib){ko(new Error('pdfjs'));return}try{window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDF_WORKER}catch(_){}ok(window.pdfjsLib)};
    sc.onerror=function(){pdfChargement=null;ko(new Error('reseau'))};
    document.head.appendChild(sc);
  });
  return pdfChargement;
}
const PDF_TITRES=[
  {cle:'date',mots:['date de','date','buchungstag','booking date']},
  {cle:'type',mots:['type','art']},
  {cle:'label',mots:['libelle','description','verwendungszweck']},
  {cle:'amount',mots:['montant','amount','betrag']},
  {cle:'solde',mots:['solde','balance','saldo']}
];
function pdfColonnes(items){
  const anc={};
  const estTitre=function(t){return PDF_TITRES.some(function(h){return h.mots.some(function(m){return t===m||t.indexOf(m)===0})})};
  items.forEach(function(it){
    const t=impNorm(it.s);
    PDF_TITRES.forEach(function(h){
      if(anc[h.cle]!==undefined)return;
      if(h.mots.some(function(m){return t===m||t.indexOf(m)===0}))anc[h.cle]=it.x;
    });
  });
  const xs=Object.keys(anc).map(function(c){return {c:c,x:anc[c]}}).sort(function(a,b){return a.x-b.x});
  if(xs.length<3)return null;
  // Tout ce qui est au-dessus de la ligne de titres est du décor de page.
  const ys=items.filter(function(it){return estTitre(impNorm(it.s))}).map(function(it){return it.y});
  const bornes=[];
  for(var i=0;i<xs.length-1;i++)bornes.push((xs[i].x+xs[i+1].x)/2);
  return {xs:xs,bornes:bornes,yEnt:Math.min.apply(null,ys),
    quelle:function(x){var i=0;while(i<bornes.length&&x>=bornes[i])i++;return xs[i].c}};
}
function pdfBruit(s){
  const t=String(s).trim();
  return /^[A-Z]{2}\d{6,}/.test(t)||/^\d?\s*[A-Z]{6,}X*$/.test(t)||/taux de change|exchange rate|wechselkurs/i.test(t)
    ||/^\d[.,]\d{2}\s*[A-Z]{3}\s*=/.test(t)||/^(carte|card|karte)\s*\*/i.test(t);
}
function pdfPage(tous){
  const C=pdfColonnes(tous);
  if(!C)return [];
  const items=tous.filter(function(it){return it.y<C.yEnt&&!/^page\s+\d+\s+(de|of|von)\s+\d+$/i.test(it.s)});
  const anc=items.filter(function(it){return C.quelle(it.x)==='date'&&impDate(it.s)}).sort(function(a,b){return b.y-a.y});
  const ops=[];
  anc.forEach(function(a,i){
    const haut=i===0?Infinity:(anc[i-1].y+a.y)/2, bas=i===anc.length-1?-Infinity:(a.y+anc[i+1].y)/2;
    const bloc=items.filter(function(it){return it.y<haut&&it.y>bas});
    const par=function(c){return bloc.filter(function(it){return C.quelle(it.x)===c}).sort(function(p,q){return q.y-p.y})};
    const mts=par('amount').map(function(it){return it.s}).filter(function(x){return impMontant(x)!=null});
    const enEur=mts.filter(function(x){return /eur|€/i.test(x)});
    const v=impMontant(enEur.length?enEur[0]:mts[0]);
    if(v==null)return;
    const sd=par('solde').map(function(it){return it.s}).filter(function(x){return impMontant(x)!=null});
    const brut=par('label').map(function(it){return it.s.trim()}).filter(Boolean);
    const lab=brut.filter(function(x){return !pdfBruit(x)});
    const typ=par('type').map(function(it){return it.s.trim()}).join(' ');
    const iban=brut.join('').match(/[A-Z]{2}\d{10,}/);
    const texte=(typ&&lab.length?typ+' · ':typ)+lab.join(' ')+(iban?' ···'+iban[0].slice(-4):'');
    ops.push({date:impDate(a.s),label:texte.replace(/\s+/g,' ').trim(),amount:v,solde:sd.length?impMontant(sd[0]):null});
  });
  return ops;
}
async function pdfLire(buffer){
  const lib=await pdfCharger();
  const doc=await lib.getDocument({data:new Uint8Array(buffer)}).promise;
  var ops=[];
  for(var p=1;p<=doc.numPages;p++){
    const page=await doc.getPage(p), tc=await page.getTextContent();
    const items=tc.items.filter(function(i){return i.str&&i.str.trim()}).map(function(i){return {x:i.transform[4],y:i.transform[5],s:i.str.trim()}});
    ops=ops.concat(pdfPage(items));
  }
  return ops;
}
/* La preuve par le solde : si chaque solde découle du précédent, aucune ligne n'a été manquée. */
function pdfChaine(ops){
  var vus=0, ruptures=0;
  for(var i=1;i<ops.length;i++){
    const a=ops[i-1], b=ops[i];
    if(a.solde==null||b.solde==null)continue;
    vus++; if(Math.abs((a.solde+b.amount)-b.solde)>0.011)ruptures++;
  }
  return {vus:vus,ruptures:ruptures};
}

/* ════════════════════════════════════════════════════════════════════
   LA DÉMO — des données fictives, pour voir l'espace sans compte.
   Rien n'est jamais écrit nulle part.
   ════════════════════════════════════════════════════════════════════ */
function donneesDemo(){
  var seed=30;
  const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  const B=forme({date:B30_DATE_DEFAUT});
  B.pockets.jedusor.target=1500; B.pockets.charges.target=6000; B.pockets.ponctuelles.target=2500;
  B.pockets.loisirs.target=1500; B.pockets.fed.target=16000;
  const m=[], ajd=auj();
  const add=function(p,d,l,a,o){if(d<=ajd)m.push(Object.assign({id:uid(),pocket:p,date:d,label:l,amount:Math.round(a*100)/100},o||{}))};
  const jour=function(k,j){return k+'-'+String(j).padStart(2,'0')};
  // Le capital déjà alloué à la main avant la règle de répartition.
  add('fed','2026-04-28','Épargne de départ',6200); add('charges','2026-04-28','Réserve de charges',3400);
  add('jedusor','2026-04-28','Fonds de reset',600); add('ponctuelles','2026-04-28','Coussin',500);
  var k='2026-05';
  const fin=ajd.slice(0,7);
  var n=0;
  while(k<=fin){
    add('charges',jour(k,5),'Loyer',-860);
    add('charges',jour(k,8),'EDF',-(52+Math.round(rnd()*20)));
    add('charges',jour(k,10),'Abonnements (Spotify, iCloud, Netflix)',-31.97);
    add('charges',jour(k,12),'Forfait mobile',-19.99);
    [3,11,18,25].forEach(function(j){add('charges',jour(k,j),['Carrefour','Lidl','Monoprix','Picard'][Math.floor(rnd()*4)],-(48+Math.round(rnd()*70)))});
    add('loisirs',jour(k,7+Math.floor(rnd()*6)),['Restaurant','Cinéma','Concert','Bar'][Math.floor(rnd()*4)],-(25+Math.round(rnd()*70)));
    add('loisirs',jour(k,19+Math.floor(rnd()*7)),['Week-end','Sortie','Escape game','Match'][Math.floor(rnd()*4)],-(40+Math.round(rnd()*140)));
    if(rnd()<.7)add('ponctuelles',jour(k,14+Math.floor(rnd()*10)),['Réparation vélo','Pharmacie','Cadeau','Vêtements','Garagiste'][Math.floor(rnd()*5)],-(30+Math.round(rnd()*240)));
    add('jedusor',jour(k,9+Math.floor(rnd()*12)),'Reset Apex 50K',-(rnd()<.5?85:137));
    if(rnd()<.5)add('jedusor',jour(k,20+Math.floor(rnd()*6)),'Nouveau challenge Topstep',-149);
    // Un ou deux payouts par mois, répartis tout seuls.
    const pays=n%2===1?[6,22]:[16];
    pays.forEach(function(j){
      const d=jour(k,j);
      if(d>ajd)return;
      const brut=1700+Math.round(rnd()*2100), dTxt=dt(d).toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'});
      POCKETS.forEach(function(p){
        const pct=B.pockets[p.id].pct, part=Math.round(brut*pct)/100;
        add(p.id,d,'Virement auto — '+pct+' % du payout du '+dTxt,part,{auto:true});
      });
    });
    // Un virement entre pockets : il ne compte pas comme une dépense.
    if(n===2){add('fed',jour(k,27),'Virement vers Loisirs',-200);add('loisirs',jour(k,27),'Virement depuis FED',200)}
    k=moisDecale(k,1); n++;
  }
  B.moves=m;
  const mc=auj().slice(0,7);
  B.goals=[
    {id:uid(),portee:'mois',mois:mc,label:'Mettre 1 500 € de côté',mesure:'epargne',scope:'all',target:1500},
    {id:uid(),portee:'mois',mois:mc,label:'Loisirs sous contrôle',mesure:'plafond',scope:'loisirs',target:250},
    {id:uid(),portee:'horizon',label:'Le matelas FED',mesure:'solde',scope:'fed',target:16000},
    {id:uid(),portee:'horizon',label:'Capital Before 30',mesure:'solde',scope:'all',target:27500}
  ];
  // La comptabilité de Minotor Trading (en dollars), pour le pont.
  const compta={payouts:[],expenses:[]};
  m.filter(function(x){return x.auto&&x.pocket==='fed'}).forEach(function(x){
    compta.payouts.push({date:x.date,amount:Math.round(x.amount/0.3*B30_TAUX_DEFAUT)});
  });
  for(var i=0;i<14;i++)compta.expenses.push({date:'2026-0'+(5+Math.floor(i/3))+'-1'+(i%9),price:[85,137,149,99][i%4]});
  return {B:B,compta:compta};
}
