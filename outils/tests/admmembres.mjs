// L'admin modère un membre : le suspendre, modifier sa suspension, le réactiver, le supprimer ; et l'écran du membre suspendu
// (à la connexion et en direct). Firestore simulé ; la fonction Vercel api/membre.js simulée (reliée ou non).
//   node admmembres.mjs [largeur hauteur]      (1440 900 par défaut ; 390 844 pour le téléphone)
import {ouvrir,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), M=W<700?'m':'d';
const {p,errs,fin}=await ouvrir(8794,W,H,false);
let ok=0,ko=0;const t=(nom,v,det)=>{if(v){ok++;console.log('✓',nom)}else{ko++;console.log('✗',nom,det!==undefined?'— '+JSON.stringify(det).slice(0,400):'')}};
const shot=n=>p.screenshot({path:S+'shots/amo-'+M+'-'+n+'.png'});
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
// La fonction Vercel : reliée (pret) ou non ; on garde chaque appel.
const API={pret:true,appels:[]};
await p.route(/\/api\/membre/,r=>{const q=r.request();let b={};try{b=JSON.parse(q.postData()||'{}')}catch(_){}
  API.appels.push({b,auth:q.headers()['authorization']||''});
  let rep;
  if(!API.pret)rep=b.action==='etat'?{ok:true,pret:false}:{ok:false,pret:false,raison:'cle'};
  else if(b.action==='etat')rep=b.uid?{ok:true,pret:true,existe:true,compte:{desactive:!!API.bloque,derniere:Date.parse('2026-10-24T10:00:00Z'),fournisseurs:['password']}}:{ok:true,pret:true};
  else{if(b.action==='suspendre')API.bloque=true;if(b.action==='reactiver')API.bloque=false;rep={ok:true,pret:true,fait:b.action}}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rep)})});
await p.evaluate(()=>{
  const db={}; window.__db=db; window.__refus={};
  const j=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
  [['u1','Nora','Apex'],['u2','Sami','Topstep'],['u3','Yanis','Lucid Trading'],['u4','Lea','Apex']].forEach(([uid,ps,f],i)=>{
    const nom=f+' '+(i+1);
    db['users/'+uid]={__email:ps.toLowerCase()+'@exemple.fr',onboarded:true,social:{pseudo:ps,visible:true},
      accounts:{[nom]:{propFirm:f,size:'50K',phase:'challenge',state:'active',createdAt:j(20),challenge:{days:[{date:j(2),pl:120,status:'validated'}]}}},
      accounting:{months:[],expenses:[{date:j(20),price:149,propfirm:f,account:nom}],payouts:[]}};
    db['public/'+uid]={pseudo:ps,visible:true};db['partage/'+uid]={jours:{}};
    db['presence/'+uid]={creeLe:j(30),vuLe:j(1),jours:{[j(1)]:true}};
  });
  db['users/adm2']={__email:'eyniss.bouzned@gmail.com',onboarded:true,accounts:{},accounting:{months:[],expenses:[],payouts:[]}};
  db['presence/adm2']={creeLe:j(60),vuLe:j(0),jours:{[j(0)]:true}};
  for(let k=0;k<3;k++)db['posts/q'+k]={uid:'u2',pseudo:'Sami',texte:'Séance '+k,cree:Date.now()-k*36e5,votes:{},nCom:0,img:k===0?1:0,ni:k===0?2:0};
  db['postImg/q0']={uid:'u2',data:'x'};db['postImg/q0_2']={uid:'u2',data:'y'};
  db['posts/autre']={uid:'u1',pseudo:'Nora',texte:'À moi',cree:Date.now(),votes:{},nCom:0};
  db['reports/r1']={pid:'q1',uid:'u3',raison:'Pub',cree:Date.now()};
  const cle=a=>a.filter(x=>typeof x==='string').join('/');
  const refus=(path,quoi)=>{const k=path.split('/')[0];if(window.__refus[k]&&window.__refus[k].includes(quoi)){const e=new Error('Missing or insufficient permissions.');e.code='permission-denied';throw e}};
  window.fbDb={};
  window.fbAuth={currentUser:{uid:'admin',email:'hichemgff@gmail.com',getIdToken:async()=>'jeton-admin'}};
  window.fbFns=Object.assign({},window.fbFns||{},{
    collection:(_,...a)=>({path:cle(a)}), doc:(_,...a)=>({path:cle(a)}),
    query:(c,...o)=>({path:c.path,o}), where:(k,op,v)=>({k,op,v}), orderBy:(k,s)=>({k,s}), limit:n=>({n}), increment:n=>({__inc:n}),
    async getDocs(q){refus(q.path,'lire');const pre=q.path+'/',l=[],w=(q.o||[]).find(x=>x&&x.op==='==');
      Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/')&&(!w||db[k][w.k]===w.v))l.push([k.slice(pre.length),db[k]])});
      return {forEach:f=>l.forEach(([id,v])=>f({id,data:()=>JSON.parse(JSON.stringify(v))}))}},
    async getDoc(d){window.__lus=(window.__lus||[]).concat(d.path);refus(d.path,'lire');const v=db[d.path];return {exists:()=>!!v,data:()=>v&&JSON.parse(JSON.stringify(v))}},
    async setDoc(d,v){refus(d.path,'ecrire');db[d.path]=JSON.parse(JSON.stringify(v))},
    async addDoc(c,v){const id='h'+Object.keys(db).length;db[c.path+'/'+id]=JSON.parse(JSON.stringify(v));return {id}},
    async updateDoc(d,v){refus(d.path,'ecrire');db[d.path]=Object.assign({},db[d.path]||{},v)},
    async deleteDoc(d){refus(d.path,'effacer');delete db[d.path]},
    onSnapshot(d,f){window.__ecoutes=(window.__ecoutes||[]).concat({path:d.path,f});return ()=>{window.__ecoutes=window.__ecoutes.filter(x=>x.f!==f)}}
  });
  window.fbTx=null;
  window.saveUserData=async d=>{userDataCache=d};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{}}));
  currentUser={uid:'admin',email:'hichemgff@gmail.com'};
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  appliquerAccesAdmin();
  switchView('admin');cpfAdmOnglet('comptes');
});
await p.waitForTimeout(1400);
const etat=()=>p.evaluate(()=>({db:window.__db,susp:adm.d&&adm.d.susp,liste:(adminListe||[]).map(u=>u.uid)}));
const ouvrirDossier=async uid=>{await p.evaluate(u=>{adminOuvert=null;adminOuvrir(u)},uid);await p.waitForTimeout(500)};

// 1. Le dossier d'un membre : les deux gestes ; jamais pour un admin
await ouvrirDossier('u1');
let r=await p.evaluate(()=>({sus:!!document.querySelector('#adm2-fiche .amo-b-sus'),sup:!!document.querySelector('#adm2-fiche .amo-b-sup'),
  cx:(document.querySelector('[data-amo-cx]')||{}).textContent||''}));
t('dossier : « Suspendre » et « Supprimer » dans son bandeau',r.sus&&r.sup,r);
await p.evaluate(()=>document.getElementById('adm2-fiche').scrollIntoView());await p.waitForTimeout(300);await shot('0-dossier-membre');
await p.waitForTimeout(400);
r=await p.evaluate(()=>(document.querySelector('[data-amo-cx]')||{}).textContent||'');
t('dossier : « Sa connexion » lue par la fonction (active, dernière connexion)',/Active/.test(r)&&/dernière connexion le 24 octobre 2026/.test(r)&&/e-mail/.test(r),r);
t('la fonction reçoit le jeton de l’admin',API.appels.length>=2&&API.appels.every(a=>a.auth==='Bearer jeton-admin'),API.appels.map(a=>a.auth));
await ouvrirDossier('adm2');
r=await p.evaluate(()=>({sus:!!document.querySelector('#adm2-fiche .amo-b-sus'),sup:!!document.querySelector('#adm2-fiche .amo-b-sup')}));
t('jamais sur un admin (pas de geste dans son dossier)',!r.sus&&!r.sup,r);
await shot('1-dossier');

// 2. Suspendre Nora : la feuille, la durée au clavier, la raison, les raccourcis qui attendent
await ouvrirDossier('u1');
await p.click('#adm2-fiche .amo-b-sus');await p.waitForTimeout(450);
r=await p.evaluate(()=>{const f=document.getElementById('amo-f'),d=f&&f.querySelector('[role=dialog]');return {ouvert:!!f,role:!!d,modal:d&&d.getAttribute('aria-modal'),titre:(f.querySelector('#amo-t')||{}).textContent,
  coche:(f.querySelector('.amo-seg [aria-checked=true]')||{}).textContent,focus:document.activeElement&&document.activeElement.textContent,note:(f.querySelector('.amo-gr-p')||{}).textContent,
  sw:(f.querySelector('[data-amo=commu]')||{}).getAttribute&&f.querySelector('[data-amo=commu]').getAttribute('aria-checked'),
  cx:/il ne peut même plus se connecter/.test(f.textContent)}});
t('la feuille : un dialogue modal « Suspendre Nora »',r.ouvert&&r.role&&r.modal==='true'&&r.titre==='Suspendre Nora',r);
t('« Sans limite » par défaut, le focus dessus, la note',r.coche==='Sans limite'&&r.focus==='Sans limite'&&/Jusqu’à ce que tu le réactives/.test(r.note),r);
t('« Retirer son profil de la Communauté » allumé par défaut ; la connexion bloquée aussi (fonction reliée)',r.sw==='true'&&r.cx,r);
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(80);await p.keyboard.press('ArrowLeft');await p.waitForTimeout(120);
r=await p.evaluate(()=>({coche:document.querySelector('#amo-f .amo-seg [aria-checked=true]').textContent,focus:document.activeElement.textContent,note:document.querySelector('#amo-f .amo-gr-p').textContent}));
const j7=await p.evaluate(()=>new Date(Date.now()+7*864e5).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'}));
t('← ← : « 7 jours », le focus suit, la note dit la date',r.coche==='7 jours'&&r.focus==='7 jours'&&r.note.includes('Jusqu’au '+j7+' inclus'),r);
await p.keyboard.press('?');await p.keyboard.press('Control+k');await p.waitForTimeout(250);
r=await p.evaluate(()=>({aide:!!document.querySelector('.v2-aide.on,.jdk.on'),f:!!document.getElementById('amo-f')}));
t('les raccourcis de l’app attendent (?, ⌘K)',!r.aide&&r.f,r);
await p.fill('#amo-raison','Publicité répétée dans le Fil');
r=await p.evaluate(()=>document.querySelector('#amo-f .amo-cpt').textContent);
t('le compteur de la raison',r==='29 / 300',r);
// Tab reste dans la feuille
for(let i=0;i<12;i++)await p.keyboard.press('Tab');
r=await p.evaluate(()=>!!document.activeElement.closest('#amo-f'));
t('Tab reste dans la feuille',r);
await shot('2-suspendre');
API.appels.length=0;
await p.click('#amo-f [data-amo=suspendre]');await p.waitForTimeout(700);
let E=await etat();
const s1=E.db['suspensions/u1']||{};
const finAttendue=await p.evaluate(()=>{const j=new Date(Date.now()+7*864e5).toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'});return {j,fin:amoFinJour(j)}});
t('suspensions/u1 écrite (état, raison, admin, e-mail, pseudo, Communauté)',s1.etat==='suspendu'&&s1.raison==='Publicité répétée dans le Fil'&&s1.par==='hichemgff@gmail.com'&&s1.email==='nora@exemple.fr'&&s1.pseudo==='Nora'&&s1.prive===true,s1);
t('la fin : la dernière seconde du 7e jour, heure de Paris',s1.fin===finAttendue.fin&&new Date(s1.fin).toLocaleString('sv-SE',{timeZone:'Europe/Paris'}).slice(0,16)===finAttendue.j+' 23:59',{fin:s1.fin,att:finAttendue});
t('retiré de la Communauté : profil et séances partagées effacés',!E.db['public/u1']&&!E.db['partage/u1']&&!!E.db['users/u1']);
t('ses données restent intactes',!!E.db['users/u1']&&Object.keys(E.db['users/u1'].accounts).length===1);
t('la fonction bloque sa connexion',API.appels.some(a=>a.b.action==='suspendre'&&a.b.uid==='u1'),API.appels.map(a=>a.b));
r=await p.evaluate(()=>({f:!!document.getElementById('amo-f'),band:(document.querySelector('#adm2-fiche .amo-band')||{}).textContent||'',
  pil:!!document.querySelector('.adm2-row.amo-row .amo-pil'),sus:!!document.querySelector('#adm2-fiche .amo-b-sus'),
  chip:[...document.querySelectorAll('.adm2-filtres .cpf-chip')].map(b=>b.textContent).find(x=>/Suspendus/.test(x))||'',toast:(document.getElementById('sf-toast')||{}).textContent||''}));
t('la feuille se range ; « Nora est suspendu »',!r.f&&r.toast==='Nora est suspendu',r);
t('la plaque du dossier : depuis, jusqu’au, par, la raison',/Suspendu depuis le/.test(r.band)&&r.band.includes('jusqu’au '+j7)&&/par Hichem/.test(r.band)&&/Publicité répétée/.test(r.band)&&/Réactiver/.test(r.band),r.band);
t('la ligne du membre : « Suspendu » ; plus de bouton « Suspendre »',r.pil&&!r.sus,r);
t('le filtre « Suspendus 1 »',/Suspendus\s*1/.test(r.chip),r.chip);
await p.evaluate(()=>{adminFiltre='suspendus';renderAdmin()});await p.waitForTimeout(200);
r=await p.evaluate(()=>[...document.querySelectorAll('.adm2-liste .adm2-row')].map(b=>b.querySelector('.adm2-id b').textContent));
t('le filtre ne montre que Nora',r.length===1&&/nora@exemple\.fr/.test(r[0]),r);
await p.evaluate(()=>{adminFiltre='tous';renderAdmin()});
await shot('3-suspendu');

// 3. Modifier : « Garder la date », la raison changée, la date d'origine gardée
await p.click('#adm2-fiche .amo-b-mod');await p.waitForTimeout(450);
r=await p.evaluate(()=>({titre:document.querySelector('#amo-t').textContent,coche:document.querySelector('#amo-f .amo-seg [aria-checked=true]').textContent,
  raison:document.querySelector('#amo-raison').value,ok:document.querySelector('#amo-f [data-f=ok]').textContent,commu:!!document.querySelector('#amo-f [data-amo=commu]')}));
t('modifier : « Garder la date » coché, la raison reprise, « Enregistrer »',r.titre==='Modifier la suspension'&&r.coche==='Garder la date'&&r.raison==='Publicité répétée dans le Fil'&&r.ok==='Enregistrer'&&!r.commu,r);
await p.fill('#amo-raison','Spam répété');
await p.keyboard.press('Control+Enter');await p.waitForTimeout(600);
E=await etat();
t('⌘/Ctrl + Entrée enregistre : la raison changée, le début et la fin gardés',E.db['suspensions/u1'].raison==='Spam répété'&&E.db['suspensions/u1'].le===s1.le&&E.db['suspensions/u1'].fin===s1.fin,E.db['suspensions/u1']);
// Échap ferme la feuille (sans rien écrire) et rend le focus
await p.click('#adm2-fiche .amo-b-mod');await p.waitForTimeout(400);
await p.click('#amo-f [data-k="0"]');await p.waitForTimeout(100);
await p.keyboard.press('Escape');await p.waitForTimeout(350);
E=await etat();
r=await p.evaluate(()=>({f:!!document.getElementById('amo-f'),foc:document.activeElement&&document.activeElement.className}));
t('Échap ferme sans rien écrire et rend le focus au bouton',!r.f&&E.db['suspensions/u1'].fin===s1.fin&&/amo-b-mod/.test(r.foc),r);

// 4. Réactiver
API.appels.length=0;
await p.click('#adm2-fiche .amo-b-rea');await p.waitForTimeout(450);
r=await p.evaluate(()=>{const o=document.querySelector('.jda-ov,.jda');return o?o.textContent:''});
t('réactiver : une confirmation maison',/Réactiver Nora/.test(r)&&/toutes ses données/.test(r),r.slice(0,200));
await p.click('.jda-ok');await p.waitForTimeout(600);
E=await etat();
r=await p.evaluate(()=>({pil:!!document.querySelector('.adm2-row.amo-row'),band:!!document.querySelector('#adm2-fiche .amo-band'),sus:!!document.querySelector('#adm2-fiche .amo-b-sus'),toast:document.getElementById('sf-toast').textContent}));
t('réactivé : la suspension effacée, la connexion rouverte',!E.db['suspensions/u1']&&API.appels.some(a=>a.b.action==='reactiver'),API.appels.map(a=>a.b));
t('la ligne et le dossier redeviennent normaux',!r.pil&&!r.band&&r.sus&&r.toast==='Nora est réactivé',r);

// 5. Supprimer Sami : le mot à écrire, ce qui est effacé, ses publications
API.appels.length=0;
await ouvrirDossier('u2');
await p.click('#adm2-fiche .amo-b-sup');await p.waitForTimeout(450);
r=await p.evaluate(()=>({titre:document.querySelector('#amo-t').textContent,dis:document.querySelector('#amo-f [data-amo=supprimer]').disabled,focus:document.activeElement.id,
  txt:document.getElementById('amo-f').textContent}));
t('supprimer : « Supprimer Sami », le bouton éteint, le focus dans le champ',r.titre==='Supprimer Sami'&&r.dis&&r.focus==='amo-mot',r);
t('ce qui est effacé et ce qui reste, dits',/1 compte de trading/.test(r.txt)&&/3 publications/.test(r.txt)&&/Ce qui reste/.test(r.txt)&&/effacée de Firebase/.test(r.txt),r.txt.slice(0,500));
await shot('4-supprimer');
await p.keyboard.type('supprimer');await p.waitForTimeout(100);
r=await p.evaluate(()=>document.querySelector('#amo-f [data-amo=supprimer]').disabled);
t('« supprimer » (sans casse) allume le bouton',!r);
await p.keyboard.press('Enter');await p.waitForTimeout(900);
E=await etat();
t('son document effacé ; la marque « supprimé » posée',!E.db['users/u2']&&E.db['suspensions/u2']&&E.db['suspensions/u2'].etat==='supprime'&&E.db['suspensions/u2'].email==='sami@exemple.fr',E.db['suspensions/u2']);
t('sa Communauté effacée (profil, partages, présence)',!E.db['public/u2']&&!E.db['partage/u2']&&!E.db['presence/u2']);
t('ses publications et leurs images effacées ; celle d’un autre gardée ; le signalement de sa publication effacé',!E.db['posts/q0']&&!E.db['posts/q1']&&!E.db['posts/q2']&&!E.db['postImg/q0']&&!E.db['postImg/q0_2']&&!!E.db['posts/autre']&&!E.db['reports/r1']);
t('la fonction efface sa connexion',API.appels.some(a=>a.b.action==='supprimer'&&a.b.uid==='u2'));
t('les autres membres intacts',!!E.db['users/u1']&&!!E.db['users/u3']&&!!E.db['users/u4']);
r=await p.evaluate(()=>({liste:(adminListe||[]).map(u=>u.uid),fiche:!!document.getElementById('adm2-fiche'),sup:(document.querySelector('.amo-sup-h')||{}).textContent||'',toast:document.getElementById('sf-toast').textContent}));
t('l’admin se met à jour : plus dans la liste, dossier fermé, « Sami a été supprimé · 3 publications »',!r.liste.includes('u2')&&!r.fiche&&r.toast==='Sami a été supprimé · 3 publications',r);
t('la plaque « Membres supprimés 1 »',/Membres supprimés/.test(r.sup)&&/1/.test(r.sup),r.sup);
await p.click('.amo-sup-h');await p.waitForTimeout(250);
r=await p.evaluate(()=>({exp:document.querySelector('.amo-sup-h').getAttribute('aria-expanded'),l:(document.querySelector('.amo-sup-l')||{}).textContent||''}));
t('dépliée : sami@exemple.fr, supprimé par Hichem',r.exp==='true'&&/sami@exemple\.fr/.test(r.l)&&/par Hichem/.test(r.l),r);
await shot('5-supprimes');
await p.click('.amo-sup-r .adm-mini');await p.waitForTimeout(400);await p.click('.jda-ok');await p.waitForTimeout(500);
E=await etat();
t('« Retirer de la liste » efface la marque',!E.db['suspensions/u2']&&!(await p.evaluate(()=>!!document.querySelector('.amo-sup'))));

// 6. Sans la règle « suspensions » : la feuille le dit, rien ne change
await p.evaluate(()=>{window.__refus.suspensions=['ecrire','effacer']});
await ouvrirDossier('u3');
await p.click('#adm2-fiche .amo-b-sus');await p.waitForTimeout(400);
await p.click('#amo-f [data-amo=suspendre]');await p.waitForTimeout(500);
E=await etat();
r=await p.evaluate(()=>({msg:(document.querySelector('#amo-f .amo-msg')||{}).textContent||'',lien:!!document.querySelector('#amo-f .amo-lien'),f:!!document.getElementById('amo-f')}));
t('sans la règle : la feuille le dit (« Copier la règle »), rien n’est effacé',r.f&&/règle « suspensions »/.test(r.msg)&&r.lien&&!!E.db['public/u3']&&!E.db['suspensions/u3'],r);
await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.evaluate(()=>{window.__refus={}});

// 7. La fonction pas reliée : « Firebase non relié », et la feuille le dit
API.pret=false;
await p.evaluate(()=>{AMO.api=null;AMO.apiEn=false;AMO.cx={}});
await ouvrirDossier('u4');await p.waitForTimeout(400);
r=await p.evaluate(()=>(document.querySelector('[data-amo-cx]')||{}).textContent||'');
t('fonction pas reliée : « Firebase non relié »',/Firebase non relié/.test(r),r);
await p.click('#adm2-fiche .amo-b-sus');await p.waitForTimeout(400);
r=await p.evaluate(()=>document.getElementById('amo-f').textContent);
t('la feuille dit qu’il peut encore se connecter (mais ne voit que sa suspension)',/Firebase n’est pas relié/.test(r)&&/ne voit que sa suspension/.test(r));
API.appels.length=0;
await p.click('#amo-f [data-amo=suspendre]');await p.waitForTimeout(500);
E=await etat();
t('suspendu par Firestore seul (aucun appel de blocage)',E.db['suspensions/u4']&&E.db['suspensions/u4'].etat==='suspendu'&&!API.appels.some(a=>a.b.action==='suspendre'),API.appels.map(a=>a.b));
if(M==='m'){
  await p.click('#adm2-fiche .amo-b-mod');await p.waitForTimeout(450);
  r=await p.evaluate(()=>{const m=document.querySelector('#amo-f .amo-m').getBoundingClientRect();const pe=[...document.querySelectorAll('#amo-f button')].filter(b=>b.offsetParent).map(b=>Math.round(b.getBoundingClientRect().height));
    return {bas:Math.round(innerHeight-m.bottom),larg:Math.round(m.width),min:Math.min(...pe),deb:document.documentElement.scrollWidth>innerWidth}});
  t('téléphone : la feuille monte du bas, sur toute la largeur, cibles de 40 px',r.bas===0&&r.larg===W&&r.min>=40&&!r.deb,r);
  await shot('6-feuille-tel');
  await p.keyboard.press('Escape');await p.waitForTimeout(300);
}
r=await p.evaluate(()=>{const R=[];document.querySelectorAll('#view-admin *').forEach(el=>{const b=el.getBoundingClientRect();if(b.width&&b.right>innerWidth+1&&!el.closest('svg,.adm-nav,.adm-seg,.adm2-filtres,.cpf-adm-gw,.adm2-gt,.adm-fil-l,.adm-tab,.cpf-adm-secs'))R.push(el.className)});return {R:R.slice(0,5),deb:document.documentElement.scrollWidth>innerWidth}});
t('rien ne sort de l’écran',!r.R.length&&!r.deb,r);

// 8. Le membre suspendu : à la connexion, il ne voit que l'écran de sa suspension (ses données ne sont pas lues)
await p.evaluate(()=>{
  adminFermer&&adminFermer();switchView('dashboard');
  window.__db['suspensions/u9']={etat:'suspendu',le:Date.parse('2026-10-20T10:00:00Z'),par:'hichemgff@gmail.com',raison:'Comportement abusif\ndans la Communauté.',fin:0,email:'zoe@exemple.fr',pseudo:'Zoe',prive:true};
  window.__db['users/u9']={__email:'zoe@exemple.fr',onboarded:true,accounts:{}};
  window.__lus=[];window.amoSansRecharger=true;currentUser=null;
});
const u9={uid:'u9',email:'zoe@exemple.fr'};
await p.evaluate(u=>enterApp(u),u9);await p.waitForTimeout(500);
r=await p.evaluate(()=>{const e=document.getElementById('amo-ecran');return e?{t:e.querySelector('h1').textContent,d:e.querySelector('.amo-e-d').textContent,r:(e.querySelector('blockquote')||{}).textContent,
  role:e.getAttribute('role'),focus:document.activeElement&&document.activeElement.textContent,lus:window.__lus,bloque:!!window.amoBloque,ecoute:(window.__ecoutes||[]).map(x=>x.path),
  inerte:[...document.body.children].filter(n=>n.id!=='amo-ecran'&&n.tagName!=='SCRIPT'&&n.tagName!=='svg').every(n=>n.hasAttribute('inert')),z:getComputedStyle(e).zIndex}:null});
t('à la connexion : « Ton compte est suspendu », depuis le 20 octobre 2026, sans date de fin',r&&r.t==='Ton compte est suspendu'&&/Depuis le 20 octobre 2026/.test(r.d)&&/sans date de fin/.test(r.d),r);
t('la raison de l’équipe (ses retours à la ligne gardés)',r&&r.r==='Comportement abusif\ndans la Communauté.',r&&r.r);
t('ses données ne sont pas lues (seule sa suspension)',r&&r.lus.length===1&&r.lus[0]==='suspensions/u9',r&&r.lus);
t('un dialogue au-dessus de tout, le reste inerte, le focus sur « Se déconnecter »',r&&r.role==='dialog'&&r.inerte&&r.focus==='Se déconnecter'&&+r.z>=6000,r);
t('sa suspension est écoutée',r&&r.ecoute.includes('suspensions/u9'),r&&r.ecoute);
await p.keyboard.press('Tab');await p.keyboard.press('Tab');await p.keyboard.press('?');await p.waitForTimeout(200);
r=await p.evaluate(()=>({focus:document.activeElement.textContent,aide:!!document.querySelector('.v2-aide.on,.jdk.on')}));
t('Tab reste sur « Se déconnecter », les raccourcis attendent',r.focus==='Se déconnecter'&&!r.aide,r);
await shot('7-ecran');
// Levée par l'admin : l'écoute la voit partir, l'écran s'en va (en vrai, la page se recharge)
await p.evaluate(()=>{(window.__ecoutes||[]).filter(x=>x.path==='suspensions/u9').forEach(x=>x.f({exists:()=>false,data:()=>null}))});await p.waitForTimeout(200);
r=await p.evaluate(()=>({e:!!document.getElementById('amo-ecran'),b:!!window.amoBloque,inerte:[...document.body.children].some(n=>n.hasAttribute('data-amo-inerte'))}));
t('levée : l’écran s’en va, rien ne reste inerte',!r.e&&!r.b&&!r.inerte,r);

// 9. Suspendu pendant sa visite : l'écran tombe tout de suite, plus rien n'est écrit
await p.evaluate(()=>{window.__ecoutes=[];amoEcouter({uid:'u5',email:'ines@exemple.fr'});window.__ecrits=0;
  window.fbFns.setDoc=(o=>async function(d,v){window.__ecrits++;return o.apply(this,arguments)})(window.fbFns.setDoc)});
await p.evaluate(()=>{(window.__ecoutes||[]).filter(x=>x.path==='suspensions/u5').forEach(x=>x.f({exists:()=>true,data:()=>({etat:'suspendu',le:Date.now(),par:'hichemgff@gmail.com',raison:'',fin:Date.now()+3*864e5})}))});
await p.waitForTimeout(250);
r=await p.evaluate(()=>{const e=document.getElementById('amo-ecran');return {e:!!e,d:e&&e.querySelector('.amo-e-d').textContent,raison:!!(e&&e.querySelector('blockquote')),b:!!window.amoBloque}});
const j3=await p.evaluate(()=>new Date(Date.now()+3*864e5).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'}));
t('en direct : l’écran tombe, « jusqu’au … inclus », sans raison',r.e&&r.b&&r.d.includes('jusqu’au '+j3+' inclus')&&!r.raison,r);
// (saveUserData d'origine, gardé par le module : rien ne part)
await p.evaluate(()=>{window.__ecrits=0});
r=await p.evaluate(async()=>{const e0=window.__ecrits;try{await window.jdSauverChamps&&jdSauverChamps(userDataCache,{notifs:{}})}catch(_){}return {gele:window.amoBloque===true,ecrits:window.__ecrits-e0}});
t('plus rien ne part de cet appareil',r.gele&&r.ecrits===0,r);
// Supprimé pendant sa visite : l'écran le dit
await p.evaluate(()=>{(window.__ecoutes||[]).filter(x=>x.path==='suspensions/u5').forEach(x=>x.f({exists:()=>true,data:()=>({etat:'supprime',le:Date.parse('2026-10-25T09:00:00Z'),par:'hichemgff@gmail.com'})}))});
await p.waitForTimeout(200);
r=await p.evaluate(()=>{const e=document.getElementById('amo-ecran');return {t:e.querySelector('h1').textContent,pil:e.querySelector('.amo-e-pil').textContent,d:e.querySelector('.amo-e-d').textContent}});
t('supprimé : « Ton compte a été supprimé », le 25 octobre 2026',r.t==='Ton compte a été supprimé'&&r.pil==='Compte supprimé'&&r.d==='Le 25 octobre 2026',r);
await shot('8-supprime');
await p.evaluate(()=>{amoLever()});

// 10. Jamais un admin ; une suspension échue ne bloque plus ; « Se déconnecter »
r=await p.evaluate(async()=>{window.__db['suspensions/adm9']={etat:'suspendu',le:1,fin:0};window.__db['suspensions/u8']={etat:'suspendu',le:1,fin:Date.now()-1000};
  return {admin:await amoVerifier({uid:'adm9',email:'eyniss.bouzned@gmail.com'}),echue:await amoVerifier({uid:'u8',email:'x@y.fr'}),aucune:await amoVerifier({uid:'u7',email:'x@y.fr'})}});
t('jamais un admin ; une suspension échue ou absente ne bloque pas',r.admin===null&&r.echue===null&&r.aucune===null,r);
r=await p.evaluate(async()=>{let sorti=false;window.fbFns.signOut=async()=>{sorti=true};amoBloquer({etat:'suspendu',le:Date.now(),fin:0},{uid:'u7',email:'x@y.fr'});await new Promise(r=>setTimeout(r,50));
  document.querySelector('#amo-ecran .amo-e-b').click();await new Promise(r=>setTimeout(r,80));const e=sorti;amoLever();return e});
t('« Se déconnecter » déconnecte',r===true);
r=await p.evaluate(()=>[...document.querySelectorAll('[title]')].filter(e=>e.offsetParent).map(e=>e.tagName+'.'+e.className).slice(0,5));
t('aucun title, aucune boîte native',!r.length&&natives===0,{r,natives});
t('aucune erreur de la page',!errs.length,errs.slice(0,4));
console.log(ok+' contrôles passent, '+ko+' échouent');
await fin();
process.exit(ko?1:0);
