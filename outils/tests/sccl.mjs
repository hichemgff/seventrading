// Communauté → le Classement, section par section (23 octobre 2026, la structure du classement de Lucid à notre matière) :
// les trois choix (Alpha · Payouts · Challenges validés, la période, Tous · Mes abonnements), la période en chiffres, le champion,
// les 2e et 3e (médailles d'or, d'argent et de bronze, visibles), le classement complet, les records, ta place ; seuls les
// payouts certifiés comptent (« Certifier » l'ajoute), les challenges validés publiés jour par jour (comptes réels) ;
// aucun montant (ni $ ni €), profils privés exclus ; le clavier ; rien de natif, rien ne déborde.
//   node sccl.mjs [largeur hauteur]   (1440 900 par défaut ; aussi 1280 800, 390 844, 360 740)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {passDemo} from './passdemo.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8611,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
await communaute(p,{});
await p.evaluate(()=>{
  const auj=todayISO(), jours={};
  for(let j=0;j<15;j++){const d=new Date(auj+'T00:00:00');d.setDate(d.getDate()-j);jours[d.toISOString().slice(0,10)]={pay:9000,pnl:500}}
  // Deux profils qui ne doivent jamais paraître : un privé (même « visible »), un qui ne veut pas être classé.
  __db['public/u10']={pseudo:'Fantome',visible:true,prive:true,autorises:[],stats:{pay:99999,nPay:40,jours},maj:Date.now()};
  __db['public/u11']={pseudo:'Discret',visible:false,stats:{pay:88888,nPay:30,jours},maj:Date.now()};
  // Mes payouts : tous certifiés (le certificat rangé dans le coffre-fort, relié au payout) sauf les deux derniers.
  const d=getUserData(), P=d.accounting.payouts.slice().sort((a,b)=>a.date<b.date?-1:1);
  d.vault=(d.vault||[]).concat(P.slice(0,-2).map((x,i)=>({id:'cert'+i,name:'certificat-'+i+'.pdf',type:'application/pdf',size:1000,added:x.date,date:x.date,propfirm:x.propfirm,account:x.account,amount:x.amount,payout:x.id,doc:'preuve'})));
  window.__nCert=P.length-2;
  // Par défaut, le classement de l'alpha (le Pass) ; ce test lit d'abord celui des payouts.
  window.__brdDefaut=(()=>{const b=soc.clBoard;soc.clBoard=undefined;const r=ccClBrd();soc.clBoard=b;return r})();
  switchView('commu');soc.onglet='classement';soc.clBoard='pay';soc.public=null;renderCommu();
});
await p.waitForTimeout(1800);
const lire=()=>p.evaluate(()=>{
  const host=document.getElementById('soc-host'), q=s=>host.querySelector(s), qa=s=>[...host.querySelectorAll(s)];
  const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>4&&r.height>4&&c.opacity==='1'&&c.visibility!=='hidden'&&c.position!=='fixed'};
  const med=e=>{const m=e&&e.querySelector('.cc-med');return m?((m.className.match(/\bmed(\d)\b/)||[])[1]||'?')+(vis(m)?'':'(cachée)'):''};
  return {txt:host.innerText,
    noms:qa('.cc-cl-tab .cc-cl-l .cc-cl-nom>b').map(b=>b.textContent),
    sans:qa('.cc-cl-p .cc-cl-nom>b').map(b=>b.textContent),
    // Le podium : le champion (r1) et ses deux dauphins (r2, r3), chacun sa carte à sa bannière
    champ:q('.cc-pod-c.r1:not(.vide)')?{nom:q('.cc-pod-c.r1 .cc-pod-ps').textContent,v:+q('.cc-pod-c.r1 .cc-pod-v b').textContent.replace(/\s/g,''),med:med(q('.cc-pod-c.r1 .cc-pod-av')),moi:q('.cc-pod-c.r1').classList.contains('moi')}:null,
    duo:qa('.cc-pod-c.r2,.cc-pod-c.r3').map(c=>c.classList.contains('vide')?{vide:true,med:med(c)}:{nom:c.querySelector('.cc-pod-ps').textContent,v:+c.querySelector('.cc-pod-v b').textContent.replace(/\s/g,''),med:med(c.querySelector('.cc-pod-av'))}),
    vals:qa('.cc-cl-tab .cc-cl-l .cc-cl-c.k0 b').map(b=>+b.textContent.replace(/\s/g,'')),
    medsT:qa('.cc-cl-tab .cc-cl-l .cc-cl-rg').slice(0,3).map(r=>med(r)),
    rangs:qa('.cc-cl-tab .cc-cl-l .cc-cl-rg').map(r=>r.querySelector('.cc-med')?+r.querySelector('.cc-med b').textContent:+r.textContent),
    moi:(q('.cc-moi')||{}).innerText||'',moiOff:!!q('.cc-moi.off'),
    moiSurligne:!!q('.cc-cl-tab .cc-cl-l.moi'),
    per:(q('[data-focus^="per-"][aria-checked=true]')||{}).dataset?.focus,
    brd:(q('[data-focus^="brd-"][aria-checked=true]')||{}).dataset?.focus,
    qui:(q('[data-focus^="qui-"][aria-checked=true]')||{}).dataset?.focus,
    crit:(q('[data-focus^="crit-"][aria-checked=true]')||{}).dataset?.focus,
    som:qa('.cc-som-c').map(c=>+c.querySelector('b').textContent),
    recs:qa('.cc-rec-c').map(c=>({t:c.querySelector('.cc-rec-t').textContent,v:(c.querySelector('.cc-rec-v b,b.cc-rec-v')||{}).textContent,
      qui:(c.querySelector('.cc-rec-q>b')||{}).textContent||'',vide:c.classList.contains('vide')})),
    hist:qa('.cc-pod-c.r1 .cc-hb-c').length,
    h2:(q('.cc-cl-tete h2')||{}).textContent};
});
const desc=l=>l.every((v,i)=>i===0||l[i-1]>=v);
ok(await p.evaluate(()=>window.__brdDefaut)==='gloire','par défaut, le classement de l’alpha de la saison (le Pass)');
// 1. Depuis le début, aux payouts : la structure du classement de Lucid (les choix, la période en chiffres, le champion,
// ses deux dauphins, le classement complet, les records)
const a=await lire();
console.log(JSON.stringify({champ:a.champ,duo:a.duo,vals:a.vals,medsT:a.medsT,som:a.som,moi:a.moi.replace(/\s+/g,' ')}));
ok(!/[$€]/.test(a.txt),'aucun montant dans le classement (ni $ ni €)');
ok(!a.noms.includes('Fantome')&&!a.noms.includes('Discret')&&a.noms.length===7,'profils privés et « ne pas apparaître » exclus ('+a.noms.length+' traders classés)');
ok(a.brd==='brd-pay'&&a.per==='per-tout'&&a.qui==='qui-tous','les trois choix : Payouts, Depuis le début, Tous les traders ('+[a.brd,a.per,a.qui]+')');
ok(a.champ&&a.champ.nom===a.noms[0]&&a.champ.v===a.vals[0]&&a.champ.med==='1','le champion : '+JSON.stringify(a.champ)+', la médaille d’or');
ok(a.duo.length===2&&a.duo[0].nom===a.noms[1]&&a.duo[1].nom===a.noms[2]&&a.duo[0].med==='2'&&a.duo[1].med==='3','les 2e et 3e côte à côte, médailles d’argent et de bronze visibles ('+JSON.stringify(a.duo)+')');
ok(a.medsT.join(',')==='1,2,3','le classement complet : les trois premiers à leur médaille, toutes visibles ('+a.medsT.join(',')+')');
ok(desc(a.vals)&&a.rangs.every((r,i)=>i===0||r>=a.rangs[i-1]),'rangs dans l’ordre, du plus de payouts au moins ('+a.vals.join(' ')+')');
ok(/1er/.test(a.moi)&&/sur 7/.test(a.moi)&&a.moiSurligne,'ta place mise en avant : « '+a.moi.replace(/\s+/g,' ')+' », ta ligne surlignée');
// (le membre du test n'est pas Hichem : pas de séances vérifiées — elles viennent de la synchro, qui n'est qu'à son compte ;
// seancev.mjs regarde le Classement de Hichem : ses quatre chiffres, ses cinq colonnes, ses séances vérifiées)
ok(a.som.length===3&&a.som[0]===a.vals.reduce((x,y)=>x+y,0)&&a.som[2]>0,'la période en chiffres (payouts, challenges, traders actifs) : '+a.som.join(' · ')+' (payouts certifiés = la somme du classement)');
ok(a.recs.length===5&&!a.recs.some(r=>/vérifiée/.test(r.t))&&a.recs[0].qui===a.noms[0]&&+a.recs[0].v===a.vals[0],'les records : '+a.recs.map(r=>r.t+' '+(r.vide?'à prendre':r.v+' · '+r.qui)).join(' | '));
ok(a.hist===12,'le champion : ses payouts certifiés mois par mois sur 12 mois ('+a.hist+' barres)');
{const c=await p.evaluate(()=>({n:window.__nCert,pub:__db['public/moi'].stats.nPay,cl:+(document.querySelector('#soc-host .cc-cl-tab .cc-cl-l.moi .cc-cl-c.k0 b')||{}).textContent,
   crit:document.querySelectorAll('#soc-host [data-focus^="crit-"]').length,cert:(document.querySelector('#soc-host .cc-cert')||{}).innerText||''}));
 ok(c.pub===c.n&&c.cl===c.n,'seuls les payouts certifiés comptent : '+c.n+' sur '+(c.n+2)+' (profil publié : '+c.pub+', classement : '+c.cl+')');
 ok(!c.crit&&/2 payouts sans certificat/.test(c.cert)&&/Certifier/.test(c.cert),'plus de critère « Jours verts » ; « '+c.cert.replace(/\s+/g,' ')+' »');}
await p.screenshot({path:S+'shots/sccl_'+W+'.png'});
// « Ta place » amène à ta ligne et la fait briller
await p.click('#soc-host .cc-moi');await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!document.querySelector('#soc-host .cc-cl-tab .cc-cl-l.moi.flash')),'« Ta place » : ta ligne du classement complet s’allume');
// Un clic sur le champion ouvre son profil
{const u=await p.evaluate(()=>{document.querySelector('#soc-host .cc-pod-c.r1').click();return sf.profil});
 ok(!!u,'un clic sur le champion ouvre son profil ('+u+')');
 await p.evaluate(()=>{sf.profil=null;soc.onglet='classement';renderCommu()});await p.waitForTimeout(200);}
// 2. Toutes les périodes, les deux classements, les deux portées : jamais de montant, toujours dans l’ordre
let tous=true, ordres=true, seg=true;
for(const brd of ['gloire','pay','chal'])for(const qui of ['tous','abos'])for(const x of ['jour','semaine','mois','tout']){
  await p.evaluate(([b,q,x])=>{soc.clBoard=b;soc.clQui=q;soc.periode=x;renderCommu()},[brd,qui,x]);await p.waitForTimeout(80);
  const r=await lire();
  if(/[$€]/.test(r.txt)){tous=false;console.log('  montant :',brd,qui,x)}
  if(!desc(r.vals)){ordres=false;console.log('  ordre :',brd,qui,x,r.vals)}
  if(r.per!=='per-'+x||r.brd!=='brd-'+brd||r.qui!=='qui-'+qui)seg=false;
}
ok(tous,'aucun montant : 3 classements (alpha, payouts, challenges) × 2 portées × 4 périodes');
ok(ordres,'classement dans l’ordre partout');
ok(seg,'les choix allumés (aria-checked) suivent');
// 3. Les challenges validés : publiés jour par jour (comptes réels), le classement suit ; une période les filtre
await p.evaluate(()=>{
  const auj=todayISO(), mois=auj.slice(0,8)+'01';
  // SniperNQ : deux challenges validés ce mois-ci ; Marco.ES : un aujourd'hui
  const j3=__db['public/u3'].stats.jours; j3[mois]=Object.assign({},j3[mois]||{},{cv:2});
  const j5=__db['public/u5'].stats.jours; j5[auj]=Object.assign({},j5[auj]||{},{cv:1});
  soc.public=null;soc.clBoard='pay';soc.clQui='tous';soc.periode='tout';renderCommu();
});
await p.waitForTimeout(1500);
const cv=await p.evaluate(()=>{
  const d=getUserData(), A=Object.values(d.accounts||{}).filter(a=>a.state==='passed'&&!estDemo(a)&&a.passedAt);
  const J=__db['public/moi'].stats.jours, lim=new Date(Date.now()-400*864e5).toISOString().slice(0,10);
  const pub=Object.keys(J).reduce((s,i)=>s+(Number(J[i].cv)||0),0), att=A.filter(a=>String(a.passedAt).slice(0,10)>=lim).length;
  return {pub,att,val:__db['public/moi'].stats.val,cvSe:__db['public/moi'].stats.cvSe,mois:A.filter(a=>String(a.passedAt).slice(0,7)===todayISO().slice(0,7)).length}});
ok(cv.pub===cv.att&&cv.pub>0&&cv.cvSe>0,'les challenges validés publiés jour par jour : '+cv.pub+' (attendus '+cv.att+'), le plus vite en '+cv.cvSe+' séances');
await p.click('#soc-host [data-focus="brd-chal"]');await p.waitForTimeout(250);
const c1=await lire();
ok(/challenges/.test(c1.h2)&&c1.brd==='brd-chal'&&c1.champ&&c1.champ.moi&&c1.champ.v===Math.max(cv.val,cv.pub),'« Challenges validés » : le champion est TomJedusor, '+(c1.champ&&c1.champ.v)+' challenges validés (« '+c1.h2+' »)');
ok(c1.noms.join(',')==='TomJedusor,SniperNQ,Marco.ES'&&c1.sans.length===4,'classés : '+c1.noms.join(', ')+' ; sans challenge validé : '+c1.sans.length);
await p.click('#soc-host [data-focus="per-mois"]');await p.waitForTimeout(250);
const c2=await lire();
ok(c2.noms[0]==='SniperNQ'&&c2.vals[0]===2&&c2.noms.includes('Marco.ES')&&(cv.mois?c2.noms.includes('TomJedusor'):!c2.noms.includes('TomJedusor')),'ce mois-ci : '+c2.noms.map((n,i)=>n+' '+c2.vals[i]).join(', '));
await p.click('#soc-host [data-focus="per-jour"]');await p.waitForTimeout(250);
const c3=await lire();
// Le 1er du mois, les deux challenges de SniperNQ (posés au 1er) tombent aussi aujourd'hui : il est alors champion du jour.
const premier=await p.evaluate(()=>todayISO().slice(8)==='01');
if(premier)ok(c3.noms.join(',')==='SniperNQ,Marco.ES'&&c3.champ&&c3.champ.nom==='SniperNQ','aujourd’hui (le 1er du mois) : SniperNQ champion, Marco.ES 2e ('+c3.noms.join(', ')+')');
else ok(c3.noms.join(',')==='Marco.ES'&&c3.champ&&c3.champ.nom==='Marco.ES'&&c3.duo.every(x=>x.vide),'aujourd’hui : Marco.ES champion seul, les 2e et 3e places libres ('+c3.duo.length+')');
await p.screenshot({path:S+'shots/sccl_chal_'+W+'.png'});
// 4. « Mes abonnements » : toi et ceux que tu suis
await p.evaluate(()=>{soc.clBoard='pay';soc.periode='tout';renderCommu()});await p.waitForTimeout(150);
await p.click('#soc-host [data-focus="qui-abos"]');await p.waitForTimeout(250);
const ab=await lire();
ok(ab.qui==='qui-abos'&&[...ab.noms,...ab.sans].sort().join(',')==='Eyniss,TomJedusor','mes abonnements : '+[...ab.noms,...ab.sans].join(', '));
await p.click('#soc-host [data-focus="qui-tous"]');await p.waitForTimeout(200);
// 5. Au clavier : flèches dans les sélecteurs, le focus suit
await p.evaluate(()=>{soc.periode='tout';renderCommu();document.querySelector('#soc-host [data-focus="per-tout"]').focus()});
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(150);
const k=await p.evaluate(()=>({per:soc.periode,f:document.activeElement&&document.activeElement.dataset.focus}));
ok(k.per==='mois'&&k.f==='per-mois','flèche gauche : « Ce mois », le focus reste sur la pastille');
await p.evaluate(()=>document.querySelector('#soc-host [data-focus="brd-pay"]').focus());
await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);
const k2=await p.evaluate(()=>({b:soc.clBoard,f:document.activeElement&&document.activeElement.dataset.focus}));
ok(k2.b==='chal'&&k2.f==='brd-chal','flèche droite : « Challenges validés », le focus suit');
await p.evaluate(()=>{soc.clBoard='pay';soc.periode='tout';renderCommu()});
// 3 bis. « Certifier » : la feuille des certificats ; « Ajouter le certificat » range le fichier dans le coffre-fort,
// le payout compte.
await p.evaluate(()=>{soc.periode='tout';renderCommu()});await p.waitForTimeout(150);
await p.evaluate(()=>document.querySelector('#soc-host .cc-cert').click());await p.waitForTimeout(500);
const f=await p.evaluate(()=>({on:document.getElementById('sf-prof').classList.contains('on'),l:document.querySelectorAll('#sf-prof .cm-cert-i').length,
  sans:document.querySelectorAll('#sf-prof .cm-cert-i:not(.ok)').length,pied:(document.querySelector('#sf-prof .cm-cert-n')||{}).innerText}));
ok(f.on&&f.l>=3&&f.sans===2,'la feuille des certificats : '+f.l+' payouts, '+f.sans+' sans certificat (« '+f.pied+' »)');
await p.screenshot({path:S+'shots/sccl_cert_'+W+'.png'});
const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.evaluate(()=>document.querySelector('#sf-prof .cm-cert-i:not(.ok) .cm-btn').click())]);
await fc.setFiles({name:'certificat-apex.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 certificat')});
await p.waitForTimeout(1600);
const g=await p.evaluate(()=>({sans:document.querySelectorAll('#sf-prof .cm-cert-i:not(.ok)').length,v:(getUserData().vault||[]).filter(x=>x.doc==='preuve'&&x.payout).length,
  pub:(__db['public/moi'].stats||{}).nPay,n:window.__nCert}));
ok(g.sans===1&&g.pub===g.n+1,'un certificat ajouté : il reste '+g.sans+' payout sans certificat, '+g.pub+' payouts comptés');
await p.evaluate(()=>spFermer(true));await p.waitForTimeout(300);
// 4. Hors du classement : la raison est dite
await p.evaluate(async()=>{const d=getUserData();d.social.visible=false;await socPublier();soc.public=null;soc.periode='tout';renderCommu()});
await p.waitForTimeout(1500);
const b=await lire();
ok(b.moiOff&&/Apparaître dans le classement/.test(b.moi)&&!b.noms.includes('TomJedusor'),'hors du classement : « '+b.moi.replace(/\s+/g,' ')+' »');
await p.evaluate(async()=>{const d=getUserData();d.social.visible=true;await socPublier();soc.public=null;renderCommu()});
await p.waitForTimeout(1500);
// 5. Rien de natif, pas de « title », rien ne déborde, coins arrondis, cibles tactiles (les payouts, puis l'alpha et ses champions)
const controleCl=async(suf)=>{
const d=await p.evaluate(()=>{
  const vw=innerWidth, out=[], carres=[];
  const coupe=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(/(hidden|auto|scroll|clip)/.test(s.overflowX)||/(hidden|clip)/.test(s.overflow))return true}return false};
  document.querySelectorAll('#soc-host *').forEach(e=>{if(e.closest('svg,[aria-hidden=true]'))return;const q=e.getBoundingClientRect();if(!q.width||!q.height)return;
    const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return;
    if((q.right>vw+1.5||q.left<-1.5)&&!coupe(e))out.push(String(e.className).split(' ')[0]||e.tagName)});
  document.querySelectorAll('#soc-host .cc *').forEach(e=>{
    if(/^(INPUT|IMG|CANVAS|SVG|PATH|I|B|EM|SPAN|SMALL|U|LI|OL)$/i.test(e.tagName)||e.closest('svg'))return;
    const r=e.getBoundingClientRect();if(r.width<70||r.height<26||r.width>=innerWidth-4)return;
    const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return;
    const rad=Math.max(parseFloat(s.borderTopLeftRadius)||0,parseFloat(s.borderBottomRightRadius)||0);if(rad>=6)return;
    const bg=(s.backgroundColor!=='rgba(0, 0, 0, 0)'&&!/, 0\)$/.test(s.backgroundColor))||s.backgroundImage!=='none';
    if(!(bg||/inset/.test(s.boxShadow)))return;carres.push(String(e.className).split(' ')[0]||e.tagName)});
  const petits=innerWidth<=720?[...document.querySelectorAll('#soc-host .cc :is(button,[role=radio])')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height&&(r.height<40||r.width<40)})
    .map(b=>String(b.className).split(' ')[0]||b.textContent.trim().slice(0,10)):[];
  return {page:document.documentElement.scrollWidth>vw+1,out:[...new Set(out)],carres:[...new Set(carres)],petits:[...new Set(petits)],
    titres:document.querySelectorAll('#soc-host [title]').length,natifs:document.querySelectorAll('#soc-host select,#soc-host .cc input').length};
});
ok(!d.page&&!d.out.length,'rien ne déborde à '+W+' px'+suf+(d.out.length?' : '+d.out.join(', '):''));
ok(!d.carres.length,'aucun bloc à coins carrés'+suf+(d.carres.length?' : '+d.carres.join(', '):''));
ok(d.titres===0&&d.natifs===0&&natives===0,'aucune bulle « title », aucun contrôle natif, aucune boîte du navigateur'+suf);
if(W<=720)ok(!d.petits.length,'cibles tactiles d’au moins 40 px'+suf+(d.petits.length?' : '+d.petits.join(', '):''));
};
await controleCl('');
// 6. L'alpha (le Pass, lot 5, 31 octobre 2026) : « Les champions de l'alpha » (le champion de la semaine dernière et du mois dernier,
// lus dans leur Pass publié) et les insignes après le pseudo dans les lignes — l'alpha seulement ; toujours aucun montant.
await passDemo(p,{seulPublic:true});
const lw=await p.evaluate(()=>psDec(psLundi(psAuj()),-7)), lw2=await p.evaluate(()=>psDec(psLundi(psAuj()),-14));
await p.evaluate(lw2=>{const P=psCalc().P;P.ins=Object.assign({},P.ins,{['w10:'+lw2]:Date.now()-2000});PS.ver++;PS.memo=null;
  soc.clBoard='gloire';soc.periode='tout';soc.clQui='tous';soc.public=null;renderCommu()},lw2);
await p.waitForTimeout(1800);
const ch=await p.evaluate(()=>{const h=document.getElementById('soc-host'), s=h.querySelector('.cc-chp'), q=(e,x)=>(e.querySelector(x)||{}).textContent||'';
  const L=[...h.querySelectorAll('.cc-cl-tab .cc-cl-l')].map(b=>({n:q(b,'.cc-cl-nom>b'),ins:b.querySelectorAll('.cc-cl-ins .ps-ins-i').length,tip:[...b.querySelectorAll('.cc-cl-ins [data-tip]')].map(x=>x.dataset.tip),lab:b.getAttribute('aria-label')}));
  const secs=[...h.querySelectorAll('.cc>section')].map(x=>x.className.split(' ')[0]);
  return {h3:s?q(s,'h3'):'',c:s?[...s.querySelectorAll('.cc-chp-c')].map(c=>({n:q(c,'.cc-chp-n b'),t:q(c,'.cc-chp-t>em'),av:!!c.querySelector('.sf-av'),med:!!c.querySelector('.ps-ins-m'),lab:c.getAttribute('aria-label')})):[],
    L,txt:h.innerText,secs}});
ok(/^Les champions de l’alpha/.test(ch.h3)&&ch.c.length===1&&ch.c[0].n==='QuantKid'&&/^Champion de la semaine du \d/.test(ch.c[0].t)&&ch.c[0].av&&ch.c[0].med,'« Les champions de l’alpha » : '+ch.c.map(c=>c.n+' · '+c.t).join(' | '));
ok(ch.secs.indexOf('cc-chp')===ch.secs.indexOf('cc-lg')+1,'après les ligues de la saison ('+ch.secs.join(' · ')+')');
{const qk=ch.L.find(x=>x.n==='QuantKid'), moi=ch.L.find(x=>x.n==='TomJedusor'), autres=ch.L.filter(x=>x.n!=='QuantKid'&&x.n!=='TomJedusor');
 ok(qk&&qk.ins===1&&/^Champion de la semaine du /.test(qk.tip[0]||'')&&/insignes : Champion de la semaine du /.test(qk.lab||''),'les insignes dans les lignes : QuantKid, « '+(qk&&qk.tip[0])+' » (et pour un lecteur d’écran)');
 ok(moi&&moi.ins===1&&/^Top 10 de la semaine du /.test(moi.tip[0]||'')&&autres.every(x=>x.ins===0),'ton insigne dans ta ligne ; sans insigne, rien');}
ok(!/[$€]/.test(ch.txt),'aucun montant avec les champions et les insignes');
await p.screenshot({path:S+'shots/sccl_champions_'+W+'.png',fullPage:true});
// Deux traders se sont crus champions de la même semaine (chacun se classe d'après le dernier Pass publié des autres, qui peut avoir
// du retard) : une seule carte, celle de qui a le plus d'alpha sur la semaine ; à égalité, les deux. Puis le Pass publié rendu.
{const deux=await p.evaluate(async lw=>{const u3=__db['public/u3'].pass, sv=JSON.stringify(u3);
   const voir=async()=>{soc.public=null;renderCommu();await new Promise(r=>setTimeout(r,1800));return [...document.querySelectorAll('#soc-host .cc-chp-c')].map(c=>(c.querySelector('.cc-chp-n b')||{}).textContent)};
   u3.ins=['w1:'+lw];const a=await voir();
   u3.wp=Object.assign({},u3.wp,{g:__db['public/u6'].pass.wp.g});const b=await voir();
   Object.assign(u3,JSON.parse(sv));const c=await voir();
   return {a,b,c}},lw);
 ok(deux.a.join(',')==='QuantKid'&&deux.b.length===2&&deux.b.indexOf('QuantKid')>=0&&deux.b.indexOf('SniperNQ')>=0&&deux.c.join(',')==='QuantKid',
   'deux champions de la même semaine : une seule carte, le plus d’alpha ('+deux.a.join(', ')+') ; à égalité, les deux ('+deux.b.join(', ')+')');}
{let tous=true;for(const qui of ['tous','abos'])for(const x of ['jour','semaine','mois','tout']){
  await p.evaluate(([q,x])=>{soc.clBoard='gloire';soc.clQui=q;soc.periode=x;renderCommu()},[qui,x]);await p.waitForTimeout(80);
  if(/[$€]/.test(await p.evaluate(()=>document.getElementById('soc-host').innerText))){tous=false;console.log('  montant :',qui,x)}}
 ok(tous,'l’alpha, 2 portées × 4 périodes : toujours aucun montant');}
await p.evaluate(()=>{soc.clBoard='pay';soc.clQui='tous';soc.periode='tout';renderCommu()});await p.waitForTimeout(250);
ok(await p.evaluate(()=>!document.querySelector('#soc-host .cc-chp')&&!document.querySelector('#soc-host .cc-cl-ins')),'aux payouts : ni champions ni insignes (l’alpha seulement)');
await p.evaluate(()=>{soc.clBoard='gloire';soc.periode='tout';renderCommu()});await p.waitForTimeout(400);
await controleCl(' (l’alpha et ses champions)');
await p.evaluate(()=>{const b=document.querySelector('#soc-host .cc-cl-tab');if(b){b.scrollIntoView({block:'start'});window.scrollBy(0,-120)}});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/sccl_liste_'+W+'.png'});
console.log(errs.length?errs:'NO ERRORS');
if(errs.length)process.exitCode=1;
await fin();
