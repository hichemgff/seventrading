// La comptabilité refaite : bilan, tuiles, prop firms, journal (onglets, filtre, recherche, ajout, CSV), mois par mois ;
// puis la page réorganisée (16 octobre 2026) : « Mois par mois » devenu une vue de la page (plus d'entrée de menu), le
// panneau des dépenses passées (déposer une capture de son historique), le journal vide qui dit quoi faire.
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const S=new URL('.',import.meta.url).pathname;
const {p,errs,fin}=await ouvrir(8431,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK  ':'KO  ')+' '+m);
await empireGros(p);
await p.evaluate(()=>switchView('compta-global'));await p.waitForTimeout(1500);
const g=await p.evaluate(()=>{
  const a=getUserData().accounting;
  const pay=a.payouts.reduce((s,r)=>s+(+r.amount||0),0), dep=a.expenses.reduce((s,r)=>s+(+r.price||0),0);
  return {net:document.querySelector('#cp-g .cp-net').textContent,attendu:Math.round(pay-dep),
    firmes:document.querySelectorAll('#cp-g .cp-f').length,lignes:document.querySelectorAll('#tbl-expenses tbody tr[data-id]').length,
    total:a.expenses.length,mois:document.querySelectorAll('#tbl-expenses tr.cp-ml').length,
    premier:document.querySelector('#tbl-expenses tbody tr[data-id] input[type=date]').value,
    max:a.expenses.map(r=>r.date).sort().pop(),graphe:!!document.querySelector('#g-chart svg')};
});
ok(g.net.replace(/[^0-9]/g,'')===String(Math.abs(g.attendu)),'bilan net '+g.net+' = '+g.attendu);
ok(g.firmes>0,'cartes de prop firm : '+g.firmes);
ok(g.lignes===Math.min(25,g.total)&&g.mois>0,'journal : '+g.lignes+' lignes sur '+g.total+', '+g.mois+' mois');
ok(g.premier===g.max,'le journal commence par la plus récente ('+g.premier+')');
ok(g.graphe,'graphique des flux');
await p.screenshot({path:S+'shots/compta_g_'+W+'.png',fullPage:true});
// La vue : Vue d'ensemble · Mois par mois dans la page, plus d'entrée « Mois par mois » dans le menu
const v=await p.evaluate(()=>({titre:document.querySelector('#cp-g .cp-titre').textContent,
  vue:[...document.querySelectorAll('#cp-g .cp-vue [role=radio]')].map(b=>b.textContent+':'+b.getAttribute('aria-checked')).join('|'),
  menu:!!document.querySelector('.nav-item[data-view="compta-mensuel"]'),actif:[...document.querySelectorAll('.nav-item.active')].map(n=>n.dataset.view).join(',')}));
ok(v.titre==='Comptabilité'&&v.vue==='Vue d’ensemble:true|Mois par mois:false'&&!v.menu&&v.actif==='compta-global','la vue dans la page, le menu sans « Mois par mois » : '+JSON.stringify(v));
// Le panneau des dépenses passées, en plus court (des comptes n'ont pas leur ligne d'achat)
const pa=await p.evaluate(()=>{const s=document.querySelector('#cp-g .cp-passe');return s&&{complet:s.classList.contains('complet'),titre:s.querySelector('h2').textContent,
  depot:!!s.querySelector('label.cp-depot input[type=file]'),tuiles:[...s.querySelectorAll('.cp-pa-t b')].map(b=>b.textContent),n:(s.querySelector('.cp-pa-t em')||{}).textContent,
  sans:cpaComptesSansAchat().length,x:!!s.querySelector('.cp-pa-x'),avant:s.compareDocumentPosition(document.querySelector('#cp-g .cp-hero'))&Node.DOCUMENT_POSITION_FOLLOWING}});
ok(pa&&!pa.complet&&/dépenses passées/.test(pa.titre)&&pa.depot&&pa.x&&pa.avant,'le panneau des dépenses passées, avant le bilan : '+(pa&&pa.titre));
ok(pa&&pa.tuiles.join('|')==='Depuis tes comptes Minotor|Colle un tableau|Une par une'&&pa.n===String(pa.sans),'ses trois autres façons ('+(pa&&pa.sans)+' comptes sans ligne d’achat)');
const ordre=await p.evaluate(()=>[...document.getElementById('cp-g').children].map(e=>e.classList.contains('cp-hero')?'bilan':e.classList.contains('cp-journal')?'journal':e.classList.contains('cp-sec')?'firmes':e.classList.contains('cp-graphe')?'graphe':'').filter(Boolean).join(' → '));
ok(ordre==='bilan → journal → firmes → graphe','l’ordre : '+ordre);
// Filtre par firme
const f=await p.evaluate(()=>{
  document.querySelector('#cp-g .cp-f').click();
  const k=CP.g.firme;
  const vus=[...document.querySelectorAll('#tbl-expenses tbody tr[data-id]')].map(tr=>firmKey(tr.querySelector('td:nth-child(2) input').value));
  return {k,tous:vus.length>0&&vus.every(x=>x===k),puce:!!document.querySelector('#cp-j-g .cp-puce'),on:document.querySelectorAll('#cp-g .cp-f.on').length};
});
ok(f.tous&&f.puce&&f.on===1,'un clic sur une firme filtre le journal ('+f.k+')');
await p.evaluate(()=>cpFirme('g',''));
// Recherche
await p.fill('#cp-j-g .cp-q input','APE-1');await p.waitForTimeout(400);
const q=await p.evaluate(()=>[...document.querySelectorAll('#tbl-expenses tbody tr[data-id]')].map(tr=>tr.querySelector('td:nth-child(3) input').value));
ok(q.length>0&&q.every(v=>v.includes('APE-1')),'recherche : '+q.length+' lignes');
const foc=await p.evaluate(()=>document.activeElement&&document.activeElement.closest('.cp-q')!=null);
ok(foc,'la recherche garde le focus');
await p.fill('#cp-j-g .cp-q input','');await p.waitForTimeout(300);
// Onglet payouts + afficher plus
await p.evaluate(()=>cpOnglet('g','pay'));
const pp=await p.evaluate(()=>({n:document.querySelectorAll('#tbl-payouts tbody tr[data-id]').length,t:getUserData().accounting.payouts.length,frais:document.querySelectorAll('#tbl-payouts th').length}));
ok(pp.n===Math.min(25,pp.t)&&pp.frais===8,'onglet payouts (colonne Profit split comprise) : '+pp.n+' / '+pp.t);
await p.evaluate(()=>cpPlus('g',0));
ok(await p.evaluate(()=>document.querySelectorAll('#tbl-payouts tbody tr[data-id]').length)===pp.t,'tout afficher');
// Ajout d'une dépense : en tête, focus
const n0=await p.evaluate(()=>getUserData().accounting.expenses.length);
await p.evaluate(()=>cpOnglet('g','dep'));await p.click('#cp-j-g [data-slot=ajout]');await p.waitForTimeout(500);
const aj=await p.evaluate(()=>{const tr=document.querySelector('#tbl-expenses tbody tr[data-id]');return {n:getUserData().accounting.expenses.length,ong:CP.g.ong,neuf:tr&&tr.classList.contains('cp-neuf'),focus:document.activeElement&&tr&&tr.contains(document.activeElement)}});
ok(aj.n===n0+1&&aj.ong==='dep'&&aj.neuf&&aj.focus,'+ Ligne : ligne en tête, prête à saisir');
// Période
await p.evaluate(()=>cpPeriode('2025'));
const per=await p.evaluate(()=>[...document.querySelectorAll('#tbl-expenses tbody tr[data-id] input[type=date]')].every(i=>i.value.startsWith('2025')));
ok(per,'période 2025 : seulement 2025');
await p.evaluate(()=>cpPeriode('tout'));
// CSV
const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>cpCsv('g'))]);
ok(/minotor-depenses-tout\.csv/.test(dl.suggestedFilename()),'export CSV : '+dl.suggestedFilename());
// Masquer le panneau : il ne revient pas tant qu'aucun compte de plus ne manque
await p.evaluate(()=>window.scrollTo(0,0));await p.click('#cp-g .cp-pa-x');await p.waitForTimeout(300);
const px=await p.evaluate(()=>({pan:!!document.querySelector('#cp-g .cp-passe'),n:CP.passeN,sans:cpaComptesSansAchat().length,garde:JSON.parse(localStorage.getItem('jd-cpta')||'{}').passeN}));
await p.evaluate(()=>renderGlobal());
ok(!px.pan&&px.n===px.sans&&px.garde===px.sans&&!(await p.evaluate(()=>!!document.querySelector('#cp-g .cp-passe'))),'× range le panneau, et il ne revient pas au rendu suivant');
// Mois par mois : la même page, l'autre vue (la barre sous le titre)
await p.evaluate(()=>{selectMonth('2026-05')});
await p.click('#cp-g .cp-vue [role=radio]:nth-child(2)');await p.waitForTimeout(1200);
const m=await p.evaluate(()=>({vue:currentView,titre:document.querySelector('#cp-m .cp-titre').textContent,mois:document.querySelector('#cp-m .cp-mois-l').textContent,rail:document.querySelectorAll('#cp-m .cp-mo').length,on:document.querySelector('#cp-m .cp-mo.on .cp-mo-l').textContent,
  graphe:!!document.querySelector('#m-chart svg'),lignes:document.querySelectorAll('#tbl-m-expenses tbody tr[data-id]').length,
  coche:document.querySelector('#cp-m .cp-vue [aria-checked=true]').textContent,actif:[...document.querySelectorAll('.nav-item.active')].map(n=>n.dataset.view).join(','),passe:!!document.querySelector('#cp-m .cp-passe')}));
ok(m.vue==='compta-mensuel'&&m.titre==='Comptabilité'&&m.mois==='Mai 2026'&&m.rail>3&&m.on==='mai'&&m.graphe&&m.coche==='Mois par mois','mois : '+JSON.stringify(m));
ok(m.actif==='compta-global'&&!m.passe,'le menu reste sur « Comptabilité », pas de panneau des dépenses passées dans un mois');
// Au clavier : ← revient à la vue d'ensemble, → au mois, le focus suit
await p.focus('#cp-m .cp-vue [aria-checked=true]');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(700);
const k1=await p.evaluate(()=>({vue:currentView,f:document.activeElement&&document.activeElement.closest('#cp-g .cp-vue')?document.activeElement.textContent:''}));
await p.keyboard.press('ArrowRight');await p.waitForTimeout(700);
const k2=await p.evaluate(()=>({vue:currentView,f:document.activeElement&&document.activeElement.closest('#cp-m .cp-vue')?document.activeElement.textContent:''}));
ok(k1.vue==='compta-global'&&k1.f==='Vue d’ensemble'&&k2.vue==='compta-mensuel'&&k2.f==='Mois par mois','au clavier : ← et → passent d’une vue à l’autre, le focus suit');
await p.screenshot({path:S+'shots/compta_m_'+W+'.png',fullPage:true});
await p.evaluate(()=>cpMois(-1));
ok(await p.evaluate(()=>currentMonth)==='2026-04','mois précédent');
const larg=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
ok(larg,'rien ne déborde en largeur');

// Une comptabilité vide (un compte neuf qui arrive avec ses comptes) : le panneau entier, et le journal qui dit quoi faire
await p.evaluate(()=>{localStorage.removeItem('jd-cpta');CP.passeN=null;CP.g.q='';CP.g.firme='';CP.g.ong='dep';
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,accounting:{months:[],expenses:[],payouts:[]},vault:[],
  accounts:{'APX-01-C':{propFirm:'Apex Trader Funding',size:50000,phase:'challenge',state:'active',createdAt:'2026-09-02',challenge:{target:3000,days:[]},funded:{target:250,days:[]}},
            'TOP-01-C':{propFirm:'Topstep',size:50000,phase:'challenge',state:'blown',createdAt:'2026-08-20',blownAt:'2026-09-01',challenge:{target:3000,days:[]},funded:{target:250,days:[]}}}}));
  switchView('compta-global')});await p.waitForTimeout(900);
const vi=await p.evaluate(()=>{const s=document.querySelector('#cp-g .cp-passe');const j=document.querySelector('#cp-j-g .cp-j-vide');const t=document.getElementById('tbl-expenses');
  return {complet:s&&s.classList.contains('complet'),titre:s&&s.querySelector('h2').textContent,etapes:s?s.querySelectorAll('.cp-pa-c li').length:0,x:!!(s&&s.querySelector('.cp-pa-x')),n:s&&(s.querySelector('.cp-pa-t em')||{}).textContent,
    vide:j&&j.querySelector('b').textContent,boutons:j?[...j.querySelectorAll('button')].map(b=>b.textContent).join('|'):'',tbl:!!t,cache:t&&!t.offsetParent,th:t?t.querySelectorAll('th').length:0}});
ok(vi.complet&&vi.titre==='Ajoute tes dépenses passées'&&vi.etapes===3&&!vi.x&&vi.n==='2','compta vide : le panneau entier, ses trois étapes, « 2 » comptes à reprendre');
ok(vi.vide==='Aucune dépense sur cette période'&&vi.boutons==='Dépense|Importer une capture'&&vi.tbl&&vi.cache&&vi.th>3,'le journal vide : '+vi.vide+' · '+vi.boutons+' (le tableau caché garde ses en-têtes)');
const jv=await p.evaluate(()=>{const r=document.querySelector('#cp-j-g .cp-j-vide').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.width>200});
ok(jv,'le message du journal vide tient dans l’écran');
await p.click('#cp-j-g .cp-j-vide button:first-child');await p.waitForSelector('#cpa.on');
ok(await p.evaluate(()=>CPA.ong==='rapide'&&CPA.mode==='dep'),'« + Dépense » du journal vide ouvre la saisie rapide');
await p.evaluate(()=>cpaFermer(true));await p.waitForTimeout(300);
await p.evaluate(()=>cpOnglet('g','pay'));
const vp=await p.evaluate(()=>{const j=document.querySelector('#cp-j-g .cp-j-vide');return j&&j.querySelector('b').textContent+' · '+[...j.querySelectorAll('button')].map(b=>b.textContent).join('|')});
ok(vp==='Aucun payout sur cette période · Payout|Importer','l’onglet payouts vide : '+vp);
await p.evaluate(()=>cpOnglet('g','dep'));
await p.fill('#cp-j-g .cp-q input','zzz');await p.waitForTimeout(400);
const vq=await p.evaluate(()=>{const j=document.querySelector('#cp-j-g .cp-j-vide');return j&&j.querySelector('b').textContent+' · '+[...j.querySelectorAll('button')].map(b=>b.textContent).join('|')});
await p.click('#cp-j-g .cp-j-vide button');await p.waitForTimeout(400);
const vq2=await p.evaluate(()=>({q:document.querySelector('#cp-j-g .cp-q input').value,f:!!(document.activeElement&&document.activeElement.closest('#cp-j-g .cp-q')),m:document.querySelector('#cp-j-g .cp-j-vide b').textContent}));
ok(vq==='Aucune ligne ne correspond · Effacer la recherche'&&vq2.q===''&&vq2.f&&vq2.m==='Aucune dépense sur cette période','une recherche sans résultat se défait d’un clic, le focus revient au champ');
// Déposer une capture (ici le texte d'un historique) sur le panneau : le centre d'ajout s'ouvre et lit chaque achat
await p.evaluate(()=>window.scrollTo(0,0));
await p.setInputFiles('#cp-g .cp-depot input',{name:'historique.txt',mimeType:'text/plain',buffer:Buffer.from('Apex Trader Funding\nOrder history\nOct 3, 2026   50K Evaluation   $167.00   Paid\nSep 28, 2026   100K Evaluation   $207.00   Paid\nSep 21, 2026   Reset 50K   $80.00   Paid\nSep 12, 2026   50K Evaluation   $167.00   Refunded\n')});
await p.waitForSelector('#cpa.on');await p.waitForFunction(()=>CPA.lus.some(l=>l.nom==='historique.txt')&&!CPA.lot.some(g=>g.lecture),null,{timeout:20000}).catch(()=>{});
const dp=await p.evaluate(()=>({ong:CPA.ong,l:CPA.lot.map(g=>g.date+' '+g.pu+' '+g.firme+' '+g.type),lus:(CPA.lus.find(l=>l.nom==='historique.txt')||{}).txt}));
ok(dp.ong==='factures'&&dp.l.length===3&&dp.l.every(x=>/Apex/.test(x))&&/^2026-10-03 167 /.test(dp.l[0])&&/reset/.test(dp.l[2]),'déposé sur le panneau : le centre d’ajout lit 3 achats (le remboursé écarté) '+JSON.stringify(dp));
await p.screenshot({path:S+'shots/compta_cpa_depot_'+W+'.png'});
await p.evaluate(()=>{CPA.lot=[];cpaFermer(true)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/compta_vide_'+W+'.png',fullPage:true});
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'compta vide : rien ne déborde en largeur');
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
