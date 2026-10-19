// Le moment du certificat (outils/coffre/moment.js, la proposition E choisie par l'utilisateur le 19 octobre 2026) :
// un payout signalé sur un compte, un challenge validé, un payout seul et récent du centre d'ajout — la page s'assombrit, le
// vrai certificat arrive (vert, l'or pour le record), Télécharger / Partager / Publier dans la communauté, puis Échap, un
// clic à côté ou × le rangent dans la vitrine du coffre-fort (la pastille, son nombre qui monte). Le focus, le clavier, la
// page derrière inerte, les raccourcis de l'app qui attendent, le mouvement réduit, le téléphone, le mode clair (il reste
// sombre), un compte démo et un import de plusieurs payouts sans moment, base.mjs qui le coupe pour les autres tests.
//   node moment.mjs [1440 900]
import {ouvrir,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const {p,errs,fin}=await ouvrir(8495,W,H,false);
const auj=await p.evaluate(()=>todayISO());
const dec=n=>{const d=new Date(auj+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const natives=[];p.on('dialog',d=>{natives.push(d.type());d.dismiss()});
const prete=async()=>{await p.evaluate(({auj,j1,j2,j3})=>{
  window.saveUserData=async d=>{userDataCache=d};
  const jours=(n,pl)=>Array.from({length:n},(_,i)=>({date:'2026-09-'+String(10+i).padStart(2,'0'),pl:pl,status:pl>0?'positive':'negative'}));
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,setup:{},social:{pseudo:'ThomasNQ'},
    accounts:{
      'APX-01-F':{phase:'funded',state:'active',size:50000,propFirm:'Apex Trader Funding',displayName:'Apex 50K',createdAt:'2026-09-01',
        funded:{target:300,days:jours(8,420),retraits:[{date:'2026-09-20',montant:1000,split:100}]}},
      'TOP-02-C':{phase:'challenge',state:'active',size:50000,propFirm:'Topstep',displayName:'Topstep 50K',createdAt:'2026-09-01',
        challenge:{target:3000,days:jours(6,560)}},
      'DMO-03-C':{phase:'challenge',state:'active',demo:true,size:50000,propFirm:'Apex Trader Funding',displayName:'Apex 50K · démo',createdAt:'2026-09-01',
        challenge:{target:3000,days:jours(6,600)}}},
    accounting:{months:[],expenses:[],payouts:[{id:'p0',date:'2026-09-20',propfirm:'Apex Trader Funding',account:'Apex 50K',amount:4000,comment:''},
      {id:'p1',date:'2026-08-12',propfirm:'Apex Trader Funding',account:'Apex 50K',amount:900,comment:''}]},vault:[]}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  currentPhase='funded';switchView('funded');
},{auj,j1:dec(-1),j2:dec(-2),j3:dec(-3)});await p.waitForTimeout(700)};
await prete();

// 0. Coupé par défaut dans les tests (base.mjs)
const coupe=await p.evaluate(async()=>{const r=await vcMoment('pay','p0');return {r,ov:!!document.getElementById('vcm')}});
ok(coupe.r===false&&!coupe.ov,'coupé par défaut dans les tests (window.JD_MOMENT=false, base.mjs)');
await p.evaluate(()=>{window.JD_MOMENT=true});

// 1. Un payout signalé sur le compte : le moment se lève
const avant=await p.evaluate(()=>a2Donnees(getUserData()).pays.length);
await p.evaluate(()=>{const b=document.querySelector('#view-funded .payout-btn,.payout-btn');if(b)b.focus();signalerPayout('APX-01-F')});
await p.waitForSelector('.cpf-dlg.active [data-k="montant"]');
await p.fill('.cpf-dlg.active [data-k="montant"]','1500');
await p.click('.cpf-dlg.active [data-ok]');
await p.waitForSelector('#vcm.on',{timeout:5000}).catch(()=>{});
await p.waitForSelector('#vcm.pret',{timeout:8000}).catch(()=>{});
await p.waitForTimeout(1900);
const m1=await p.evaluate(()=>{const o=document.getElementById('vcm');if(!o)return null;const r=s=>{const e=o.querySelector(s);return e?e.getBoundingClientRect():null};
  const img=o.querySelector('.vcm-cert img');
  return {role:o.getAttribute('role'),modal:o.getAttribute('aria-modal'),lab:(document.getElementById(o.getAttribute('aria-labelledby'))||{}).textContent,
    focus:document.activeElement===o,img:!!img&&img.naturalWidth===1080&&img.naturalHeight===1350,alt:img&&img.alt,
    btns:[...o.querySelectorAll('.vcm-b')].map(b=>b.textContent),or:[...o.querySelectorAll('.vcm-b.or')].map(b=>b.textContent),
    hint:(o.querySelector('.vcm-h')||{}).textContent,vit:(o.querySelector('.vcm-v-l')||{}).textContent,n0:(o.querySelector('.vcm-n .n0')||{}).textContent,n1:(o.querySelector('.vcm-n .n1')||{}).textContent,
    c:r('.vcm-cert'),a:r('.vcm-a'),t:r('.vcm-t'),h:r('.vcm-h'),
    inerte:[...document.body.children].filter(e=>e!==o&&e.tagName!=='SCRIPT').every(e=>e.inert),
    actif:document.documentElement.classList.contains('vcm-actif'),record:o.classList.contains('or'),
    dans:(()=>{const c=o.querySelector('.vcm-cert').getBoundingClientRect();return c.left>=0&&c.right<=innerWidth&&c.top>=0&&c.bottom<=innerHeight})(),
    titleAttr:o.querySelectorAll('[title]').length}});
ok(!!m1,'un payout signalé : le moment se lève');
if(m1){
  ok(m1.role==='dialog'&&m1.modal==='true'&&/^Payout n°2 sorti sur Apex 50K · ton certificat est prêt$/.test(m1.lab.replace(/\s+/g,' ').trim()),'un dialogue modal, son titre : « '+m1.lab+' »');
  ok(m1.focus,'le focus sur le moment (son titre est lu)');
  ok(m1.img&&/Certificat de payout Apex Trader Funding · \$1,500/.test(m1.alt),'le vrai certificat, 1080 × 1350 — « '+m1.alt+' »');
  ok(m1.btns.join('|')===(m1.btns.length===3?'Télécharger|Partager|Publier dans la communauté':'Télécharger|Publier dans la communauté')&&m1.or.join()==='Publier dans la communauté','les actions : '+m1.btns.join(', ')+' (or : '+m1.or.join()+')');
  ok(m1.hint==='Échap ou un clic à côté pour le ranger','la consigne : « '+m1.hint+' »');
  ok(m1.vit==='Vitrine des payouts'&&+m1.n1===avant+1&&+m1.n0===avant,'la pastille : « '+m1.vit+' » '+m1.n0+' → '+m1.n1);
  ok(m1.t.bottom<=m1.c.top+2&&m1.c.bottom<=m1.a.top+2&&m1.a.bottom<=m1.h.top+2&&m1.dans,'le titre, le certificat, les actions et la consigne l’un sous l’autre, dans l’écran');
  ok(m1.inerte&&m1.actif,'la page derrière inerte, figée');
  ok(!m1.record,'un payout qui n’est pas le record : le certificat vert');
  ok(m1.titleAttr===0,'aucune bulle title');
}
await p.screenshot({path:S+'shots/moment-pay-'+W+'.png'});
// les raccourcis de l'app attendent ; Tab reste dans le moment
await p.keyboard.press('Control+k');await p.waitForTimeout(200);
const pal=await p.evaluate(()=>{const e=document.querySelector('.jdk');return !!(e&&e.classList.contains('on'))});
ok(!pal,'⌘K attend : la palette ne s’ouvre pas par-dessus');
const tabs=[];for(let i=0;i<5;i++){await p.keyboard.press('Tab');tabs.push(await p.evaluate(()=>{const a=document.activeElement;return a&&a.closest('#vcm')?(a.dataset.a||a.className):'DEHORS'}))}
ok(tabs.every(t=>t!=='DEHORS')&&tabs.includes('x'),'Tab reste dans le moment, × compris : '+tabs.join(' → '));
// Télécharger : le PNG du certificat
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),p.evaluate(()=>document.querySelector('#vcm [data-a="dl"]').click())]);
ok(dl&&/^certificat-payout-apex-trader-funding-\d{4}-\d{2}-\d{2}\.png$/.test(dl.suggestedFilename()),'Télécharger : '+(dl?dl.suggestedFilename():'rien'));
ok(await p.evaluate(()=>!!document.getElementById('vcm')&&!document.getElementById('vcm').classList.contains('range')),'après Télécharger, le moment reste');
// un clic sur le certificat ne range rien
const cc=await p.evaluate(()=>{const r=document.querySelector('#vcm .vcm-cert').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
await p.mouse.click(cc[0],cc[1]);await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('vcm').classList.contains('range')),'un clic sur le certificat ne le range pas');
// Échap : il se range dans la vitrine
const dxy0=await p.evaluate(()=>{const v=document.querySelector('#vcm .vcm-v').getBoundingClientRect();return [v.left+v.width/2,v.top+v.height/2]});
await p.keyboard.press('Escape');
await p.waitForTimeout(450);
const r1=await p.evaluate(()=>{const o=document.getElementById('vcm');const c=o.querySelector('.vcm-c').getBoundingClientRect(),v=o.querySelector('.vcm-v');
  return {range:o.classList.contains('range'),v:getComputedStyle(v).opacity,cx:c.left+c.width/2,cy:c.top+c.height/2,w:c.width,vif:o.querySelector('.vcm-vif').textContent}});
ok(r1.range&&+r1.v>0.5,'Échap : le moment se range, la pastille de la vitrine paraît');
ok(/Rangé dans la vitrine des payouts du coffre-fort \(\d+\)/.test(r1.vif),'un lecteur d’écran l’entend : « '+r1.vif+' »');
await p.screenshot({path:S+'shots/moment-range-'+W+'.png'});
await p.waitForTimeout(500);
const r2=await p.evaluate(()=>{const o=document.getElementById('vcm');if(!o)return null;const c=o.querySelector('.vcm-c').getBoundingClientRect();
  return {cx:c.left+c.width/2,cy:c.top+c.height/2,w:c.width,monte:o.classList.contains('monte'),n1:getComputedStyle(o.querySelector('.vcm-n .n1')).opacity}});
ok(r2&&Math.hypot(r2.cx-dxy0[0],r2.cy-dxy0[1])<Math.hypot(r1.cx-dxy0[0],r1.cy-dxy0[1])+1&&r2.w<r1.w,'le certificat vole vers la pastille en rapetissant');
await p.waitForTimeout(500);
const r3=await p.evaluate(()=>{const o=document.getElementById('vcm');return o?{monte:o.classList.contains('monte'),n1:+getComputedStyle(o.querySelector('.vcm-n .n1')).opacity,n0:+getComputedStyle(o.querySelector('.vcm-n .n0')).opacity}:null});
ok(r3&&r3.monte&&r3.n1>0.9&&r3.n0<0.1,'arrivé : le nombre de la vitrine monte');
await p.waitForTimeout(1400);
const f1=await p.evaluate(()=>({ov:!!document.getElementById('vcm'),inerte:[...document.body.children].some(e=>e.inert),actif:document.documentElement.classList.contains('vcm-actif'),
  foc:document.activeElement&&document.activeElement.className}));
ok(!f1.ov&&!f1.inerte&&!f1.actif,'puis tout s’efface : la page rendue, plus rien d’inerte');
const pay2=await p.evaluate(()=>({n:a2Donnees(getUserData()).pays.length,ret:((getUserData().accounts['APX-01-F'].funded||{}).retraits||[]).length}));
ok(pay2.n===avant+1&&pay2.ret===2,'le payout est bien enregistré : '+pay2.n+' dans la vitrine, '+pay2.ret+' retraits sur le compte');

// 2. Le record : le plus gros payout, en or
await p.evaluate(()=>{signalerPayout('APX-01-F')});
await p.waitForSelector('.cpf-dlg.active [data-k="montant"]');
await p.fill('.cpf-dlg.active [data-k="montant"]','6000');await p.click('.cpf-dlg.active [data-ok]');
await p.waitForSelector('#vcm.pret',{timeout:8000}).catch(()=>{});await p.waitForTimeout(1600);
const m2=await p.evaluate(()=>{const o=document.getElementById('vcm');return o?{or:o.classList.contains('or'),t:o.querySelector('.vcm-t').textContent}:null});
ok(m2&&m2.or&&/^Ton plus gros payout, sur Apex 50K · ton certificat est prêt$/.test(m2.t.replace(/\s+/g,' ').trim()),'le record : le certificat d’or — « '+(m2&&m2.t)+' »');
await p.screenshot({path:S+'shots/moment-record-'+W+'.png'});
// un clic à côté le range
await p.mouse.click(30,H-30);await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const o=document.getElementById('vcm');return !o||o.classList.contains('range')}),'un clic à côté le range');
await p.waitForFunction(()=>!document.getElementById('vcm'),null,{timeout:4000}).catch(()=>{});

// 3. Un challenge validé (la confirmation de la production, puis le moment) : « Challenges validés »
const ch0=await p.evaluate(()=>vcChallenges().length);
await p.evaluate(()=>{currentPhase='challenge';switchView('challenge')});await p.waitForTimeout(400);
await p.evaluate(()=>markChallengePassed('TOP-02-C'));
// la confirmation de la production (cpfDialogue), ou la fenêtre de validation à l'essai (en local : ESSAI_DD)
await p.waitForSelector('.cpf-dlg.active [data-ok], #val-overlay.active #val-ok',{timeout:8000});
if(await p.$('.cpf-dlg.active [data-ok]'))await p.click('.cpf-dlg.active [data-ok]');else await p.click('#val-overlay.active #val-ok');
await p.waitForSelector('#vcm.pret',{timeout:8000}).catch(()=>{});await p.waitForTimeout(1600);
const m3=await p.evaluate(()=>{const o=document.getElementById('vcm');return o?{t:o.querySelector('.vcm-t').textContent,vit:o.querySelector('.vcm-v-l').textContent,n0:o.querySelector('.n0').textContent,n1:o.querySelector('.n1').textContent,alt:o.querySelector('.vcm-cert img').alt}:null});
ok(m3&&/^Challenge Topstep 50K validé · ton certificat est prêt$/.test(m3.t.replace(/\s+/g,' ').trim())&&m3.vit==='Challenges validés'&&+m3.n1===ch0+1&&+m3.n0===ch0,'un challenge validé : « '+(m3&&m3.t)+' », '+(m3&&m3.vit)+' '+(m3&&m3.n0)+' → '+(m3&&m3.n1));
ok(m3&&/Certificat du challenge validé Topstep/.test(m3.alt),'son certificat : « '+(m3&&m3.alt)+' »');
await p.screenshot({path:S+'shots/moment-chal-'+W+'.png'});
await p.click('#vcm .vcm-x');await p.waitForFunction(()=>!document.getElementById('vcm'),null,{timeout:4000}).catch(()=>{});
ok(await p.evaluate(()=>!document.getElementById('vcm')),'× le range');

// 4. Publier dans la communauté : le moment s'en va, le compositeur s'ouvre avec le certificat
await p.evaluate(()=>{const A=getUserData().accounts;A['TOP-04-C']={phase:'challenge',state:'active',size:50000,propFirm:'Topstep',displayName:'Topstep 50K #2',createdAt:'2026-09-01',challenge:{target:3000,days:[{date:'2026-09-12',pl:3100,status:'positive'}]}};validerChallenge({nom:'TOP-04-C',live:false,buffer:0,activation:0})});
await p.waitForSelector('#vcm.pret',{timeout:8000}).catch(()=>{});await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('#vcm [data-a="cm"]').click());
await p.waitForTimeout(1800);
const c4=await p.evaluate(()=>({ov:!!document.getElementById('vcm'),vue:typeof currentView!=='undefined'?currentView:'',att:typeof sf!=='undefined'?sf.att:'',img:typeof sf!=='undefined'&&!!sf.certImg}));
ok(!c4.ov&&c4.vue==='commu'&&c4.att==='challenge'&&c4.img,'Publier dans la communauté : la Communauté, le challenge et son certificat joints ('+JSON.stringify(c4)+')');
await p.evaluate(()=>{switchView('funded')});await p.waitForTimeout(400);

// 5. Un compte démo validé : pas de moment
await p.evaluate(()=>{currentPhase='challenge';switchView('challenge')});
await p.evaluate(()=>{try{markChallengePassed('DMO-03-C')}catch(e){}});await p.waitForTimeout(400);
const dmoDlg=await p.$('.jda-ov .jda-b button, .jda-ov button');
if(dmoDlg){const bs=await p.$$('.jda-ov button');for(const b of bs){const t=await b.textContent();if(/Valider|valid/i.test(t)){await b.click();break}}}
await p.waitForTimeout(1200);
ok(await p.evaluate(()=>!document.getElementById('vcm')),'un compte démo validé : pas de certificat ni de moment');

// 6. Le centre d'ajout : un payout récent seul → le moment ; trois d'un historique → rien
const n6=await p.evaluate(()=>a2Donnees(getUserData()).pays.length);
await p.evaluate(j=>{cpaOuvrir('rapide','g','pay');CPA.lot=[];cpaPousser({kind:'pay',date:j,firme:'Apex Trader Funding',compte:'Apex 50K',qte:1,pu:850,garde:true});return cpaEnregistrer()},dec(-1));
await p.waitForSelector('#vcm.pret',{timeout:8000}).catch(()=>{});await p.waitForTimeout(900);
const m6=await p.evaluate(()=>{const o=document.getElementById('vcm');return o?{t:o.querySelector('.vcm-t').textContent,n1:o.querySelector('.n1').textContent}:null});
ok(m6&&/^Payout n°\d+ sorti sur Apex 50K/.test(m6.t)&&+m6.n1===n6+1,'un payout saisi dans le centre d’ajout : le moment — « '+(m6&&m6.t)+' »');
await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.getElementById('vcm'),null,{timeout:4000}).catch(()=>{});
await p.evaluate(()=>{cpaOuvrir('rapide','g','pay');CPA.lot=[];['2026-07-01','2026-07-15','2026-08-01'].forEach(d=>cpaPousser({kind:'pay',date:d,firme:'Apex Trader Funding',compte:'Apex 50K',qte:1,pu:700,garde:true}));return cpaEnregistrer()});
await p.waitForTimeout(1200);
ok(await p.evaluate(()=>!document.getElementById('vcm')),'trois payouts d’un historique : pas de moment');

// 7. Mouvement réduit : un fondu, rien ne tourne ni ne vole
await p.evaluate(()=>document.documentElement.classList.add('v2-calme'));
await p.evaluate(()=>vcMoment('pay','p0'));await p.waitForSelector('#vcm.pret',{timeout:8000}).catch(()=>{});await p.waitForTimeout(500);
const m7=await p.evaluate(()=>{const o=document.getElementById('vcm');const c=o.querySelector('.vcm-cert');const cs=getComputedStyle(c);return {calme:o.classList.contains('calme'),anim:cs.animationName,op:+cs.opacity,tf:cs.transform}});
ok(m7.calme&&m7.anim==='none'&&m7.op>0.95&&(m7.tf==='none'||/matrix\(1, 0, 0, 1, 0, 0\)/.test(m7.tf)),'mouvement réduit : le certificat posé, sans retournement ('+m7.anim+', '+m7.tf+')');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
const m7b=await p.evaluate(()=>{const o=document.getElementById('vcm');if(!o)return {fini:true};const c=o.querySelector('.vcm-c');return {tf:getComputedStyle(c).transform,monte:o.classList.contains('monte')}});
ok(m7b.fini||(m7b.monte&&(m7b.tf==='none'||/matrix\(1, 0, 0, 1, 0, 0\)/.test(m7b.tf))),'mouvement réduit : il se range d’un fondu, sans voler, le nombre monte');
await p.waitForFunction(()=>!document.getElementById('vcm'),null,{timeout:4000}).catch(()=>{});
await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));

// 8. Le mode clair : le moment reste sombre (une image à partager)
await p.evaluate(()=>{if(typeof jdApparence==='function')jdApparence('clair')});await p.waitForTimeout(300);
await p.evaluate(()=>vcMoment('pay','p0'));await p.waitForSelector('#vcm.pret',{timeout:8000}).catch(()=>{});await p.waitForTimeout(1500);
const m8=await p.evaluate(()=>{const o=document.getElementById('vcm');const v=getComputedStyle(o.querySelector('.vcm-voile')).backgroundColor, t=getComputedStyle(o.querySelector('.vcm-t')).color, b=getComputedStyle(o.querySelector('.vcm-b')).color;
  return {clair:document.documentElement.classList.contains('clair'),v,t,b,cs:getComputedStyle(o).colorScheme}});
ok(m8.clair&&/rgba?\(0, 0, 0/.test(m8.v)&&/rgb\(255, 255, 255\)/.test(m8.t)&&m8.cs==='dark','en mode clair, le moment reste sombre (voile '+m8.v+', titre '+m8.t+')');
await p.screenshot({path:S+'shots/moment-clair-'+W+'.png'});
await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.getElementById('vcm'),null,{timeout:4000}).catch(()=>{});
await p.evaluate(()=>{if(typeof jdApparence==='function')jdApparence('sombre')});

// 9. Le téléphone
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);
await p.evaluate(()=>vcMoment('pay','p0'));await p.waitForSelector('#vcm.pret',{timeout:8000}).catch(()=>{});await p.waitForTimeout(1600);
const m9=await p.evaluate(()=>{const o=document.getElementById('vcm');const r=s=>o.querySelector(s).getBoundingClientRect();const c=r('.vcm-cert'),a=r('.vcm-a'),h=r('.vcm-h'),x=r('.vcm-x'),t=r('.vcm-t');
  const bs=[...o.querySelectorAll('.vcm-b,.vcm-x')].map(b=>b.getBoundingClientRect().height);
  return {c,a,h,x,t,dans:[c,a,h,x,t].every(z=>z.left>=0&&z.right<=innerWidth&&z.top>=0&&z.bottom<=innerHeight),
    chev:!(x.right>t.left&&x.left<t.right&&x.bottom>t.top&&x.top<t.bottom),min:Math.min(...bs),sx:document.documentElement.scrollWidth<=innerWidth}});
ok(m9.dans&&m9.chev&&m9.sx,'au téléphone : tout dans l’écran, × ne chevauche pas le titre, rien ne déborde');
await p.screenshot({path:S+'shots/moment-390.png'});
await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.getElementById('vcm'),null,{timeout:4000}).catch(()=>{});

ok(natives.length===0,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
