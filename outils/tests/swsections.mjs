// Toutes les sections en mode Swing, ensemble (18 octobre 2026), sur le trader de démonstration (SW_DONNEES + SW_PLUS, le
// vendredi 16 octobre 2026 à 15:20 de Paris) :
// - les séances swing (les positions clôturées d'un compte, posées par swcSync) hors des analyses du mode Scalping : les
//   statistiques (statsCalc), le calendrier (kalJours), l'accueil (a2Donnees), l'équation (eqJournees) et les jours de la
//   Communauté (socJours) ne les comptent pas ; le solde du compte (cptEtat), si ; en mode Swing, les statistiques les
//   comptent ;
// - la bascule de la barre du haut sur chaque page adaptée (Discipline, Statistiques, Calendrier, Objectifs, Comptabilité et
//   ses trois vues, Coffre-fort, Empire, Communauté, Comparateur, Cycles) : la page reste (elle ne part pas au tableau de
//   bord), se redessine dans le mode choisi (un autre texte), et le retour au Scalping rend la page d'avant, au mot près ;
// - au clavier (← → sur la bascule) et au téléphone (le bouton rond) ; depuis une page qui n'a pas de version Swing (le
//   Dictionnaire), la bascule mène au tableau de bord du mode choisi ;
// - à chaque page, en Swing : rien de natif, aucun title, rien qui déborde ; aucune erreur.
//   node swsections.mjs [1440 900]      (et 390 844)
import {ouvrir,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8811+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=n=>p.screenshot({path:S+'shots/sws_'+n+'_'+W+'.png'});
const pause=ms=>p.waitForTimeout(ms);
await p.emulateMedia({reducedMotion:'reduce'});
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
await communaute(p,{});
await p.evaluate(()=>{try{localStorage.removeItem('jd-kal');localStorage.removeItem('jd-st2');localStorage.removeItem('jd-cpta')}catch(_){}
  jdModeChoisir('scalping',{sans:1});switchView('dashboard')});
await pause(400);

/* ══════════ 1. Les séances swing hors des analyses du Scalping ══════════ */
const A=await p.evaluate(()=>{
  const d=getUserData(),r2=v=>Math.round(v*100)/100,auj=todayISO();
  const sc={n:0,net:0,J:{},N:{}},sw={n:0,net:0,J:{}},parCompte={};
  Object.keys(d.accounts).forEach(k=>{const a=d.accounts[k];['challenge','funded'].forEach(ph=>{
    ((a[ph]&&a[ph].days)||[]).forEach(j=>{if(!j)return;const iso=String(j.date||'').slice(0,10),pl=parseFloat(j.pl)||0;
      const tenue=!!iso||pl!==0||(j.status||'')!=='';if(!tenue)return;
      const o=j.sw&&typeof j.sw==='object'?sw:sc;o.n++;o.net=r2(o.net+pl);if(iso){o.J[iso]=r2((o.J[iso]||0)+pl);if(o.N)o.N[iso]=(o.N[iso]||0)+1}
      if(j.sw){const c=parCompte[k]||(parCompte[k]={ph,sw:0});c.sw=r2(c.sw+pl)}});
  })});
  // Une date où seul le swing a tradé (sur au moins un compte) : le calendrier du Scalping ne doit rien y dire.
  const seulSw=Object.keys(sw.J).filter(iso=>!(iso in sc.J)).sort();
  const deux=Object.keys(sw.J).filter(iso=>iso in sc.J).sort();
  // Le Scalping.
  const S1=statsCalc(), K1=kalJours('2026-08-01','2026-10-31'),J1=(K1&&K1.J)||{}, D1=a2Donnees(d), E1=eqJournees(), C1=socJours(d,{sansSwing:true}), C0=socJours(d);
  const kalPl=iso=>J1[iso]?r2(J1[iso].pl):0, kalN=iso=>J1[iso]?J1[iso].n:0;
  const a2=(D1&&D1.seances)||[];
  // Le solde d'un compte qui a des séances swing (des deux modes, ou du swing) : sa carte les compte.
  const soldes=Object.keys(parCompte).map(k=>{const a=d.accounts[k],ph=parCompte[k].ph,E=cptEtat(k,d,ph),days=(a[ph].days||[]);
    return {k,ph,solde:r2(E.solde),attendu:r2((+a.size||0)+days.reduce((s,x)=>s+(parseFloat(x.pl)||0),0)-(E.po||0)),sw:parCompte[k].sw}});
  // Le Swing.
  jdModeChoisir('swing',{sans:1});
  const S2=statsCalc();
  jdModeChoisir('scalping',{sans:1});
  return {sc:{n:sc.n,net:sc.net},sw:{n:sw.n,net:sw.net},seulSw,deux,
    stats:{n:S1.seances,net:r2(S1.net)},statsSw:{n:S2.seances,net:r2(S2.net)},
    kal:seulSw.map(iso=>({iso,pl:kalPl(iso),n:kalN(iso)})),kalDeux:deux.map(iso=>({iso,pl:kalPl(iso),attendu:sc.J[iso],n:kalN(iso),nAtt:sc.N[iso]})),
    a2:{n:a2.length,swDates:a2.filter(s=>seulSw.includes(s.iso)).map(s=>s.iso),cum:r2(a2.reduce((s,x)=>s+(+x.v||0),0)),
      // Ce qu'il doit compter : les séances de scalping de la phase de chaque compte qu'il lit, jusqu'à aujourd'hui.
      attendu:r2(((D1&&D1.comptes)||[]).reduce((s,c)=>s+(((c.a[c.ph]||{}).days)||[]).reduce((t,x)=>{const iso=String((x&&x.date)||'').slice(0,10);
        return t+(x&&!(x.sw&&typeof x.sw==='object')&&/^\d{4}-\d{2}-\d{2}$/.test(iso)&&iso<=auj?(parseFloat(x.pl)||0):0)},0),0))},
    eq:{seulSw:seulSw.filter(iso=>iso in E1),total:r2(Object.keys(E1).reduce((s,k)=>s+E1[k],0))},
    commu:{seulSw:seulSw.filter(iso=>C1[iso]&&+C1[iso].pnl),avant:seulSw.filter(iso=>C0[iso]&&+C0[iso].pnl)},
    soldes};
});
ok(A.sw.n>=10&&A.seulSw.length>=3,'le trader de démonstration a des séances swing ('+A.sw.n+', '+A.sw.net+' $), dont '+A.seulSw.length+' jours sans scalping ('+A.seulSw.slice(0,4).join(', ')+'…)');
ok(A.stats.n===A.sc.n&&A.stats.net===A.sc.net,'en Scalping, les statistiques ne comptent que les séances de scalping : '+A.stats.n+' séances, '+A.stats.net+' $ (attendu '+A.sc.n+', '+A.sc.net+' $)');
ok(A.statsSw.n===A.sc.n+A.sw.n&&Math.abs(A.statsSw.net-(A.sc.net+A.sw.net))<.011,'en Swing, elles comptent aussi les positions clôturées : '+A.statsSw.n+' séances, '+A.statsSw.net+' $');
ok(A.kal.every(x=>x.pl===0&&x.n===0),'le calendrier du Scalping ne dit rien les jours où seul le swing a tradé ('+A.kal.map(x=>x.iso+' '+x.pl+' $ · '+x.n).join(' ; ')+')');
ok(A.kalDeux.every(x=>x.pl===x.attendu&&x.n===x.nAtt),'un jour des deux : la case du Scalping ne compte que le scalping ('+(A.kalDeux.map(x=>x.iso+' '+x.pl+' $ / '+x.attendu).join(' ; ')||'aucun')+')');
ok(!A.a2.swDates.length&&Math.abs(A.a2.cum-A.a2.attendu)<.011,'l’accueil (« Tes séances ») : aucune séance swing, '+A.a2.n+' journées, '+A.a2.cum+' $ (attendu '+A.a2.attendu+' $)');
ok(!A.eq.seulSw.length,'l’équation (le jour de la semaine) : aucune journée swing');
ok(!A.commu.seulSw.length&&A.commu.avant.length===A.seulSw.length,'la Communauté (tes jours publiés) : sans les jours du swing ('+A.commu.avant.length+' jours écartés)');
ok(A.soldes.length>=3&&A.soldes.every(s=>s.solde===s.attendu),'le solde d’un compte compte ses positions clôturées : '+A.soldes.map(s=>s.k+' '+s.solde+' $ (dont '+s.sw+' $ de swing)').join(' ; '));

/* ══════════ 2. La bascule sur chaque page ══════════ */
const PAGES=[
  ['risk','la Discipline'],['stats','les Statistiques'],['calendar','le Calendrier'],['goals','les Objectifs'],
  ['compta-global','la Comptabilité'],['compta-mensuel','la Comptabilité, mois par mois'],['payout','le Coffre-fort'],
  ['empire','l’Empire'],['commu','la Communauté'],['comparateur','le Comparateur'],['sim','Cycles']];
const texte=v=>p.evaluate(v=>{const e=document.getElementById('view-'+v)||document.querySelector('.view.active');
  return e?e.innerText.replace(/\s+/g,' ').trim():''},v);
const etat=()=>p.evaluate(()=>({vue:currentView,mode:jdMode(),sw:document.documentElement.classList.contains('jd-swing'),
  actif:(document.querySelector('.view.active')||{}).id||''}));
const controle=async nom=>p.evaluate(nom=>{
  const r=[],vw=document.documentElement.clientWidth;
  const v=document.querySelector('.view.active');
  if(document.documentElement.scrollWidth>vw+1)r.push('la page défile en largeur ('+document.documentElement.scrollWidth+' px)');
  if(v){v.querySelectorAll('*').forEach(e=>{
    if(e.closest('[hidden],.jd-cf-pop'))return;
    const b=e.getBoundingClientRect();if(!b.width||!b.height)return;
    const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')return;
    if(b.right>vw+1.5||b.left<-1.5){let x=e.parentElement,coupe=false;while(x&&x!==document.body){const s=getComputedStyle(x);if(/(auto|scroll|hidden|clip)/.test(s.overflowX)){coupe=true;break}x=x.parentElement}
      if(!coupe)r.push('sort de l’écran : '+(e.className&&e.className.baseVal==null?e.className:e.tagName)+' ('+Math.round(b.left)+'→'+Math.round(b.right)+')')}
  });
  v.querySelectorAll('[title]').forEach(e=>r.push('title : '+(e.getAttribute('title')||'').slice(0,40)));
  v.querySelectorAll('select:not(.jd-sel):not([data-natif])').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&b.height&&getComputedStyle(e).display!=='none')r.push('select natif')});
  v.querySelectorAll('input[type=checkbox]').forEach(e=>{const b=e.getBoundingClientRect(),cs=getComputedStyle(e);if(b.width>2&&b.height>2&&cs.opacity!=='0'&&cs.visibility!=='hidden'&&cs.appearance!=='none'&&!e.closest('label.pf-sw,.cpa-int,.ob-sw,.cm-sw-t,.cc-sw,.cpf-sw,.cpf-tgl,.rv-sw,.sw-sw'))r.push('case native')})}
  return r.slice(0,6);
},nom);
const basculer=async(m,par)=>{
  if(par==='clavier'){
    const de=m==='swing'?'scalping':'swing';
    await p.focus('#jdm .jdm-b[data-jdm="'+de+'"]');await p.keyboard.press(m==='swing'?'ArrowRight':'ArrowLeft');
  }else if(mobile){await p.click('#jdm .jdm-rond')}
  else{
    // la Communauté en plein écran : la bascule est le bouton rond de sa barre (le sélecteur n'y tient pas)
    const seg=await p.evaluate(m=>{const b=document.querySelector('#jdm .jdm-b[data-jdm="'+m+'"]'),r=b&&b.getBoundingClientRect();return !!(r&&r.width&&r.height)},m);
    if(seg)await p.click('#jdm .jdm-b[data-jdm="'+m+'"]');else await p.click('#jdm .jdm-rond');
  }
  await pause(900);
};
for(const [v,nom] of PAGES){
  await p.evaluate(v=>{try{jdModeChoisir('scalping',{sans:1})}catch(_){}switchView(v)},v);await pause(700);
  const e0=await etat(),t0=await texte(v);
  if(e0.vue!==v){ok(false,nom+' : la page ne s’ouvre pas ('+e0.vue+')');continue}
  await basculer('swing',v==='stats'&&!mobile?'clavier':null);
  const e1=await etat(),t1=await texte(v);
  ok(e1.mode==='swing'&&e1.sw&&e1.vue===v&&e1.actif==='view-'+v,nom+' : la bascule '+(v==='stats'&&!mobile?'(au clavier) ':'')+'garde la page en mode Swing ('+e1.vue+', '+e1.actif+')');
  ok(t1&&t1!==t0,nom+' : la page se redessine en Swing ('+t0.length+' → '+t1.length+' caractères)');
  // (refonte des Statistiques, étape 9 : le Swing parle avec les mots de « Mes trades » — le R expliqué, plus de « S39 »)
  if(v==='stats'){
    const mots=['Une position en moyenne','fois ton risque de départ','P&L réalisé','Plus grosse baisse','pour ne pas perdre','Tes positions, en R','sem. du'];
    const vieux=(t1.match(/Espérance en R|Net réalisé|Plus gros recul|La distribution des R|équilibre \d|\bS\d\d\b|Échantillon court/g)||[]);
    const manque=mots.filter(m=>!t1.includes(m)).concat(vieux);
    ok(!manque.length,nom+' en Swing : les mots de la refonte (« Une position en moyenne », « P&L réalisé », « Plus grosse baisse », « sem. du … »), plus aucun ancien'+(manque.length?' — '+manque.join(', '):''));
  }
  const C=await controle(nom);
  ok(!C.length,nom+' en Swing : rien de natif, aucun title, rien qui déborde'+(C.length?' — '+C.join(' ; '):''));
  await shot(v.replace(/[^a-z]/g,''));
  await basculer('scalping');
  const e2=await etat(),t2=await texte(v);
  ok(e2.mode==='scalping'&&!e2.sw&&e2.vue===v,nom+' : le retour au Scalping garde la page');
  if(t2===t0)ok(true,nom+' : la page du Scalping revient au mot près');
  else{let i=0;while(i<t0.length&&t0[i]===t2[i])i++;
    ok(false,nom+' : la page du Scalping ne revient pas à l’identique — avant « '+t0.slice(Math.max(0,i-40),i+60)+' » / après « '+t2.slice(Math.max(0,i-40),i+60)+' »')}
}
// Depuis une page qui n'a pas de version Swing : le tableau de bord du mode choisi.
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});switchView('dico')});await pause(600);
await basculer('swing');
const eD=await etat();
ok(eD.mode==='swing'&&(eD.vue==='home'||eD.vue==='dashboard'),'depuis le Dictionnaire, la bascule mène au tableau de bord du Swing ('+eD.vue+')');
ok(await p.evaluate(()=>!!document.querySelector('#sw')&&getComputedStyle(document.querySelector('#sw')).display!=='none'),'et c’est le cockpit Swing');
await basculer('scalping');

ok(!natives,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));
await fin();
