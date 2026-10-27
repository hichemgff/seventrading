// La comptabilité : trois vues (Vue d'ensemble · Mois par mois · Journal ; choix de l'utilisateur, 16 octobre 2026 : « A, J1 et
// le bilan »). La vue d'ensemble : le bilan, tes prop firms et tes dernières opérations côte à côte, le graphique. Le journal
// façon Wallet : une ligne par opération (le logo, ce que c'est, le compte et la date, le statut, le montant), les mois et leur
// total, un lot en une ligne « ×N » ; un clic ouvre la feuille « Modifier » (dans la colonne de droite sur un grand écran, par-
// dessus la page ailleurs) : tous les champs, le statut, supprimer, tout ce qu'on pouvait faire dans le tableau d'autrefois.
// Puis le panneau des dépenses passées, la compta vide qui dit quoi faire.
import fs from 'fs';
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const S=new URL('.',import.meta.url).pathname;
const {p,errs,fin}=await ouvrir(8431,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK  ':'KO  ')+' '+m);
const tel=W<700;
await empireGros(p);
await p.evaluate(()=>switchView('compta-global'));await p.waitForTimeout(1500);

// ── La vue d'ensemble ──
const g=await p.evaluate(()=>{
  const a=getUserData().accounting;
  const pay=a.payouts.reduce((s,r)=>s+(+r.amount||0),0), dep=a.expenses.reduce((s,r)=>s+(+r.price||0),0);
  const ops=[...document.querySelectorAll('#cp-g .cp-ops .cpj-r')];
  const f=document.querySelector('#cp-g .cp-duo-f'), o=document.querySelector('#cp-g .cp-duo-o');
  return {net:document.querySelector('#cp-g .cp-net').textContent,attendu:Math.round(pay-dep),
    firmes:document.querySelectorAll('#cp-g .cp-f').length,nFirmes:new Set(a.expenses.concat(a.payouts).map(r=>firmKey(r.propfirm))).size,
    tout:(document.querySelector('#cp-g .cp-f-tout')||{}).textContent||'',
    ops:ops.length,premier:ops[0]&&ops[0].querySelector('.cpj-t small').textContent,
    max:a.expenses.concat(a.payouts).map(r=>r.date).sort().pop(),
    lien:(document.querySelector('#cp-g .cp-ops .cp-lien')||{}).textContent||'',
    cote:f&&o?(o.getBoundingClientRect().left>f.getBoundingClientRect().right-1):false,
    dessous:f&&o?(o.getBoundingClientRect().top>=f.getBoundingClientRect().bottom-1||o.getBoundingClientRect().bottom<=f.getBoundingClientRect().top+1):false,
    tbl:!!document.querySelector('#cp-g table.cp-tbl,#tbl-expenses'),graphe:!!document.querySelector('#g-chart svg'),h:document.documentElement.scrollHeight};
});
ok(g.net.replace(/[^0-9]/g,'')===String(Math.abs(g.attendu)),'bilan net '+g.net+' = '+g.attendu);
ok(tel?g.firmes===g.nFirmes:(g.firmes===Math.min(4,g.nFirmes)&&(g.nFirmes<=4||/^Voir les \d+ autres$/.test(g.tout))),'par prop firm : '+g.firmes+' cartes sur '+g.nFirmes+(tel?' (elles défilent en largeur)':' puis « '+g.tout+' »'));
const dm=new Date(g.max+'T00:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
ok(g.ops===6&&g.premier&&g.premier.includes(dm)&&/Tout le journal/.test(g.lien),'dernières opérations : 6 lignes, la plus récente d’abord ('+g.premier+'), « Tout le journal »');
ok(tel?g.dessous:g.cote,tel?'au téléphone, les dernières opérations passent avant les firmes':'tes prop firms à gauche, tes dernières opérations à droite');
ok(!g.tbl&&g.graphe,'plus de tableau à champs encadrés ; le graphique des flux');
if(!tel)ok(g.h<2700,'la vue d’ensemble tient en '+g.h+' px (le journal entier n’y est plus)');
await p.screenshot({path:S+'shots/compta_g_'+W+'.png',fullPage:true});
// La vue : Vue d'ensemble · Mois par mois · Journal, dans la page ; plus d'entrée « Mois par mois » dans le menu
const v=await p.evaluate(()=>({titre:document.querySelector('#cp-g .cp-titre').textContent,
  vue:[...document.querySelectorAll('#cp-g .cp-vue [role=radio]')].map(b=>(b.getAttribute('aria-label')||b.textContent)+':'+b.getAttribute('aria-checked')).join('|'),
  menu:!!document.querySelector('.nav-item[data-view="compta-mensuel"]'),actif:[...document.querySelectorAll('.nav-item.active')].map(n=>n.dataset.view).join(',')}));
ok(v.titre==='Comptabilité'&&v.vue==='Vue d’ensemble:true|Mois par mois:false|Journal:false'&&!v.menu&&v.actif==='compta-global','trois vues dans la page, le menu sans « Mois par mois » : '+JSON.stringify(v));
// Le panneau des dépenses passées, en plus court (des comptes n'ont pas leur ligne d'achat)
const pa=await p.evaluate(()=>{const s=document.querySelector('#cp-g .cp-passe');return s&&{complet:s.classList.contains('complet'),titre:s.querySelector('h2').textContent,
  depot:!!s.querySelector('label.cp-depot input[type=file]'),tuiles:[...s.querySelectorAll('.cp-pa-t b')].map(b=>b.textContent),n:(s.querySelector('.cp-pa-t em')||{}).textContent,
  sans:cpaComptesSansAchat().length,x:!!s.querySelector('.cp-pa-x'),avant:s.compareDocumentPosition(document.querySelector('#cp-g .cp-hero'))&Node.DOCUMENT_POSITION_FOLLOWING}});
ok(pa&&!pa.complet&&/dépenses passées/.test(pa.titre)&&pa.depot&&pa.x&&pa.avant,'le panneau des dépenses passées, avant le bilan : '+(pa&&pa.titre));
ok(pa&&pa.tuiles.join('|')==='Depuis tes comptes Minotor|Colle un tableau|Une par une'&&pa.n===String(pa.sans),'ses trois autres façons ('+(pa&&pa.sans)+' comptes sans ligne d’achat)');
const ordre=await p.evaluate(()=>[...document.getElementById('cp-g').children].map(e=>e.classList.contains('cp-hero')?'bilan':e.classList.contains('cp-duo')?'firmes et opérations':e.classList.contains('cp-graphe')?'graphe':'').filter(Boolean).join(' → '));
ok(ordre==='bilan → firmes et opérations → graphe','l’ordre : '+ordre);
// Une ligne des dernières opérations : sa feuille, par-dessus la page ; Échap la ferme, le focus revient à la ligne
const id0=await p.evaluate(()=>{const b=document.querySelector('#cp-g .cp-ops .cpj-r');b.scrollIntoView({block:'center'});return b.dataset.id});
await p.click('#cp-g .cp-ops .cpj-r');await p.waitForTimeout(400);
const f0=await p.evaluate(()=>({ov:!!document.querySelector('#cpj-ov.on .cpj-f[role=dialog]'),t:(document.getElementById('cpj-f-t')||{}).textContent,focus:document.activeElement&&document.activeElement.id,
  champs:[...document.querySelectorAll('#cpj-ov .cpj-in')].map(i=>i.dataset.k).join(','),bloque:document.documentElement.classList.contains('cpj-bloque')}));
ok(f0.ov&&f0.focus==='cpj-f-t'&&/^Payout · /.test(f0.t)&&f0.champs==='date,propfirm,account,amount,brut,split,recuLe,comment'&&f0.bloque,'un clic sur une opération ouvre sa feuille par-dessus la page : « '+f0.t+' », '+f0.champs);
await p.keyboard.press('Escape');await p.waitForTimeout(300);
const f1=await p.evaluate(id=>({ov:!!document.querySelector('#cpj-ov.on'),focus:document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.id===id}),id0);
ok(!f1.ov&&f1.focus,'Échap ferme la feuille, le focus revient à sa ligne');
await p.screenshot({path:S+'shots/compta_g_feuille_'+W+'.png'});

// ── Un clic sur une firme : son journal ──
const fk=await p.evaluate(()=>{const b=document.querySelector('#cp-g .cp-f');b.scrollIntoView({block:'center'});b.click();return CP.g.firme});
await p.waitForTimeout(900);
const j1=await p.evaluate(()=>({vue:CP.vue,firme:CP.g.firme,lignes:[...document.querySelectorAll('#cp-j-g .cpj-r')].map(b=>firmKey((cpjRow(b.dataset.t==='lot'?'exp':b.dataset.t,b.dataset.t==='lot'?CP_LOTS[b.dataset.id][0]:b.dataset.id)||{}).propfirm)),
  fb:(document.querySelector('#cp-j-g .cpj-fb')||{}).textContent||'',x:!!document.querySelector('#cp-j-g .cp-puce-x'),coche:(document.querySelector('#cp-g .cp-vue [aria-checked=true]')||{dataset:{}}).dataset.vue}));
ok(j1.vue==='j'&&j1.coche==='j'&&j1.lignes.length>0&&j1.lignes.every(k=>k===fk)&&j1.x,'un clic sur une firme ouvre son journal ('+fk+', '+j1.lignes.length+' lignes, « '+j1.fb.trim()+' »)');
await p.click('#cp-j-g .cp-puce-x');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!CP.g.firme&&!document.querySelector('#cp-j-g .cp-puce-x')),'× retire le filtre de la firme');
// Le menu des firmes : une firme d'un clic, au clavier aussi (Échap le ferme)
await p.click('#cp-j-g .cpj-fb');await p.waitForSelector('#cp-stm.cpj-fm');
const fm=await p.evaluate(()=>({n:document.querySelectorAll('#cp-stm button').length,f:document.activeElement&&document.activeElement.closest('#cp-stm')!=null}));
await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForTimeout(300);
const fm2=await p.evaluate(()=>({firme:CP.g.firme,menu:!!document.getElementById('cp-stm')}));
ok(fm.n>2&&fm.f&&fm2.firme&&!fm2.menu,'le menu des firmes : '+(fm.n-1)+' firmes, flèches et Entrée en choisissent une ('+fm2.firme+')');
await p.evaluate(()=>cpFirme('g',''));await p.waitForTimeout(200);

// ── Le journal ──
const jj=await p.evaluate(()=>{const a=getUserData().accounting;const L=[...document.querySelectorAll('#cp-j-g .cpj-r')];
  return {n:L.length,mois:document.querySelectorAll('#cp-j-g .cpj-m').length,som:document.querySelector('#cp-j-g .cpj-som').textContent,total:a.expenses.length,
    m1:(document.querySelector('#cp-j-g .cpj-m b')||{}).textContent,max:a.expenses.map(r=>r.date).sort().pop(),
    champs:document.querySelectorAll('#cp-j-g input:not([type=search])').length,
    col:getComputedStyle(document.getElementById('cpj-cote')).display,h:Math.round(L[0].getBoundingClientRect().height)}});
const mm=await p.evaluate(m=>monthLabel(m.slice(0,7)),jj.max);
ok(jj.n===Math.min(25,jj.total)&&jj.mois>0&&jj.m1===mm&&new RegExp('^'+jj.total+' dépenses · \\$').test(jj.som),'le journal : '+jj.n+' lignes, '+jj.mois+' mois, le plus récent d’abord ('+jj.m1+') ; « '+jj.som+' »');
ok(!jj.champs&&jj.h>=56&&jj.h<=72,'une ligne par opération, sans champ encadré ('+jj.h+' px)');
ok(tel?jj.col==='none':jj.col!=='none',tel?'au téléphone, pas de colonne : la feuille montera par-dessus':'sur un grand écran, la colonne de la feuille à droite');
await p.screenshot({path:S+'shots/compta_j_'+W+'.png'});
// La recherche garde la main
await p.fill('#cp-j-g .cp-q input','APE-1');await p.waitForTimeout(400);
const q=await p.evaluate(()=>[...document.querySelectorAll('#cp-j-g .cpj-r')].map(b=>(cpjRow('exp',b.dataset.id)||{}).account||''));
ok(q.length>0&&q.every(v=>v.includes('APE-1')),'recherche : '+q.length+' lignes');
ok(await p.evaluate(()=>document.activeElement&&document.activeElement.closest('.cp-q')!=null),'la recherche garde le focus');
await p.fill('#cp-j-g .cp-q input','');await p.waitForTimeout(300);

// La feuille d'une dépense : modifier le prix et le libellé, Enregistrer
const e1=await p.evaluate(()=>{const b=document.querySelector('#cp-j-g .cpj-r[data-t=exp]');return b.dataset.id});
await p.click(`#cp-j-g .cpj-r[data-id="${e1}"]`);await p.waitForTimeout(400);
const sh=await p.evaluate(id=>{const f=document.querySelector(tel()? '#cpj-ov .cpj-f':'#cpj-cote .cpj-f');function tel(){return innerWidth<700}
  const d=getUserData(),r=d.accounting.expenses.find(x=>x.id===id),A=d.accounts,cle=Object.keys(A).find(k=>k.toLowerCase()===String(r.account||'').toLowerCase());
  return f&&{dlg:f.getAttribute('role'),ok:f.querySelector('.cpj-ok').disabled,prix:f.querySelector('[data-k=price]').value,stat:!!f.querySelector('.cp-stp'),sel:!!document.querySelector('#cp-j-g .cpj-r.sel'),
    brut:r.account,cle:cle||'',nom:cle?nomCompte(A[cle]):String(r.account||''),champ:f.querySelector('[data-k=account]').value}},e1);
ok(sh&&sh.dlg===(tel?'dialog':'region')&&sh.ok&&sh.stat&&(tel||sh.sel),'la feuille d’une dépense '+(tel?'par-dessus la page':'dans la colonne, la ligne éclairée')+' : prix '+(sh&&sh.prix)+', « Enregistrer » éteint tant que rien ne change');
ok(sh&&sh.cle&&sh.champ===sh.nom&&sh.champ!==sh.cle,'le champ Compte montre le nom du compte (« '+(sh&&sh.champ)+' »), jamais son identifiant (« '+(sh&&sh.brut)+' » dans la ligne)');
const sel=tel?'#cpj-ov':'#cpj-cote';
await p.fill(sel+' [data-k=price]','123.45');await p.fill(sel+' [data-k=comment]','Apex 50K · essai');
const on=await p.evaluate(s=>!document.querySelector(s+' .cpj-ok').disabled,sel);
await p.click(sel+' .cpj-ok');await p.waitForTimeout(500);
const sv=await p.evaluate(id=>{const r=getUserData().accounting.expenses.find(x=>x.id===id);const b=document.querySelector(`#cp-j-g .cpj-r[data-id="${id}"]`);
  return {price:r.price,comment:r.comment,acc:r.account,ligne:b&&b.querySelector('.cpj-mt b').textContent,titre:b&&b.querySelector('.cpj-t b').textContent,ok:(document.querySelector('.cpj-ok')||{}).disabled}},e1);
ok(on&&sv.price===123.45&&sv.comment==='Apex 50K · essai'&&sv.ligne==='$123.45'&&sv.titre==='Apex 50K · essai'&&sv.ok,'« Enregistrer » : le prix et le libellé s’écrivent, la ligne les montre ('+sv.ligne+', « '+sv.titre+' »)');
ok(sv.acc===sh.brut,'le compte, laissé tel quel, ne change pas dans la ligne (« '+sv.acc+' »)');
// Des changements, puis Échap : « Abandonner les changements ? » — Continuer les garde, Abandonner ne les écrit pas
await p.fill(sel+' [data-k=price]','999');await p.focus(sel+' [data-k=price]');await p.keyboard.press('Escape');await p.waitForSelector('.jda-ov');
const dq=await p.evaluate(()=>document.querySelector('.jda-ov h2,.jda-ov .jda-t')&&document.querySelector('.jda-ov').textContent);
await p.click('.jda-ov .jda-non');await p.waitForTimeout(300);
const garde=await p.evaluate(s=>({v:(document.querySelector(s+' [data-k=price]')||{}).value,ouvert:!!CPJ}),sel);
await p.focus(sel+' [data-k=price]');await p.keyboard.press('Escape');await p.waitForSelector('.jda-ov');await p.click('.jda-ov .jda-ok');await p.waitForTimeout(300);
const ab=await p.evaluate(id=>({ouvert:!!CPJ,price:getUserData().accounting.expenses.find(x=>x.id===id).price}),e1);
ok(/Abandonner les changements/.test(dq||'')&&garde.ouvert&&garde.v==='999'&&!ab.ouvert&&ab.price===123.45,'des changements et Échap : la question, « Continuer » les garde, « Abandonner » ne les écrit pas');
// Le statut, depuis la feuille : le menu de l'issue (une ligne sans compte) ; Payé s'écrit sur la ligne
const e2=await p.evaluate(()=>{CP.g.n=1e6;cpJournal('g');const s=document.querySelector('#cp-j-g .cpj-r[data-t=exp] .cpj-st.vide');const b=s&&s.closest('.cpj-r');if(b)b.scrollIntoView({block:'center'});return b&&b.dataset.id});
if(e2){
  await p.click(`#cp-j-g .cpj-r[data-id="${e2}"]`);await p.waitForTimeout(400);
  await p.click(sel+' .cp-stp');await p.waitForSelector('#cp-stm');
  await p.click('#cp-stm button.paye');await p.waitForTimeout(500);
  const st=await p.evaluate(id=>{const r=getUserData().accounting.expenses.find(x=>x.id===id);const b=document.querySelector(`#cp-j-g .cpj-r[data-id="${id}"]`);
    return {s:r.statut,v:r.validated,po:r.paidOut,feuille:(document.querySelector('.cpj-f .cp-stp')||{}).textContent,ligne:b&&b.querySelector('.cpj-st,.cpj-ss').textContent}},e2);
  ok(st.s==='paye'&&st.v&&st.po&&/Payé/.test(st.feuille||'')&&/Payé/.test(st.ligne||''),'le statut depuis la feuille : Payé (anciennes cases d’accord), la feuille et la ligne le disent');
  await p.evaluate(()=>cpjFermer(true));
}
// Un payout : le reçu change, les frais suivent ; Enregistrer l'écrit (le reçu saisi n'est plus recalculé)
await p.evaluate(()=>{cpOnglet('g','pay');window.scrollTo(0,0)});await p.waitForTimeout(300);
const pp=await p.evaluate(()=>({n:document.querySelectorAll('#cp-j-g .cpj-r').length,t:getUserData().accounting.payouts.length,id:document.querySelector('#cp-j-g .cpj-r').dataset.id,
  vert:getComputedStyle(document.querySelector('#cp-j-g .cpj-r .cpj-mt b')).color}));
ok(pp.n===Math.min(25,pp.t)&&/48, 209, 88/.test(pp.vert),'onglet payouts : '+pp.n+' / '+pp.t+', le reçu en vert');
await p.evaluate(()=>cpPlus('g',0));
ok(await p.evaluate(()=>document.querySelectorAll('#cp-j-g .cpj-r').length)===pp.t,'tout afficher');
await p.click(`#cp-j-g .cpj-r[data-id="${pp.id}"]`);await p.waitForTimeout(400);
await p.fill(sel+' [data-k=brut]','2000');await p.fill(sel+' [data-k=amount]','1800');
const fr=await p.evaluate(s=>document.querySelector(s+' #cpj-frais').textContent,sel);
await p.click(sel+' .cpj-ok');await p.waitForTimeout(500);
const ps=await p.evaluate(id=>{const r=getUserData().accounting.payouts.find(x=>x.id===id);return {a:r.amount,b:r.brut,rs:!!r.recuSaisi}},pp.id);
ok(fr==='−$200.00'&&ps.a===1800&&ps.b===2000&&ps.rs,'payout : demandé 2 000, reçu 1 800, frais '+fr+' ; Enregistrer l’écrit');
// Supprimer : la question, puis la ligne part
const n0=await p.evaluate(()=>getUserData().accounting.payouts.length);
await p.click(sel+' .cpj-sup');await p.waitForSelector('.jda-ov');await p.click('.jda-ov .jda-ok');await p.waitForTimeout(500);
const dl=await p.evaluate(id=>({n:getUserData().accounting.payouts.length,la:!!getUserData().accounting.payouts.find(x=>x.id===id),ouvert:!!CPJ}),pp.id);
ok(dl.n===n0-1&&!dl.la&&!dl.ouvert,'Supprimer : la question, puis le payout part, la feuille se ferme');
await p.evaluate(()=>cpOnglet('g','dep'));
// Un lot : cinq achats identiques en une ligne « ×5 » ; sa feuille règle le prix des cinq et ouvre chacun
await p.evaluate(()=>{const a=getUserData().accounting;for(let i=0;i<5;i++)a.expenses.push({id:'lot'+i,date:'2026-09-22',propfirm:'Apex',account:'APE-L'+i,price:149,validated:false,paidOut:false,comment:'Apex 50K · Copy',lot:'LOT1'});
  CP.g.per='tout';CP.g.n=25;renderGlobal()});await p.waitForTimeout(400);
const lt=await p.evaluate(()=>{const b=[...document.querySelectorAll('#cp-j-g .cpj-r[data-t=lot]')].find(x=>x.querySelector('.cpj-n').textContent==='×5');if(b)b.scrollIntoView({block:'center'});
  return b&&{id:b.dataset.id,mt:b.querySelector('.cpj-mt b').textContent,pu:(b.querySelector('.cpj-mt small')||{}).textContent,sous:b.querySelector('.cpj-t small').textContent}});
ok(lt&&lt.mt==='$745.00'&&lt.pu==='$149.00 chacun'&&/^5 comptes · /.test(lt.sous),'un lot de 5 en une ligne : '+(lt&&lt.mt+' · '+lt.pu+' · '+lt.sous));
if(lt){
  await p.click(`#cp-j-g .cpj-r[data-id="${lt.id}"]`);await p.waitForTimeout(400);
  const ls=await p.evaluate(s=>({n:document.querySelectorAll(s+' .cpj-li-b').length,pu:document.querySelector(s+' [data-k=pu]').value}),sel);
  await p.fill(sel+' [data-k=pu]','159');
  const tot=await p.evaluate(s=>document.querySelector(s+' #cpj-lot-tot').textContent,sel);
  await p.click(sel+' .cpj-ok');await p.waitForTimeout(500);
  const lp=await p.evaluate(()=>getUserData().accounting.expenses.filter(e=>e.lot==='LOT1').map(e=>e.price));
  ok(ls.n===5&&ls.pu==='149'&&tot==='$795.00'&&lp.length===5&&lp.every(x=>x===159),'la feuille du lot : ses 5 dépenses, le prix de chaque achat (159 → '+tot+') écrit sur les cinq');
  await p.click(sel+' .cpj-li-b');await p.waitForTimeout(400);
  const un=await p.evaluate(s=>({t:document.getElementById('cpj-f-t').textContent,ret:!!document.querySelector(s+' .cpj-ret'),acc:document.querySelector(s+' [data-k=account]').value}),sel);
  await p.click(sel+' .cpj-ret');await p.waitForTimeout(400);
  const re=await p.evaluate(()=>CPJ&&CPJ.t);
  ok(un.ret&&/^APE-L/.test(un.acc)&&re==='lot','une dépense du lot s’ouvre (« '+un.acc+' »), ‹ revient au lot');
  await p.evaluate(()=>cpjFermer(true));
}
// La période, le CSV
await p.evaluate(()=>cpPeriode('2025'));await p.waitForTimeout(300);
const per=await p.evaluate(()=>[...document.querySelectorAll('#cp-j-g .cpj-r')].every(b=>{const id=b.dataset.t==='lot'?CP_LOTS[b.dataset.id][0]:b.dataset.id;return String((cpjRow('exp',id)||{}).date).startsWith('2025')}));
ok(per,'période 2025 : seulement 2025');
await p.evaluate(()=>cpPeriode('tout'));
const [dlw]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>cpCsv('g'))]);
ok(/minotor-depenses-tout\.csv/.test(dlw.suggestedFilename()),'export CSV : '+dlw.suggestedFilename());
// Le CSV des payouts : les payouts (un « else » sans accolades exportait les dépenses), chaque compte par son nom
await p.evaluate(()=>cpOnglet('g','pay'));await p.waitForTimeout(200);
const [dlp]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>cpCsv('g'))]);
const csvP=fs.readFileSync(await dlp.path(),'utf8'), nP=await p.evaluate(()=>getUserData().accounting.payouts.length);
ok(/minotor-payouts-tout\.csv/.test(dlp.suggestedFilename())&&/^\uFEFF?Date;Prop firm;Compte;Demandé \(\$\);Reçu \(\$\);Frais \(\$\);Statut;Reçu le;Commentaire/.test(csvP)&&csvP.trim().split(/\r?\n/).length===nP+1&&!/;APE-\d+-[CF];/.test(csvP),
  'le CSV des payouts : '+(csvP.trim().split(/\r?\n/).length-1)+' payouts sur '+nP+', comptes par leur nom');
await p.evaluate(()=>cpOnglet('g','dep'));await p.waitForTimeout(200);
// Le compte d'une ligne par son nom : jamais l'identifiant d'un compte suivi (« APE-18-C », d'un ancien import)
const nm=await p.evaluate(()=>{const A=getUserData().accounts;CP.g.n=1e6;cpJournal('g');
  const L=[...document.querySelectorAll('#cp-j-g .cpj-r[data-t=exp]')].map(b=>({b,r:cpjRow('exp',b.dataset.id)})).filter(x=>x.r&&A[x.r.account]&&nomCompte(A[x.r.account])!==x.r.account);
  const x=L[0];return x&&{cle:x.r.account,nom:nomCompte(A[x.r.account]),sous:x.b.querySelector('.cpj-t small').textContent,n:L.length,
    ids:[...document.querySelectorAll('#cp-j-g .cpj-t small')].filter(s=>/\b[A-Z]{2,4}-\d+-[CF]\b/.test(s.textContent)).length}});
ok(nm&&nm.sous.startsWith(nm.nom)&&!nm.ids,'le compte par son nom : « '+(nm&&nm.sous)+' » (la ligne garde '+(nm&&nm.cle)+'), aucun identifiant à l’écran');
await p.evaluate(()=>{CP.g.n=25;cpJournal('g');window.scrollTo(0,0)});
// La feuille ouverte dans la colonne (grand écran), puis une autre vue de la barre : elle ne ressurgit pas par-dessus « Mois par
// mois » ; au retour, une feuille sans changement est rangée, une feuille modifiée attend avec son brouillon (au téléphone, la
// feuille est une fenêtre par-dessus la page : on n'atteint pas la barre tant qu'elle est ouverte)
if(!tel){
const e3=await p.evaluate(()=>document.querySelector('#cp-j-g .cpj-r[data-t=exp]').dataset.id);
await p.click(`#cp-j-g .cpj-r[data-id="${e3}"]`);await p.waitForTimeout(400);
await p.evaluate(()=>cpVue('m'));await p.waitForTimeout(600);
const mv=await p.evaluate(()=>({vue:currentView,ov:!!document.querySelector('#cpj-ov.on'),bloque:document.documentElement.classList.contains('cpa-bloque'),cpj:!!CPJ}));
ok(mv.vue==='compta-mensuel'&&!mv.ov&&!mv.bloque&&!mv.cpj,'une autre vue : la feuille se range (pas par-dessus « Mois par mois », la page défile)');
await p.evaluate(()=>cpVue('j'));await p.waitForTimeout(500);
await p.click(`#cp-j-g .cpj-r[data-id="${e3}"]`);await p.waitForTimeout(400);
await p.fill(sel+' [data-k=comment]','Brouillon gardé');
await p.evaluate(()=>cpVue('g'));await p.waitForTimeout(600);
const mv2=await p.evaluate(()=>({ov:!!document.querySelector('#cpj-ov.on'),bloque:document.documentElement.classList.contains('cpa-bloque')}));
await p.evaluate(()=>cpVue('j'));await p.waitForTimeout(600);
const mv3=await p.evaluate(s=>({v:(document.querySelector(s+' [data-k=comment]')||{}).value,ok:!(document.querySelector(s+' .cpj-ok')||{disabled:true}).disabled}),sel);
ok(!mv2.ov&&!mv2.bloque&&mv3.v==='Brouillon gardé'&&mv3.ok,'une feuille modifiée : rangée pendant la vue d’ensemble, son brouillon revient avec le journal');
await p.evaluate(()=>cpjFermer(true));
}
await p.screenshot({path:S+'shots/compta_j_feuille_'+W+'.png'});

// ── Masquer le panneau des dépenses passées : il ne revient pas tant qu'aucun compte de plus ne manque ──
await p.evaluate(()=>cpVue('g'));await p.waitForTimeout(500);
await p.evaluate(()=>window.scrollTo(0,0));await p.click('#cp-g .cp-pa-x');await p.waitForTimeout(300);
const px=await p.evaluate(()=>({pan:!!document.querySelector('#cp-g .cp-passe'),n:CP.passeN,sans:cpaComptesSansAchat().length,garde:JSON.parse(localStorage.getItem('jd-cpta')||'{}').passeN}));
await p.evaluate(()=>renderGlobal());
ok(!px.pan&&px.n===px.sans&&px.garde===px.sans&&!(await p.evaluate(()=>!!document.querySelector('#cp-g .cp-passe'))),'× range le panneau, et il ne revient pas au rendu suivant');

// ── Mois par mois ──
await p.evaluate(()=>{selectMonth('2026-05')});
await p.click('#cp-g .cp-vue [data-vue=m]');await p.waitForTimeout(1200);
const m=await p.evaluate(()=>({vue:currentView,titre:document.querySelector('#cp-m .cp-titre').textContent,mois:document.querySelector('#cp-m .cp-mois-l').textContent,rail:document.querySelectorAll('#cp-m .cp-mo').length,on:document.querySelector('#cp-m .cp-mo.on .cp-mo-l').textContent,
  graphe:!!document.querySelector('#m-chart svg'),ops:document.querySelectorAll('#cp-m .cp-ops .cpj-r').length,h2:(document.querySelector('#cp-m .cp-ops h2')||{}).textContent,
  dans:[...document.querySelectorAll('#cp-m .cp-ops .cpj-r')].every(b=>{const t=b.dataset.t, id=t==='lot'?CP_LOTS[b.dataset.id][0]:b.dataset.id;return String((cpjRow(t==='lot'?'exp':t,id)||{}).date).startsWith('2026-05')}),
  coche:(document.querySelector('#cp-m .cp-vue [aria-checked=true]')||{dataset:{}}).dataset.vue,actif:[...document.querySelectorAll('.nav-item.active')].map(n=>n.dataset.view).join(','),passe:!!document.querySelector('#cp-m .cp-passe')}));
ok(m.vue==='compta-mensuel'&&m.titre==='Comptabilité'&&m.mois==='Mai 2026'&&m.rail>3&&m.on==='mai'&&m.graphe&&m.coche==='m'&&m.h2==='Ce mois-ci'&&m.ops>0&&m.ops<=8&&m.dans,'mois : '+JSON.stringify(m));
ok(m.actif==='compta-global'&&!m.passe,'le menu reste sur « Comptabilité », pas de panneau des dépenses passées dans un mois');
// « Tout le mois dans le journal » : le journal de mai, le mois en tête de la période
await p.click('#cp-m .cp-ops .cp-lien');await p.waitForTimeout(900);
const jm=await p.evaluate(()=>({vue:currentView,cv:CP.vue,per:CP.g.per,on:(document.querySelector('#cp-g .cp-rail button.on')||{}).textContent,
  tous:[...document.querySelectorAll('#cp-j-g .cpj-r')].every(b=>{const id=b.dataset.t==='lot'?CP_LOTS[b.dataset.id][0]:b.dataset.id;return String((cpjRow('exp',id)||{}).date).startsWith('2026-05')}),som:document.querySelector('#cp-j-g .cpj-som').textContent}));
ok(jm.vue==='compta-global'&&jm.cv==='j'&&jm.per==='2026-05'&&jm.on==='Mai 2026'&&jm.tous&&/mai 2026/.test(jm.som),'« Tout le mois dans le journal » : le journal de mai ('+jm.som+')');
// Au clavier : ← → passent d'une vue à l'autre, Début / Fin aux bouts, le focus suit
await p.evaluate(()=>{CP.g.per='tout';cpVue('m')});await p.waitForTimeout(700);
await p.focus('#cp-m .cp-vue [aria-checked=true]');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(700);
const k1=await p.evaluate(()=>({vue:currentView,cv:CP.vue,f:document.activeElement&&document.activeElement.closest('#cp-g .cp-vue')?document.activeElement.dataset.vue:''}));
await p.keyboard.press('End');await p.waitForTimeout(700);
const k2=await p.evaluate(()=>({vue:currentView,cv:CP.vue,f:document.activeElement&&document.activeElement.closest('#cp-g .cp-vue')?document.activeElement.dataset.vue:''}));
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(700);
const k3=await p.evaluate(()=>({vue:currentView,f:document.activeElement&&document.activeElement.closest('#cp-m .cp-vue')?document.activeElement.dataset.vue:''}));
ok(k1.vue==='compta-global'&&k1.cv==='g'&&k1.f==='g'&&k2.cv==='j'&&k2.f==='j'&&k3.vue==='compta-mensuel'&&k3.f==='m','au clavier : ←, Fin, ← passent d’une vue à l’autre, le focus suit');
await p.screenshot({path:S+'shots/compta_m_'+W+'.png',fullPage:true});
await p.evaluate(()=>cpMois(-1));
ok(await p.evaluate(()=>currentMonth)==='2026-04','mois précédent');
// Le menu ramène à la vue d'ensemble (le journal se rouvre par la barre)
await p.evaluate(()=>{cpVue('j')});await p.waitForTimeout(500);
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('.nav-item[data-view="compta-global"]').click());await p.waitForTimeout(800);
ok(await p.evaluate(()=>CP.vue==='g'&&!!document.querySelector('#cp-g .cp-duo')),'le menu « Comptabilité » ouvre la vue d’ensemble');
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'rien ne déborde en largeur');

// ── Une comptabilité vide (un compte neuf qui arrive avec ses comptes) : le panneau entier, et ce qu'il faut faire ──
await p.evaluate(()=>{localStorage.removeItem('jd-cpta');CP.passeN=null;CP.g.q='';CP.g.firme='';CP.g.ong='dep';CP.vue='g';
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,accounting:{months:[],expenses:[],payouts:[]},vault:[],
  accounts:{'APX-01-C':{propFirm:'Apex Trader Funding',size:50000,phase:'challenge',state:'active',createdAt:'2026-09-02',challenge:{target:3000,days:[]},funded:{target:250,days:[]}},
            'TOP-01-C':{propFirm:'Topstep',size:50000,phase:'challenge',state:'blown',createdAt:'2026-08-20',blownAt:'2026-09-01',challenge:{target:3000,days:[]},funded:{target:250,days:[]}}}}));
  switchView('compta-global')});await p.waitForTimeout(900);
const vi=await p.evaluate(()=>{const s=document.querySelector('#cp-g .cp-passe');const j=document.querySelector('#cp-g .cp-ops .cp-j-vide');
  return {complet:s&&s.classList.contains('complet'),titre:s&&s.querySelector('h2').textContent,etapes:s?s.querySelectorAll('.cp-pa-c li').length:0,x:!!(s&&s.querySelector('.cp-pa-x')),n:s&&(s.querySelector('.cp-pa-t em')||{}).textContent,
    vide:j&&j.querySelector('b').textContent,boutons:j?[...j.querySelectorAll('button')].map(b=>b.textContent).join('|'):''}});
ok(vi.complet&&vi.titre==='Ajoute tes dépenses passées'&&vi.etapes===3&&!vi.x&&vi.n==='2','compta vide : le panneau entier, ses trois étapes, « 2 » comptes à reprendre');
ok(vi.vide==='Aucune opération sur cette période'&&vi.boutons==='Dépense|Payout|Importer','les dernières opérations, vides : '+vi.vide+' · '+vi.boutons);
await p.click('#cp-g .cp-ops .cp-j-vide button:first-child');await p.waitForSelector('#cpa.on');
ok(await p.evaluate(()=>CPA.ong==='rapide'&&CPA.mode==='dep'),'« + Dépense » ouvre la saisie rapide');
await p.evaluate(()=>cpaFermer(true));await p.waitForTimeout(300);
await p.evaluate(()=>cpVue('j'));await p.waitForTimeout(500);
const jv=await p.evaluate(()=>{const j=document.querySelector('#cp-j-g .cp-j-vide');const r=j.getBoundingClientRect();
  return {t:j.querySelector('b').textContent+' · '+[...j.querySelectorAll('button')].map(b=>b.textContent).join('|'),dans:r.left>=0&&r.right<=innerWidth+1&&r.width>200}});
ok(jv.t==='Aucune dépense sur cette période · Dépense|Importer une capture'&&jv.dans,'le journal vide : '+jv.t+' (dans l’écran)');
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
await p.evaluate(()=>{cpVue('g');window.scrollTo(0,0)});await p.waitForTimeout(400);
await p.setInputFiles('#cp-g .cp-depot input',{name:'historique.txt',mimeType:'text/plain',buffer:Buffer.from('Apex Trader Funding\nOrder history\nOct 3, 2026   50K Evaluation   $167.00   Paid\nSep 28, 2026   100K Evaluation   $207.00   Paid\nSep 21, 2026   Reset 50K   $80.00   Paid\nSep 12, 2026   50K Evaluation   $167.00   Refunded\n')});
await p.waitForSelector('#cpa.on');await p.waitForFunction(()=>CPA.lus.some(l=>l.nom==='historique.txt')&&!CPA.lot.some(g=>g.lecture),null,{timeout:20000}).catch(()=>{});
const dp=await p.evaluate(()=>({ong:CPA.ong,l:CPA.lot.map(g=>g.date+' '+g.pu+' '+g.firme+' '+g.type),lus:(CPA.lus.find(l=>l.nom==='historique.txt')||{}).txt}));
ok(dp.ong==='factures'&&dp.l.length===3&&dp.l.every(x=>/Apex/.test(x))&&/^2026-10-03 167 /.test(dp.l[0])&&/reset/.test(dp.l[2]),'déposé sur le panneau : le centre d’ajout lit 3 achats (le remboursé écarté) '+JSON.stringify(dp));
await p.screenshot({path:S+'shots/compta_cpa_depot_'+W+'.png'});
await p.evaluate(()=>{CPA.lot=[];cpaFermer(true)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/compta_vide_'+W+'.png',fullPage:true});
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'compta vide : rien ne déborde en largeur');
ok(!natives,'aucune fenêtre native');
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
ok(!errs.length,'aucune erreur');
await fin();
