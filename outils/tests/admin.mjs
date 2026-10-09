// L'admin : Pilotage, Membres, Prop firms, Communauté, Comparateur.
//   node admin.mjs [largeur hauteur]      (1440 900 par défaut ; 390 844 pour mobile)
import {ouvrir,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), M=W<700?'m':'d';
const {p,errs,fin}=await ouvrir(8372,W,H,false);
const shot=async(n,full)=>{if(!full&&/^(2-|3-|4-|5-)/.test(n)){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(150)}return p.screenshot({path:S+'shots/adm-'+M+'-'+n+'.png',fullPage:!!full})};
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
    db['users/'+uid]={__email:ps.toLowerCase()+'@exemple.fr',onboarded:i!==11,accounts,accounting:{months:[],expenses,payouts}};
    db['public/'+uid]={pseudo:ps,visible:i%2===0};
    const jours={};for(let d=0;d<30;d++)if((d+i)%(1+i%4)===0&&d>=(i===3?20:0))jours[j(d)]=true;
    db['presence/'+uid]={email:ps.toLowerCase()+'@exemple.fr',creeLe:j(2+i*6),vuLe:Object.keys(jours)[0]||j(40),jours};
  });
  // Trois vieux documents sans e-mail ni pseudo ni visite, dont un avec un compte de trading
  db['users/x1']={onboarded:false,accounts:{}};db['users/x2']={onboarded:true,accounts:{'Apex 9':{propFirm:'Apex',phase:'challenge',state:'active'}}};db['users/x3']={};
  db['public/x1']={visible:false};db['partage/x2']={jours:{}};
  // Un sans e-mail avec pseudo, un sans e-mail mais vu aujourd'hui : on les garde
  db['users/y1']={accounts:{},social:{pseudo:'Garde'}};db['users/y2']={accounts:{}};db['presence/y2']={creeLe:j(1),vuLe:j(0),jours:{[j(0)]:true}};
  for(let k=0;k<6;k++)db['posts/p'+k]={uid:'u'+k,pseudo:pseudos[k],texte:['Belle séance ce matin sur NQ','Payout reçu de chez Apex !','Je reprends après une semaine off','Discipline avant tout','Mon plan pour la semaine','Spam spam spam'][k],cree:Date.now()-k*36e5*20,votes:{u1:1,u2:1},nCom:k};
  db['reports/r1']={pid:'p5',uid:'u2',raison:'Contenu publicitaire',cree:Date.now()-36e5};
  for(let d=0;d<20;d++)db['evenements/'+j(d)]={vue:{comparateur:3+d%5},guide:{apex:d%4,topstep:d%3,lucid:1},code:{apex:d%2,tradeify:1},site:{topstep:d%3},cmp:{n:d%2}};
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
const etat=()=>p.evaluate(()=>({onglet:cpfAdm.onglet,debord:document.documentElement.scrollWidth>innerWidth,
  plus:(document.getElementById('adm-plus')||{}).offsetHeight|0,kpi:document.querySelectorAll('#adm-plus .kpi').length,
  graphes:document.querySelectorAll('#adm-plus svg.adm-ch').length,refus:adm.d&&adm.d.refus}));
console.log('pilotage :',JSON.stringify(await etat()));
await shot('1-pilotage');
const defile=async()=>{await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)});await p.waitForTimeout(500)};
await defile(); await shot('1b-pilotage-complet',true);
// Survol d'une barre : l'infobulle maison
const b=p.locator('#adm-plus svg.adm-ch g >> nth=-1'); if(await b.count()){await b.hover();await p.waitForTimeout(200);console.log('infobulle :',await p.evaluate(()=>{const t=document.querySelector('.cpf-tip');return t&&getComputedStyle(t).opacity!=='0'?t.textContent:'—'}))}
await p.evaluate(()=>cpfAdmOnglet('comptes')); await p.waitForTimeout(400);
console.log('membres :',await p.evaluate(()=>document.querySelectorAll('#admin-host .adm2-ligne, #admin-host [onclick^="adminOuvrir"]').length+' lignes · débord='+(document.documentElement.scrollWidth>innerWidth)));
await shot('2-membres');
await p.evaluate(()=>{const e=document.querySelector('#admin-host .adm2-liste');if(e)scrollTo(0,e.getBoundingClientRect().top+scrollY-90)});await p.waitForTimeout(200);await p.screenshot({path:S+'shots/adm-'+M+'-2c-liste.png'});
console.log('sans e-mail :',await p.evaluate(()=>adminSansEmail().map(u=>u.uid).join(',')));
await p.click('#admin-host .adm2-orph button'); await p.waitForTimeout(300); await shot('2b-sans-email');
await p.click('.cpf-dlg [data-ok]'); await p.waitForTimeout(200);
console.log('sans le mot :',await p.evaluate(()=>document.querySelector('.cpf-dlg .cpf-dlg-err').textContent));
await p.fill('.cpf-dlg input[data-k=mot]','supprimer'); await p.click('.cpf-dlg [data-ok]'); await p.waitForTimeout(500);
console.log('après suppression :',await p.evaluate(()=>({restants:Object.keys(__db).filter(k=>/\/(x\d|y\d)$/.test(k)).join(','),carte:!!document.querySelector('#admin-host .adm2-orph'),membres:adminListe.length})));
await p.evaluate(()=>cpfAdmOnglet('pf')); await p.waitForTimeout(400);
console.log('prop firms :',await p.evaluate(()=>admStatsFirmes().map(s=>s.nom+' '+s.comptes+'c '+(s.reussite==null?'—':s.reussite+'%')).join(' | ')));
await shot('3-propfirms');
await p.locator('#adm-plus .adm-pf >> nth=0').click(); await p.waitForTimeout(300);
await shot('3b-propfirm-detail');
await p.evaluate(()=>{adm.seuil=2;admRender()});await p.click('#adm-plus button:has-text("Publier")'); await p.waitForTimeout(300);
if(await p.locator('.cpf-dlg [data-ok]').count()){await shot('3c-publier');await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(500)}
console.log('publié :',await p.evaluate(()=>{const s=__db['firmes/_stats'];return s?Object.keys(s.firmes).length+' firmes, seuil '+s.seuil:'non'}));
await p.evaluate(()=>cpfAdmOnglet('com')); await p.waitForTimeout(400);
console.log('communauté :',await p.evaluate(()=>document.querySelectorAll('#adm-plus .adm-post').length+' posts, '+document.querySelectorAll('#adm-plus .adm-post.sig').length+' signalé(s)'));
await shot('4-communaute');
await p.evaluate(()=>cpfAdmOnglet('firmes')); await p.waitForTimeout(500);
await shot('5-comparateur'); await defile(); await shot('5b-comparateur-complet',true);
// Le guide lit les stats publiées
await p.evaluate(()=>{switchView('comparateur');cpf.charge=false;cpfCharger(true)}); await p.waitForTimeout(500);
const pub=await p.evaluate(()=>Object.keys((cpf.stats||{}).firmes||{})[0]);
if(pub){await p.evaluate(id=>cpfAller('guide',id),pub);await p.waitForTimeout(400);
  console.log('guide membres :',await p.evaluate(()=>{const e=document.querySelector('#cpf-host .cpf-membres');if(!e)return 'absent';e.scrollIntoView({block:'center'});return e.textContent.replace(/\s+/g,' ').slice(0,140)}));
  await p.waitForTimeout(300); await shot('6-guide-membres');}
// CSV : téléchargement maison, pas de fenêtre
console.log('fenêtres natives :',natives);
console.log("erreurs :",errs.length?errs.join("\n"):"aucune");
await fin();
