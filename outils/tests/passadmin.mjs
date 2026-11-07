// La réserve des créateurs du Pass (outils/communaute/pass-admin.js ; 31 octobre 2026) : sur les comptes de Hichem et d'Eyniss
// seulement (l'adresse Gmail lue sans points ni « +étiquette »), les Mint’or remontent à 1 000 000 dès qu'ils passent sous 500 000,
// avec une ligne « Réserve des créateurs (essais) » au Grand Livre ; jamais pour un autre membre, jamais dans la vue admin d'un
// membre ; les Mint’or ne sont pas publiés ; la plaque et le Pass montrent le solde sans déborder.
//   node passadmin.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {passDemo} from './passdemo.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(9136+(W%11),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
// Les tâches du Minotor Pass qui se cochent toutes seules (7 novembre 2026) sont coupées : les Mint’or de ce test restent les siens.
await p.evaluate(()=>{window.JD_TACHES_AUTO=false});
await empireGros(p);await communaute(p,{dm:true});await passDemo(p);
await p.evaluate(()=>{window.__sv=0;const f=window.psSauverVite;window.psSauverVite=function(){window.__sv++;return f.apply(this,arguments)}});

const essai=(email,dr,o)=>p.evaluate(([email,dr,o])=>{
  currentUser.email=email;const P0=psEtat();P0.dr=dr;const n0=P0.tx.filter(t=>t.k==='createurs').length;
  const avVue=window.adminVueActive;if(o&&o.vue)window.adminVueActive=()=>true;
  let P;try{P=psEtat()}finally{if(o&&o.vue)window.adminVueActive=avVue}
  const n1=P.tx.filter(t=>t.k==='createurs').length;
  return {dr:P.dr,nouv:n1-n0,l:P.tx[0]&&P.tx[0].l,k:P.tx[0]&&P.tx[0].k,trace:P.tx[0]&&P.tx[0].dr};
},[email,dr,o||null]);

let r=await essai('hichemgff@gmail.com',1000);
ok(r.dr===1000000&&r.nouv===1&&r.k==='createurs'&&r.l==='Réserve des créateurs (essais)'&&r.trace===999000,
  'Hichem à 1 000 Mint’or : la réserve remonte à 1 000 000, une ligne au Grand Livre (+999 000) — '+JSON.stringify(r));
r=await essai('hichemgff@gmail.com',600000);
ok(r.dr===600000&&r.nouv===0,'au-dessus de 500 000 : rien ne bouge ('+r.dr+')');
r=await essai('eyniss.bouzned@gmail.com',5);
ok(r.dr===1000000&&r.nouv===1,'Eyniss (eyniss.bouzned@gmail.com) : remontée à 1 000 000');
r=await essai('Eyniss.Bouzned+essai@GMAIL.com',0);
ok(r.dr===1000000&&r.nouv===1,'la même adresse avec majuscules, points et « +étiquette » : reconnue');
r=await essai('eynissbouzned@gmail.com',42);
ok(r.dr===1000000&&r.nouv===1,'eynissbouzned@gmail.com (sans le point) : reconnue');
for(const e of ['tom@jedusor.fr','hichemgff@gmail.co','hichemgff@gmail.com.exemple.fr','hichem.gff@outlook.com','']){
  r=await essai(e,5);ok(r.dr===5&&r.nouv===0,'un autre compte ('+(e||'sans adresse')+') : ses Mint’or restent à 5');
}
r=await essai('hichemgff@gmail.com',5,{vue:true});
ok(r.dr===5&&r.nouv===0,'dans la vue admin d’un membre : rien ne se remplit');
const pub=await p.evaluate(()=>{currentUser.email='hichemgff@gmail.com';psEtat();const o=psPublic();return {cles:o?Object.keys(o):[],txt:JSON.stringify(o||{})}});
ok(!pub.cles.includes('dr')&&!/1000000/.test(pub.txt),'les Mint’or ne sont jamais publiés (public/{uid}.pass : '+pub.cles.join(', ')+')');

// À l'écran : le solde dans la plaque et le Pass, rien ne déborde.
await p.evaluate(()=>{PS.ver++;PS.memo=null;PS3.ko=true;switchView('commu');soc.onglet='pass';PSU.onglet='saison';renderCommu()});
await p.waitForTimeout(1500);
const vu=await p.evaluate(()=>{
  const ps=document.getElementById('ps')||document.querySelector('.ps-salle');
  const net=s=>(s||'').replace(/[  ]/g,' ');
  const txt=net(ps&&ps.innerText);
  // la piste défile à l'horizontale (ses cartes hors de l'écran sont voulues) : on mesure la page et la plaque du haut
  const plq=document.getElementById('ps-plq'), deb=[];
  if(plq&&plq.scrollWidth>plq.clientWidth+1)deb.push('plaque '+plq.scrollWidth+' > '+plq.clientWidth);
  const q=plq&&plq.getBoundingClientRect();
  const dans=plq?[...plq.querySelectorAll('*')].filter(e=>!e.children.length&&/1 000 000/.test(net(e.textContent))).map(e=>{const r=e.getBoundingClientRect();return r.left>=q.left-1&&r.right<=q.right+1}):[];
  return {million:/1 000 000/.test(txt),deb,large:document.documentElement.scrollWidth>innerWidth+1,plq:!!plq,dans};
});
ok(vu.million,'le Pass montre « 1 000 000 » Mint’or');
ok(!vu.deb.length&&!vu.large,'rien ne déborde à '+W+' px (la page, la plaque du haut)'+(vu.deb.length?' · '+vu.deb.join(' | '):''));
ok(vu.dans.every(Boolean),'dans la plaque, « 1 000 000 » tient dans sa place ('+JSON.stringify(vu.dans)+')');
await p.screenshot({path:S+'shots/passadmin_'+W+'.png'});
ok(!natives,'aucune boîte native');
await fin();
