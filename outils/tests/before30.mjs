// Before 30, le site à part (before30/) : la démo écran par écran, les gestes
// (payout, pocket, import, journée, objectifs), et un Firebase simulé pour
// vérifier qu'il n'écrit QUE le champ before30 du document (mergeFields).
//   node before30.mjs [largeur hauteur]
import {chromium} from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import {execFileSync} from 'child_process'; import {fileURLToPath} from 'url';
const S=path.dirname(fileURLToPath(import.meta.url))+'/';
const RACINE=path.resolve(S,'../../before30');
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), M=W<700?'m':'d';
fs.mkdirSync(S+'shots/b30',{recursive:true}); fs.mkdirSync(S+'fcache',{recursive:true});
const TYPES={'.html':'text/html;charset=utf-8','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{
  var u=decodeURIComponent(q.url.split('?')[0]); if(u.endsWith('/'))u+='index.html';
  const f=path.join(RACINE,u);
  if(!f.startsWith(RACINE)||!fs.existsSync(f)){r.statusCode=404;return r.end('404')}
  r.setHeader('content-type',TYPES[path.extname(f)]||'application/octet-stream'); r.end(fs.readFileSync(f));
}).listen(8930);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const erreurs=[]; var natifs=0, ko=0;
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)ko++};
async function page(mock){
  const p=await b.newPage({viewport:{width:W,height:H},hasTouch:W<700,isMobile:W<700});
  p.on('pageerror',e=>erreurs.push('PAGEERROR '+e.message));
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_|net::/.test(m.text()))erreurs.push('CONSOLE '+m.text())});
  p.on('dialog',d=>{natifs++;d.dismiss()});
  await p.route(/fonts\.(gstatic|googleapis)\.com/,r=>{const u=r.request().url();const f=S+'fcache/'+crypto.createHash('md5').update(u).digest('hex');
    try{if(!fs.existsSync(f))execFileSync('curl',['-sS','-f','-m','20','-A','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36','-o',f,u]);
      r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:/googleapis/.test(u)?'text/css':'font/woff2',body:fs.readFileSync(f)})}catch(e){r.abort()}});
  await p.route(/gstatic\.com\/firebasejs/,r=>{
    if(!mock)return r.abort();
    const u=r.request().url();
    const body=/firebase-app/.test(u)?'export function initializeApp(c){return {c}}'
      :/firebase-auth/.test(u)?MOCK_AUTH:MOCK_FS;
    r.fulfill({status:200,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body});
  });
  return p;
}
const MOCK_AUTH=`
export function getAuth(){return {}}
export function onAuthStateChanged(a,f){setTimeout(()=>f(window.__user||null),50);return ()=>{}}
export async function signInWithEmailAndPassword(a,m,p){window.__login=[m,p];throw {code:'auth/invalid-credential'}}
export async function sendPasswordResetEmail(){}
export async function signOut(){window.__sortie=1}
export class GoogleAuthProvider{}
export async function signInWithPopup(){throw {code:'auth/unauthorized-domain'}}
export async function signInWithRedirect(){}
export async function getRedirectResult(){return null}`;
const MOCK_FS=`
export function getFirestore(){return {}}
export function doc(db,...a){return {path:a.join('/')}}
export async function getDoc(d){const v=window.__db[d.path];return {exists:()=>!!v,data:()=>JSON.parse(JSON.stringify(v))}}
export async function setDoc(d,v,o){window.__ecrits.push({path:d.path,v:JSON.parse(JSON.stringify(v)),o:o||null});
  const cur=window.__db[d.path]||{};
  if(o&&o.mergeFields){o.mergeFields.forEach(k=>{cur[k]=v[k]});window.__db[d.path]=cur}else window.__db[d.path]=v}
export function onSnapshot(d,f){window.__snap=()=>f({metadata:{hasPendingWrites:false},data:()=>JSON.parse(JSON.stringify(window.__db[d.path]))});return ()=>{}}`;

const attendreApp=async p=>{await p.waitForFunction(()=>document.body.dataset.ecran==='app'&&!document.getElementById('boot'),null,{timeout:15000});await p.waitForTimeout(300)};
const debord=p=>p.evaluate(()=>{
  const lw=innerWidth, out=[];
  if(document.scrollingElement.scrollWidth>lw+1)out.push('page '+document.scrollingElement.scrollWidth);
  document.querySelectorAll('body *').forEach(e=>{
    const r=e.getBoundingClientRect(); if(!r.width||r.right<=lw+1)return;
    for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a);if(o.overflowX!=='visible'||o.position==='fixed')return}
    if(getComputedStyle(e).position==='fixed')return;
    out.push((e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)+' '+Math.round(r.right));
  });
  return out.slice(0,8);
});
const shot=(p,n,full)=>p.screenshot({path:S+'shots/b30/'+M+'-'+n+'.png',fullPage:!!full});

/* ── 1. La démo, écran par écran ── */
{
  const p=await page(false);
  await p.goto('http://localhost:8930/?demo'); await attendreApp(p);
  for(const v of ['accueil','pockets','cap','objectifs','calendrier']){
    await p.evaluate(v=>{document.querySelector('[data-nav][data-v="'+v+'"]').click()},v);
    await p.waitForTimeout(2300);
    const d=await debord(p);
    ok(!d.length,v+' : rien ne déborde'+(d.length?' → '+d.join(' | '):''));
    await shot(p,'1-'+v,true);
  }
  // La pastille du menu est posée exactement sur l'entrée active, sans contour à la souris.
  if(W>1000){
    for(const v of ['accueil','pockets','calendrier']){
      await p.click('.cote [data-nav][data-v="'+v+'"]'); await p.waitForTimeout(700);
      const r=await p.evaluate(()=>{const a=document.querySelector('.cote .pil').getBoundingClientRect(),b=document.querySelector('.cote .nv.on').getBoundingClientRect();
        return {dy:Math.round(a.top-b.top),dh:Math.round(a.height-b.height),contour:getComputedStyle(document.activeElement).outlineStyle}});
      ok(Math.abs(r.dy)<=1&&Math.abs(r.dh)<=1&&r.contour==='none','pastille du menu sur « '+v+' » (écart '+r.dy+' px, contour '+r.contour+')');
    }
    await p.keyboard.press('Tab'); await p.waitForTimeout(100);
    ok(await p.evaluate(()=>document.documentElement.classList.contains('clavier')),'au clavier, le contour revient');
    await p.screenshot({path:S+'shots/b30/d-0-menu.png',clip:{x:0,y:60,width:260,height:330}});
  }
  // Le payout : un montant, cinq lignes.
  await p.evaluate(()=>document.querySelector('[data-nav][data-v="accueil"]').click()); await p.waitForTimeout(600);
  const avant=await p.evaluate(()=>E.B.moves.length);
  await p.click(W<760?'.bar-po':'.tete-a [data-a="payout"]'); await p.waitForTimeout(400);
  await p.fill('#po-v','2000'); await p.waitForTimeout(500);
  await shot(p,'2-payout');
  const lignes=await p.evaluate(()=>[...document.querySelectorAll('.po-l b')].map(b=>b.textContent));
  ok(lignes.length===5&&lignes[0].includes('400,00'),'aperçu de la répartition : '+lignes.join(' / '));
  await p.click('#po-ok'); await p.waitForTimeout(700);
  ok(await p.evaluate(a=>E.B.moves.length-a,avant)===5,'payout réparti en 5 lignes auto');
  // Une pocket : registre, ligne, suppression et annulation.
  await p.evaluate(()=>document.querySelector('[data-nav][data-v="pockets"]').click()); await p.waitForTimeout(1600);
  await p.click('.jar[data-id="charges"]'); await p.waitForTimeout(1500);
  await shot(p,'3-pocket');
  const n0=await p.evaluate(()=>E.B.moves.filter(m=>m.pocket==='charges').length);
  await p.click('.dlg [data-a="mvt-ajout"]'); await p.waitForTimeout(300);
  await p.keyboard.type('Test courses'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  const lab=await p.evaluate(()=>E.B.moves.filter(m=>m.pocket==='charges'&&m.label==='Test courses').length);
  ok(lab===1,'ligne ajoutée et nommée dans la pocket');
  const id=await p.evaluate(()=>E.B.moves.find(m=>m.label==='Test courses').id);
  await p.click('.dlg [data-a="mvt-suppr"][data-id="'+id+'"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(n=>E.B.moves.filter(m=>m.pocket==='charges').length===n,n0),'ligne supprimée');
  await p.click('#toast .btn'); await p.waitForTimeout(300);
  ok(await p.evaluate(n=>E.B.moves.filter(m=>m.pocket==='charges').length===n+1,n0),'suppression annulée');
  // L'import d'un relevé CSV (point-virgule, montants à la française, débit / crédit).
  const csv='Banque Exemple\nRelevé d\'octobre\n\nDate;Libellé;Débit;Crédit;Solde\n01/10/2026;"CARREFOUR, PARIS";45,20;;1 000,00\n02/10/2026;Virement salaire;;1 250,00;2 250,00\n03/10/2026;EDF;61,90;;2 188,10\n';
  fs.writeFileSync(S+'shots/b30/releve.csv',csv);
  const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('.dlg [data-a="import"]')]);
  await fc.setFiles(S+'shots/b30/releve.csv'); await p.waitForTimeout(800);
  const imp=await p.evaluate(()=>({n:E.imp&&importCalc().neuf.length,cols:E.imp&&E.imp.cols,btn:document.getElementById('imp-ok').textContent}));
  ok(imp.n===3,'import : 3 lignes devinées ('+JSON.stringify(imp.cols)+', « '+imp.btn+' »)');
  await shot(p,'4-import');
  await p.click('#imp-ok'); await p.waitForTimeout(700);
  ok(await p.evaluate(()=>E.B.moves.filter(m=>m.src==='import').length)===3,'import écrit');
  // Le même relevé une seconde fois : rien de neuf.
  await p.click('.dlg-ov.panneau [data-fermer]').catch(()=>{}); await p.waitForTimeout(400);
  await p.click('.jar[data-id="charges"]'); await p.waitForTimeout(800);
  const [fc2]=await Promise.all([p.waitForEvent('filechooser'),p.click('.dlg [data-a="import"]')]);
  await fc2.setFiles(S+'shots/b30/releve.csv'); await p.waitForTimeout(800);
  ok(await p.evaluate(()=>importCalc().neuf.length===0&&importCalc().double.length===3),'second import : 3 doublons ignorés');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  // Le calendrier : une journée, une sortie.
  await p.evaluate(()=>document.querySelector('[data-nav][data-v="calendrier"]').click()); await p.waitForTimeout(1800);
  const jour=await p.evaluate(()=>auj());
  await p.click('.cal-c[data-v="'+jour+'"]'); await p.waitForTimeout(1000);
  await p.click('.dlg [data-a="aj-pocket"][data-v="loisirs"]'); await p.waitForTimeout(200);
  await p.fill('#aj-l','Cinéma'); await p.fill('#aj-m','12,50'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  ok(await p.evaluate(j=>E.B.moves.some(m=>m.date===j&&m.pocket==='loisirs'&&m.amount===-12.5&&m.label==='Cinéma'),jour),'sortie ajoutée à la journée');
  await shot(p,'5-jour');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  // Les objectifs : ajouter, changer la mesure, supprimer (fenêtre maison).
  await p.evaluate(()=>document.querySelector('[data-nav][data-v="objectifs"]').click()); await p.waitForTimeout(1500);
  const g0=await p.evaluate(()=>E.B.goals.length);
  await p.click('.sec-d [data-a="obj-ajout"][data-p="mois"]'); await p.waitForTimeout(300);
  const gid=await p.evaluate(()=>E.B.goals[E.B.goals.length-1].id);
  await p.click('[data-a="obj-set"][data-id="'+gid+'"][data-v="plafond"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(id=>E.B.goals.find(g=>g.id===id).mesure==='plafond',gid),'objectif ajouté, mesure changée');
  await p.click('[data-a="obj-pocket"][data-id="'+gid+'"]'); await p.waitForTimeout(300);
  await shot(p,'6-liste');
  await p.click('.pop .lst-o:nth-child(5)'); await p.waitForTimeout(300);
  ok(await p.evaluate(id=>E.B.goals.find(g=>g.id===id).scope==='loisirs',gid),'liste maison : pocket choisie');
  await p.click('[data-a="obj-mois"][data-id="'+gid+'"]'); await p.waitForTimeout(300);
  await shot(p,'7-calendrier');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.click('[data-a="obj-suppr"][data-id="'+gid+'"]'); await p.waitForTimeout(400);
  await shot(p,'8-confirmer');
  await p.click('.dlg [data-oui]'); await p.waitForTimeout(400);
  ok(await p.evaluate(n=>E.B.goals.length===n,g0),'objectif supprimé après confirmation');
  // Les règles du partage : une part, et la somme qui ne fait plus 100 %.
  await p.evaluate(()=>document.querySelector('[data-nav][data-v="pockets"]').click()); await p.waitForTimeout(1500);
  await p.click('[data-a="pct"][data-id="loisirs"][data-d="5"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>E.B.pockets.loisirs.pct===15&&!!document.querySelector('.split-l.ko')),'part changée, somme signalée');
  await p.close();
}

/* ── 2. Avec Firebase (simulé) : le propriétaire, un autre compte, personne ── */
{
  const p=await page(true);
  await p.addInitScript(()=>{
    window.__ecrits=[];
    window.__user={uid:'h',email:'hichemgff@gmail.com',displayName:'Hichem'};
    window.__db={'users/h':{accounts:{'ACC-01-C':{propFirm:'Apex'}},accounting:{payouts:[{date:'2026-09-02',amount:2500}],expenses:[{date:'2026-09-01',price:137}]},
      profil:{prenom:'Hichem'},before30:{date:'2027-02-24',taux:1.13345,tauxMaj:'2026-10-01',pockets:{fed:{target:5000,pct:30}},moves:[{id:'m1',pocket:'fed',date:'2026-09-03',label:'Épargne',amount:1200}],goals:[]}}};
  });
  await p.goto('http://localhost:8930/'); await attendreApp(p);
  ok(await p.evaluate(()=>E.B.moves.length===1&&E.compta.payouts.length===1),'données lues dans users/{uid}.before30');
  await p.evaluate(()=>document.querySelector('[data-nav][data-v="cap"]').click()); await p.waitForTimeout(1500);
  ok(await p.evaluate(()=>/Payouts encaissés/.test(document.querySelector('.pont').textContent)),'le pont lit la comptabilité de Minotor');
  await p.evaluate(()=>document.querySelector('[data-nav][data-v="pockets"]').click()); await p.waitForTimeout(1200);
  await p.fill('[data-ch="cible"][data-id="loisirs"]','800'); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  const ecr=await p.evaluate(()=>window.__ecrits);
  ok(ecr.length>=1&&ecr.every(e=>e.path==='users/h'&&JSON.stringify(Object.keys(e.v))==='["before30"]'&&e.o&&JSON.stringify(e.o.mergeFields)==='["before30"]'),
    'écriture : seulement before30, avec mergeFields ('+ecr.length+')');
  ok(await p.evaluate(()=>!!window.__db['users/h'].accounts['ACC-01-C']&&window.__db['users/h'].accounting.payouts.length===1&&window.__db['users/h'].before30.pockets.loisirs.target===800),'le reste du document est intact');
  // Un autre appareil écrit : l'écran suit.
  await p.evaluate(()=>{window.__db['users/h'].before30.moves.push({id:'m2',pocket:'fed',date:'2026-10-01',label:'Depuis le téléphone',amount:300});window.__snap()});
  await p.waitForTimeout(300);
  ok(await p.evaluate(()=>E.B.moves.length===2),'une écriture venue d’ailleurs est suivie');
  await p.close();
}
{
  const p=await page(true);
  await p.addInitScript(()=>{window.__ecrits=[];window.__user={uid:'x',email:'quelquun@exemple.com'};window.__db={'users/x':{before30:{moves:[]}}}});
  await p.goto('http://localhost:8930/');
  await p.waitForFunction(()=>document.body.dataset.ecran==='prive'&&!document.getElementById('boot'),null,{timeout:15000});
  ok(await p.evaluate(()=>window.__ecrits.length===0&&/quelquun@exemple\.com/.test(document.getElementById('prive').textContent)),'un autre compte : espace privé, rien n’est lu ni écrit');
  await shot(p,'9-prive');
  await p.close();
}
{
  const p=await page(true);
  await p.addInitScript(()=>{window.__ecrits=[];window.__user=null;window.__db={}});
  await p.goto('http://localhost:8930/');
  await p.waitForFunction(()=>document.body.dataset.ecran==='acces'&&!document.getElementById('boot'),null,{timeout:15000});
  await p.waitForTimeout(600);
  await shot(p,'10-acces');
  await p.fill('#acc-mail','a@b.fr'); await p.fill('#acc-mdp','x'); await p.click('#acc-ok'); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>/incorrect/.test(document.getElementById('acc-msg').textContent)),'connexion refusée : message en français');
  await p.click('#acc-g'); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>/e-mail et ton mot de passe/.test(document.getElementById('acc-msg').textContent)),'Google non autorisé : message utile');
  const d=await debord(p); ok(!d.length,'accès : rien ne déborde'+(d.length?' → '+d.join(' | '):''));
  await p.close();
}
ok(natifs===0,'aucune boîte native du navigateur ('+natifs+')');
ok(!erreurs.length,'aucune erreur'+(erreurs.length?' :\n  '+erreurs.join('\n  '):''));
await b.close(); srv.close();
console.log(ko?ko+' échec(s)':'tout est bon');
process.exit(ko?1:0);
