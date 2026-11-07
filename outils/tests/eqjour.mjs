// Ma stratégie — le guidage du jour (7 novembre 2026 ; demande de l'utilisateur : « il faut que chaque jour, ça guide pas à pas à
// travers les différentes étapes selon la stratégie mise en place, et l'avis du jour explique justement la décision finale »).
// Chaque jour, tant que le plan n'est pas validé, Ma stratégie s'ouvre sur l'accueil de ta préparation (ta stratégie, ses étapes par
// famille, « Me guider ainsi chaque jour ») ; « Commencer » (ou Entrée) mène à ta forme, puis chaque étape de ta stratégie ; au bout,
// l'avis du jour explique la décision (pourquoi ce feu, ce que tu fais) ; « Valider mon plan » ramène à la page. Le plan validé, ou
// le guidage éteint, Ma stratégie s'ouvre sur sa page ; la page montre aussi la décision expliquée dans son avis du jour.
//   node eqjour.mjs [1440 900]   (et 390 844, 360 740)
// Les données et l'heure sont celles d'eqplan.mjs (six comptes, mercredi 14 octobre 2026, 08:40 à Paris, un CPI à 14:30) ; base.mjs
// coupe le guidage du jour (window.JD_GUIDE_JOUR = false) : ce test le rallume.
// Alpha financé, TPT live, trois Tradeday).
import {ouvrir,S,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600,etroit=W<=860,carte=W<=1100;
const CLAIR=process.env.JD_CLAIR==='1',SUF=(CLAIR?'clair_':'')+W;
const {p,errs,fin}=await ouvrir(8533,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const nb=s=>String(s==null?'':s).replace(/[\u00A0\u202F]/g,' ').replace(/\s+/g,' ').trim();
const shot=async(n,o)=>p.screenshot(Object.assign({path:S+'shots/eqjour_'+n+'_'+SUF+'.png'},o||{}));
const pause=ms=>p.waitForTimeout(ms);

// ══════════ Le jeu de données (celui d'equation.mjs, allégé) ══════════
const AUJ='2026-10-14',T0=Date.parse('2026-10-14T06:40:00Z'),EDT=4*3600,J0=iso=>Math.floor(Date.parse(iso+'T00:00:00Z')/1000);
const sNy=(iso,min)=>J0(iso)+min*60+EDT;
const veille=iso=>{const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)};
const q4=v=>Math.round(v*4)/4;
function seance(d,nuit,rth,apres){
  const B=[];let c=nuit(0);
  for(let t=sNy(veille(d),1080);t<sNy(d,1020);t+=300){
    const m=(t-sNy(d,0))/60;if(t>T0/1000)break;
    const c1=m>=570&&m<960?rth((m-570)/5):m<570?nuit((t-sNy(veille(d),1080))/300):apres;
    const a=c;c=c1;B.push([t,q4(a),q4(Math.max(a,c)+.25),q4(Math.min(a,c)-.25),q4(c)]);
  }
  return B;
}
const tri=base=>i=>{const ph=(i+1)%12;return base-40+(ph<=6?ph:12-ph)*80/6};
const rot=d=>seance(d,j=>31000-40+(j%2?1:-1)*.5,tri(31000),31040);
const dir=(d,a,b,f)=>seance(d,j=>a+(j%2?.5:-.5),i=>i<=70?a+(b-a)*(i+1)/71:b+(f-b)*(i-70)/7,f);
const nuit14=seance(AUJ,j=>{const x=j%40;return x<20?31780+x:31820-x},()=>31790,31790);
const m5=[].concat(rot('2026-10-07'),rot('2026-10-08'),rot('2026-10-09'),dir('2026-10-12',31023.5,31423.5,31423.5),dir('2026-10-13',31423.5,31823.5,31790),nuit14);
const jours=[];for(let d=new Date('2026-09-14T12:00:00Z');d<=new Date('2026-10-14T12:00:00Z');d.setUTCDate(d.getUTCDate()+1)){const w=d.getUTCDay();if(w&&w<6)jours.push(d.toISOString().slice(0,10))}
const d1=jours.map(d=>d==='2026-10-07'||d==='2026-10-08'||d==='2026-10-09'?[d,31000,31175,30825,31000]:d==='2026-10-12'?[d,31000,31420,31000,31400]
  :d==='2026-10-13'?[d,31400,31800,31380,31800]:d===AUJ?[d,31800,31810,31780,31795]:[d,31000,31200,30800,31000]);
const avant=jours.filter(d=>d<AUJ);
const syn={t:T0,nq:{sym:'NQ=F',prix:31818,maj:Math.floor(T0/1000)-300,pc:31790,d1,m5},
  vol:{VXN:{p:22,pc:20,d1:avant.map((d,i)=>[d,i>=avant.length-20?20:30])},VIX:{p:15,pc:14.5,d1:avant.map(d=>[d,14])}},
  macro:{CL:{p:80,pc:79.6,pct:.5,d1:avant.slice(-10).map((d,i)=>[d,78+i*.2])},SOX:{p:6000,pc:5929,pct:1.2},TNX:{p:4.1,pc:4.08,pct:.49},IRX:{p:3.9,pc:3.9},DXY:{p:99,pc:98.9,pct:.1},
    asie:{N225:{p:40000,pc:39683,pct:.8,d:AUJ},HSI:{p:25000,pc:24876,pct:.5,d:AUJ},KS11:{p:3000,pc:2991,pct:.3,d:AUJ},TWII:{p:23000,pc:22863,pct:.6,d:AUJ},
      MSCI:{nom:'MSCI AC Far East',p:250,pc:249,pct:.4,maj:Math.floor(T0/1000)-36000}},
    lourds:{NVDA:{p:200,pc:199,pct:.5},AAPL:{p:250,pc:248,pct:.8},MSFT:{p:500,pc:498,pct:.4},AMZN:{p:220,pc:221,pct:-.45},META:{p:700,pc:696,pct:.57},GOOGL:{p:300,pc:298,pct:.67},AVGO:{p:350,pc:347,pct:.86},TSLA:{p:400,pc:398,pct:.5}},
    fed:{bas:3.75,haut:4,date:'2026-10-10'},zq:[{mois:'2026-10',taux:3.88},{mois:'2026-11',taux:3.9},{mois:'2026-12',taux:3.86},{mois:'2027-01',taux:3.8},{mois:'2027-02',taux:3.75},{mois:'2027-03',taux:3.7}]},manque:[]};
const evt=(titre,iso,impact,prevu='',prec='')=>({id:'t'+iso+titre,titre,pays:'USD',ts:Date.parse(iso),impact,prevu,prec});
const agenda={t:T0,evts:[evt('CPI m/m','2026-10-14T12:30:00Z','High','0.3%','0.4%'),evt('Core CPI m/m','2026-10-14T12:30:00Z','High','0.3%','0.3%'),
  evt('Crude Oil Inventories','2026-10-14T14:30:00Z','Medium','-1.2M','2.1M'),evt('PPI m/m','2026-10-15T12:30:00Z','High','0.2%','0.1%')],faibles:[],sem:[{de:'2000-01-01',a:'2100-12-31'}]};
const fil={t:T0,titres:[{id:'f1',t:'Fed\'s Waller: further rate cuts depend on inflation data',d:T0-2*3600e3,l:''}]};
await p.route(/\/api\/(equation|agenda|marche|fil)/,r=>{const u=new URL(r.request().url());
  const b=/equation/.test(u.pathname)?syn:/agenda/.test(u.pathname)?agenda:/fil/.test(u.pathname)?fil:{};
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(b)})});
const DONNEES=avecProfil=>{
  window.saveUserData=async d=>{userDataCache=d};currentUser=null;
  const j=(date,pl)=>({pl,date,notes:'',validated:true,status:'',sessions:[],score:3});
  const tr=Array.from({length:24},(_,i)=>{const m=931+Math.round(i*69/23);return {id:'t'+i,sym:'MNQZ6',qty:i%6===0?3:2,sens:'L',ent:21000,sor:21004,brut:i%4===0?-12:16,
    date:['2026-09-16','2026-09-23','2026-09-30','2026-10-07'][i%4],t0:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+':10',t1:'16:59:00',sec:60}});
  const accounts={
    'MT-ALPHA':{propFirm:'Alpha Futures',displayName:'Alpha Zero 50K',size:50000,phase:'funded',state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[j('2026-10-07',420),j('2026-10-08',-180),j('2026-10-12',310)]},createdAt:'2026-09-20T09:00:00Z'},
    'MT-APEX':{propFirm:'Apex Trader Funding',displayName:'Apex EOD 50K',size:50000,phase:'challenge',state:'active',
      challenge:{target:3000,days:[j('2026-09-16',380),j('2026-09-23',-120),j('2026-09-30',260),j('2026-10-07',150),j('2026-10-05',-300),j('2026-10-06',90)],tv:{trades:tr}},funded:{target:250,days:[]},createdAt:'2026-09-01T09:00:00Z'},
    'MT-TPT':{propFirm:'Take Profit Trader',displayName:'TPT Pro 50K',size:50000,phase:'funded',live:true,state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[j('2026-10-13',-90)]},createdAt:'2026-09-01T09:00:00Z'}
  };
  for(let i=1;i<=3;i++)accounts['TD-'+i]={propFirm:'Tradeday',displayName:'Tradeday 50K #'+i,size:50000,phase:'challenge',state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[]}};
  const d={onboarded:true,setup:{instruments:['NQ']},rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts,rituals:{}};
  if(avecProfil)d.eqProfil={v:1,strat:'minotor',marche:'NQ',contrat:'micro',ampMin:60,heures:{sessions:['ouverture'],perso:[]},arbre:{challenge:1,funded:2,live:3},annonces:'coupe',maj:'2026-10-13T08:00:00Z'};
  userDataCache=ensureRiskShape(ensureAccountingShape(d));
  const R=riskData();R.regles=[{id:'r1',label:'Équation du risque remplie',desc:'',accounts:[],jours:[]}];
  R.comptes['MT-APEX']={horaires:[{de:'15:30',a:'18:00'}],clip:2,parJour:{}};
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
};
await p.evaluate(DONNEES,true);
await p.clock.install({time:T0});
await p.evaluate(()=>switchView('dashboard'));await pause(600);
const ouvrirEq=async()=>{await p.evaluate(()=>ouvrirRituel());await pause(300);await p.clock.runFor(1500);await pause(500)};

const focusF=()=>p.evaluate(()=>(document.activeElement||{getAttribute:()=>null}).getAttribute('data-f'));
// (ouvrirEq a ouvert la page sans le guidage : on referme, on rallume le guidage du jour, on rouvre)
await p.evaluate(()=>fermerRituel());await pause(200);
await p.evaluate(()=>{window.JD_GUIDE_JOUR=true});
await ouvrirEq();
await p.waitForFunction(()=>EQ.src.marche.e==='ok'&&EQ.src.agenda.e==='ok'&&EQ.auto.clipsize&&EQ.auto.amplitude,null,{timeout:8000}).catch(()=>{});
await p.evaluate(()=>eqRendre());await pause(200);

// ══════════ 1. L'accueil de ta préparation ══════════
const a=await p.evaluate(()=>{const m=document.querySelector('#eq .eq-chp.intro');if(!m)return null;return {mode:EQ.mode,intro:EQ.chIntro,h:(m.querySelector('[data-f="ch-h"]')||{}).textContent,
  d:m.querySelector('.eq-ch-d').textContent,fam:[...m.querySelectorAll('.eq-chi-n b')].map(b=>b.textContent).join('|'),et:[...m.querySelectorAll('.eq-chi-f>em')].map(e=>e.textContent).join('|'),
  sw:(m.querySelector('[data-f="chi-sw"]')||{getAttribute:()=>''}).getAttribute('aria-checked'),role:(m.querySelector('[data-f="chi-sw"]')||{getAttribute:()=>''}).getAttribute('role'),
  go:(document.querySelector('#eq [data-f="chi-go"]')||{}).textContent||'',page:(document.querySelector('#eq [data-f="chi-page"]')||{}).textContent||'',guide:!!document.getElementById('eq-guide'),
  n:(document.querySelector('#eq .eq-chn-n')||{}).textContent||'',now:document.querySelectorAll('#eq .eq-chn-s button.now').length,fiche:!!getUserData().rituals['2026-10-14']}});
ok(a&&a.mode==='pas'&&a.intro&&a.h==='On prépare ta séance, étape par étape'&&/^Ta stratégie : Contrarien Minotor\. Minotor a déjà lu le marché, l’agenda et tes comptes \(\d+ lectures prêtes\)\./.test(nb(a.d))&&!a.guide&&!a.fiche,
  'le matin, plan pas encore validé : Ma stratégie s’ouvre sur ta préparation (« '+(a&&a.h)+' » ; '+(a&&nb(a.d).slice(0,90))+'…), rien d’écrit');
ok(a&&a.fam==='Toi|Le marché|Le moment|Tes comptes|À chaque entrée|L’avis du jour'&&a.et==='1 étape|5 étapes|3 étapes|2 étapes|1 étape',
  'les étapes de ta stratégie, par famille, puis l’avis du jour : '+(a&&a.fam)+' ('+(a&&a.et)+')');
ok(a&&a.sw==='true'&&a.role==='switch'&&/Commencer/.test(a.go)&&/Voir la page/.test(a.page)&&a.n==='Ta préparation'&&!a.now,'« Me guider ainsi chaque jour » allumé (un interrupteur), « Commencer », « Voir la page » ; la barre des étapes : « Ta préparation »');
await pause(200);
ok(await focusF()==='ch-h','le focus sur le titre de l’accueil');
await shot('accueil');

// ══════════ 2. Les étapes, une à une (le clavier) ══════════
await p.keyboard.press('Enter');await pause(300);
const e1=await p.evaluate(()=>({intro:EQ.chIntro,pas:EQ.pas,t:(document.querySelector('#eq [data-f="ch-h"]')||{}).textContent,sur:(document.querySelector('#eq .eq-ch-sur')||{}).textContent,n:(document.querySelector('#eq .eq-chn-n')||{}).textContent}));
ok(!e1.intro&&e1.pas===0&&/Comment tu te sens/.test(e1.t)&&/étape 1 sur 12/.test(e1.sur)&&e1.n==='Étape 1 sur 12','Entrée : « Commencer », la première étape (ta forme, étape 1 sur 12)');
await p.keyboard.press('1');await pause(200);
ok(await p.evaluate(()=>eqEtat('forme').niv===2),'la touche 1 : en forme');
const vus=[];for(let i=0;i<12;i++){await p.keyboard.press('ArrowRight');await pause(140);vus.push(await p.evaluate(()=>EQ.pas))}
ok(vus.join(',')==='1,2,3,4,5,6,7,8,9,10,11,12','→ d’une étape à l’autre, jusqu’à l’avis du jour ('+vus.join(',')+')');

// ══════════ 3. L'avis du jour : la décision expliquée ══════════
const fin1=await p.evaluate(()=>{const m=document.querySelector('#eq .eq-chp.fin');if(!m)return null;
  return {sur:(m.querySelector('.eq-ch-sur')||{}).textContent,t:(m.querySelector('[data-f="ch-h"]')||{}).textContent,dit:(m.querySelector('.eq-ch-feu .eq-dit')||{}).textContent||'',ring:!!m.querySelector('.eq-sa'),
    why:[...m.querySelectorAll('.eq-dc-p li')].map(l=>(((l.querySelector('.eq-dc-e')||{}).className||'').replace('eq-dc-e','').trim())+'|'+l.querySelector('.eq-dc-t').textContent),
    h3:[...m.querySelectorAll('.eq-dc h3')].map(h=>h.textContent).join('|'),cartes:m.querySelectorAll('.eq-dc .eq-rp').length,regle:(m.querySelector('.eq-dc-r')||{}).textContent||'',
    bil:!!m.querySelector('.eq-ch-bil'),poser:(document.querySelector('#eq [data-f="ch-poser"]')||{}).textContent||'',nav:(document.querySelector('#eq [data-f="chp-fin"]')||{getAttribute:()=>''}).getAttribute('aria-label')}});
ok(fin1&&/L’avis du jour/.test(fin1.sur)&&fin1.t==='Prudence'&&/divise ta taille par deux/.test(fin1.dit)&&fin1.ring&&fin1.nav==='L’avis du jour : la décision expliquée'&&/Valider mon plan/.test(fin1.poser),
  'au bout : l’avis du jour — le feu (« '+(fin1&&fin1.t)+' »), ce qu’il veut dire, le score, « Valider mon plan »');
const W0=fin1?fin1.why:[];
ok(fin1&&fin1.h3==='Pourquoi ce feu|Ce que tu fais aujourd’hui'&&W0[0]==='e-v|Tu es en forme : ta forme ne limite pas le feu.'&&W0[1]==='e-s|Les 8 points notés font 13 sur 20 : entre 10 et 15, c’est la prudence.',
  'pourquoi ce feu : ta forme, puis le score face aux seuils de ta stratégie (« '+(W0[1]||'').slice(4)+' »)');
const rouges=W0.filter(x=>/^e-r\|/.test(x)),ambres=W0.filter(x=>/^e-a\|/.test(x));
ok(rouges.length===2&&/^e-r\|Retracement : aucun — marché directionnel\.$/.test(rouges[0])&&/^e-r\|Contexte macro : news majeure — 14:30 CPI/.test(rouges[1])&&ambres.length===2&&/^e-a\|Amplitude : limite — seuil 65 → 75 pts\.$/.test(nb(ambres[0])),
  'ce qui pèse contre toi, puis ce qui est à surveiller, chacun avec ce que Minotor a lu ('+rouges.concat(ambres).map(x=>x.slice(4)).join(' ; ')+')');
ok(W0.some(x=>/^e-v\|Pour toi : volatilité, où on se situe, heure et clip size\.$/.test(x))&&W0.some(x=>/^e-h\|Tendance au carnet : haussière — une indication, sans compter\.$/.test(x)),'pour toi en une ligne ; la tendance, une indication');
ok(fin1&&fin1.cartes===4&&/^À chaque entrée : dynamique et matelas, sinon pas d’entrée\.$/.test(nb(fin1.regle))&&!fin1.bil,'ce que tu fais aujourd’hui : les quatre réponses du plan, puis les règles d’entrée de ta stratégie');
await shot('avis');
// Une raison ouvre la fiche de son point ; « ‹ Pas à pas » ramène à l'avis du jour.
await p.click('#eq [data-f="dc-retracement-ch"]');await pause(250);
const vr=await p.evaluate(()=>({v:EQ.voir,r:(document.querySelector('#eq [data-f="vf-x"]')||{}).textContent||''}));
await p.click('#eq [data-f="vf-x"]');await pause(250);
ok(vr.v==='retracement'&&/Pas à pas/.test(vr.r)&&await p.evaluate(()=>EQ.mode==='pas'&&!!document.querySelector('#eq .eq-chp.fin')),'une raison ouvre la fiche de son point ; « ‹ Pas à pas » ramène à l’avis du jour');
// Rien qui déborde ni de natif ; au doigt, 40 px.
const deb=await p.evaluate(()=>{const m=document.getElementById('eq');const out=[];document.querySelectorAll('#eq .eq-dc *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;
  const b=e.closest('.eq-dc-b');const q=b.getBoundingClientRect();if(r.right>q.right+1||r.left<q.left-1)out.push(e.className||e.tagName)});if(m.scrollWidth>m.clientWidth+1)out.push('défilement horizontal');return [...new Set(out)].slice(0,5)});
ok(!deb.length,'rien ne déborde de la décision'+(deb.length?' : '+deb.join(', '):''));
if(mobile){const pt=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-dc button,#eq .eq-chp-pied button')].filter(b=>b.getClientRects().length).map(b=>({c:b.getAttribute('data-f')||b.className,h:Math.round(b.getBoundingClientRect().height)})).filter(x=>x.h<40));
  ok(!pt.length,'au doigt, chaque commande de l’avis du jour fait 40 px'+(pt.length?' : '+pt.map(x=>x.c+' '+x.h).join(' | '):''))}

// ══════════ 4. Valider mon plan : la page ══════════
await p.click('#eq [data-f="ch-poser"]');await pause(400);
const v=await p.evaluate(()=>({mode:EQ.mode,posee:!!EQ.f.posee,etat:!!document.querySelector('#eq-fin .eq-posee'),
  av:[...document.querySelectorAll('#eq-avis-s .eq-dc-p li')].length,d:[...document.querySelectorAll('#eq-avis-s .eq-dc-d li')].map(l=>l.textContent)}));
ok(v.mode==='tab'&&v.posee&&v.etat,'« Valider mon plan » : le plan validé, la page');
ok(v.av===W0.length&&/^Demi-taille : 1 micro au plus par trade, compte par compte\.$/.test(nb(v.d[0]))&&/^Quand entrer : T2 sur tes challenges, T3 sur ton financé et T4 sur ton live — plus tard, plus sûr\.$/.test(nb(v.d[1]))
  &&/^Le mouvement à attendre : au moins 65 pts \(jusqu’à 75 pts selon le compte\) avant d’entrer\.$/.test(nb(v.d[2]))&&v.d.some(x=>/^CPI et Core CPI à 14:30 : à plat 14:25 → 14:45\.$/.test(nb(x)))&&/^À chaque entrée : dynamique et matelas, sinon pas d’entrée\.$/.test(nb(v.d[v.d.length-1])),
  'l’avis du jour de la page explique la même décision : '+v.d.map(nb).join(' / '));
// Validé, Ma stratégie s'ouvre sur sa page.
await p.evaluate(()=>fermerRituel());await pause(200);await ouvrirEq();
ok(await p.evaluate(()=>EQ.mode==='tab'&&!EQ.chIntro&&!!document.querySelector('#eq .eq-main')),'le plan validé : Ma stratégie s’ouvre sur sa page');

// ══════════ 5. « Me guider ainsi chaque jour », éteint puis rallumé ══════════
await p.evaluate(()=>fermerRituel());await pause(200);
await p.evaluate(()=>{const d=getUserData();delete d.rituals['2026-10-14'];['MT-APEX','MT-ALPHA','MT-TPT','TD-1','TD-2','TD-3'].forEach(n=>{const a=d.accounts[n],pd=a[a.phase];if(pd&&pd.days)pd.days=pd.days.filter(x=>x.date!=='2026-10-14'||!x.risk)})});
await ouvrirEq();
ok(await p.evaluate(()=>EQ.mode==='pas'&&EQ.chIntro),'un nouveau jour sans plan : de nouveau ta préparation');
await p.click('#eq [data-f="chi-sw"]');await pause(250);
const sw=await p.evaluate(()=>({g:getUserData().eqProfil.guidage,a:document.querySelector('#eq [data-f="chi-sw"]').getAttribute('aria-checked'),t:document.getElementById('eq-toast').textContent}));
ok(sw.g===false&&sw.a==='false'&&/s’ouvrira sur ta page/.test(sw.t),'l’interrupteur éteint : eqProfil.guidage = false (« '+sw.t+' »)');
await p.evaluate(()=>fermerRituel());await pause(200);await ouvrirEq();
ok(await p.evaluate(()=>EQ.mode==='tab'&&!EQ.chIntro),'guidage éteint : Ma stratégie s’ouvre sur sa page, le pas à pas reste à un clic');
await p.click('#eq [data-f="vos-chemin"]');await pause(250);
ok(await p.evaluate(()=>EQ.mode==='pas'&&!EQ.chIntro),'« Me guider point par point » ouvre le pas à pas');
await p.evaluate(()=>{const d=getUserData();d.eqProfil.guidage=true;fermerRituel()});await pause(200);await ouvrirEq();
ok(await p.evaluate(()=>EQ.mode==='pas'&&EQ.chIntro),'rallumé : ta préparation revient');
// « Voir la page » depuis l'accueil.
await p.click('#eq [data-f="chi-page"]');await pause(250);
ok(await p.evaluate(()=>EQ.mode==='tab'&&!EQ.chIntro&&!document.getElementById('eq-guide')),'« Voir la page » : la page, sans l’explication');
await p.evaluate(()=>fermerRituel());

ok(!natives.length,'aucune boîte native'+(natives.length?' : '+natives.join(' | '):''));
ok(await p.evaluate(()=>!document.querySelectorAll('#eq [title]').length&&!document.querySelectorAll('#eq select').length),'ni title, ni menu natif');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
