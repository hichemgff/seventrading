// Profil privé : le bandeau du classement et de « Comparer » dit pourquoi on n'y apparaît pas,
// et « Passer en public » y remet le trader ; les séances partagées tiennent sous 1 Mo.
//   node socprive.mjs [largeur hauteur]
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8764,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);await communaute(p);
const recharger=async()=>{await p.evaluate(()=>{soc.posts=null;soc.public=null;soc.partage=null;soc.privs=null;renderCommu()});await p.waitForTimeout(1800)};
await p.evaluate(()=>{const d=getUserData();d.social=Object.assign({},d.social,{pseudo:'TomJedusor',visible:true,cmp:true,prive:true});socOnglet('classement');switchView('commu')});
await recharger();
const c1=await p.evaluate(()=>({b:(document.querySelector('.soc-prive-b')||{}).innerText||'',moi:[...document.querySelectorAll('#soc-host :is(.cc-pod-n,.cc-cl-nom) b')].map(x=>x.textContent).includes('TomJedusor'),
  pub:JSON.stringify({v:__db['public/moi'].visible,pr:__db['public/moi'].prive}),cases:document.getElementById('soc-visible').checked}));
ok(/profil est privé/i.test(c1.b)&&/classement/.test(c1.b)&&!c1.moi,'privé : bandeau affiché, absent du classement ('+c1.pub+')');
await p.screenshot({path:S+'shots/socprive_'+W+'.png'});
await p.evaluate(()=>socOnglet('comparer'));await p.waitForTimeout(1500);
ok(await p.evaluate(()=>!!document.querySelector('.soc-prive-b')),'le bandeau est aussi sur « Comparer »');
ok(await p.evaluate(()=>!Object.keys(__db['partage/moi'].jours||{}).length),'privé : aucune séance partagée');
// Passer en public : fenêtre maison, puis le classement et Comparer
await p.evaluate(()=>{socOnglet('classement')});await p.waitForTimeout(800);
await p.click('.soc-prive-go');await p.waitForTimeout(400);
const dlg=await p.evaluate(()=>!!document.querySelector('.jda-ov.on,.jda.on')||/Passer ton profil en public/.test(document.body.innerText));
ok(dlg,'confirmation en fenêtre maison');
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^Passer en public$/.test(b.textContent.trim())&&b.offsetParent&&!b.classList.contains('soc-prive-go'));b&&b.click()});
await p.waitForTimeout(2200);
const c2=await p.evaluate(()=>({b:!!document.querySelector('.soc-prive-b'),prive:!!getUserData().social.prive,pub:__db['public/moi'].visible===true&&!__db['public/moi'].prive,
  moi:[...document.querySelectorAll('#soc-host :is(.cc-pod-n,.cc-cl-nom) b')].map(x=>x.textContent).includes('TomJedusor'),jours:Object.keys(__db['partage/moi'].jours||{}).length}));
ok(!c2.b&&!c2.prive&&c2.pub&&c2.moi,'public : plus de bandeau, dans le classement '+JSON.stringify(c2));
ok(c2.jours>0,'public : séances partagées pour « Comparer » ('+c2.jours+' jours)');
// Taille : beaucoup de trades → le document reste sous 1 Mo, les jours récents gardés
const t=await p.evaluate(()=>{
  const d=JSON.parse(JSON.stringify(getUserData())), a=Object.values(d.accounts)[0], pd=a[a.phase||'challenge']||a.challenge;
  pd.tv=pd.tv||{trades:[]};const L=[];const now=Date.now();
  for(let j=0;j<110;j++){const iso=new Date(now-j*864e5).toISOString().slice(0,10);for(let k=0;k<120;k++)L.push({id:j+'-'+k,sym:'MNQZ6',qty:2,sens:'L',ent:21000.25,sor:21010.5,brut:41,date:iso,t0:'15:31:02',t1:'15:35:09',sec:247})}
  pd.tv.trades=L;
  const J=socTradesPartages(d);const ks=Object.keys(J).sort();
  return {taille:JSON.stringify(J).length,jours:ks.length,dernier:ks[ks.length-1],auj:new Date(now).toISOString().slice(0,10)};
});
ok(t.taille<=850000&&t.jours<110&&t.dernier===t.auj,'13 200 trades : '+Math.round(t.taille/1024)+' Ko, '+t.jours+' jours gardés (les plus récents)');
ok(natives===0,'aucune fenêtre native');
console.log(errs.length?errs.slice(0,5):'NO ERRORS');
await fin();
