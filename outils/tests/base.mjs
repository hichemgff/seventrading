import {chromium} from 'playwright';
import http from 'http'; import fs from 'fs'; import {execFileSync} from 'child_process'; import crypto from 'crypto';
import {fileURLToPath} from 'url'; import path from 'path';
export const S=path.dirname(fileURLToPath(import.meta.url))+'/';
const INDEX=process.env.JD_INDEX?path.resolve(process.env.JD_INDEX):path.resolve(S,'../../index.html');
export const DECALAGE=(Number(process.env.JD_PORT)||0)+(Number(process.env.JD_PORT_DECALE)||0);
fs.mkdirSync(S+'shots',{recursive:true}); fs.mkdirSync(S+'fcache',{recursive:true});
export async function ouvrir(port,W,H,gl,extra){
  // JD_PORT (ou JD_PORT_DECALE) décale tous les ports : deux copies du dépôt peuvent lancer le même test en même temps.
  port+=DECALAGE;
  // La page, et les fichiers servis à côté d'elle par Vercel (3d/ : les personnages du monde ; ocr/ : le lecteur des captures ;
  // pass-art/ : les œuvres du Minotor Pass).
  const RACINE=path.dirname(INDEX), TYPES={'.glb':'model/gltf-binary','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.json':'application/json',
    '.mjs':'text/javascript','.wasm':'application/wasm','.tar':'application/x-tar','.txt':'text/plain'};
  const srv=http.createServer((q,r)=>{const u=decodeURIComponent((q.url||'/').split('?')[0]);
    if(/^\/(3d|ocr|pass-art)\/[\w\/.-]+$/.test(u)&&!u.includes('..')){const f=path.join(RACINE,u);if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.setHeader('content-type',TYPES[path.extname(f)]||'application/octet-stream');return r.end(fs.readFileSync(f))}r.statusCode=404;return r.end()}
    r.setHeader('content-type','text/html;charset=utf-8');r.end(fs.readFileSync(INDEX))}).listen(port);
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:(gl?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']:[]).concat(extra||[])});
  // JD_MOBILE=1 : un appareil tactile (téléphone, tablette) — le doigt au lieu de la souris, comme un vrai appareil (pointer:coarse, hover:none).
  const p=await b.newPage(Object.assign({viewport:{width:W,height:H},acceptDownloads:true,deviceScaleFactor:+process.env.JD_DPR||1},
    process.env.JD_MOBILE==='1'?{isMobile:true,hasTouch:true}:{}));
  // JD_CLAIR=1 : le test tourne en mode clair (l'apparence est posée avant le chargement, comme un membre qui l'a choisie).
  if(process.env.JD_CLAIR==='1')await p.addInitScript(()=>{try{localStorage.setItem('jd-apparence','clair')}catch(e){}});
  // Le moment du certificat (un payout sorti, un challenge validé : outils/coffre/moment.js) couvre l'écran jusqu'au geste du
  // trader : coupé par défaut, sinon il prendrait le clic suivant d'un test ; moment.mjs le rallume (window.JD_MOMENT=true).
  await p.addInitScript(()=>{window.JD_MOMENT=false});
  // Le guidage du jour de Ma stratégie (le pas à pas qui s'ouvre chaque matin) : coupé par défaut, comme le moment ; eqjour.mjs le
  // rallume (JD_GUIDE_JOUR=1).
  await p.addInitScript(o=>{window.JD_GUIDE_JOUR=o},process.env.JD_GUIDE_JOUR==='1');
  // L'Empire est fermé en production (« Bientôt disponible », outils/empire/bientot.js) : les tests le gardent ouvert pour
  // éprouver la page et le monde ; JD_EMPIRE=0 montre ce que voit la production (empbientot.mjs).
  await p.addInitScript(o=>{window.JD_EMPIRE=o},process.env.JD_EMPIRE!=='0');
  // La synchro Tradovate, ouverte à tous en production depuis le 11 novembre 2026 : réservée par défaut dans les tests (leurs
  // scénarios « un membre : rien ») ; JD_TVX_TOUS=1 montre ce que voit la production.
  await p.addInitScript(o=>{window.JD_TVX_TOUS=o},process.env.JD_TVX_TOUS==='1');
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
  p.on('console',m=>{const t=m.text();if(m.type()==='error'&&!/ERR_|CERT_|fbFns|Failed to load resource/.test(t))errs.push('CONSOLE '+t)});
  await p.route(/(cdnjs|jsdelivr|unpkg)/,r=>{const u=r.request().url();const m=u.match(/examples\/js\/(.+\.js)$/);
    const f=/lightweight-charts/.test(u)?S+'node_modules/lightweight-charts/dist/lightweight-charts.standalone.production.js'
      :m?S+'node_modules/three/examples/js/'+m[1]:(/three(\.min)?\.js$/.test(u)?S+'node_modules/three/build/three.min.js':null);
    if(!f||!fs.existsSync(f))return r.abort();r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(f,'utf8')})});
  await p.route(/fonts\.(gstatic|googleapis)\.com/,r=>{const u=r.request().url();const f=S+'fcache/'+crypto.createHash('md5').update(u).digest('hex');
    try{if(!fs.existsSync(f))execFileSync('curl',['-sS','-f','-A','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36','-o',f,u]);
      const css=/googleapis/.test(u);r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:css?'text/css':'font/woff2',body:fs.readFileSync(f)})}catch(e){r.abort()}});
  // L'agenda des annonces : vide par défaut (sinon le secours MACRO_CAL poserait une bulle « Jour d'annonces » par-dessus
  // ce qu'un test veut cliquer) ; un test qui le veut pose sa propre route, qui passe devant.
  await p.route(/\/api\/agenda/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:Date.now(),evts:[],faibles:[],sem:[{de:'2000-01-01',a:'2100-12-31'}]})}));
  // Les logos des entreprises (api/marche q=logo) et les cartes des autres marchés (q=carte) du Mode Trading : rien par défaut
  // — un logo absent devient un monogramme, une carte absente le dit. Sans cette route, le serveur des tests rendrait la page
  // entière (14 Mo) à chaque logo. Un test qui les veut pose sa propre route, qui passe devant.
  await p.route(/\/api\/marche\?(?:.*&)?q=(?:logo|carte)(?:&|$)/,r=>{const q=new URL(r.request().url()).searchParams.get('q');
    r.fulfill(q==='logo'?{status:404,contentType:'application/json',body:'{"erreur":"Logo introuvable"}'}:{status:502,contentType:'application/json',body:'{"erreur":"Source indisponible"}'})});
  await p.goto('http://localhost:'+port+(process.env.JD_CHEMIN==='1'?'/app':'/')); await p.waitForTimeout(900);
  // Comme un visiteur : on attend que le préchargeur ait joué et cédé la place (écran d'accès ou app).
  await p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:16000}).catch(()=>{});
  return {b,p,errs,fin:async()=>{await b.close();srv.close()}};
}
// Un empire de 95 comptes sur 6 firmes, deterministe.
export async function empireGros(p){
  await p.evaluate(()=>{
    let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
    const firms=[['Apex',26],['Topstep',14],['Bulenox',10],['MyFundedFutures',8],['Take Profit Trader',6],['Tradeify',4]];
    const accounts={}, expenses=[], payouts=[];
    const day=(n)=>new Date(Date.parse('2025-11-01T00:00:00Z')+n*864e5).toISOString().slice(0,10);
    const v=(d,pl)=>({pl:pl,notes:'Journée '+d,validated:true,status:'',date:d,sessions:[],score:3});
    const R=['Overtrading après une perte','revenge trade sur le NQ','annonce CPI','pas de stop','trop gros en taille','FOMO','','fatigué'];
    let id=0, k=0;
    firms.forEach(([f,n])=>{
      for(let i=0;i<n;i++){
        const t0=Math.floor(rnd()*300), size=[25000,50000,100000,150000][Math.floor(rnd()*4)];
        const nm=f.slice(0,3).toUpperCase()+'-'+(i+1)+'-C';
        const r=rnd(); const st=r<.35?'blown':r<.7?'passed':'active';
        const jours=[];for(let j=0;j<6;j++)jours.push(v(day(t0+j*3),Math.round((rnd()-.42)*900)));
        const a={propFirm:f,size,phase:'challenge',state:st,createdAt:day(t0)+'T09:00:00Z',challenge:{target:3000,days:jours},funded:{target:250,days:[]}};
        if(st==='blown'){a.blownAt=day(t0+5+Math.floor(rnd()*20));a.blownReason=R[k++%R.length]}
        if(st==='passed')a.passedAt=day(t0+5+Math.floor(rnd()*20));
        accounts[nm]=a;
        expenses.push({id:'e'+(id++),date:day(t0),propfirm:f,account:rnd()<.6?nm:'',price:[99,149,199][Math.floor(rnd()*3)],validated:false,paidOut:false,comment:''});
        if(st==='passed'){
          const fn=nm.slice(0,-2)+'-F', tf=Math.round((Date.parse(a.passedAt)-Date.parse('2025-11-01'))/864e5);
          const r2=rnd();
          const fj=[];for(let j=0;j<5;j++)fj.push(v(day(tf+j*4),Math.round((rnd()-.3)*700)));
          const fa={propFirm:f,size,phase:'funded',state:r2<.4?'blown':'active',sourceChallengeName:nm,createdAt:a.passedAt+'T10:00:00Z',
            challenge:{target:3000,days:[]},funded:{target:250,days:fj}};
          const np=r2<.2?1:r2<.4?0:Math.floor(rnd()*4);
          for(let q=0;q<np;q++)payouts.push({id:'p'+(id++),date:day(tf+10+q*14),propfirm:f,account:fn,amount:500+Math.round(rnd()*2500),comment:''});
          if(fa.state==='blown'){fa.blownAt=day(tf+10+np*14+3);fa.blownReason=R[k++%R.length]}
          accounts[fn]=fa;
        }
      }
    });
    userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses,payouts},accounts}));
    window.saveUserData=async function(d){userDataCache=d};
    document.getElementById('login-overlay').style.display='none';
    document.getElementById('boot-overlay').style.display='none';
    switchView('empire');
  });
  await p.waitForTimeout(1500);
}
// Des objectifs pour la semaine et le mois en cours (le bloc « Tes objectifs » de l'accueil n'apparaît
// qu'avec eux) : un payout et une dépense le lundi, et six objectifs de toutes les sortes — montant,
// plafond, saisie libre, comptés sur une prop firm, mesurés à l'instant. Leurs états suivent le jour
// où le test tourne (le moteur est celui de la page Objectifs).
export const OBJECTIFS_JS=`(()=>{
  const d=getUserData(), lun=mondayOf(parisNow()), mo=todayISO().slice(0,7), apex=firmGroupOf('Apex');
  d.accounting.payouts=d.accounting.payouts.filter(x=>!/^obj-/.test(x.id)).concat([{id:'obj-p1',date:lun,propfirm:'Apex',account:'',amount:1200,comment:''}]);
  d.accounting.expenses=d.accounting.expenses.filter(x=>!/^obj-/.test(x.id)).concat([{id:'obj-e1',date:lun,propfirm:'Apex',account:'',price:248,validated:false,paidOut:false,comment:''}]);
  const g=(id,period,label,source,dir,target,o)=>Object.assign({id,period,periodKey:period==='week'?lun:mo,label,source,firm:'',size:0,dir,target,current:0,log:{}},o||{});
  d.goals=[
    g('w1','week','Payouts de la semaine','payout','up',1500),
    g('w2','week','Budget de la semaine','expense','down',400),
    g('w3','week','Pas d’écran après 22 h','manual','up',5,{log:{[lun]:1}}),
    g('m1','month','Payouts du mois','payout','up',5000),
    g('m2','month','Challenges Apex','passed','up',2,{firm:apex}),
    g('m3','month','Financés ouverts','funded','up',10)];
})()`;
// Fait paraître tout de suite ce que l'accueil fait attendre le défilement (les morceaux du bloc).
export const OBJECTIFS_VOIR_JS="if(window.A2O&&A2O.obs)A2O.obs.disconnect();document.querySelectorAll('#acc2 .a2o-att').forEach(e=>e.classList.remove('a2o-att'))";
export async function objectifsDuJour(p){await p.evaluate(OBJECTIFS_JS)}
