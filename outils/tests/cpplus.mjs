// La comptabilité, trois ajouts (26 octobre 2026, demande de l'utilisateur : « ok vasy fais le », les points 1, 3 et 4 de la
// liste) : les payouts en attente (demandés, pas encore arrivés : hors d'« Encaissé », la capsule du pupitre, le groupe en tête
// du journal, « Reçu » dans la feuille, le centre d'ajout, la synchro Tradovate, le bilan) ; les remboursements (depuis la
// feuille d'une dépense ou la saisie rapide : un prix négatif, en vert) ; le tri des achats « à préciser » (un à la fois, au
// clavier) — et un reset ou un abonnement n'est plus un compte acheté.
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8463,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK  ':'KO  ')+' '+m);
const tel=W<700;
const att=ms=>p.waitForTimeout(ms);
await empireGros(p);
await p.evaluate(()=>switchView('compta-global'));await att(1200);
// les montants de la page : « $45,089 », « −$149 »
const val=s=>{s=String(s||'');const n=+s.replace(/[^0-9.]/g,'');return /[−-]/.test(s)?-n:n};
const tuile=async c=>val(await p.evaluate(c=>{const t=document.querySelector('#cp-g .cp-tu.'+c+' .cp-tu-v');return t&&t.textContent},c));

// ── 1. Un payout en attente, par le centre d'ajout ──
const encAvant=await tuile('in');
await p.evaluate(()=>cpaOuvrir('rapide','g','pay'));await att(400);
await p.evaluate(()=>{cpaPChamp('firme','Apex Trader Funding',1);cpaPChamp('att',1,1);cpaPChamp('recu','1000')});
const seg=await p.evaluate(()=>{const b=document.querySelector('#cpa .cpa-att [aria-checked=true]');return {t:b&&b.textContent,aide:!!document.querySelector('#cpa .cpa-att+.cpa-aide')}});
ok(seg.t==='En attente'&&seg.aide,'le centre d’ajout : « Reçu sur mon compte · En attente », et ce que ça veut dire');
await p.evaluate(()=>cpaPAjouter());await att(200);
const lotM=await p.evaluate(()=>{const it=document.querySelector('#cpa .cpa-it.pay');return it&&{meta:it.querySelector('.cpa-it-t span').textContent,cls:it.querySelector('.cpa-it-m b').className}});
ok(lotM&&/en attente/.test(lotM.meta)&&lotM.cls==='att','dans le lot : « en attente », le montant à l’orange');
await p.evaluate(()=>cpaEnregistrer());await att(1500);
const r1=await p.evaluate(()=>{const r=getUserData().accounting.payouts.find(x=>x.attente&&+x.amount===1000);return r&&{id:r.id,att:r.attente}});
ok(r1&&r1.att===true,'enregistré : la ligne garde « attente »');
const pup=await p.evaluate(()=>{const c=document.querySelector('#cp-g .cp-att');return c&&c.textContent});
ok(/En attente · \$1,000 · 1 payout/.test(pup||''),'le pupitre : « '+pup+' »');
const S=new URL('.',import.meta.url).pathname;
await p.evaluate(()=>{const c=document.querySelector('#cp-g .cp-salle');if(c)c.scrollIntoView({block:'start'})});await att(300);
await p.screenshot({path:S+'shots/cpplus_pupitre_'+W+'.png'});
const encApres=await tuile('in');
ok(encApres===encAvant,'« Payouts reçus » ne bouge pas tant qu’il n’est pas arrivé : '+encAvant+' → '+encApres);

// ── Le journal : les payouts qui attendent, en tête ──
await p.click('#cp-g .cp-att');await att(900);
const j=await p.evaluate(()=>{
  const mb=document.querySelector('#cp-j-g .cpj-mb'), r=mb&&mb.querySelector('.cpj-r');
  return {vue:CP.vue,ong:CP.g.ong,tete:mb&&mb.querySelector('.cpj-m b').textContent,cls:mb&&mb.className,
    st:r&&(r.querySelector('.cpj-st span')||{}).textContent,ss:r&&(r.querySelector('.cpj-ss')||{}).textContent,mt:r&&r.querySelector('.cpj-mt b').className,
    som:document.querySelector('#cp-j-g .cpj-som').textContent,id:r&&r.dataset.id};
});
ok(j.vue==='j'&&j.ong==='pay'&&j.tete==='En attente'&&/cpj-att/.test(j.cls),'un clic sur la capsule : le journal des payouts, « En attente » en tête');
ok((tel?/En attente/.test(j.ss):j.st==='En attente')&&j.mt==='att'&&/1 en attente · \$1,000\.00/.test(j.som),'la ligne : « En attente », le montant à l’orange ; le sommaire : « '+j.som+' »');

// ── La feuille : « Reçu » ──
await p.evaluate(id=>cpjOuvrir('pay',id),j.id);await att(400);
const sel=tel?'#cpj-ov.on':'#cpj-cote';
const f1=await p.evaluate(s=>{const f=document.querySelector(s+' .cpj-f');return {seg:(f.querySelector('.cpj-seg [aria-checked=true]')||{}).textContent,note:!!f.querySelector('.cpj-att-n'),recuLe:!!f.querySelector('#cpj-i-recuLe')}},sel);
await p.screenshot({path:S+'shots/cpplus_attente_'+W+'.png'});
ok(f1.seg==='En attente'&&f1.note&&!f1.recuLe,'la feuille : le statut « En attente » et ce qu’il faut faire quand l’argent arrive');
await p.click(sel+' .cpj-seg button:first-child');await att(200);
const f2=await p.evaluate(s=>{const f=document.querySelector(s+' .cpj-f');return {seg:(f.querySelector('.cpj-seg [aria-checked=true]')||{}).textContent,
  recuLe:(f.querySelector('#cpj-i-recuLe')||{}).value,okOn:!f.querySelector('.cpj-ok').disabled,foc:document.activeElement&&document.activeElement.textContent,auj:todayISO()}},sel);
ok(f2.seg==='Reçu'&&f2.recuLe===f2.auj&&f2.okOn&&f2.foc==='Reçu','« Reçu » : la date de réception à aujourd’hui, « Enregistrer » s’allume, le focus reste sur le choix');
await p.click(sel+' .cpj-ok');await att(600);
const r1b=await p.evaluate(id=>{const r=getUserData().accounting.payouts.find(x=>x.id===id);return {att:r.attente,le:r.recuLe,auj:todayISO()}},r1.id);
ok(r1b.att===undefined&&r1b.le===r1b.auj,'enregistré : plus en attente, reçu le '+r1b.le);
await p.evaluate(()=>{cpjFermer(true);cpVue('g')});await att(1300);
const encRecu=await tuile('in');
ok(Math.round(encRecu-encAvant)===1000&&!(await p.$('#cp-g .cp-att')),'reçu : « Payouts reçus » prend les $1,000, la capsule s’en va');

// ── La synchro Tradovate : un payout vu sortir du solde arrive en attente ──
const nomF=await p.evaluate(()=>{const A=getUserData().accounts;return Object.keys(A).find(k=>A[k]&&A[k].phase==='funded'&&A[k].state!=='blown'&&!estDemo(A[k]))});
await p.evaluate(n=>{window.__sp=signalerPayout(n,{montant:500,date:todayISO(),tvp:'p-test-500',titre:'Payout détecté',ok:'L’enregistrer'})},nomF);await att(400);
const txt=await p.evaluate(()=>(document.querySelector('.cpf-dlg .cpf-dlg-t')||{}).textContent||'');
await p.click('.cpf-dlg [data-ok]');
const tv=await p.evaluate(async()=>{const ret=await window.__sp;const r=ret&&getUserData().accounting.payouts.find(x=>x.id===ret.cpta);return r&&{att:r.attente,brut:r.brut}});
ok(tv&&tv.att===true&&tv.brut===500,'la synchro Tradovate : le payout détecté arrive « En attente » dans la comptabilité');

// ── Le bilan : le payout qui attend est hors du résultat, et dit ──
await p.evaluate(()=>{CPB.per='tout';cpbOuvrir()});await att(900);
const bl=await p.evaluate(()=>{const D=cpbDonnees();return {att:D.att.length,dedans:D.pay.some(r=>r.attente),txt:/En attente de réception : 1 payout demandé/.test(document.getElementById('cpb').textContent)}});
ok(bl.att===1&&!bl.dedans&&bl.txt,'le bilan : « En attente de réception », hors du résultat');
await p.evaluate(()=>cpbFermer());await att(200);

// ── 2. Un remboursement, depuis la feuille d'une dépense ──
await p.evaluate(()=>{switchView('compta-global');cpVue('j');cpOnglet('g','dep')});await att(700);
const dep=await p.evaluate(()=>{const e=getUserData().accounting.expenses.find(x=>+x.price>=100&&cpAchat(x)&&!x.lot);return {id:e.id,px:+e.price}});
const spAvant=await p.evaluate(()=>getUserData().accounting.expenses.reduce((s,r)=>s+(+r.price||0),0));
await p.evaluate(id=>cpjOuvrir('exp',id),dep.id);await att(400);
await p.click(sel+' .cpj-remb');await att(700);
const rb=await p.evaluate(s=>{const r=getUserData().accounting.expenses.find(x=>x.id===CPJ.id);const f=document.querySelector(s+' .cpj-f');
  return {px:r.price,rb:r.rembourse,de:r.de,com:r.comment,sous:f.querySelector('.cpj-f-tt small').textContent,champ:f.querySelector('#cpj-i-price').value,
    lab:f.querySelector('#cpj-i-price').closest('.cpj-li').querySelector('.cpj-li-l').textContent,lien:(f.querySelector('.cpj-lot-l')||{}).textContent,id:r.id}},sel);
ok(rb.px===-dep.px&&rb.rb===true&&rb.de===dep.id&&/^Remboursement · /.test(rb.com),'« La firme l’a remboursée » : une ligne de remboursement (−'+dep.px+' $), liée à la dépense');
ok(/^Remboursement du /.test(rb.sous)&&rb.champ===String(dep.px)&&/^Remboursé/.test(rb.lab)&&/^Remboursement de « /.test(rb.lien||''),'sa feuille : « Remboursé » en positif, le lien vers la dépense');
await p.evaluate(s=>{const i=document.querySelector(s+' #cpj-i-price');i.value='50';cpjChamp(i)},sel);
await p.click(sel+' .cpj-ok');await att(500);
await p.screenshot({path:S+'shots/cpplus_remb_'+W+'.png'});
const rb2=await p.evaluate(id=>getUserData().accounting.expenses.find(x=>x.id===id).price,rb.id);
const spApres=await p.evaluate(()=>getUserData().accounting.expenses.reduce((s,r)=>s+(+r.price||0),0));
ok(rb2===-50&&Math.round(spAvant-spApres)===50,'50 $ remboursés : la ligne garde −50, les dépenses baissent de 50 $');
const lg=await p.evaluate(id=>{const b=document.querySelector('#cp-j-g .cpj-r[data-id="'+id+'"]');return b&&{mt:b.querySelector('.cpj-mt b').textContent,cls:b.querySelector('.cpj-mt b').className,st:(b.querySelector('.cpj-st span')||b.querySelector('.cpj-ss')||{}).textContent}},rb.id);
ok(lg&&lg.mt==='+$50.00'&&lg.cls==='pos'&&/Remboursement/.test(lg.st),'dans le journal : « +$50.00 » en vert, « Remboursement »');
await p.evaluate(id=>cpjOuvrir('exp',id),dep.id);await att(400);
const orig=await p.evaluate(s=>{const f=document.querySelector(s+' .cpj-f');return {l:[...f.querySelectorAll('.cpj-lot-l')].map(x=>x.textContent).join('|'),remb:!!f.querySelector('.cpj-remb')}},sel);
ok(/Remboursée : \+\$50\.00/.test(orig.l)&&!orig.remb,'la dépense d’origine : « Remboursée : +$50.00 »');
await p.evaluate(()=>cpjFermer(true));

// ── La saisie rapide : le type « Remboursement » ──
await p.evaluate(()=>cpaOuvrir('rapide','g','dep'));await att(400);
await p.evaluate(()=>{cpaChamp('firme','Topstep',1);cpaChamp('type','rembourse',1);cpaChamp('pu','80',1)});
const rc=await p.evaluate(()=>{const e=document.querySelector('#cpa [data-slot=recap] em');return {t:e.textContent,cls:e.className,lib:document.querySelector('#cpa [data-slot=recap] b').textContent}});
ok(rc.t==='+$80.00'&&rc.cls==='in'&&/^Remboursement · Topstep/.test(rc.lib),'la saisie rapide : « '+rc.lib+' », +$80.00 en vert');
await p.evaluate(()=>{cpaAjouterRapide();cpaEnregistrer()});await att(1200);
const sr=await p.evaluate(()=>{const e=getUserData().accounting.expenses.find(x=>x.rembourse&&+x.price===-80);return e&&{com:e.comment,n:cpNature(e)}});
ok(sr&&/^Remboursement · Topstep/.test(sr.com)&&sr.n==='rembourse','enregistré : −80 $, un remboursement');

// ── Un reset, un abonnement, une activation ne sont pas des comptes achetés ──
const nat=await p.evaluate(()=>['Apex 50K · Reset','Topstep 50K · Abonnement','Apex 50K · Activation du compte financé','Apex 50K'].map(c=>cpNature({comment:c,price:80})));
ok(nat.join(',')==='reset,abonnement,activation,achat','la nature lue sur le libellé : '+nat.join(', '));

// ── 3. Le tri des achats « à préciser » ──
await p.evaluate(()=>{const a=getUserData().accounting;for(let i=0;i<4;i++)a.expenses.push({id:'cpq'+i,date:'2026-10-0'+(i+1),propfirm:'Apex Trader Funding',account:'',price:99,comment:'Apex 25K · test '+i});
  a.expenses.push({id:'cpq-reset',date:'2026-10-05',propfirm:'Apex Trader Funding',account:'',price:80,comment:'Apex 25K · Reset'});cpVue('g')});await att(1300);
const t0=await p.evaluate(()=>{const b=document.querySelector('#cp-g .cp-reu-p');const L=cpLignes('g'),S=cpStats(L.exp,L.pay);return {txt:b&&b.textContent,sans:S.sans,reset:cpAchat(getUserData().accounting.expenses.find(x=>x.id==='cpq-reset'))}});
ok(t0.txt&&+t0.txt.replace(/\D/g,'')===t0.sans&&t0.sans>=4&&t0.reset===false,'la tuile Réussite : « '+t0.txt+' » (le reset n’y est pas)');
await p.click('#cp-g .cp-reu-p');await att(500);
const q1=await p.evaluate(()=>({on:!!document.querySelector('#cpq.on .cpq-f'),sous:document.querySelector('#cpq .cpj-f-tt small').textContent,id:CPQ.ids[0],n:CPQ.ids.length,
  choix:[...document.querySelectorAll('#cpq .cpq-c b')].map(b=>b.textContent).join(','),foc:document.activeElement&&document.activeElement.id}));
await p.screenshot({path:S+'shots/cpplus_tri_'+W+'.png'});
ok(q1.on&&q1.sous==='Achat 1 sur '+t0.sans&&q1.n===t0.sans&&q1.choix==='En cours,Validé,Cramé,Payé'&&q1.foc==='cpq-t','le tri s’ouvre : « '+q1.sous+' », quatre issues');
await p.keyboard.press('2');await att(250);
const q2=await p.evaluate(id=>({st:getUserData().accounting.expenses.find(x=>x.id===id).statut,sous:document.querySelector('#cpq .cpj-f-tt small').textContent}),q1.id);
ok(q2.st==='valide'&&q2.sous==='Achat 2 sur '+t0.sans,'« 2 » au clavier : Validé, enregistré ; l’achat suivant');
await p.keyboard.press('ArrowRight');await att(200);
const q3=await p.evaluate(()=>document.querySelector('#cpq .cpj-f-tt small').textContent);
await p.keyboard.press('ArrowLeft');await att(200);
const q4=await p.evaluate(()=>document.querySelector('#cpq .cpj-f-tt small').textContent);
ok(q3==='Achat 3 sur '+t0.sans&&q4==='Achat 2 sur '+t0.sans,'→ passe, ← revient');
await p.evaluate(()=>cpqPas(-1));await att(200);
const q5=await p.evaluate(()=>{const b=document.querySelector('#cpq .cpq-c.on');return b&&b.querySelector('b').textContent});
ok(q5==='Validé','revenu sur un achat déjà précisé : son issue est marquée');
await p.click('#cpq .cpq-c.crame');await att(250);
const q6=await p.evaluate(id=>getUserData().accounting.expenses.find(x=>x.id===id).statut,q1.id);
ok(q6==='crame','un clic change d’avis : Cramé');
const rel=await p.$('#cpq .cpq-l');
if(rel){const idR=await p.evaluate(()=>CPQ.ids[CPQ.i]);await rel.click();await att(250);
  const r=await p.evaluate(id=>{const e=getUserData().accounting.expenses.find(x=>x.id===id);return {acc:e.account,st:e.statut}},idR);
  ok(r.acc&&r.st===undefined,'relier à un compte suivi : « '+r.acc+' », son issue se lira seule')}
if(tel){const w=await p.evaluate(()=>{const f=document.querySelector('#cpq .cpj-f').getBoundingClientRect();return {w:f.width,iw:innerWidth,bas:Math.round(innerHeight-f.bottom)}});
  ok(w.w<=w.iw&&w.bas<=1,'au téléphone : une feuille qui monte du bas, sans déborder')}
const faits=await p.evaluate(()=>Object.keys(CPQ.faits).length);
await p.keyboard.press('Escape');await att(1300);
const t1=await p.evaluate(()=>({on:!!document.querySelector('#cpq.on'),txt:(document.querySelector('#cp-g .cp-reu-p')||{}).textContent||'',foc:document.activeElement&&document.activeElement.className}));
ok(!t1.on&&+t1.txt.replace(/\D/g,'')===t0.sans-faits&&/cp-reu-p/.test(t1.foc),'Échap ferme : « '+t1.txt+' » ('+faits+' précisés), le focus revient à la tuile');
// jusqu'au bout : « Terminé »
await p.click('#cp-g .cp-reu-p');await att(400);
for(let i=0;i<60&&await p.evaluate(()=>CPQ&&CPQ.i<CPQ.ids.length);i++){await p.keyboard.press('1');await att(60)}
const fin1=await p.evaluate(()=>({b:(document.querySelector('#cpq .cpq-fin b')||{}).textContent,ok:(document.querySelector('#cpq .cpj-f-p .cp-or')||{}).textContent}));
ok(fin1.b==='C’est noté'&&fin1.ok==='Terminé','au bout : « C’est noté », « Terminé »');
await p.click('#cpq .cpj-f-p .cp-or');await att(1300);
const t2=await p.evaluate(()=>({on:!!document.querySelector('#cpq.on'),reste:!!document.querySelector('#cp-g .cp-reu-p')}));
ok(!t2.on&&!t2.reste,'tout est précisé : plus de « à préciser » dans la tuile');

// ── 4. Le lien d'un achat à son compte (27 octobre 2026, bug rapporté : deux achats « À préciser » alors que leurs comptes
//    étaient validés — renommer un compte cassait le lien de sa ligne d'achat) ──
await p.evaluate(()=>{
  const d=getUserData(), A=d.accounts, E=d.accounting.expenses;
  const mod=Object.keys(A).find(k=>A[k]&&(A[k].phase||'challenge')==='challenge'&&!estDemo(A[k]));
  const cl=(k,o)=>{A[k]=Object.assign(JSON.parse(JSON.stringify(A[mod])),o);delete A[k].sourceChallengeName};
  // a) un challenge validé, sa ligne d'achat par son nom, puis renommé
  cl('TPTA-C',{phase:'challenge',state:'passed',propFirm:'Take Profit Trader',displayName:'TPT 804915491',createdAt:'2026-10-09'});
  E.push({id:'lien-a',date:'2026-10-09',propfirm:'Take Profit Trader',account:'TPT 804915491',price:90,comment:'Achat · Profit Trader'});
  // b) le cas déjà cassé : un achat qui nomme un ancien nom, son compte ouvert le même jour sous un autre nom
  cl('TPTB-C',{phase:'challenge',state:'passed',propFirm:'Take Profit Trader',displayName:'TPT Combine',createdAt:'2026-10-11'});
  E.push({id:'lien-b',date:'2026-10-11',propfirm:'Take Profit Trader',account:'TPT ancien nom',price:79,comment:'Achat · Profit Trader'});
  // c) un ancien nom sans compte ouvert ce jour-là : à relier à la main
  E.push({id:'lien-c',date:'2026-10-01',propfirm:'Take Profit Trader',account:'TPT 2',price:79,comment:''});
  // d) validé en challenge, cramé en financé (même nom)
  cl('TPTD-C',{phase:'challenge',state:'passed',propFirm:'Take Profit Trader',displayName:'TPT Duo',createdAt:'2026-10-12'});
  A['TPTD-F']=Object.assign(JSON.parse(JSON.stringify(A['TPTD-C'])),{phase:'funded',state:'blown',sourceChallengeName:'TPTD-C',funded:{days:[]}});
  E.push({id:'lien-d',date:'2026-10-12',propfirm:'Take Profit Trader',account:'TPT Duo',price:90,comment:'Achat · Profit Trader'});
  // e) un compte validé qu'on supprimera
  cl('TPTE-C',{phase:'challenge',state:'passed',propFirm:'Take Profit Trader',displayName:'TPT Effacé',createdAt:'2026-10-13'});
  E.push({id:'lien-e',date:'2026-10-13',propfirm:'Take Profit Trader',account:'TPT Effacé',price:90,comment:'Achat · Profit Trader'});
  switchView('compta-global');cpVue('j');cpOnglet('g','dep');
});await att(900);
const etat=id=>p.evaluate(id=>{const e=getUserData().accounting.expenses.find(x=>x.id===id);window.CP_IDX=cpIndexComptes(getUserData());return {k:cpjEtat(e).k,cle:e.cle,acc:e.account,st:e.statut}},id);
let a=await etat('lien-a');
ok(a.k==='valide'&&a.cle==='TPTA-C','la ligne qui nomme le compte reçoit sa clé ; « Validé » lu sur le compte');
await p.evaluate(()=>{openAccountPage('TPTA-C')});await att(600);
await p.evaluate(()=>{const i=document.getElementById('modal-displayname');i.value='TPT 50K';i.dispatchEvent(new Event('input',{bubbles:true}));i.value='TPT 50K renommé';i.dispatchEvent(new Event('input',{bubbles:true}))});
await p.evaluate(()=>{closeAccountPage&&closeAccountPage();switchView('compta-global');cpVue('j')});await att(800);
a=await etat('lien-a');
ok(a.k==='valide'&&a.acc==='TPT 50K renommé','le compte renommé : sa ligne suit son nom (« '+a.acc+' ») et reste « Validé »');
const b=await etat('lien-b');
ok(b.k==='valide'&&b.cle==='TPTB-C'&&b.acc==='TPT Combine','déjà cassé : l’achat retrouve le compte de la même firme ouvert le même jour (« '+b.acc+' »)');
const c=await etat('lien-c');
await p.evaluate(()=>cpjOuvrir('exp','lien-c'));await att(400);
const cs=await p.evaluate(s=>{const f=document.querySelector(s+' .cpj-f');return [...f.querySelectorAll('.cpj-li-l small')].map(x=>x.textContent).join('|')},sel);
ok(c.k==='vide'&&/« TPT 2 » n’est plus un compte suivi : relie-la/.test(cs),'un compte introuvable : la feuille dit de relier la ligne');
// la capsule du statut ne glisse jamais sur son libellé (bug rapporté le 27 octobre 2026 : la phrase passait dessous)
const geo=await p.evaluate(s=>{const li=document.querySelector(s+' .cpj-li.fixe'), l=li.querySelector('.cpj-li-l').getBoundingClientRect(), b=li.querySelector('.cp-stp').getBoundingClientRect();
  return {l:Math.round(l.right),b:Math.round(b.left),h:Math.round(li.getBoundingClientRect().height)}},sel);
ok(geo.l<=geo.b+1,'le statut : la phrase passe à la ligne, la capsule ne la recouvre pas (texte jusqu’à '+geo.l+' px, capsule dès '+geo.b+' px)');
await p.evaluate(()=>cpjFermer(true));
const dd=await etat('lien-d');
ok(dd.k==='valide','validé en challenge, cramé en financé : l’achat reste « Validé »');
await p.evaluate(()=>{window.__rm=removeAccount('TPTE-C')});await p.waitForSelector('.jda-ov .jda-ok');await p.click('.jda-ov .jda-ok');await att(500);
const e5=await p.evaluate(()=>{const e=getUserData().accounting.expenses.find(x=>x.id==='lien-e');return {st:e.statut,there:!!getUserData().accounts['TPTE-C']}});
await p.evaluate(()=>{switchView('compta-global');cpVue('j')});await att(700);
const e5b=await etat('lien-e');
ok(!e5.there&&e5.st==='valide'&&e5b.k==='valide','un compte validé supprimé : sa ligne d’achat garde « Validé »');

ok(natives===0,'aucune fenêtre native');
console.log('erreurs :',errs.length?errs.slice(0,5).join(' | '):'aucune');
ok(!errs.length,'aucune erreur');
await fin();
