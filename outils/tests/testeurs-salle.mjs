// La salle de test du panel de testeurs (skill minotor-testeurs) : le vrai Minotor — index.html, la page même de
// la production, servie en local — ouvert sur le compte d'un trader de démonstration, un onglet par testeur. Les
// testeurs (des sous-agents) la pilotent avec testeurs-nav.mjs : regarder, cliquer, survoler, écrire, appuyer sur
// une touche, faire défiler, choisir un fichier. Chaque geste est noté dans <dossier>/journaux/<id>.jsonl, chaque
// écran capturé dans <dossier>/captures/<id>/.
//   node outils/tests/testeurs-salle.mjs [--port 8790] [--dossier founder/testeurs] [--taches <taches.json>]
// La page sur --port, les commandes sur --port + 1. Les données du marché (fil, agenda, cours, taux, équation)
// viennent de l'API de la production, comme pour un membre ; tout le reste est coupé : ni Firebase (une Communauté
// simulée en mémoire), ni liens vers d'autres sites, ni l'IA des news. Rien n'est écrit ailleurs que dans le dossier.
import {chromium} from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os'; import crypto from 'crypto';
import {execFile, execFileSync} from 'child_process';
import {fileURLToPath} from 'url';
import {installerDemo, releveDuJour} from './testeurs-demo.mjs';

const ICI=path.dirname(fileURLToPath(import.meta.url))+'/';
const RACINE=path.resolve(ICI,'../..');
const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i>0?process.argv[i+1]:d};
const PORT=+arg('port',8790);
const DOSSIER=path.resolve(RACINE,arg('dossier','founder/testeurs'));
const TACHES=JSON.parse(fs.readFileSync(path.resolve(RACINE,arg('taches','.claude/skills/minotor-testeurs/taches.json')),'utf8'));
const PROD='https://minotortrading.com';
['journaux','captures','fichiers'].forEach(d=>fs.mkdirSync(path.join(DOSSIER,d),{recursive:true}));
fs.writeFileSync(path.join(DOSSIER,'fichiers','releve-du-jour.csv'),releveDuJour());
// Les captures et le relevé restent hors de git ; consignes, journaux, réponses et résultats se committent.
if(!fs.existsSync(path.join(DOSSIER,'.gitignore')))fs.writeFileSync(path.join(DOSSIER,'.gitignore'),'captures/\nfichiers/\nsalle.log\nsalle.pid\n');
const rel=f=>{const r=path.relative(RACINE,f);return r.startsWith('..')?f:r};

// ── La page, servie comme par Vercel ────────────────────────────────────────────────────────────────────────────
const TYPES={'.glb':'model/gltf-binary','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.json':'application/json'};
http.createServer((q,r)=>{const u=decodeURIComponent((q.url||'/').split('?')[0]);
  if(/^\/3d\/[\w\/.-]+$/.test(u)&&!u.includes('..')){const f=path.join(RACINE,u);
    if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.setHeader('content-type',TYPES[path.extname(f)]||'application/octet-stream');return r.end(fs.readFileSync(f))}
    r.statusCode=404;return r.end()}
  r.setHeader('content-type','text/html;charset=utf-8');r.end(fs.readFileSync(path.join(RACINE,'index.html')))}).listen(PORT,'127.0.0.1');

// ── L'API de la production (partagée entre les testeurs, gardée un moment) ──────────────────────────────────────
const CACHE=new Map(), ENVOL=new Map();
const DUREE=u=>/^\/api\/fil|q=direct/.test(u)?15e3:/^\/api\/marche/.test(u)?30e3:/^\/api\/(agenda|taux|equation|meteo)/.test(u)?300e3:120e3;
function curl(url,bin){return new Promise(res=>{const f=path.join(os.tmpdir(),'tst-'+crypto.randomUUID());
  execFile('curl',['-sS','-L','--max-time','25','-o',f,'-w','%{http_code} %{content_type}',url],{timeout:30000},(err,out)=>{
    let body=Buffer.alloc(0);try{body=fs.readFileSync(f);fs.unlinkSync(f)}catch(_){}
    const [code,...t]=String(out||'').trim().split(' ');res({code:+code||502,type:t.join(' ')||(bin?'application/octet-stream':'application/json'),body})})})}
async function api(u){
  const c=CACHE.get(u);if(c&&Date.now()-c.t<DUREE(u))return c;
  if(ENVOL.has(u))return ENVOL.get(u);
  const p=curl(PROD+u).then(r=>{r.t=Date.now();if(r.code<500)CACHE.set(u,r);ENVOL.delete(u);return r});
  ENVOL.set(u,p);return p}
const FONTS=path.join(ICI,'fcache');fs.mkdirSync(FONTS,{recursive:true});
function libLocale(u){const m=u.match(/examples\/js\/(.+\.js)$/);
  const f=/lightweight-charts/.test(u)?ICI+'node_modules/lightweight-charts/dist/lightweight-charts.standalone.production.js'
    :m?ICI+'node_modules/three/examples/js/'+m[1]:(/three(\.min)?\.js$/.test(u)?ICI+'node_modules/three/build/three.min.js':null);
  return f&&fs.existsSync(f)?f:null}

// ── Ce que voit un testeur : l'écran, ses éléments numérotés, son texte (injecté dans la page) ─────────────────────
const OBSERVER_JS=fs.readFileSync(path.join(ICI,'testeurs-observer.js'),'utf8');

// ── Les sessions ────────────────────────────────────────────────────────────────────────────────────────────────
const navigateur=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const SESSIONS=new Map();
const dormir=ms=>new Promise(r=>setTimeout(r,ms));
function journal(S,o){o.t=Date.now()-S.debut;o.tache=S.tache?S.tache.id:null;fs.appendFileSync(S.fj,JSON.stringify(o)+'\n')}

async function ouvrir(id,appareil){
  if(SESSIONS.has(id))await fermer(SESSIONS.get(id));
  const tel=/^t/i.test(appareil||'');
  const ctx=await navigateur.newContext({viewport:tel?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:1,isMobile:tel,hasTouch:tel,
    reducedMotion:'reduce',locale:'fr-FR',timezoneId:'Europe/Paris',acceptDownloads:true});
  const S={id,tel,ctx,debut:Date.now(),n:0,dernier:null,ecranPrec:'',enCours:0,notes:[],erreurs:[],choix:null,tache:null,
    fj:path.join(DOSSIER,'journaux',id+'.jsonl'),dc:path.join(DOSSIER,'captures',id)};
  fs.mkdirSync(S.dc,{recursive:true});fs.writeFileSync(S.fj,'');
  await ctx.route('**/*',async r=>{
    let u;try{u=new URL(r.request().url())}catch(_){return r.abort()}
    if(u.hostname==='127.0.0.1'||u.hostname==='localhost'){
      if(!u.pathname.startsWith('/api/'))return r.continue();
      if(u.pathname.startsWith('/api/explique'))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ia:false,raison:'cle'})});
      S.enCours++;try{const x=await api(u.pathname+u.search);await r.fulfill({status:x.code,contentType:x.type,body:x.body})}catch(_){r.abort().catch(()=>{})}finally{S.enCours--}
      return}
    if(/(cdnjs|jsdelivr|unpkg)/.test(u.hostname)){const f=libLocale(u.href);return f?r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(f,'utf8')}):r.abort()}
    if(/fonts\.(gstatic|googleapis)\.com/.test(u.hostname)){const f=path.join(FONTS,crypto.createHash('md5').update(u.href).digest('hex'));
      try{if(!fs.existsSync(f))execFileSync('curl',['-sS','-f','-A','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36','-o',f,u.href]);
        return r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:/googleapis/.test(u.hostname)?'text/css':'font/woff2',body:fs.readFileSync(f)})}catch(_){return r.abort()}}
    return r.abort();                                         // Firebase, autres sites : jamais
  });
  const p=await ctx.newPage();S.p=p;
  p.on('pageerror',e=>{const m=String(e.message).slice(0,200);S.erreurs.push(m);journal(S,{type:'erreur',message:m})});
  p.on('dialog',d=>{S.notes.push('Une boîte du navigateur s’est ouverte (« '+d.message().slice(0,80)+' ») et a été refermée.');d.dismiss().catch(()=>{})});
  p.on('filechooser',fc=>{S.choix=fc;S.notes.push('La fenêtre de choix d’un fichier s’est ouverte : réponds avec « fichier releve-du-jour.csv » pour choisir le relevé de ta séance du jour.')});
  p.on('download',d=>{S.notes.push('Un fichier se télécharge (« '+d.suggestedFilename()+' »).');d.cancel().catch(()=>{})});
  ctx.on('page',np=>{if(np!==p){S.notes.push('Un autre onglet a voulu s’ouvrir : la salle de test l’a refermé.');np.close().catch(()=>{})}});
  await p.goto('http://127.0.0.1:'+PORT+'/');
  await p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:20000}).catch(()=>{});
  await installerDemo(p);
  await p.addScriptTag({content:OBSERVER_JS});
  await p.evaluate(()=>{window.scrollTo(0,0);switchView('home')});
  SESSIONS.set(id,S);
  journal(S,{type:'ouvrir',appareil:tel?'telephone':'ordinateur'});
  await dormir(1200);
  return observer(S,{force:true});
}
async function fermer(S){try{await S.ctx.close()}catch(_){}SESSIONS.delete(S.id);journal(S,{type:'fermer',erreurs:S.erreurs.length})}

// Attendre que l'écran se pose : les données en route, puis un court instant.
async function poser(S,ms){await dormir(ms||350);const t=Date.now();while(S.enCours>0&&Date.now()-t<5000)await dormir(100);await dormir(450)}

async function observer(S,o){
  o=o||{};
  let v=await S.p.evaluate(()=>window.__tst.observer()).catch(e=>({erreur:String(e.message)}));
  if(v.erreur){return {texte:'La page ne répond pas ('+v.erreur.slice(0,120)+'). Réessaie « regarder ».',v:{}}}
  if(v.ecran!==S.ecranPrec&&!o.force){await dormir(700);v=await S.p.evaluate(()=>window.__tst.observer())}
  S.n++;
  const f=path.join(S.dc,String(S.n).padStart(3,'0')+'.png');
  await S.p.screenshot({path:f}).catch(()=>{});
  const nouveau=v.ecran!==S.ecranPrec, change=!S.dernier||v.sig!==S.dernier;
  S.ecranPrec=v.ecran;S.dernier=v.sig;S.vue=v;
  const L=[];
  L.push('━━ Écran : '+v.nom+(v.detail?' · '+v.detail:'')+' · '+(v.defil.max>0?'défilement '+v.defil.pct+' %'+(v.defil.pct<99?' (la suite plus bas)':' (bas de la page)'):'tout tient à l’écran'));
  L.push('Capture : '+rel(f)+(nouveau?'  ← nouvel écran : regarde-la (outil Read)':change?'  (même écran, mis à jour)':'  (rien n’a changé à l’écran)'));
  if(v.popups.length)L.push('Ouvert par-dessus : '+v.popups.join(', '));
  L.push('À l’écran :');L.push(v.texte?v.texte.split('\n').map(x=>'  '+x).join('\n'):'  (rien de lisible)');
  L.push('Éléments (« clic 12 » ou « clic \"texte\" ») :');
  v.groupes.forEach(g=>{if(g.compact)L.push('  '+g.zone+' : '+g.el.map(x=>'['+x.n+'] '+x.l+(x.e?' '+x.e:'')).join(' · ')+(g.zone==='Menu'&&(v.menuPlus||v.menuHaut)?' · (le menu défile tout seul :'+(v.menuPlus?' « defiler menu » pour la suite plus bas':'')+(v.menuPlus&&v.menuHaut?',':'')+(v.menuHaut?' « defiler menu haut » pour remonter':'')+')':''));
    else{L.push('  '+g.zone+' :');g.el.forEach(x=>L.push('   ['+x.n+'] '+x.r+' « '+x.l+' »'+(x.e?' '+x.e:'')))}});
  if(v.coupes)L.push('  (… '+v.coupes+' autres éléments plus bas : fais défiler)');
  const notes=S.notes.splice(0);if(v.externe)notes.push('Ce lien mène à un autre site ('+v.externe+') : la salle de test ne le suit pas.');
  if(S.erreurs.length>(S.errVues||0)){notes.push('La page a signalé une erreur technique ('+S.erreurs[S.erreurs.length-1].slice(0,90)+').');S.errVues=S.erreurs.length}
  if(notes.length)L.push('À savoir : '+notes.join(' '));
  if(S.tache)L.push('Tâche en cours : '+S.tache.id+' (« tache '+S.tache.id+' fin <ta réponse> » quand tu as fini ou abandonné)');
  return {texte:L.join('\n'),v,f,nouveau,change};
}

// Retrouver l'élément visé : un numéro de la dernière observation, ou un texte (le plus proche des libellés).
async function cibler(S,c){
  if(/^\d+$/.test(String(c)))return {loc:S.p.locator('[data-tst="'+c+'"]').first(),lib:(S.vue&&S.vue.index&&S.vue.index[c])||('n°'+c)};
  const n=await S.p.evaluate(t=>window.__tst.parTexte(t),String(c));
  if(!n)return null;
  return {loc:S.p.locator('[data-tst="'+n.n+'"]').first(),lib:n.l};
}
const TOUCHES={'entrée':'Enter','entree':'Enter','échap':'Escape','echap':'Escape','tab':'Tab','maj+tab':'Shift+Tab','espace':'Space','haut':'ArrowUp','bas':'ArrowDown',
  'gauche':'ArrowLeft','droite':'ArrowRight','début':'Home','debut':'Home','fin':'End','retour':'Backspace','suppr':'Delete','pageup':'PageUp','pagedown':'PageDown'};

async function commande(S,cmd,args){
  const a0=args[0], reste=args.slice(1).join(' ');
  const ligne={type:'geste',cmd,args:args.join(' ').slice(0,120),ecran:S.vue&&S.vue.ecran,section:S.vue&&S.vue.section};
  let r;
  switch(cmd){
    case 'regarder':break;
    case 'clic':case 'survoler':{
      const c=await cibler(S,args.join(' ')).catch(()=>null);
      if(!c){ligne.rate='introuvable';journal(S,ligne);return 'Je ne trouve pas « '+args.join(' ')+' » à l’écran. Regarde la liste des éléments (ou « regarder »).'}
      ligne.cible=c.lib;
      try{
        if(cmd==='survoler')await c.loc.hover({timeout:4000});
        else if(S.tel){
          // Un vrai toucher, à l'endroit de l'élément : comme un doigt (une liste de choix au doigt ne prend pas le geste elle-même).
          await c.loc.scrollIntoViewIfNeeded({timeout:4000}).catch(()=>{});
          const bx=await c.loc.boundingBox().catch(()=>null);
          if(bx)await S.p.touchscreen.tap(bx.x+bx.width/2,bx.y+bx.height/2);
          else await c.loc.tap({timeout:4000}).catch(()=>c.loc.click({timeout:4000,force:true}))}
        else await c.loc.click({timeout:4000}).catch(()=>c.loc.click({timeout:4000,force:true}));
      }catch(e){ligne.rate='inaccessible';journal(S,ligne);return 'Impossible d’atteindre cet élément (il n’est plus à l’écran ?). Fais « regarder ».'}
      await poser(S,cmd==='survoler'?250:400);break}
    case 'ecrire':{
      const c=await cibler(S,a0).catch(()=>null);
      if(!c){ligne.rate='introuvable';journal(S,ligne);return 'Je ne trouve pas le champ « '+a0+' ».'}
      ligne.cible=c.lib;
      try{await c.loc.fill(reste,{timeout:4000})}catch(_){try{await c.loc.click({timeout:3000});await S.p.keyboard.type(reste)}catch(e){ligne.rate='non saisissable';journal(S,ligne);return 'On ne peut pas écrire dans cet élément.'}}
      await poser(S,250);break}
    case 'touche':{
      const k=TOUCHES[String(args.join(' ')).toLowerCase()]||args.join(' ');
      try{await S.p.keyboard.press(k)}catch(e){return 'Touche inconnue : '+args.join(' ')+' (essaie Entrée, Échap, Tab, Espace, Haut, Bas, Gauche, Droite).'}
      await poser(S,300);break}
    case 'defiler':{
      const sens=(args.join(' ')||'bas').toLowerCase();
      if(/^\d+$/.test(sens)){const c=await cibler(S,sens);if(c)await c.loc.scrollIntoViewIfNeeded().catch(()=>{})}
      else await S.p.evaluate(s=>window.__tst.defiler(s),sens);
      await poser(S,350);break}
    case 'fichier':{
      const nom=path.basename(args[args.length-1]||'releve-du-jour.csv'), f=path.join(DOSSIER,'fichiers',nom);
      if(!fs.existsSync(f))return 'Pas de fichier « '+nom+' ». Le seul disponible : releve-du-jour.csv (le relevé Tradovate de ta séance d’aujourd’hui).';
      try{
        if(S.choix){await S.choix.setFiles(f);S.choix=null}
        else if(args.length>1){const c=await cibler(S,a0);
          const [fc]=await Promise.all([S.p.waitForEvent('filechooser',{timeout:4000}),c.loc.click({timeout:4000})]);await fc.setFiles(f)}
        else return 'Aucune fenêtre de choix de fichier n’est ouverte : clique d’abord sur le bouton qui importe un fichier (ou « fichier <numéro> releve-du-jour.csv »).';
      }catch(e){ligne.rate='fichier';journal(S,ligne);return 'Ce bouton n’ouvre pas de choix de fichier.'}
      ligne.cible=nom;await poser(S,600);break}
    case 'tache':{
      const T=TACHES.find(t=>t.id===a0);if(!T)return 'Tâche inconnue : '+a0;
      if(args[1]==='debut'){
        await S.p.evaluate(()=>window.__tst.accueil());await poser(S,500);
        if(T.avant)await S.p.evaluate(T.avant).catch(()=>{});
        S.tache={id:T.id,debut:Date.now(),gestes:0,sections:new Set()};journal(S,{type:'tache-debut',id:T.id});
        S.ecranPrec='';break}
      if(args[1]==='fin'){
        if(!S.tache||S.tache.id!==T.id)return 'La tâche '+T.id+' n’est pas en cours (« tache '+T.id+' debut » d’abord).';
        const rep=args.slice(2).join(' ');
        let v={ok:null,detail:'non vérifiable'};
        try{v=await S.p.evaluate(({js,rep})=>{const f=new Function('reponse',js);return f(rep)},{js:T.verif,rep})}catch(e){v={ok:null,detail:'vérification impossible : '+String(e.message).slice(0,100)}}
        journal(S,{type:'tache-fin',id:T.id,reponse:rep.slice(0,300),gestes:S.tache.gestes,duree:Date.now()-S.tache.debut,sections:[...S.tache.sections],ok:v.ok,detail:v.detail,attendu:v.attendu});
        S.tache=null;
        return 'Tâche '+T.id+' notée. Passe à la suite.'}
      return 'Utilise « tache '+a0+' debut » puis « tache '+a0+' fin <ta réponse> ».'}
    case 'bilan':{
      const L=fs.readFileSync(S.fj,'utf8').trim().split('\n').filter(Boolean).map(x=>JSON.parse(x));
      const par={};L.forEach(x=>{if(x.type==='vue'&&x.section){par[x.section]=par[x.section]||{nom:x.nomSection,n:0};par[x.section].n++}});
      return 'Sections que tu as ouvertes (à noter dans ton questionnaire, avec ces identifiants) :\n'+Object.keys(par).map(k=>'  '+k+' : '+par[k].nom+' ('+par[k].n+' écrans vus)').join('\n')}
    case 'fermer':await fermer(S);return 'Session fermée. Merci !';
    default:return 'Commande inconnue : '+cmd+'. Commandes : regarder, clic, survoler, ecrire, touche, defiler, fichier, tache, bilan, fermer.'}
  if(S.tache&&cmd!=='tache')S.tache.gestes++;
  if(cmd!=='regarder'&&cmd!=='tache')journal(S,ligne);
  const o=await observer(S);
  journal(S,{type:'vue',ecran:o.v.ecran,nom:o.v.nom,section:o.v.section,nomSection:o.v.nomSection,change:o.change,capture:o.f?rel(o.f):''});
  if(S.tache&&o.v.section)S.tache.sections.add(o.v.section);
  if(cmd!=='regarder'&&!o.change)journal(S,{type:'sans-effet',cmd,cible:ligne.cible||ligne.args});
  return o.texte;
}

// ── Les commandes, une à la fois par testeur ────────────────────────────────────────────────────────────────────
const FILES=new Map();
http.createServer((q,r)=>{
  if(q.method==='GET'){r.setHeader('content-type','application/json');return r.end(JSON.stringify([...SESSIONS.values()].map(S=>({id:S.id,gestes:S.n,tache:S.tache&&S.tache.id,erreurs:S.erreurs.length}))))}
  let b='';q.on('data',c=>b+=c);q.on('end',async()=>{
    let o;try{o=JSON.parse(b)}catch(_){r.statusCode=400;return r.end('Requête illisible.')}
    const id=String(o.id||'').replace(/[^\w-]/g,'');if(!id){r.statusCode=400;return r.end('Il manque ton identifiant (P001…).')}
    const tour=(FILES.get(id)||Promise.resolve()).then(async()=>{
      if(o.cmd==='ouvrir')return (await ouvrir(id,o.args&&o.args[0])).texte;
      const S=SESSIONS.get(id);if(!S)return 'Pas de session ouverte pour '+id+' : commence par « ouvrir ordinateur » (ou « ouvrir telephone »).';
      return commande(S,o.cmd,o.args||[]);
    }).catch(e=>'Erreur de la salle : '+String(e.message).slice(0,200));
    FILES.set(id,tour.catch(()=>{}));
    const t=await tour;r.setHeader('content-type','text/plain;charset=utf-8');r.end(t);
  });
}).listen(PORT+1,'127.0.0.1');
console.log('Salle de test prête : page sur le port '+PORT+', commandes sur le port '+(PORT+1)+', dossier '+rel(DOSSIER));
const quitter=async()=>{for(const S of [...SESSIONS.values()])await fermer(S);await navigateur.close().catch(()=>{});process.exit(0)};
process.on('SIGTERM',quitter);process.on('SIGINT',quitter);
