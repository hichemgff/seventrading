// Les prop firms de PropFirmMatch ajoutées au comparateur (24 octobre 2026, CPF_PFM_NOUVELLES) : leurs données (formules, tailles,
// règles du financé lues par le moteur de Minotor, plateformes, logos), leurs noms reconnus (un nom saisi, une facture, un relevé de
// banque — sans confondre « Blue Guardian » et « Blue Guardian Futures », ni lire « for traders » comme une firme), le comparateur des
// deux modes, le correctif qui les pose dans Firestore (une fois, par le premier admin), le monde (ses 15 îles de futures), le barème
// des commissions d'un relevé Tradovate (les futures seulement), et les listes de choix (l'onboarding, le centre d'ajout).
//   node pfm.mjs [largeur hauteur]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8403,W,H,false);
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
await p.waitForTimeout(600);

// 1. Les données
const D=await p.evaluate(()=>{
  const N=CPF_PFM_NOUVELLES, F=CPF_DEPART.firmes, pb=[], DD=['EOD','TRAIL','BALANCE','STATIC'], PL=CPF_DEPART.plateformes;
  const interdits=/tradingview|forex\s*factory|financial\s*juice/i, affil=/[?&](?:ref|aff|affiliate|via|fpr)=|\/r\/|\bANT\b/;
  const parMarche={futures:0,forex:0,crypto:0};
  N.forEach(id=>{
    const f=F.find(x=>x.id===id);if(!f){pb.push(id+' : absente des données de départ');return}
    const m=cpfMarcheDe(f);parMarche[m]=(parMarche[m]||0)+1;
    if(f.marche&&['forex','crypto'].indexOf(f.marche)<0)pb.push(id+' : marché « '+f.marche+' »');
    if(!(f.pop>0))pb.push(id+' : pas de popularité');
    if(!/^data:image\/png;base64,/.test(f.logo||''))pb.push(id+' : pas de logo');
    if(!/^https:\/\//.test(f.site||''))pb.push(id+' : pas de site');
    if(!/24 octobre 2026/.test(f.source||''))pb.push(id+' : source sans date');
    const ev=f.evals||[], fi=f.finances||[];
    if(!ev.length)pb.push(id+' : aucune formule');
    if(ev.map(e=>e.id).join()!==fi.map(e=>e.id).join())pb.push(id+' : les formules financées ne suivent pas les évaluations');
    ev.forEach((e,i)=>{
      (e.tailles||[]).forEach(t=>{
        const q=id+'/'+e.id+'/'+t.t;
        if(!(t.t>0&&t.prix>0))pb.push(q+' : taille ou prix');
        if(DD.indexOf(t.ddType)<0)pb.push(q+' : type de drawdown « '+t.ddType+' »');
        if(!(t.dd>0))pb.push(q+' : drawdown');
        if(e.type!=='direct'&&!(t.objectif>0))pb.push(q+' : objectif');
        (t.plateformes||[]).forEach(x=>{if(!PL[x])pb.push(q+' : plateforme inconnue « '+x+' »')});
      });
      const ff=fi[i];
      if(ff&&(ff.tailles||[]).map(t=>t.t).join()!==(e.tailles||[]).map(t=>t.t).join())pb.push(id+'/'+e.id+' : tailles du financé ≠ tailles de l’évaluation');
    });
    fi.forEach(pf=>(pf.tailles||[]).forEach(t=>{
      const q=id+'/'+pf.id+'/'+t.t;
      if(!cpfSplitNum(t.split))pb.push(q+' : profit split illisible « '+t.split+' »');
      if(!cpfNewsCat(t.news))pb.push(q+' : annonces illisibles « '+t.news+' »');
      if(DD.indexOf(t.ddType)<0)pb.push(q+' : type de drawdown du financé « '+t.ddType+' »');
    }));
    const js=JSON.stringify(Object.assign({},f,{logo:''}));
    if(interdits.test(js))pb.push(id+' : un nom interdit à l’écran');
    if(affil.test(js))pb.push(id+' : un lien ou un code d’affiliation');
  });
  // les plateformes ajoutées ont leur nom (jamais leur identifiant à l'écran)
  Object.keys(PL).forEach(k=>{if(!PL[k].nom||PL[k].nom===k)pb.push('plateforme « '+k+' » sans nom')});
  return {n:N.length,pb,parMarche,doublons:F.map(f=>f.id).filter((x,i,a)=>a.indexOf(x)!==i)};
});
ok(D.n>=40,'les prop firms de PropFirmMatch qui manquaient : '+D.n+' ajoutées ('+D.parMarche.futures+' de futures, '+D.parMarche.forex+' de forex et de CFD, '+D.parMarche.crypto+' de crypto)');
ok(!D.doublons.length,'aucun identifiant en double'+(D.doublons.length?' : '+D.doublons.join(', '):''));
ok(!D.pb.length,'leurs données : formules, tailles, prix, drawdown, objectif, plateformes connues, règles du financé lisibles, popularité, logo, site, source datée, aucun nom interdit ni lien d’affiliation'+(D.pb.length?' — '+D.pb.slice(0,12).join(' ; ')+(D.pb.length>12?' … ('+D.pb.length+')':''):''));

// 2. Le moteur : chaque formule financée dans un compte financé, chaque évaluation dans un challenge
const M=await p.evaluate(()=>{
  const pb=[], jours=n=>{const d=[];for(let i=0;i<n;i++)d.push({date:'2026-09-'+String(i+1).padStart(2,'0'),pl:0,status:'validated'});return d};
  let nf=0, ne=0;
  CPF_PFM_NOUVELLES.forEach(id=>{
    const f=cpfFirme(id);if(!f)return;
    (f.finances||[]).forEach(pf=>(pf.tailles||[]).forEach(t=>{
      const gain=Math.round(t.t*.06), Dj=jours(10).map(x=>Object.assign({},x,{pl:gain/10}));
      const a={propFirm:f.nom,size:t.t,phase:'funded',state:'active',live:false,cpf:{f:f.id,p:pf.id,t:t.t,type:'fin'},funded:{days:Dj,retraits:[]}};
      try{const C=fundedCycle(a,a.funded);nf++;
        if(!C||!isFinite(C.need)||!isFinite(C.libre))pb.push(id+'/'+pf.id+'/'+t.t+' : cycle incalculable');
        if(C&&C.R&&(C.R.ambigu||[]).length)pb.push(id+'/'+pf.id+'/'+t.t+' : formule ambiguë');
        const B=prBufLire(t.buffer,t.t);if(/buffer|safety|solde\s+min/i.test(t.buffer)&&!(C.B>0)&&!B.inconnu)pb.push(id+'/'+pf.id+'/'+t.t+' : buffer illisible « '+t.buffer+' »');
      }catch(e){pb.push(id+'/'+pf.id+'/'+t.t+' : '+e.message)}
    }));
    (f.evals||[]).forEach(pe=>{if(pe.type==='direct')return;(pe.tailles||[]).forEach(t=>{
      const a={propFirm:f.nom,size:t.t,phase:'challenge',state:'active',cpf:{f:f.id,p:pe.id,t:t.t,type:'eval'},challenge:{days:jours(3),target:t.objectif||0}};
      try{const C=challengeCycle(a,a.challenge);ne++;if(!C||!isFinite(C.eff))pb.push(id+'/'+pe.id+'/'+t.t+' : challenge incalculable')}catch(e){pb.push(id+'/'+pe.id+'/'+t.t+' : '+e.message)}
    })});
  });
  return {pb,nf,ne};
});
ok(!M.pb.length&&M.nf>100&&M.ne>100,'le moteur lit leurs règles : '+M.nf+' tailles financées (buffer, plafond, jours, cohérence, part du gain) et '+M.ne+' challenges'+(M.pb.length?' — '+M.pb.slice(0,10).join(' ; '):''));

// 3. Les noms
const NM=await p.evaluate(()=>{
  const F=cpfDonnees().firmes, pb=[], nk=w=>String(w||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  // « FundedNext » (la firme de CFD) et « Funded Next » (celle des futures) ont la même clé de nom : seul acc.cpf.f les distingue
  const connu=f=>f.id==='fundednext-cfd';
  const dom=f=>f.site?String(f.site).replace(/^https?:\/\/(www\.)?/,'').split('/')[0]:'';
  F.forEach(f=>{
    if(connu(f))return;
    [f.nom,f.nom+' 50K',String(f.nom).toUpperCase()+' $50K ACCOUNT'].forEach(n=>{const r=cpfPfTrouver(n);if(!r||r.id!==f.id)pb.push('« '+n+' » → '+(r?r.id:'rien'))});
    const k=firmKey(f.nom+' 50K'), keys=F.map(x=>firmKey(x.nom)).concat(F.map(x=>firmKey(x.nom+' 50K'))), r=firmRoot(k,keys), fr=firmCpfId(r);
    if(fr&&fr!==f.id)pb.push('firmRoot(« '+f.nom+' 50K ») → '+fr);
    // un nom qui est aussi un mot courant (CPA_VAGUES) : seul (« Propr ») il se lit, en deux mots (« For Traders ») il ne se lit
    // que tel qu'en raison sociale ou par son site
    const vg=CPA_VAGUES[nk(f.nom)], unMot=!/\s/.test(String(f.nom).trim());
    const t1=cpaFirmeTexte('Invoice #4521 — '+f.nom+' — Evaluation 50K — Total $99.00'), at1=vg?(vg===1&&unMot?f.nom:null):f.nom;
    if(t1!==at1)pb.push('facture « '+f.nom+' » → '+t1);
    const d=dom(f);if(d){const t2=cpaFirmeTexte('Receipt from '+d+' — order 778812 — $149.00'), meme=F.filter(x=>dom(x)===d).map(x=>x.nom);if(meme.indexOf(t2)<0)pb.push('reçu de '+d+' → '+t2)}
    if(vg!==2){const t3=cpaFirmeTexte(nk(f.nom).toUpperCase()+' LTD LONDON GB 149,00 USD');if(t3!==f.nom)pb.push('relevé « '+nk(f.nom).toUpperCase()+' » → '+t3)}
  });
  const sans=['Proprietary trading evaluation — Total $99.00','Tools for traders — monthly plan $29','Leveraged ETF purchase $120','Instant funding available on all plans',
    'Spotify Premium $11.99','Amazon Prime $14.99','Uber Eats $23.40','Netflix $15.49','Elite membership $50','Funding rate BTC perpetual','Futures account statement',
    'Orion bank transfer','Atmos energy bill $80','Nordic hotel $210','City parking $12','Think tank donation $50'].map(t=>[t,cpaFirmeTexte(t)]).filter(x=>x[1]);
  return {pb,sans,n:F.length};
});
ok(!NM.pb.length,'chaque nom retrouve sa firme parmi les '+NM.n+' : saisi à la main, « nom 50K », en capitales, rangé (firmRoot), sur une facture, sur le reçu de son site, sur un relevé de banque'+(NM.pb.length?' — '+NM.pb.slice(0,12).join(' ; '):''));
ok(!NM.sans.length,'un texte sans prop firm n’en trouve pas (« proprietary », « for traders », « instant funding », « leveraged »…)'+(NM.sans.length?' — '+NM.sans.map(x=>x[0]+' → '+x[1]).join(' ; '):''));

// 4. Le comparateur des deux modes
await p.evaluate(()=>{jdModeChoisir&&jdModeChoisir('scalping',{sans:1});switchView('comparateur')});await p.waitForTimeout(1200);
const C=await p.evaluate(()=>{
  const sc=cpfOffres('eval','scalping'), sw=cpfOffres('eval','swing'), fs=new Set(sc.map(o=>o.f.id)), fw=new Set(sw.map(o=>o.f.id));
  const manqueSc=CPF_PFM_NOUVELLES.filter(id=>{const f=cpfFirme(id);return (f.evals||[]).some(e=>cpfPourScalping(f,e)&&(e.tailles||[]).some(t=>t.t&&cpfPrix(t)!=null))&&!fs.has(id)});
  const manqueSw=CPF_PFM_NOUVELLES.filter(id=>{const f=cpfFirme(id);return (f.evals||[]).some(e=>cpfPourSwing(f,e)&&(e.tailles||[]).some(t=>t.t&&cpfPrix(t)!=null))&&!fw.has(id)});
  const T=cpfTrier(sc.filter(o=>cpfMarcheDe(o.f)==='futures'),'eval');
  return {manqueSc,manqueSw,premiers:T.slice(0,10).map(o=>o.f.id),ftmoF:T.some(o=>o.f.id==='ftmo-futures'),nSc:fs.size,nSw:fw.size,
    marches:cpfMarchesDe(sc).join()};
});
ok(!C.manqueSc.length&&C.ftmoF,'le comparateur Scalping montre toutes les nouvelles firmes ('+C.nSc+' firmes, marchés '+C.marches+'), FTMO Futures parmi les futures'+(C.manqueSc.length?' — manquent '+C.manqueSc.join(', '):''));
ok(!C.manqueSw.length,'le comparateur Swing montre celles qui gardent la nuit ('+C.nSw+' firmes)'+(C.manqueSw.length?' — manquent '+C.manqueSw.join(', '):''));
ok(C.premiers.indexOf('daytraders')<0,'DayTraders.com hors des dix premières offres de futures : '+C.premiers.join(', '));
await p.screenshot({path:S+'shots/pfm-comparateur-'+W+'.png'});

// 5. Le correctif : les nouvelles firmes posées dans Firestore une fois, par le premier admin (jamais par un membre)
const COR=await p.evaluate(async()=>{
  const db={},cle=a=>a.filter(x=>typeof x==='string').join('/'),ecr=[];
  const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
  const N=CPF_PFM_NOUVELLES;
  CPF_DEPART.firmes.filter(f=>N.indexOf(f.id)<0).forEach(f=>{const c=JSON.parse(JSON.stringify(f));delete c.id;db['firmes/'+f.id]=c});
  const pl={};Object.keys(CPF_DEPART.plateformes).forEach(k=>{if(!N.some(id=>(cpfFirme(id).evals||[]).some(e=>(e.tailles||[]).some(t=>(t.plateformes||[]).indexOf(k)>=0))))pl[k]=JSON.parse(JSON.stringify(CPF_DEPART.plateformes[k]))});
  const avant=CPF_CORRECTIFS.map(c=>c.id).filter(id=>id!=='pfm-2026-10-24');
  db['firmes/_meta']={releve:CPF_DEPART.releve,releveV:CPF_DEPART.releveV,plateformes:pl,correctifs:avant};
  const sv={fbFns:window.fbFns,fbDb:window.fbDb,u:currentUser};
  window.fbDb={};window.fbFns={collection:(_,...a)=>({path:cle(a)}),doc:(_,...a)=>({path:cle(a)}),
    async getDocs(q){const pre=q.path+'/',l=[];Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push([k.slice(pre.length),db[k]])});return {forEach:f=>l.forEach(([id,v])=>f({id,data:()=>JSON.parse(JSON.stringify(v))}))}},
    async setDoc(d,v,o){ecr.push(d.path);db[d.path]=o&&o.merge?Object.assign({},db[d.path]||{},JSON.parse(JSON.stringify(v))):JSON.parse(JSON.stringify(v))},
    async addDoc(c,v){const id='h'+Object.keys(db).length;db[c.path+'/'+id]=JSON.parse(JSON.stringify(v));return {id}}};
  const attendre=()=>new Promise(r=>setTimeout(r,600));
  currentUser={uid:'m1',email:'membre@exemple.fr'};await cpfCharger(true);await attendre();
  const membre=ecr.length;
  currentUser={uid:'a1',email:'hichemgff@gmail.com'};await cpfCharger(true);await attendre();
  const n1=ecr.length;await cpfCharger(true);await attendre();
  const sans=f=>{const c=JSON.parse(JSON.stringify(f));delete c.majLe;delete c.id;return canon(c)};
  const posees=N.filter(id=>db['firmes/'+id]&&db['firmes/'+id].publie), egales=N.filter(id=>db['firmes/'+id]&&sans(db['firmes/'+id])===sans(cpfAdmPropre(CPF_DEPART.firmes.find(x=>x.id===id))));
  const m=db['firmes/_meta'];
  const r={membre,posees:posees.length,egales:egales.length,n:N.length,meta:(m.correctifs||[]).indexOf('pfm-2026-10-24')>=0,
    pl:Object.keys(CPF_DEPART.plateformes).every(k=>m.plateformes&&m.plateformes[k]),une:ecr.length===n1,
    histo:Object.keys(db).filter(k=>k.startsWith('firmesHisto/')).length,src:cpf.src,
    vus:cpfOffres('eval','scalping').filter(o=>N.indexOf(o.f.id)>=0).length>0};
  window.fbFns=sv.fbFns;window.fbDb=sv.fbDb;currentUser=sv.u;cpf.d=null;cpf.src='depart';cpf.meta=null;
  return r;
});
ok(COR.membre===0,'correctif : un membre n’écrit jamais rien');
ok(COR.posees===COR.n&&COR.egales===COR.n&&COR.meta&&COR.pl&&COR.une&&COR.histo===0&&COR.vus,'correctif pfm-2026-10-24 : le premier admin pose les '+COR.n+' firmes telles que dans les données de départ et leurs plateformes, une seule fois, sans toucher aux autres fiches ('+JSON.stringify(COR)+')');

// 6. Le monde : ses 15 îles de futures (les comptes des nouvelles firmes vont à Cnossos)
const MO=await p.evaluate(()=>typeof mdFirmesMonde==='function'?mdFirmesMonde().map(x=>x.id||x.f||x).join():'');
ok(MO.split(',').length===15&&MO.indexOf('ftmo-futures')<0,'le monde garde ses 15 îles : '+MO);

// 7. Le barème des commissions d'un relevé Tradovate : les futures seulement
const B=await p.evaluate(()=>{
  const pb=[];
  CPF_PFM_NOUVELLES.forEach(id=>{const f=cpfFirme(id), b=tvFirme(f.nom);
    if(cpfMarcheDe(f)==='futures'){if((f.commissions||[]).length&&(!b||b.cpf!==id||(b.std==null&&b.micro==null)))pb.push(f.nom+' → '+(b?b.cpf+' '+b.std+'/'+b.micro:'aucun'))}
    else if(b&&b.cpf&&cpfMarcheDe(cpfFirme(b.cpf))!=='futures')pb.push(f.nom+' (forex ou crypto) → un barème');
  });
  return pb;
});
ok(!B.length,'le barème d’un relevé Tradovate : chaque firme de futures a ses commissions, une firme de forex ou de crypto n’en a pas'+(B.length?' — '+B.join(' ; '):''));

// 8. Les listes de choix : l'onboarding (18 puis « Voir les N autres »), le centre d'ajout (15 puis « +N »)
await p.evaluate(()=>{switchView('accueil');obOuvrir({force:true,neuf:true})});await p.waitForTimeout(900);
await p.evaluate(()=>{OB.s.chemin='achat';obAller('firmes',1)});await p.waitForTimeout(900);
const O1=await p.evaluate(()=>{
  const L=obFirmes(), fut=L.filter(f=>cpfMarcheDe(f)==='futures').length;
  return {n:document.querySelectorAll('#ob .ob-firme:not(.autre)').length,plus:(document.querySelector('#ob .ob-firmes-plus')||{}).textContent||'',tout:L.length,
    futDabord:L.slice(0,fut).every(f=>cpfMarcheDe(f)==='futures'),fut,
    pop:L.slice(0,fut).every((f,i,a)=>!i||cpfPop(a[i-1])>=cpfPop(f))};
});
ok(O1.n===18&&O1.plus==='Voir les '+(O1.tout-18)+' autres prop firms','onboarding : 18 prop firms, puis « '+O1.plus+' » ('+O1.tout+' en tout)');
ok(O1.futDabord&&O1.pop,'… les '+O1.fut+' prop firms de futures d’abord (les contrats demandés sont des futures), les plus populaires en tête');
await p.focus('#ob .ob-firmes-plus');await p.keyboard.press('Enter');await p.waitForTimeout(500);
const O2=await p.evaluate(()=>({n:document.querySelectorAll('#ob .ob-firme:not(.autre)').length,f:document.activeElement&&document.activeElement.getAttribute('data-f'),att:'firmes:'+obFirmes()[18].id,plus:!!document.querySelector('#ob .ob-firmes-plus')}));
ok(O2.n===O1.tout&&!O2.plus&&O2.f===O2.att,'… au clavier, toutes les firmes, le focus sur la première montrée ('+O2.f+')');
await p.screenshot({path:S+'shots/pfm-onboarding-'+W+'.png'});
await p.evaluate(()=>{obFermer()});await p.waitForTimeout(500);
await p.evaluate(()=>{switchView('compta-global');cpaOuvrir('rapide','dep')});await p.waitForTimeout(900);
const A1=await p.evaluate(()=>{
  const d=getUserData(), mien=new Set(), F=cpaFirmesMode();
  Object.values(d.accounts||{}).forEach(a=>{if(estDemo(a))return;const f=a.cpf&&a.cpf.f?cpfFirme(a.cpf.f):cpfPfTrouver(a.propFirm);if(f)mien.add(f.id)});
  const vus=[...document.querySelectorAll('#cpa .cpa-firmes:not(.mini) .cpa-fi:not(.cpa-fi-plus)')].map(b=>b.getAttribute('aria-label'));
  const ids=vus.map(n=>(F.find(f=>f.nom===n)||{}).id), k=ids.filter(id=>mien.has(id)).length;
  return {n:vus.length,plus:(document.querySelector('#cpa .cpa-fi-plus')||{}).textContent||'',tout:F.length,mien:mien.size,devant:ids.slice(0,Math.min(k,15)).every(id=>mien.has(id))&&k===Math.min(mien.size,15)};
});
ok(A1.n===15&&A1.plus==='+'+(A1.tout-15),'centre d’ajout : 15 logos, puis « '+A1.plus+' » ('+A1.tout+' firmes)');
ok(A1.mien>0&&A1.devant,'… les prop firms du membre d’abord ('+A1.mien+' firmes de ses comptes)');
await p.click('#cpa .cpa-fi-plus');await p.waitForTimeout(500);
const A2=await p.evaluate(()=>({n:document.querySelectorAll('#cpa .cpa-firmes:not(.mini) .cpa-fi:not(.cpa-fi-plus)').length,f:document.activeElement&&document.activeElement.getAttribute('aria-label'),att:cpaFirmesOrdre(cpaFirmesMode())[15].nom}));
ok(A2.n===A1.tout&&A2.f===A2.att,'… un clic les montre toutes, le focus sur la première montrée ('+A2.f+')');
await p.screenshot({path:S+'shots/pfm-ajout-'+W+'.png'});

ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
