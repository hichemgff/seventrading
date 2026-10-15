// L'admin : Pilotage, Membres, Prop firms, Communauté, Comparateur.
//   node admin.mjs [largeur hauteur]      (1440 900 par défaut ; 390 844 pour mobile)
import {ouvrir,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), M=W<700?'m':'d';
const {p,errs,fin}=await ouvrir(8372,W,H,false);
const shot=async(n,full)=>{if(!full&&/^(2-|3-|4-|5-|7-)/.test(n)){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(150)}return p.screenshot({path:S+'shots/adm-'+M+'-'+n+'.png',fullPage:!!full})};
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
await p.evaluate(()=>{
  const db={}; window.__db=db;
  const j=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
  const firmes=['Apex','Topstep','MyFundedFutures','Lucid Trading','Tradeify','TPT'];
  const pseudos=['Nora','Sami','Yanis','Lea','Malik','Ines','Hugo','Rayan','Zoe','Adam','Lina','Noe'];
  pseudos.forEach((ps,i)=>{
    const uid='u'+i, accounts={}, payouts=[], expenses=[];
    if(i%5!==4) for(let k=0;k<1+i%4;k++){
      const f=firmes[(i+k)%firmes.length], st=['passed','blown','active','passed'][(i+k)%4], ph=k%3===2?'funded':'challenge';
      const nom=f+' '+(k+1);
      accounts[nom]={propFirm:f,size:['50K','100K','150K'][k%3],phase:ph,state:st,createdAt:j(20+i*9+k*5),passedAt:st==='passed'?j(8+i):null,blownAt:st==='blown'?j(5+i):null};
      expenses.push({date:j(20+i*9+k*5),price:89+k*40,propfirm:f,account:nom});
      if(ph==='funded'||st==='passed')payouts.push({date:j(3+i*11+k*7),amount:800+i*150+k*90,propfirm:f,account:nom});
    }
    // Les séances (un résultat ou un P&L), un carnet de trades, et ce que l'admin sait lire de chaque fonction.
    Object.keys(accounts).forEach((nom,k)=>{const a=accounts[nom],ph=a.phase;a[ph]={days:i%3===2?[]:[{date:j(1+i+k),pl:120*(k+1),status:'validated'},{date:j(4+i+k),pl:-80,status:'failed'},{date:j(9+i),pl:0,status:''}]};
      if(i%4===0)a[ph].tv={trades:[1,2,3].map(t=>({id:'t'+t,date:j(1+i+k),t0:'15:3'+t+':00',t1:'15:4'+t+':00',brut:40*t,qty:1}))}});
    if(i===7)accounts[Object.keys(accounts)[0]][accounts[Object.keys(accounts)[0]].phase].tv={trades:Array.from({length:5400},(_,t)=>({id:'g'+t,date:j(t%60),t0:'15:31:00',t1:'15:41:00',ent:21000.25+t,sor:21010.5+t,sens:t%2?'Long':'Short',qty:2,brut:120.5,racine:'MNQ'}))};
    const doc={__email:ps.toLowerCase()+'@exemple.fr',onboarded:i!==11,accounts,accounting:{months:[],expenses,payouts}};
    if(i!==11)doc.onboardedAt=new Date(Date.now()-(1+i*6)*864e5).toISOString();
    if(i===11)doc.obBrouillon={v:1,etape:'situation'};
    if(i%2===0)doc.rituals={[j(0)]:{v:4,posee:true,score:14},[j(2)]:{v:4,score:12,n:{amplitude:{niv:2}}}};
    if(i%3===0)doc.risk={days:{[j(1)]:{checks:{r1:true}},[j(5)]:{conclusion:'Bonne journée'}},regles:[]};
    if(i%4===1)doc.goals=[{id:'g1',period:'week'},{id:'g2',period:'month'}];
    if(i===2)doc.vault=[{id:'v1',added:j(3)},{id:'v2',added:j(12)}];
    if(i===4)doc.apprendre={cartes:{marge:{n:2}},quiz:{faits:3},serie:{der:j(1)}};
    if(i===5)doc.monde={xp:420,mis:{j:j(0)}};
    if(i%5===1)doc.calNotes={[j(2)]:{txt:'Repos'}};
    if(i===6)doc.liens=[{id:'l1',nom:'Copy Apex',comptes:Object.keys(accounts)}];
    if(i%2===0)doc.social={pseudo:ps,visible:true};
    if(i!==11)doc.setup={experience:['debut','1an','3ans','plus'][i%4],styles:[['Scalping'],['Day trading'],['Swing','Day trading']][i%3],
      instruments:i%2?['NQ']:['NQ','ES'],plateformes:i%2?['Tradovate']:['Rithmic'],firmes:['apex','topstep'].slice(0,1+i%2)};
    if(i%3===0)doc.tutoriel={v:1,etat:'termine',fin:new Date(Date.now()-i*864e5).toISOString(),n:1};
    else if(i%3===1)doc.tutoriel={v:1,etat:'interrompu',etape:'compta'};
    if(i===1)doc.eqProfil={v:1,marche:'NQ',contrat:'micro',maj:Date.now()};
    db['users/'+uid]=doc;
    db['public/'+uid]={pseudo:ps,visible:i%2===0,suivis:i===0?[]:i%2?['u0','u2']:['u0']};
    const jours={};for(let d=0;d<30;d++)if((d+i)%(1+i%4)===0&&d>=(i===3?20:0))jours[j(d)]=true;
    db['presence/'+uid]={email:ps.toLowerCase()+'@exemple.fr',creeLe:j(2+i*6),vuLe:Object.keys(jours)[0]||j(40),vuTs:Date.now()-i*36e5,jours};
  });
  // Trois vieux documents sans e-mail ni pseudo ni visite, dont un avec un compte de trading
  db['users/x1']={onboarded:false,accounts:{}};db['users/x2']={onboarded:true,accounts:{'Apex 9':{propFirm:'Apex',phase:'challenge',state:'active'}}};db['users/x3']={};
  db['public/x1']={visible:false};db['partage/x2']={jours:{}};
  // Un sans e-mail avec pseudo, un sans e-mail mais vu aujourd'hui : on les garde
  db['users/y1']={accounts:{},social:{pseudo:'Garde'}};db['users/y2']={accounts:{}};db['presence/y2']={creeLe:j(1),vuLe:j(0),jours:{[j(0)]:true}};
  for(let k=0;k<6;k++)db['posts/p'+k]={uid:'u'+k,pseudo:pseudos[k],texte:['Belle séance ce matin sur NQ','Payout reçu de chez Apex !','Je reprends après une semaine off','Discipline avant tout','Mon plan pour la semaine','Spam spam spam'][k],cree:Date.now()-k*36e5*20,votes:{u1:1,u2:1},nCom:k};
  db['reports/r1']={pid:'p5',uid:'u2',raison:'Contenu publicitaire',cree:Date.now()-36e5};
  for(let d=0;d<20;d++)db['evenements/'+j(d)]={vue:{comparateur:3+d%5},guide:{apex:d%4,topstep:d%3,lucid:1},code:{apex:d%2,tradeify:1},site:{topstep:d%3},cmp:{n:d%2},
    sessions:{n:6+d%4},pages:{home:4,challenge:3,stats:d%3,equation:d%2,trading:1,fiche:2,'compta-global':d%2},appareil:{ordi:4,tel:2+d%2},heure:{['h'+String(9+d%8).padStart(2,'0')]:2,h15:3}};
  db['firmesHisto/h1']={id:'apex',nom:'Apex Trader Funding',date:Date.now()-864e5*2,par:'hichemgff@gmail.com'};
  const cle=a=>a.filter(x=>typeof x==='string').join('/');
  window.fbDb={};
  window.fbFns=Object.assign({},window.fbFns||{},{
    collection:(_,...a)=>({path:cle(a)}), doc:(_,...a)=>({path:cle(a)}),
    query:(c,...o)=>({path:c.path,o}), orderBy:(k,s)=>({k,s}), limit:n=>({n}), increment:n=>({__inc:n}),
    async getDocs(q){const pre=q.path+'/',l=[];Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push([k.slice(pre.length),db[k]])});
      return {forEach:f=>l.forEach(([id,v])=>f({id,data:()=>JSON.parse(JSON.stringify(v))}))}},
    async getDoc(d){const v=db[d.path];return {exists:()=>!!v,data:()=>v&&JSON.parse(JSON.stringify(v))}},
    async setDoc(d,v,o){db[d.path]=o&&o.merge?Object.assign({},db[d.path]||{},JSON.parse(JSON.stringify(v))):JSON.parse(JSON.stringify(v))},
    async addDoc(c,v){const id='h'+Object.keys(db).length;db[c.path+'/'+id]=JSON.parse(JSON.stringify(v));return {id}},
    async updateDoc(d,v){db[d.path]=Object.assign({},db[d.path]||{},v)},
    async deleteDoc(d){delete db[d.path]}
  });
  window.saveUserData=async d=>{userDataCache=d};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{}}));
  currentUser={uid:'admin',email:'hichemgff@gmail.com'};
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  appliquerAccesAdmin();
  switchView('admin');
});
await p.waitForTimeout(1200);
// Le style d'Apple (choix de l'utilisateur, 15 octobre 2026 : « le même design que le reste du site ») : plus d'or hors de
// l'action principale et des codes promo, aucune animation en boucle, aucun dégradé d'or, rien qui sorte de l'écran.
const styleKo=[];
const verifStyle=async nom=>{
  const r=await p.evaluate(()=>{
    const R=[], hote=document.getElementById('view-admin');
    const rgb=s=>{const m=String(s||'').match(/rgba?\(([^)]+)\)/);if(!m)return null;const v=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return {r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1}};
    const teinte=c=>{const r=c.r/255,g=c.g/255,b=c.b/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(!d)return {h:0,s:0,l};
      const s=d/(1-Math.abs(2*l-1));let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360;return {h,s,l}};
    const or=c=>{if(!c||c.a<.12)return false;const t=teinte(c);return t.h>=39&&t.h<=56&&t.s>.35&&t.l>.3&&t.l<.88};
    const nom=el=>(el.tagName.toLowerCase()+'.'+String(el.className&&el.className.baseVal!=null?el.className.baseVal:el.className).trim().replace(/\s+/g,'.')).slice(0,70);
    hote.querySelectorAll('*').forEach(el=>{
      const b=el.getBoundingClientRect();if(!b.width||!b.height)return;
      if(el.closest('.settings-btn-primary,.cpf-code,.acc-cards,.cpf-logo,.jd-flogo,.cpf-btn.gold,.jd-av'))return;
      const cs=getComputedStyle(el);if(cs.visibility==='hidden'||+cs.opacity===0)return;
      const txt=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
      if(txt&&or(rgb(cs.color)))R.push('or (texte) '+nom(el)+' « '+el.textContent.trim().slice(0,28)+' »');
      if(or(rgb(cs.backgroundColor)))R.push('or (fond) '+nom(el));
      for(const k of ['Top','Right','Bottom','Left'])if(parseFloat(cs['border'+k+'Width'])>0&&or(rgb(cs['border'+k+'Color']))){R.push('or (bord) '+nom(el));break}
      if(/gradient/.test(cs.backgroundImage)&&/rgba?\((2[0-4]\d|25[0-5]), (1[6-9]\d|2[0-3]\d), ([0-9]{1,2}|1[0-3]\d)[,)]/.test(cs.backgroundImage))R.push('dégradé d’or '+nom(el));
      if(cs.animationName!=='none'&&cs.animationIterationCount==='infinite'&&cs.animationPlayState!=='paused'&&!el.closest('.adm-load'))R.push('animation en boucle '+nom(el)+' ('+cs.animationName+')');
      if(el.tagName!=='svg'&&!el.closest('svg')&&b.right>innerWidth+1&&!el.closest('.adm-nav,.adm-seg,.adm2-filtres,.cpf-adm-gw,.adm2-gt,.adm-fil-l,.adm-tab,.cpf-adm-secs'))R.push('sort de l’écran '+nom(el));
    });
    return [...new Set(R)].slice(0,25);
  });
  console.log('style '+nom+' :',r.length?'\n  '+r.join('\n  '):'rien');
  if(r.length)styleKo.push(nom);
};
const etat=()=>p.evaluate(()=>({onglet:cpfAdm.onglet,debord:document.documentElement.scrollWidth>innerWidth,
  plus:(document.getElementById('adm-plus')||{}).offsetHeight|0,kpi:document.querySelectorAll('#adm-plus .kpi').length,
  graphes:document.querySelectorAll('#adm-plus svg.adm-ch').length,refus:adm.d&&adm.d.refus}));
console.log('pilotage :',JSON.stringify(await etat()));
await shot('1-pilotage');
await verifStyle('pilotage');
const defile=async()=>{await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)});await p.waitForTimeout(500)};
await defile(); await shot('1b-pilotage-complet',true);
// Survol d'une barre : l'infobulle maison
const b=p.locator('#adm-plus svg.adm-ch g').filter({visible:true}).last(); if(await b.count()){await b.scrollIntoViewIfNeeded();await p.waitForTimeout(400);await b.hover();await p.waitForTimeout(200);console.log('infobulle :',await p.evaluate(()=>{const t=document.querySelector('.cpf-tip');return t&&getComputedStyle(t).opacity!=='0'?t.textContent:'—'}))}
// La vue d'ensemble réorganisée : ses groupes, aujourd'hui, le parcours (un clic mène aux membres arrêtés avant une étape), le retour
console.log('vue d’ensemble :',JSON.stringify(await p.evaluate(()=>({groupes:[...document.querySelectorAll('#adm-plus .adm-gt h2')].map(h=>h.textContent).join(' · '),
  aujourdhui:document.querySelectorAll('#adm-plus .adm-aj').length,etapes:[...document.querySelectorAll('#adm-plus .adm-pipe-r')].map(b=>b.querySelector('.adm-pipe-v b').textContent).join('/'),
  fuite:(document.querySelector('#adm-plus .adm-pipe-r.fuite .adm-pipe-t b')||{}).textContent||'—',retour:document.querySelectorAll('#adm-plus .adm-coh .c:not(.f)').length,
  aides:document.querySelectorAll('#adm-plus [data-tip]').length,fil:document.querySelectorAll('#adm-plus .adm-ev').length,tops:document.querySelectorAll('#adm-plus .adm-tops .adm-box').length}))));
await p.evaluate(()=>{const b=[...document.querySelectorAll('#adm-plus .adm-pipe-r')][3];b.click()});await p.waitForTimeout(500);
console.log('parcours → membres :',JSON.stringify(await p.evaluate(()=>({onglet:cpfAdm.onglet,filtre:adminFiltre,puce:((document.querySelector('#admin-host .adm2-etape')||{}).textContent||'').replace(/\s+/g,' ').trim(),
  lignes:document.querySelectorAll('#admin-host .adm2-row').length,attendus:adminListe.filter(u=>admEtape(u)===2).length}))));
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(150);await p.screenshot({path:S+'shots/adm-'+M+'-1c-parcours-membres.png'});
await p.evaluate(()=>{adminFiltre='tous'});
await p.evaluate(()=>cpfAdmOnglet('comptes')); await p.waitForTimeout(400);
console.log('membres :',await p.evaluate(()=>document.querySelectorAll('#admin-host .adm2-ligne, #admin-host [onclick^="adminOuvrir"]').length+' lignes · débord='+(document.documentElement.scrollWidth>innerWidth)));
await shot('2-membres');
await verifStyle('membres');
await p.evaluate(()=>{const e=document.querySelector('#admin-host .adm2-liste');if(e)scrollTo(0,e.getBoundingClientRect().top+scrollY-90)});await p.waitForTimeout(200);await p.screenshot({path:S+'shots/adm-'+M+'-2c-liste.png'});
console.log('sans e-mail :',await p.evaluate(()=>adminSansEmail().map(u=>u.uid).join(',')));
await p.click('#admin-host .adm2-orph button'); await p.waitForTimeout(300); await shot('2b-sans-email');
await p.click('.cpf-dlg [data-ok]'); await p.waitForTimeout(200);
console.log('sans le mot :',await p.evaluate(()=>document.querySelector('.cpf-dlg .cpf-dlg-err').textContent));
await p.fill('.cpf-dlg input[data-k=mot]','supprimer'); await p.click('.cpf-dlg [data-ok]'); await p.waitForTimeout(500);
console.log('après suppression :',await p.evaluate(()=>({restants:Object.keys(__db).filter(k=>/\/(x\d|y\d)$/.test(k)).join(','),carte:!!document.querySelector('#admin-host .adm2-orph'),membres:adminListe.length})));
await p.evaluate(()=>{adminOuvrir('u2')}); await p.waitForTimeout(500);
await p.evaluate(()=>{const f=document.getElementById('adm2-fiche');if(f)scrollTo(0,f.getBoundingClientRect().top+scrollY-80)}); await p.waitForTimeout(250);
await p.screenshot({path:S+'shots/adm-'+M+'-2d-dossier.png'});
await verifStyle('dossier');
console.log('dossier, ce qu’on ne voyait pas :',JSON.stringify(await p.evaluate(()=>({blocs:document.querySelectorAll('#adm2-fiche .adm-dos-g>.adm-box').length,
  cases:document.querySelectorAll('#adm2-fiche .adm-cal13 i').length,fonctions:document.querySelectorAll('#adm2-fiche .adm-fxm-r').length,utilisees:document.querySelectorAll('#adm2-fiche .adm-fxm-r.on').length,
  parcours:[...document.querySelectorAll('#adm2-fiche .adm-dos-g .adm-kv')][0].querySelectorAll('.adm-kv-r').length,argent:!!document.querySelector('#adm2-fiche .adm-argent svg.adm-div'),donnees:!!document.querySelector('#adm2-fiche .adm-donnees')}))));
await p.evaluate(()=>{const f=document.querySelector('#adm2-fiche .adm-dos-g');if(f)scrollTo(0,f.getBoundingClientRect().top+scrollY-80)}); await p.waitForTimeout(250);
await p.screenshot({path:S+'shots/adm-'+M+'-2f-dossier-usage.png'});
await p.evaluate(()=>{const f=document.querySelector('#adm2-fiche .adm-donnees');if(f)scrollTo(0,f.getBoundingClientRect().top+scrollY-80)}); await p.waitForTimeout(250);
await p.screenshot({path:S+'shots/adm-'+M+'-2g-dossier-donnees.png'});
await p.evaluate(()=>{adminPlier('u2|challenge')}); await p.waitForTimeout(500);
await p.evaluate(()=>{const f=document.querySelector('#adm2-fiche .adm2-pli');if(f)scrollTo(0,f.getBoundingClientRect().top+scrollY-90)}); await p.waitForTimeout(250);
await p.screenshot({path:S+'shots/adm-'+M+'-2e-dossier-comptes.png'});
console.log('dossier :',await p.evaluate(()=>({titre:(document.querySelector('#adm2-fiche .adm-hero h2')||{}).textContent,cartes:document.querySelectorAll('#adm2-fiche .account-card').length,
  depenses:document.querySelectorAll('#adm2-fiche .adm2-gt tbody tr').length})));
await p.evaluate(()=>{adminFermer()}); await p.waitForTimeout(300);
// L'onglet Usage : les pages ouvertes, les fonctions, qui sont les membres, leur arrivée, les appareils, la santé des données
await p.evaluate(()=>cpfAdmOnglet('usage')); await p.waitForTimeout(500);
console.log('usage :',JSON.stringify(await p.evaluate(()=>({pages:document.querySelectorAll('#adm-pages .adm-bl-r').length,fonctions:document.querySelectorAll('#adm-plus .adm-fx-r').length,
  premiere:(document.querySelector('#adm-plus .adm-fx-r .adm-fx-t b')||{}).textContent,sante:document.querySelectorAll('#adm-sante .adm-bl-r').length,
  lourd:((document.querySelector('#adm-sante .adm-bl-r .adm-bl-v')||{}).textContent||'').trim(),profil:document.querySelectorAll('#adm-plus .adm-us-g h4').length,
  pastille:(document.querySelector('.adm-nav button[data-o=usage] .adm-nb')||{}).textContent||'',heures:document.querySelectorAll('#adm-plus svg.adm-ch g').length}))));
await shot('7-usage'); await verifStyle('usage'); await defile(); await shot('7b-usage-complet',true);
await p.evaluate(()=>cpfAdmOnglet('pf')); await p.waitForTimeout(400);
console.log('prop firms :',await p.evaluate(()=>admStatsFirmes().map(s=>s.nom+' '+s.comptes+'c '+(s.reussite==null?'—':s.reussite+'%')).join(' | ')));
await shot('3-propfirms');
await verifStyle('prop firms');
await p.locator('#adm-plus .adm-pf >> nth=0').click(); await p.waitForTimeout(300);
await shot('3b-propfirm-detail');
await p.evaluate(()=>{adm.seuil=2;admRender()});await p.click('#adm-plus button:has-text("Publier")'); await p.waitForTimeout(300);
if(await p.locator('.cpf-dlg [data-ok]').count()){await shot('3c-publier');await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(500)}
console.log('publié :',await p.evaluate(()=>{const s=__db['firmes/_stats'];return s?Object.keys(s.firmes).length+' firmes, seuil '+s.seuil:'non'}));
await p.evaluate(()=>cpfAdmOnglet('com')); await p.waitForTimeout(400);
console.log('communauté :',await p.evaluate(()=>document.querySelectorAll('#adm-plus .adm-post').length+' posts, '+document.querySelectorAll('#adm-plus .adm-post.sig').length+' signalé(s)'));
await shot('4-communaute');
console.log('communauté, engagement :',JSON.stringify(await p.evaluate(()=>{const B=[...document.querySelectorAll('#adm-plus .adm-3col .adm-box')];return {blocs:B.length,
  lignes:B[0]?B[0].querySelectorAll('.adm-kv-r').length:0,posts:B[1]?B[1].querySelectorAll('li').length:0,suivis:B[2]?[...B[2].querySelectorAll('li small')].map(x=>x.textContent).join(', '):''}})));
await verifStyle('communauté');
await p.evaluate(()=>cpfAdmOnglet('firmes')); await p.waitForTimeout(500);
await shot('5-comparateur'); await defile(); await shot('5b-comparateur-complet',true);
console.log('comparateur :',JSON.stringify(await p.evaluate(()=>({ordre:[...document.querySelectorAll('#cpf-adm .settings-section-title')].map(t=>t.textContent.trim().replace(/\s+/g,' ').slice(0,34)).join(' | '),
  entonnoir:[...document.querySelectorAll('#cpf-adm .adm-ent-e b')].map(b=>b.textContent).join(' → '),firmes:document.querySelectorAll('#cpf-adm .adm-cl-r').length}))));
await verifStyle('comparateur');
// l'éditeur d'une firme
await p.evaluate(()=>cpfAdmOuvrir('apex')); await p.waitForTimeout(500);
await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(150);
await shot('5c-editeur'); await verifStyle('éditeur');
await p.evaluate(()=>{cpfAdm.sec='evals';cpfAdmRender()}); await p.waitForTimeout(400);
await shot('5d-editeur-formules',true); await verifStyle('éditeur, formules');
await p.evaluate(()=>{cpfAdm.sale=false;cpfAdmFermer&&cpfAdmFermer()}); await p.waitForTimeout(300);
// Le guide lit les stats publiées
await p.evaluate(()=>{switchView('comparateur');cpf.charge=false;cpfCharger(true)}); await p.waitForTimeout(500);
const pub=await p.evaluate(()=>Object.keys((cpf.stats||{}).firmes||{})[0]);
if(pub){await p.evaluate(id=>cpfAller('guide',id),pub);await p.waitForTimeout(400);
  console.log('guide membres :',await p.evaluate(()=>{const e=document.querySelector('#cpf-host .cpf-membres');if(!e)return 'absent';e.scrollIntoView({block:'center'});return e.textContent.replace(/\s+/g,' ').slice(0,140)}));
  await p.waitForTimeout(300); await shot('6-guide-membres');}
// Les compteurs anonymes : un membre compte sa visite (appareil, heure) et chaque page une fois ; un admin jamais
const cpt=await p.evaluate(()=>{const ecr=[],s0=window.fbFns.setDoc;window.fbFns.setDoc=async function(d,v,o){if(/^evenements\//.test(d.path))ecr.push(JSON.parse(JSON.stringify(v)));return s0.apply(this,arguments)};
  const avant=currentUser;currentUser={uid:'m1',email:'membre@exemple.fr'};
  admSuivreSession();admCompterPage('stats');admCompterPage('stats');admCompterPage('account');admCompterPage('admin');
  openSettings();const profil=document.getElementById('settings-overlay').classList.contains('active');closeSettings();
  const avantEnvoi=ecr.length;admCompterEnvoyer();
  const membre=ecr.splice(0);currentUser=avant;admVus={};admCompterPage('home');admCompterEnvoyer();const admin=ecr.splice(0);window.fbFns.setDoc=s0;
  return {avantEnvoi,profil,ecritures:membre.length,membre:membre.map(o=>Object.keys(o).map(t=>t+'.'+Object.keys(o[t]).join('+')).join(' ')),admin:admin.length,enveloppes:['mtOuvrir','eqOuvrir','openSettings'].filter(n=>window[n]&&window[n].__admPage).length}});
console.log('compteurs :',JSON.stringify(cpt));
// CSV : téléchargement maison, pas de fenêtre
console.log('fenêtres natives :',natives);
console.log('style d’Apple :',styleKo.length?'à revoir ('+styleKo.join(', ')+')':'tenu partout');
console.log("erreurs :",errs.length?errs.join("\n"):"aucune");
await fin();
