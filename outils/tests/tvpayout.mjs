// Le payout détecté tout seul (outils/tradovate/payout.js ; une des idées de la synchro Tradovate, 18 octobre 2026 : « Quand
// l'argent sort d'un compte (le solde baisse sans trade), Minotor le voit et propose : « Payout détecté : $1,500 sur Lucid
// 25K. L'enregistrer ? » En un clic, la comptabilité, le cycle du compte et le certificat sont prêts. ») : les soldes
// arrivent comme l'extension 0.5 les envoie (le message « soldes » : le P&L réalisé et le solde du compte, jour par jour).
// On vérifie : la première lecture ne propose rien ; un solde qui suit les trades, rien ; les commissions et une petite
// sortie, rien ; une sortie de $1,500 sans trade, proposée (la cloche, sa bulle, une fois) ; d'un jour à l'autre (le P&L de
// la fin du jour d'avant compté) ; jamais un challenge, ni un compte cramé, ni un payout déjà enregistré ; le bandeau de la
// fiche ; « L’enregistrer » : la fenêtre déjà remplie, le payout dans le compte (son cycle), la comptabilité (profit split)
// et son certificat ; le bandeau passe à la proposition suivante ; « Ce n’est pas un payout » ; depuis la notification ;
// une fenêtre annulée laisse la proposition ; la synchro en pause ; aucun title, rien de natif.
//   node tvpayout.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8505+(W<700?1:0),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const pause=ms=>p.waitForTimeout(ms);
const shot=n=>p.screenshot({path:S+'shots/tvp_'+n+'_'+W+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
const C=await p.evaluate(()=>{
  const A=getUserData().accounts,ks=Object.keys(A);
  const f=ks.find(k=>A[k].phase==='funded'&&A[k].state==='active'&&!(A[k].funded.retraits||[]).length);
  const fb=ks.find(k=>A[k].phase==='funded'&&A[k].state==='blown');
  const ch=ks.find(k=>A[k].phase==='challenge'&&(A[k].state||'active')==='active');
  // (la synchro n'est qu'au compte de Hichem, tvxAutorise : la section 13 refait le tour avec un autre membre)
  window.fbFns=null;currentUser={uid:'u-tvp',email:'hichemgff@gmail.com'};
  try{localStorage.removeItem('jd-tvx-on')}catch(e){}
  tvxDemarrer();
  window.postMessage({source:'minotor-tvx-ext',type:'hello'},location.origin);
  window.postMessage({source:'minotor-tvx-ext',type:'comptes',liste:[{cle:'demo|71',env:'demo',id:71,nom:'PA-71'},{cle:'demo|72',env:'demo',id:72,nom:'APEX-72'},{cle:'demo|73',env:'demo',id:73,nom:'PA-73'}]},location.origin);
  return {f,fb,ch,nf:nomDe(f),firme:A[f].propFirm,auj:todayISO()};
});
await pause(300);
await p.evaluate(C=>{tvxLierCle('demo|71',C.f);tvxLierCle('demo|72',C.ch);tvxLierCle('demo|73',C.fb)},C);await pause(300);
const J=C.auj, J1=await p.evaluate(j=>{const d=new Date(j+'T12:00:00');d.setDate(d.getDate()+1);return d.toISOString().slice(0,10)},J);
const J2=await p.evaluate(j=>{const d=new Date(j+'T12:00:00');d.setDate(d.getDate()+2);return d.toISOString().slice(0,10)},J);
// Ce que l'extension envoie : {cle : [{cid, td, pnl, amt, ts}]} (seulement les comptes reliés).
let ts=Date.now();
const soldes=async(o)=>{await p.evaluate(o=>window.postMessage({source:'minotor-tvx-ext',type:'soldes',soldes:o},location.origin),o);await pause(250)};
const etat=()=>p.evaluate(C=>{const a=getUserData().accounts[C.f],N=notifEtat(getUserData());
  return {cb:a.tvx&&a.tvx.cb,ret:(a.tvx&&a.tvx.retraits||[]).map(r=>({id:r.id,td:r.td,m:r.montant,e:r.etat})),
    notifs:(N.liste||[]).filter(x=>x.t==='tvx-payout').map(x=>({id:x.id,m:x.montant,td:x.td,k:x.k,txt:ntfContenu(x).b.replace(/<[^>]+>/g,'')})),
    payouts:payoutsListe(a.funded).map(x=>({d:x.date,m:x.montant})),brut:(a.funded.retraits||[]).map(x=>({d:x.date,m:x.montant,tvp:x.tvp||''})),
    cpta:(getUserData().accounting.payouts||[]).filter(r=>String(r.account||'')===C.f||String(r.account||'')===nomDe(C.f)).map(r=>({id:r.id,d:r.date,v:r.amount,b:r.brut}))}},C);

// ── 1. La première lecture : rien ──
await soldes({'demo|71':[{cid:71,td:J,pnl:0,amt:52000,ts:ts}]});
let E=await etat();
ok(E.cb&&E.cb.amt===52000&&E.cb.td===J&&!E.ret.length&&!E.notifs.length,'la première lecture est gardée (acc.tvx.cb), rien n’est proposé');
// ── 2. Des trades : le solde suit le P&L réalisé, rien ──
await soldes({'demo|71':[{cid:71,td:J,pnl:300,amt:52300,ts:ts+60e3}]});
E=await etat();ok(E.cb.amt===52300&&!E.ret.length,'un solde qui suit tes trades (+$300) : rien');
// ── 3. Les commissions et une petite sortie : rien ──
await p.evaluate(C=>{const a=getUserData().accounts[C.f];a.funded.tv={frais:1.3,trades:[{id:'1-2',sym:'MNQZ6',qty:1,sens:'L',ent:21000,sor:21010,brut:20,date:C.auj,t0:'15:31:00',t1:'15:33:00',sec:120,o:'x'}],fraisJour:{}}},C);
await soldes({'demo|71':[{cid:71,td:J,pnl:320,amt:52316,ts:ts+120e3}]});
E=await etat();ok(!E.ret.length,'un trade et sa commission ($4 de moins que le P&L réalisé) : rien');
await soldes({'demo|71':[{cid:71,td:J,pnl:320,amt:52236,ts:ts+180e3}]});
E=await etat();ok(!E.ret.length,'une sortie de $80 (sous $100 et la marge des commissions) : rien');
// ── 4. Une sortie de $1,500 sans trade : proposée ──
await soldes({'demo|71':[{cid:71,td:J,pnl:320,amt:50736,ts:ts+240e3}]});
E=await etat();
ok(E.ret.length===1&&E.ret[0].m===1500&&E.ret[0].td===J&&E.ret[0].e==='','le solde baisse de $1,500 sans trade : proposé comme un payout');
ok(E.notifs.length===1&&E.notifs[0].m===1500&&E.notifs[0].k===C.f,'la cloche : « Payout détecté »');
ok(E.notifs[0]&&new RegExp('^\\$1,500 sont sortis de '+C.nf.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' le .+, sans trade\\. Un payout \\?').test(E.notifs[0].txt),'… sa phrase : « '+(E.notifs[0]&&E.notifs[0].txt)+' »');
{const b=await p.evaluate(()=>[...document.querySelectorAll('#ntf-banc .ntf-bul')].map(e=>e.innerText.replace(/\s+/g,' ')).join(' | '));
 ok(/Payout détecté/.test(b),'… et sa bulle sur le côté');}
await soldes({'demo|71':[{cid:71,td:J,pnl:320,amt:50736,ts:ts+240e3}]});
await soldes({'demo|71':[{cid:71,td:J,pnl:320,amt:50736,ts:ts+300e3}]});
E=await etat();ok(E.ret.length===1&&E.notifs.length===1,'la même lecture, redite : proposé une seule fois');
// ── 5. D'un jour à l'autre : la fin du jour d'avant comptée ──
await soldes({'demo|71':[{cid:71,td:J,pnl:420,amt:50836,ts:ts+400e3},{cid:71,td:J1,pnl:200,amt:50036,ts:ts+864e5}]});
E=await etat();
ok(E.ret.length===2&&E.ret[1].m===1000&&E.ret[1].td===J1,'le lendemain : +$100 en fin de journée, +$200 le jour même, le solde à −$800 : une sortie de $1,000 proposée');
// ── 6. Jamais un challenge, ni un compte cramé ──
await soldes({'demo|72':[{cid:72,td:J,pnl:0,amt:50000,ts:ts}],'demo|73':[{cid:73,td:J,pnl:0,amt:50000,ts:ts}]});
await soldes({'demo|72':[{cid:72,td:J,pnl:0,amt:47000,ts:ts+60e3}],'demo|73':[{cid:73,td:J,pnl:0,amt:47000,ts:ts+60e3}]});
{const r=await p.evaluate(C=>{const A=getUserData().accounts;return [(A[C.ch].tvx.retraits||[]).length,(A[C.fb].tvx.retraits||[]).length,A[C.ch].tvx.cb.amt]},C);
 ok(r[0]===0&&r[1]===0&&r[2]===47000,'un challenge (un reset fait aussi baisser le solde) et un financé cramé : rien de proposé');}
// ── 7. Un payout déjà enregistré : pas proposé ──
await p.evaluate(C=>{getUserData().accounts[C.f].funded.retraits=[{date:C.auj,montant:700,split:90}]},C);
await soldes({'demo|71':[{cid:71,td:J1,pnl:200,amt:49336,ts:ts+864e5+60e3}]});
E=await etat();ok(E.ret.length===2,'une sortie de $700 déjà enregistrée sur le compte : pas proposée');
await p.evaluate(C=>{getUserData().accounts[C.f].funded.retraits=[]},C);

// ── 8. Le bandeau de la fiche ──
await p.evaluate(C=>{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(b=>b.remove());openPhase('funded');openAccountPage(C.f)},C);await pause(700);
const bandeau=()=>p.evaluate(()=>{const b=document.querySelector('#modal-hero .cvl.tvp');if(!b)return null;const r=b.getBoundingClientRect();
  return {id:b.dataset.tvp,t:b.querySelector('.cvl-t b').textContent,em:b.querySelector('.cvl-t em').textContent,bt:[...b.querySelectorAll('.cvl-b')].map(x=>x.innerText.trim()),
    h:[...b.querySelectorAll('.cvl-b')].map(x=>Math.round(x.getBoundingClientRect().height)),titres:b.querySelectorAll('[title]').length,
    ic:[...b.querySelectorAll('svg.jd-sf,svg.cvl-ic')].map(x=>Math.round(x.getBoundingClientRect().width)),
    premier:b.parentElement.firstElementChild===b,dans:r.left>=-1&&r.right<=innerWidth+1}});
let B=await bandeau();
ok(B&&/^Payout détecté : \$1,000 le .+/.test(B.t)&&B.premier,'en tête de la fiche : « '+(B&&B.t)+' »');
ok(B&&/Ton solde Tradovate est à \$50,036 ; tes trades le portaient à \$51,036\. Un payout \?/.test(B.em),'… le solde lu et celui que tes trades donnaient : « '+(B&&B.em)+' »');
ok(B&&B.bt.join(' | ')==='L’enregistrer | Ce n’est pas un payout'&&B.titres===0&&B.dans,'… « L’enregistrer » et « Ce n’est pas un payout », aucun title, rien ne déborde');
ok(B&&B.ic.length>=2&&B.ic.every(w=>w>0&&w<=20),'… ses symboles à leur taille ('+(B&&B.ic.join(', '))+' px)');
if(mobile)ok(B&&B.h.every(h=>h>=40),'au téléphone : des boutons d’au moins 40 px ('+(B&&B.h.join(', '))+')');
await shot('bandeau');

// ── 9. « L’enregistrer » : la fenêtre déjà remplie ──
await p.click('#modal-hero .cvl.tvp .cvl-b.or');await p.waitForSelector('.cpf-dlg [data-k="montant"]');await pause(300);
{const d=await p.evaluate(()=>{const o=document.querySelector('.cpf-dlg');return {t:(o.querySelector('h3,.cpf-dlg-h,[class*=titre]')||{}).textContent||o.innerText.split('\n')[0],
   m:o.querySelector('[data-k="montant"]').value,date:o.querySelector('[data-k="date"]').value,ok:o.querySelector('[data-ok]').textContent.trim(),txt:(o.querySelector('.cpf-dlg-t')||{}).textContent||''}});
 const fr=await p.evaluate(j=>new Date(j+'T00:00:00').toLocaleDateString('fr-FR'),J1);
 ok(/Payout détecté/.test(d.t)&&d.m==='1000'&&d.date===fr&&d.ok==='L’enregistrer','la fenêtre « Payout détecté » : $1000, le '+d.date+', « '+d.ok+' »');
 ok(/\$1,000/.test(d.txt)&&/sort du solde/.test(d.txt),'… ce qui est sorti, c’est ton payout (ta part) : « '+d.txt+' »');}
await shot('fenetre');
await p.click('.cpf-dlg [data-ok]');await pause(900);
E=await etat();
ok(E.payouts.some(x=>x.m===1000&&x.d===J1)&&E.brut.some(x=>x.m===1000&&x.tvp===E.ret[1].id),'le payout est sur le compte, à son jour, relié à la proposition (son cycle repart)');
ok(E.cpta.some(r=>r.d===J1&&r.v===1000),'… dans la comptabilité, ce qui est sorti : ta part ('+E.cpta.map(r=>'$'+r.v).join(', ')+')');
ok(E.ret[1].e==='fait'&&!E.notifs.some(x=>x.td===J1),'la proposition est faite, sa notification s’efface');
B=await bandeau();
ok(B&&/^Payout détecté : \$1,500/.test(B.t),'le bandeau passe à la proposition suivante : « '+(B&&B.t)+' »');
// Son certificat : dans la vitrine du coffre-fort.
{const v=await p.evaluate(C=>{const r=(getUserData().accounting.payouts||[]).filter(x=>x.date===C.J1).pop();const D=a2Donnees(getUserData());
   const la=r&&D.pays.some(x=>x.id===r.id);if(la)vcOuvrir('pay',r.id);return {la,id:r&&r.id}},Object.assign({J1},C));await pause(900);
 const o=await p.evaluate(()=>{const e=document.getElementById('vc-ov');return !!e&&e.getClientRects().length>0});
 ok(v.la&&o,'son certificat est prêt : dans la vitrine, la fenêtre du certificat s’ouvre');
 await p.keyboard.press('Escape');await pause(500);
 await p.evaluate(()=>{const e=document.getElementById('vc-ov');if(e&&e.getClientRects().length&&typeof vcFermer==='function')vcFermer()});await pause(300);}

// ── 10. « Ce n’est pas un payout » ──
await p.click('#modal-hero .cvl.tvp .cvl-b:not(.or)');await pause(500);
E=await etat();B=await bandeau();
ok(E.ret[0].e==='non'&&!B&&!E.notifs.length,'« Ce n’est pas un payout » : la proposition s’efface, le bandeau et la notification aussi');
await soldes({'demo|71':[{cid:71,td:J1,pnl:200,amt:49336,ts:ts+864e5+60e3},{cid:71,td:J,pnl:420,amt:50836,ts:ts+400e3}]});
E=await etat();ok(E.ret.filter(r=>!r.e).length===0,'… elle ne revient pas');

// ── 11. Depuis la notification ; une fenêtre annulée laisse la proposition ──
await p.evaluate(()=>switchView('home'));await pause(500);
await soldes({'demo|71':[{cid:71,td:J2,pnl:0,amt:47336,ts:ts+2*864e5}]});
E=await etat();const n=E.notifs.find(x=>x.td===J2);
ok(n&&n.m===2000,'le surlendemain, une sortie de $2,000 : proposée');
await p.evaluate(n=>{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(b=>b.remove());notifAller('tvx-payout',n.k,n.id.slice(('tvp-'+n.k+'-').length))},n);
await p.waitForSelector('.cpf-dlg [data-k="montant"]',{timeout:4000}).catch(()=>{});await pause(300);
{const d=await p.evaluate(()=>({vue:currentView,m:(document.querySelector('.cpf-dlg [data-k="montant"]')||{}).value}));
 ok(d.vue==='account'&&d.m==='2000','la notification ouvre la fiche du compte et la fenêtre déjà remplie ($'+d.m+')');}
await p.keyboard.press('Escape');await pause(500);
E=await etat();B=await bandeau();
ok(!E.payouts.some(x=>x.m===2000)&&E.ret.some(r=>r.td===J2&&!r.e)&&B&&/\$2,000/.test(B.t),'la fenêtre annulée : rien d’enregistré, la proposition attend (le bandeau la montre)');
await shot('notif');

// ── 12. La synchro en pause : les soldes ne sont plus lus ──
const nAvant=E.ret.length;
await p.evaluate(()=>localStorage.setItem('jd-tvx-on','0'));
await soldes({'demo|71':[{cid:71,td:J2,pnl:0,amt:44336,ts:ts+2*864e5+60e3}]});
E=await etat();ok(E.cb.amt===47336&&E.ret.length===nAvant,'la synchro en pause : rien n’est lu');
await p.evaluate(()=>localStorage.removeItem('jd-tvx-on'));

// ── 13. La synchro n'est qu'au compte de Hichem (31 octobre 2026) : un autre membre, puis une adresse voisine de celle d'un admin (l'autre admin a la synchro depuis le 8 novembre 2026), n'ont rien du payout
// détecté — ni lecture des soldes, ni proposition, ni « Payout détecté » dans la cloche, ni bandeau, ni fenêtre ──
for(const em of ['t@e.fr','eyniss.bouzned@outlook.fr']){
  const qui=em==='t@e.fr'?'un membre':'l’adresse voisine d’un admin';
  await p.evaluate(e=>{currentUser=Object.assign({},currentUser,{email:e});tvxDemarrer();switchView('home')},em);await pause(300);
  await soldes({'demo|71':[{cid:71,td:J2,pnl:0,amt:41336,ts:ts+2*864e5+120e3}]});
  E=await etat();
  ok(E.cb.amt===47336&&E.ret.length===nAvant,qui+' : les soldes ne sont pas lus, rien n’est proposé');
  ok(!E.notifs.length,qui+' : la cloche n’a pas de « Payout détecté » (celui qui y était en part)');
  await p.evaluate(C=>{openPhase('funded');openAccountPage(C.f)},C);await pause(700);
  ok(!(await bandeau()),qui+' : la proposition qui attendait ne se montre pas en tête de la fiche');
  await p.evaluate(C=>{switchView('home');const x=(getUserData().accounts[C.f].tvx.retraits||[]).find(r=>!r.etat);tvpOuvrir(C.f,x&&x.id);notifAller('tvx-payout',C.f,x&&x.id)},C);await pause(600);
  ok(await p.evaluate(()=>!document.querySelector('.cpf-dlg [data-k="montant"]')&&currentView!=='account'),qui+' : ni la fiche ni la fenêtre ne s’ouvrent depuis une notification');
}

ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
