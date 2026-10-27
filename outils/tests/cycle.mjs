// Le cycle d'un financé sur sa carte : buffer → payout n°N → payout disponible,
// et retour au payout suivant après un retrait. Mode boss : seulement en route.
//   node cycle.mjs [1440 900]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8428,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});
// Le cas de la capture : TPT 25K financé, +2 754 $, un payout de 987 $ retiré, objectif de 1 500 $
const poser=(gain,retraits,extra)=>p.evaluate(([gain,retraits,extra])=>{
  const d=getUserData();
  Object.values(d.accounts).forEach(a=>{if(a.phase==='funded')a.state='passed'});
  const jours=[];let r=gain;for(let i=0;i<8;i++){const v=i<7?Math.round(gain/8):r;r-=v;jours.push({date:'2026-09-'+String(10+i).padStart(2,'0'),pl:v,status:'validated'})}
  d.accounts['TPT-T']=Object.assign({phase:'funded',state:'active',size:25000,propFirm:'Take Profit Trader',displayName:'TPT 1',
    funded:{target:300,phaseTotal:1500,days:jours,retraits:retraits.map((m,i)=>({id:'r'+i,date:'2026-09-2'+i,montant:m}))},challenge:{target:1500,days:[]}},extra||{});
  applyPhase('funded');switchView('dashboard');
},[gain,retraits,extra||null]);
// La carte (outils/comptes/) : le solde, puis les trois instruments (l'étape et sa cible, le reste,
// le retirable), la ligne du cycle, la médaille (son avancement et son mot : « payout n°2 », « payout prêt »…).
const lire=()=>p.evaluate(()=>{const c=document.querySelector('.account-card[data-name="TPT-T"]');if(!c)return null;
  const cells=['Solde '+c.querySelector('.cpt-solde b').textContent].concat([...c.querySelectorAll('.cpt-k')].map(e=>e.textContent.replace(/\s+/g,' ').trim()));
  // la boîte de la carte (offsetWidth, comme geoo.mjs) : sous la charge, son arrivée animée la réduit encore à l'œil
  return {boss:(c.querySelector('.acc-boss')||{}).textContent||'',cells,meta:(c.querySelector('.cpt-ln')||{}).textContent||'',
    fill:+c.dataset.pct,ring:c.querySelector('.cpt-md-n')?(c.querySelector('.cpt-md-n').dataset.v||c.querySelector('.cpt-md-n').textContent.trim())+' % '+((c.querySelector('.cpt-md-c em')||{}).textContent||''):'',h:c.offsetHeight,w:c.offsetWidth}});
await poser(2754,[987],{buffer:1500});await p.waitForTimeout(900);
let r=await lire();
// Ta part sort du compte (27 octobre 2026) : TPT PRO est à 80/20 — le payout de 987 $ demande 987 ÷ 80 % = 1 233,75 $ de profit
// au-dessus du buffer, et seuls 80 % de ce qui dépasse le buffer se retirent.
ok(r&&/Payout n°2/.test(r.cells[1])&&/27,734/.test(r.cells[1])&&/967/.test(r.cells[2]),'buffer passé, payout retiré : objectif « Payout n°2 » $27,734, reste $967 ('+r.cells.join(' | ')+')');
ok(Math.round(r.fill)===22&&/^22 %/.test(r.ring),'la médaille suit le payout en cours : '+r.ring);
ok(!r.boss,'pas de mode boss à 22 %');
ok(/Buffer ✓/.test(r.meta)&&/Retirable \$214/.test(r.meta),'ligne du bas : '+r.meta);
await p.screenshot({path:S+'shots/cycle_payout.png',clip:await p.evaluate(()=>{const b=document.querySelector('.account-card[data-name="TPT-T"]').getBoundingClientRect();return {x:b.x-6,y:b.y-6,width:b.width+12,height:b.height+12}})});
// Dans la dernière ligne droite : mode boss en dollars
await poser(3300,[987],{buffer:1500});await p.waitForTimeout(700);r=await lire();
ok(/Payout dans\s*\$421/.test(r.boss)&&!/%/.test(r.boss),'mode boss en route : « '+r.boss+' »');
// Payout disponible : l'anneau se valide, pas de mode boss
await poser(3800,[987],{buffer:1500});await p.waitForTimeout(700);r=await lire();
ok(/^100 % payout prêt/.test(r.ring)&&/dispo/i.test(r.cells[2])&&!r.boss&&/Payout n°2 dispo/.test(r.meta),'payout disponible : médaille pleine « payout prêt », « '+r.meta+' », pas de mode boss '+JSON.stringify([r.ring,r.cells[2],r.boss]));
// Après le retrait, le cycle repart vers le payout n°3
await poser(3700,[987,1200],{buffer:1500});await p.waitForTimeout(700);r=await lire();
ok(/Payout n°3/.test(r.cells[1])&&!/payout prêt/.test(r.ring),'après le retrait : cap sur le payout n°3 ('+r.ring+')');
// Avant le buffer
await poser(1300,[],{buffer:1500});await p.waitForTimeout(700);r=await lire();
ok(/Buffer/.test(r.cells[1])&&/26,500/.test(r.cells[1])&&/Buffer dans\s*\$200/.test(r.boss),'avant le buffer : « '+r.cells[1]+' », boss « '+r.boss+' »');
// Payout visé saisi
await poser(2754,[987],{payoutVise:2000,buffer:1500});await p.waitForTimeout(700);r=await lire();
ok(/29,000/.test(r.cells[1])&&/^11 %/.test(r.ring),'payout visé de $2,000 (à 80 %) : objectif $29,000, médaille '+r.ring);
// Sans buffer saisi : la règle de la firme (comparateur) — Take Profit Trader PRO : buffer = drawdown, 1 500 $ sur un 25K
await poser(1300,[]);await p.waitForTimeout(700);r=await lire();
ok(/Buffer/.test(r.cells[1])&&/26,500/.test(r.cells[1]),'sans buffer saisi : la règle de TPT (buffer $1,500) ('+r.cells.join(' | ')+' · '+r.meta+')');
// Le cas de l'utilisateur : +2 902 $, 987 $ retirés (609 + 378), solde 26 915 $ → retirable 415 $ (au-dessus des 1 500 $)
await poser(2902,[609,378]);await p.waitForTimeout(700);r=await lire();
const pv=await p.evaluate(()=>{const c=document.querySelector('.account-card[data-name="TPT-T"]');return (c.querySelector('.cpt-pl')||{}).textContent||''});
ok(/26,915/.test(r.cells[0])&&r.cells.some(x=>/Retirable\s*\$332/.test(x))&&/1,915/.test(pv),'TPT 25K, solde $26,915 : retirable $332 (ta part, 80 % des $415 au-dessus du buffer), anneau '+pv+' ('+r.cells.join(' | ')+')');
// 0 saisi : aucun buffer, choisi (aucune étape buffer)
await poser(1300,[],{buffer:0});await p.waitForTimeout(700);r=await lire();
ok(!/Buffer/.test(r.cells.join(' ')+r.meta+r.boss)&&/Payout n°1/.test(r.cells[1])&&/26,875/.test(r.cells[1]),'buffer à 0 : cap sur le payout n°1 (1 500 $ ÷ 80 %) ('+r.cells.join(' | ')+' · '+r.meta+')');
await poser(973,[104],{buffer:0});await p.waitForTimeout(700);r=await lire();
ok(!/Buffer/.test(r.cells.join(' ')+r.meta)&&/Payout n°2/.test(r.meta),'buffer à 0, après un payout : « '+r.meta+' » ('+r.cells.join(' | ')+')');
// Une firme sans règle de buffer : rien
await poser(1300,[],{propFirm:'Firme inconnue',displayName:'Inconnue 25K'});await p.waitForTimeout(700);r=await lire();
ok(!/Buffer/.test(r.cells.join(' ')+r.meta+r.boss),'firme sans règle : aucune étape buffer ('+r.cells.join(' | ')+')');
await p.screenshot({path:S+'shots/cycle_sansbuffer.png',clip:await p.evaluate(()=>{const b=document.querySelector('.account-card[data-name="TPT-T"]').getBoundingClientRect();return {x:b.x-6,y:b.y-6,width:b.width+12,height:b.height+12}})});
// La carte garde sa taille
// Apex (règle du comparateur : safety net de $26,100 sur un 25K, payout plafonné à $1,000) : le retirable s'arrête au
// plafond de la firme, et repart après un retrait
await poser(2400,[],{propFirm:'Apex',displayName:'Apex 25K'});await p.waitForTimeout(700);r=await lire();
ok(/Payout n°1 dispo/.test(r.meta)&&/Retirable\s*\$1,000/.test(r.meta)&&r.cells.some(x=>/Retirable\s*\$1,000\s*plafond \$1,000/.test(x)),'Apex 25K à +$2,400 : buffer $1,100, retirable plafonné à $1,000 (« '+r.meta+' » · '+r.cells.join(' | ')+')');
await poser(2400,[1300],{propFirm:'Apex',displayName:'Apex 25K'});await p.waitForTimeout(700);r=await lire();
ok(!/Payout dispo/.test(r.meta)&&!/^✓/.test(r.ring),'Apex après retrait : la course repart ('+r.meta+')');
ok(r.h===599&&r.w===320,'la carte garde sa taille : '+r.w+'×'+r.h);
ok(!errs.length,'aucune erreur '+errs.slice(0,3).join(' ; '));
await fin();
