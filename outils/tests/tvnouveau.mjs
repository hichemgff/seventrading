// Le nouveau compte Tradovate détecté tout seul (outils/tradovate/nouveau.js ; une des idées de la synchro, 18 octobre
// 2026 : « un challenge acheté apparaît dans Tradovate, et Minotor le propose aussitôt : le compte, et sa dépense au prix
// du comparateur ; il devine la firme quand il le peut, sinon tu la choisis ») : la devinette (préfixes, compte financé
// « PA- », surnom, taille de Tradovate ou du nom, rien d'inventé), la cloche et sa bulle (une fois par compte), la feuille
// (firme devinée, phase, formule, taille, le compte du comparateur, l'achat), « Créer et relier » (le compte de
// l'assistant, son achat, relié à Tradovate, ses trades qui arrivent), une firme qu'on choisit, un financé sans achat,
// « Il existe déjà », « Ignorer ce compte », « Pas maintenant », Mon profil, le clavier ; rien de natif, aucun title.
//   node tvnouveau.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8483+(W<700?1:0),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const pause=ms=>p.waitForTimeout(ms);
const shot=n=>p.screenshot({path:S+'shots/tvn_'+n+'_'+W+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
// ── 0. La synchro n'est qu'au compte de Hichem (31 octobre 2026) : pour un membre, puis une adresse voisine de celle d'un admin (l'autre admin a la synchro depuis le 8 novembre 2026), un compte qui
// apparaît dans Tradovate ne se propose pas — ni cloche, ni bulle, ni feuille, même depuis une notification restée là.
for(const em of ['t@e.fr','eyniss.bouzned@outlook.fr']){
  const r=await p.evaluate(async em=>{
    window.fbFns=null;currentUser={uid:'u-tvn',email:em};
    tvxDemarrer();
    window.postMessage({source:'minotor-tvx-ext',type:'hello'},location.origin);
    window.postMessage({source:'minotor-tvx-ext',type:'comptes',liste:[{cle:'demo|601',env:'demo',id:601,nom:'APEX-601',taille:50000}]},location.origin);
    await new Promise(r=>setTimeout(r,400));
    const N=notifEtat(getUserData());
    notifAller('tvx-compte','demo|601');tvnOuvrir('demo|601');
    await new Promise(r=>setTimeout(r,300));
    return {notif:(N.liste||[]).some(x=>x.t==='tvx-compte'),nv:Object.keys(N.nv||{}).some(k=>/^tvn:/.test(k)),
      bulle:!!document.querySelector('#ntf-banc .ntf-bul'),feuille:!!document.getElementById('tvn')};
  },em);
  const qui=em==='t@e.fr'?'un membre':'l’adresse voisine d’un admin';
  ok(!r.notif&&!r.nv&&!r.bulle,qui+' : un compte Tradovate qui apparaît ne se propose pas (ni cloche, ni bulle)');
  ok(!r.feuille,qui+' : la feuille « Nouveau compte Tradovate » ne s’ouvre pas, même depuis une notification');
}
// Hichem : la synchro, et tout ce qui suit.
await p.evaluate(()=>{
  window.fbFns=null;currentUser={uid:'u-tvn',email:'hichemgff@gmail.com'};
  window.__page=[];window.addEventListener('message',e=>{if(e.data&&e.data.source==='minotor-tvx-page')window.__page.push(e.data)});
  tvxDemarrer();
  window.postMessage({source:'minotor-tvx-ext',type:'hello'},location.origin);
});
await pause(300);

// ── 1. La devinette ──
{const r=await p.evaluate(()=>{const D=c=>{const x=tvnDevine(c);return x.f+'|'+x.type+'|'+x.t};
  return {apex:D({nom:'APEX-123456-07',taille:50000}),pa:D({nom:'PA-APEX-123456-02'}),tpt:D({nom:'TPTA0012345',taille:100000}),mff:D({nom:'MFFUEVRPD12345'}),
    surnom:D({nom:'S1OCT2512345678',nickname:'Topstep 150K'}),nom50:D({nom:'LUCID-50K-0001'}),inconnu:D({nom:'XYZ-0001'}),live:D({nom:'APEX-LIVE-778'})}});
 ok(r.apex==='apex|challenge|50000','« APEX-123456-07 » : Apex, un challenge, 50K (la taille de Tradovate)');
 ok(r.pa==='apex|funded|0','« PA-APEX-… » : un compte financé d’Apex (sans taille : à choisir)');
 ok(r.tpt==='tpt|challenge|100000'&&r.mff.startsWith('mff|challenge'),'« TPT… » : Take Profit Trader ; « MFFU… » : My Funded Futures');
 ok(r.surnom==='topstep|challenge|150000','un nom muet, mais son surnom « Topstep 150K » : Topstep, 150K');
 ok(r.nom50==='lucid|challenge|50000','« LUCID-50K-… » : Lucid, la taille lue dans le nom');
 ok(r.inconnu==='|challenge|0','un nom qu’on ne sait pas lire : aucune firme inventée');
 ok(r.live.startsWith('apex|live'),'« LIVE » dans le nom : un compte live');}

// ── 2. Un compte apparaît dans Tradovate : la cloche le propose, une fois ──
const comptes=liste=>p.evaluate(l=>window.postMessage({source:'minotor-tvx-ext',type:'comptes',liste:l},location.origin),liste);
await comptes([{cle:'demo|501',env:'demo',id:501,nom:'APEX-778899-03',nickname:'',taille:50000}]);
await pause(500);
{const n=await p.evaluate(()=>{const N=notifEtat(getUserData()),x=(N.liste||[]).find(y=>y.id==='tvn-demo|501');
   return {x,bulle:[...document.querySelectorAll('#ntf-banc .ntf-bul')].map(e=>e.innerText.replace(/\s+/g,' ')).join(' | '),
     txt:x?ntfContenu(x).b.replace(/<[^>]+>/g,''):''}});
 ok(n.x&&n.x.firme==='Apex Trader Funding'&&n.x.taille===50000,'la cloche : « Nouveau compte Tradovate », Apex 50K deviné');
 ok(/APEX-778899-03 est apparu dans Tradovate : Apex Trader Funding \$50K \?/.test(n.txt),'… sa phrase : « '+n.txt+' »');
 ok(/Nouveau compte Tradovate/.test(n.bulle),'… et sa bulle sur le côté');}
await comptes([{cle:'demo|501',env:'demo',id:501,nom:'APEX-778899-03',nickname:'',taille:50000}]);await pause(300);
ok(await p.evaluate(()=>(notifEtat(getUserData()).liste||[]).filter(y=>y.id==='tvn-demo|501').length===1),'revu dans le flux : proposé une seule fois');

// ── 3. La feuille, depuis la notification ──
await p.evaluate(()=>{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(b=>b.remove());notifAller('tvx-compte','demo|501')});await pause(500);
const feuille=()=>p.evaluate(()=>{const ov=document.getElementById('tvn');if(!ov)return null;const q=s=>ov.querySelector(s);
  const ch=s=>[...ov.querySelectorAll(s)].filter(b=>b.getAttribute('aria-checked')==='true').map(b=>b.innerText.trim());
  return {titre:(q('#tvn-t')||{}).textContent,sous:(q('.tvn-tete p')||{}).textContent,firme:(q('.tvn-gr-b .tvn-li-t b')||{}).textContent||'',par:(q('.tvn-gr-b .tvn-li-t em')||{}).textContent||'',
    phase:ch('.tvn-seg [role=radio]'),formule:ch('.tvn-ch[aria-label="La formule"] [role=radio]'),taille:ch('.tvn-ch[aria-label="La taille"] [role=radio]'),
    recap:(q('.tvn-recap')||{}).innerText||'',achat:(q('.tvn-sw-l')||{getAttribute:()=>null}).getAttribute('aria-checked'),achatTxt:(q('.tvn-sw-l em')||{}).textContent||'',
    ok:!!q('.tvn-pied .tvn-or:not([disabled])'),focus:document.activeElement&&document.activeElement.closest('#tvn')?document.activeElement.getAttribute('data-f'):'',
    dialog:(q('[role=dialog]')||{getAttribute:()=>''}).getAttribute('aria-modal')}});
let F=await feuille();
ok(F&&F.titre==='Nouveau compte Tradovate'&&/APEX-778899-03 · Démo · \$50,000/.test(F.sous)&&F.dialog==='true','la feuille : « Nouveau compte Tradovate », le compte, Démo, $50,000 (dialogue modal)');
ok(F&&F.firme==='Apex Trader Funding'&&/Devinée d’après son nom « APEX-778899-03 »/.test(F.par),'la prop firm devinée, et d’où : « '+(F&&F.par)+' »');
ok(F&&F.phase.join()==='Challenge'&&F.formule.length===1&&F.taille.join()==='$50K','Challenge, une formule choisie ('+(F&&F.formule)+'), la taille de Tradovate ($50K)');
ok(F&&/Objectif/.test(F.recap)&&/Drawdown/.test(F.recap)&&F.achat==='true'&&/le prix du comparateur/.test(F.achatTxt),'le compte du comparateur ('+(F&&F.recap.replace(/\s+/g,' '))+'), l’achat dans la comptabilité (« '+(F&&F.achatTxt)+' »)');
ok(F&&F.ok&&F.focus==='ok','« Créer et relier » prêt, le focus dessus');
await shot('feuille');
// La formule et la taille se changent ; le compte suit.
{const r=await p.evaluate(async()=>{const ov=document.getElementById('tvn');const L=[...ov.querySelectorAll('.tvn-ch[aria-label="La formule"] [role=radio]')];
   const autre=L.find(b=>b.getAttribute('aria-checked')!=='true');autre.click();await new Promise(r=>setTimeout(r,120));
   const f2=[...document.querySelectorAll('#tvn .tvn-ch[aria-label="La formule"] [role=radio]')].filter(b=>b.getAttribute('aria-checked')==='true').map(b=>b.innerText.trim());
   const t=[...document.querySelectorAll('#tvn .tvn-ch[aria-label="La taille"] [role=radio]')].find(b=>/100K/.test(b.innerText));t&&t.click();await new Promise(r=>setTimeout(r,120));
   const t2=[...document.querySelectorAll('#tvn .tvn-ch[aria-label="La taille"] [role=radio]')].filter(b=>b.getAttribute('aria-checked')==='true').map(b=>b.innerText.trim());
   return {f:autre.innerText.trim(),f2,t2,TVN:{p:TVN.p,t:TVN.t}}});
 ok(r.f2.join()===r.f&&r.t2.join()==='$100K'&&r.TVN.t===100000,'une autre formule ('+r.f+'), une autre taille ($100K) : la feuille suit');}
// Au clavier : les flèches dans un groupe de choix, le focus suit.
await p.evaluate(()=>document.querySelector('#tvn .tvn-ch[aria-label="La taille"] [aria-checked=true]').focus());
await p.keyboard.press('ArrowLeft');await pause(150);
{const k=await p.evaluate(()=>({t:TVN.t,f:document.activeElement.getAttribute('data-f')}));
 ok(k.t!==100000&&k.f==='t-'+k.t,'au clavier : ← choisit la taille voisine, le focus la suit ('+k.f+')');}
// Tab reste dans la feuille.
{let dedans=true;for(let i=0;i<30;i++){await p.keyboard.press('Tab');if(!await p.evaluate(()=>!!(document.activeElement&&document.activeElement.closest('#tvn'))))dedans=false}
 ok(dedans,'Tab reste dans la feuille');}
// On revient au 50K et on crée.
await p.evaluate(()=>{TVN.t=50000;tvnAchatAuto();tvnRendre()});await pause(150);
const avant=await p.evaluate(()=>({k:Object.keys(getUserData().accounts),dep:(getUserData().accounting.expenses||[]).length,prix:tvnReglages().prix,nom:tvnFirme(TVN.f).nom}));
await p.click('#tvn .tvn-pied .tvn-or');await pause(900);
{const r=await p.evaluate(a=>{const d=getUserData(),k=Object.keys(d.accounts).filter(x=>!a.k.includes(x)),acc=k.length?d.accounts[k[0]]:null,E=d.accounting.expenses||[];
   return {n:k.length,k:k[0],acc:acc?{firm:acc.propFirm,size:acc.size,phase:acc.phase,cpf:acc.cpf,tvx:acc.tvx,dd:acc.drawdown,obj:acc.challenge&&acc.challenge.target}:null,
     dep:E.length-a.dep,der:E[E.length-1],ouvert:!!document.getElementById('tvn'),vue:currentView,ph:currentPhase,
     carte:!!document.querySelector('.account-card[data-k="'+k[0]+'"],.cpt-c[data-k="'+k[0]+'"]')||[...document.querySelectorAll('.cpt-c .cpt-nom,.account-card')].some(e=>e.textContent.includes(nomDe(k[0]))),
     ready:window.__page.filter(m=>m.type==='ready').pop(),notif:(notifEtat(d).liste||[]).some(y=>y.id==='tvn-demo|501'),
     bulle:[...document.querySelectorAll('#tvx-banc .tvx-toast')].map(e=>e.innerText.replace(/\s+/g,' ')).pop()||''}},avant);
 ok(r.n===1&&r.acc&&r.acc.firm===avant.nom&&r.acc.size===50000&&r.acc.phase==='challenge'&&r.acc.cpf&&r.acc.cpf.f==='apex','« Créer et relier » : le compte Apex 50K, challenge, sa formule du comparateur (cpf)');
 ok(r.acc&&r.acc.dd>0&&r.acc.obj>0,'… ses règles du comparateur (drawdown $'+(r.acc&&r.acc.dd)+', objectif $'+(r.acc&&r.acc.obj)+')');
 ok(r.acc&&r.acc.tvx&&r.acc.tvx.env==='demo'&&r.acc.tvx.id===501&&r.acc.tvx.nom==='APEX-778899-03','… relié à Tradovate (demo|501)');
 ok(r.ready&&r.ready.envoyer.includes('demo|501'),'… et l’extension reçoit l’ordre d’envoyer ses trades');
 ok(r.dep===1&&r.der&&Math.abs(r.der.price-avant.prix)<.01&&r.der.propfirm===avant.nom,'son achat dans la comptabilité, au prix du comparateur ($'+avant.prix+')');
 ok(!r.ouvert&&r.vue==='dashboard'&&r.ph==='challenge'&&r.carte,'la feuille se ferme ; Mes comptes · Challenges montre le nouveau compte');
 ok(!r.notif&&/Compte créé et relié/.test(r.bulle),'la notification s’efface ; une bulle le dit (« '+r.bulle+' »)');
 // Ses trades arrivent : un lot de l'extension va dans son carnet.
 const auj=await p.evaluate(()=>todayISO()), T=h=>Date.parse(auj+'T'+h+'Z');
 await p.evaluate(a=>window.postMessage({source:'minotor-tvx-ext',type:'lot',lot:{id:'demo|501',env:'demo',cid:501,cnom:'APEX-778899-03',at:1,rows:[{id:'9001-9002',sym:'MNQZ6',q:1,pa:21000,pv:21010,vpp:2,tb:a.t0,ts:a.t1,td:a.auj}],rp:[]}},location.origin),{t0:T('13:31:00'),t1:T('13:36:00'),auj});
 await pause(900);
 ok(await p.evaluate(k=>(getUserData().accounts[k].challenge.tv.trades||[]).some(t=>t.id==='9001-9002'&&t.o==='x'),r.k),'ses trades arrivent tout seuls dans son carnet');
 await shot('cree');}

// ── 4. Une firme qu'on ne devine pas : on la choisit ; un financé, sans achat ──
await comptes([{cle:'demo|502',env:'demo',id:502,nom:'XYZ-0001',nickname:'',taille:null}]);await pause(400);
await p.evaluate(()=>{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(b=>b.remove());tvnOuvrir('demo|502')});await pause(400);
{const r=await p.evaluate(()=>{const ov=document.getElementById('tvn');return {p:(ov.querySelector('.tvn-gr-p')||{}).textContent||'',n:ov.querySelectorAll('.tvn-firmes [role=radio]').length,
   choisie:ov.querySelectorAll('.tvn-firmes [aria-checked=true]').length,ok:!!ov.querySelector('.tvn-pied .tvn-or[disabled]')}});
 ok(/ne la devine pas d’après le nom « XYZ-0001 »/.test(r.p)&&r.n>=10&&!r.choisie,'pas de devinette : « '+r.p+' », les '+r.n+' firmes du comparateur à choisir');
 ok(r.ok,'« Créer et relier » attend la prop firm');}
await shot('choisir');
await p.evaluate(()=>{[...document.querySelectorAll('#tvn .tvn-firmes [role=radio]')].find(b=>/Topstep/.test(b.innerText)).click()});await pause(200);
await p.evaluate(()=>{[...document.querySelectorAll('#tvn .tvn-seg [role=radio]')].find(b=>/Financé/.test(b.innerText)).click()});await pause(200);
{const r=await p.evaluate(()=>{const ov=document.getElementById('tvn');return {firme:(ov.querySelector('.tvn-gr-b .tvn-li-t b')||{}).textContent,par:(ov.querySelector('.tvn-gr-b .tvn-li-t em')||{}).textContent,
   formules:[...ov.querySelectorAll('.tvn-ch[aria-label="La formule"] [role=radio]')].map(b=>b.innerText.trim()),achat:(ov.querySelector('.tvn-sw-l')||{getAttribute:()=>'absent'}).getAttribute('aria-checked')}});
 ok(r.firme==='Topstep'&&r.par==='Ton choix','Topstep choisie (« Ton choix »)');
 ok(r.formules.some(f=>/XFA/.test(f))&&r.achat!=='true','en Financé : les formules financées (XFA), sans achat par défaut');}
const avant2=await p.evaluate(()=>({k:Object.keys(getUserData().accounts),dep:(getUserData().accounting.expenses||[]).length}));
await p.click('#tvn .tvn-pied .tvn-or');await pause(900);
{const r=await p.evaluate(a=>{const d=getUserData(),k=Object.keys(d.accounts).filter(x=>!a.k.includes(x)),acc=k.length?d.accounts[k[0]]:null;
   return {acc:acc?{firm:acc.propFirm,phase:acc.phase,tvx:acc.tvx&&acc.tvx.id}:null,dep:(d.accounting.expenses||[]).length-a.dep,ph:currentPhase}},avant2);
 ok(r.acc&&r.acc.firm==='Topstep'&&r.acc.phase==='funded'&&r.acc.tvx===502&&r.dep===0&&r.ph==='funded','un financé Topstep, relié, sans dépense ; Mes comptes · Financés');}

// ── 5. « Il existe déjà » : le relier à un compte de Minotor ──
await comptes([{cle:'demo|503',env:'demo',id:503,nom:'TPT-55555',taille:50000}]);await pause(400);
await p.evaluate(()=>{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(b=>b.remove());tvnOuvrir('demo|503')});await pause(400);
await p.evaluate(()=>{[...document.querySelectorAll('#tvn .tvn-mode [role=radio]')].find(b=>/existe/.test(b.innerText)).click()});await pause(200);
const cible=await p.evaluate(()=>{const b=document.querySelector('#tvn .tvn-lr');return {k:b.getAttribute('data-f').slice(2),dis:!!document.querySelector('#tvn .tvn-pied .tvn-or[disabled]'),n:document.querySelectorAll('#tvn .tvn-lr').length}});
ok(cible.n>0&&cible.dis,'« Il existe déjà » : tes comptes en cours non reliés ('+cible.n+'), « Relier » attend un choix');
await p.evaluate(()=>document.querySelector('#tvn .tvn-lr').click());await pause(150);
await shot('lier');
await p.click('#tvn .tvn-pied .tvn-or');await pause(700);
{const r=await p.evaluate(k=>({tvx:getUserData().accounts[k].tvx,ouvert:!!document.getElementById('tvn')}),cible.k);
 ok(r.tvx&&r.tvx.id===503&&!r.ouvert,'« Relier » : le compte choisi est relié (demo|503), la feuille se ferme');}

// ── 6. « Ignorer ce compte », « Pas maintenant », Échap ──
await comptes([{cle:'demo|504',env:'demo',id:504,nom:'APEX-000004-01',taille:25000},{cle:'demo|505',env:'demo',id:505,nom:'APEX-000005-01',taille:25000}]);await pause(400);
await p.evaluate(()=>{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(b=>b.remove());tvnOuvrir('demo|504')});await pause(300);
await p.click('#tvn [data-f="ign"]');await pause(500);
{const r=await p.evaluate(()=>({ign:!!(getUserData().tvsync&&getUserData().tvsync.ignores&&getUserData().tvsync.ignores['demo|504']),notif:(notifEtat(getUserData()).liste||[]).some(y=>y.id==='tvn-demo|504'),ouvert:!!document.getElementById('tvn')}));
 ok(r.ign&&!r.notif&&!r.ouvert,'« Ignorer ce compte » : plus jamais proposé, sa notification s’efface');}
await p.evaluate(()=>{const b=document.createElement('button');b.id='ret';b.textContent='retour';document.body.appendChild(b);b.focus();tvnOuvrir('demo|505')});await pause(300);
await p.keyboard.press('Escape');await pause(400);
{const r=await p.evaluate(()=>({ouvert:!!document.getElementById('tvn'),f:document.activeElement&&document.activeElement.id,notif:(notifEtat(getUserData()).liste||[]).some(y=>y.id==='tvn-demo|505')}));
 ok(!r.ouvert&&r.f==='ret'&&r.notif,'Échap ferme la feuille, rend le focus ; la proposition reste dans la cloche');}

// ── 7. Mes comptes (Mon profil jusqu'au 9 novembre 2026) : « Créer dans Minotor » à côté d'un compte à relier ──
await p.evaluate(async()=>{openPhase('challenge');await new Promise(r=>setTimeout(r,500))});
{const r=await p.evaluate(()=>{const el=document.getElementById('tvx-pref');const b=el&&[...el.querySelectorAll('.tvx-cree')];return {n:b?b.length:0,txt:el?el.innerText:''}});
 ok(r.n>=1&&/APEX-000005-01/.test(r.txt),'Mes comptes : « Créer dans Minotor » à côté du compte à relier');
 await p.evaluate(()=>{const b=[...document.querySelectorAll('#tvx-pref .tvx-cree')][0];b.click()});await pause(400);
 ok(await p.evaluate(()=>!!document.getElementById('tvn')&&TVN.cle==='demo|505'),'… qui ouvre la feuille de ce compte');
 if(mobile){await pause(500);const m=await p.evaluate(()=>{const s=document.querySelector('#tvn .tvn').getBoundingClientRect(),c=[...document.querySelectorAll('#tvn button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<40).map(b=>b.className+':'+Math.round(b.getBoundingClientRect().height));
   return {bas:Math.round(innerHeight-s.bottom),l:Math.round(s.left),r:Math.round(innerWidth-s.right),petits:c.length,c:c.slice(0,6)}});
  ok(m.bas===0&&m.l===0&&m.r===0,'au téléphone : la feuille monte du bas, sur toute la largeur'+(m.bas===0&&m.l===0&&m.r===0?'':' ('+JSON.stringify(m)+')'));
  ok(!m.petits,'… des cibles de 40 px au moins'+(m.petits?' : '+m.c.join(', '):''))}
 await shot('profil');
 await p.keyboard.press('Escape');await pause(300);}

// ── 8. Rien de natif, aucun title, rien ne déborde ──
await p.evaluate(()=>tvnOuvrir('demo|505'));await pause(400);
{const r=await p.evaluate(()=>{const ov=document.getElementById('tvn'),box=ov.querySelector('.tvn').getBoundingClientRect(),hors=[];
   ov.querySelectorAll('.tvn *').forEach(e=>{const q=e.getBoundingClientRect();if(q.width&&q.height&&(q.right>box.right+1||q.left<box.left-1))hors.push(e.className)});
   return {title:ov.querySelectorAll('[title]').length,sel:ov.querySelectorAll('select,input[type=checkbox]').length,hors:hors.slice(0,4)}});
 ok(!r.title&&!r.sel,'aucune bulle title, aucun menu ni case natifs');
 ok(!r.hors.length,'rien ne déborde de la feuille'+(r.hors.length?' : '+r.hors.join(', '):''));}
ok(!natives,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
