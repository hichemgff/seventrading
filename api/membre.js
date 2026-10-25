/* La connexion d'un membre (Firebase Authentication), pour l'admin de Minotor (outils/admin/moderation.js) — optionnelle.
   POST /api/membre   {action, uid}   en-tête Authorization: Bearer <jeton Firebase de l'admin connecté>
     action 'etat'      sans uid : {ok:true, pret} — la fonction est-elle reliée à Firebase ?
                        avec uid : {ok:true, pret:true, existe, compte:{desactive, creation, derniere, fournisseurs, verifie}}
     action 'suspendre' : la connexion du membre est bloquée (disableUser) et ses sessions ouvertes coupées (validSince) ;
     action 'reactiver' : elle est rouverte ;
     action 'supprimer' : la connexion est effacée (il pourra se réinscrire avec la même adresse, sur un espace vide).
   Tant que FIREBASE_SERVICE_ACCOUNT n'est pas posée sur Vercel (le fichier JSON de la clé d'un compte de service du projet,
   tel quel ou en base64 : Firebase → Paramètres du projet → Comptes de service → « Générer une nouvelle clé privée »), la
   fonction répond {ok:true, pret:false} à 'etat' et {ok:false, raison:'cle'} au reste : l'admin suspend et supprime alors
   par Firestore seul (la règle « suspensions »), et la connexion du membre reste ouverte.
   Sécurité : seul un admin (son jeton Firebase vérifié ici : signature RS256 de Google, projet, émetteur, dates, e-mail dans
   ADMINS — la même liste que la règle admin() de Firestore) peut appeler la fonction ; jamais sur un admin, jamais sur
   soi-même. Le jeton du compte de service ne quitte jamais la fonction et n'est écrit dans aucun journal ni réponse.
   Appels HTTP directs (fetch, crypto de Node) : les fonctions de Minotor n'ont aucune dépendance. */
const crypto=require('crypto');
const ADMINS=['hichemgff@gmail.com','eyniss.bouzned@gmail.com'];
const ACTIONS=['etat','suspendre','reactiver','supprimer'];
const CERTS_URL='https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const JETON_URL='https://oauth2.googleapis.com/token';
const IDT='https://identitytoolkit.googleapis.com/v1/projects/';
const PORTEE='https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/cloud-platform';
let CERTS={k:null,exp:0};
let ACCES={t:'',exp:0,de:''};

// Le compte de service : le JSON tel quel, ou en base64 (une variable d'environnement collée sur une seule ligne).
function compteService(){
  const brut=String(process.env.FIREBASE_SERVICE_ACCOUNT||'').trim();
  if(!brut)return null;
  let j=null;
  try{j=JSON.parse(brut)}catch(_){try{j=JSON.parse(Buffer.from(brut,'base64').toString('utf8'))}catch(__){j=null}}
  if(!j||!j.client_email||!j.private_key)return null;
  return {client_email:String(j.client_email),private_key:String(j.private_key).replace(/\\n/g,'\n'),project_id:String(j.project_id||process.env.FIREBASE_PROJECT_ID||'seven-tracking')};
}
function b64u(s){return Buffer.from(String(s).replace(/-/g,'+').replace(/_/g,'/'),'base64')}
function enc(o){return Buffer.from(JSON.stringify(o)).toString('base64url')}
function erreur(raison,statut,message){const e=new Error(message||raison);e.raison=raison;e.statut=statut||400;return e}

// Les clés publiques de Google qui signent les jetons Firebase (gardées le temps que Google indique).
async function certs(forcer){
  if(!forcer&&CERTS.k&&Date.now()<CERTS.exp)return CERTS.k;
  const r=await fetch(CERTS_URL);
  if(!r.ok)throw erreur('google',502,'clés de Google indisponibles');
  const k=await r.json();
  const m=/max-age=(\d+)/.exec(r.headers.get('cache-control')||'');
  CERTS={k:k,exp:Date.now()+(m?Math.min(+m[1],86400)*1000:3600e3)};
  return k;
}
// Le jeton de l'admin : signé par Google, pour ce projet, encore valable, d'un admin.
async function verifier(jeton,projet){
  const p=String(jeton||'').split('.');
  if(p.length!==3)throw erreur('jeton',401);
  let h,c;
  try{h=JSON.parse(b64u(p[0]).toString('utf8'));c=JSON.parse(b64u(p[1]).toString('utf8'))}catch(_){throw erreur('jeton',401)}
  if(!h||h.alg!=='RS256'||!h.kid||!c)throw erreur('jeton',401);
  let K=await certs(false);
  if(!K[h.kid])K=await certs(true);
  const pem=K[h.kid];
  if(!pem)throw erreur('jeton',401);
  let cle;
  try{cle=/CERTIFICATE/.test(pem)?new crypto.X509Certificate(pem).publicKey:crypto.createPublicKey(pem)}catch(_){throw erreur('jeton',401)}
  const ok=crypto.verify('RSA-SHA256',Buffer.from(p[0]+'.'+p[1]),cle,b64u(p[2]));
  const t=Math.floor(Date.now()/1000);
  if(!ok||c.aud!==projet||c.iss!=='https://securetoken.google.com/'+projet||typeof c.sub!=='string'||!c.sub
    ||!(Number(c.exp)>t)||!(Number(c.iat)<=t+300)||(c.auth_time!=null&&!(Number(c.auth_time)<=t+300)))throw erreur('jeton',401);
  if(ADMINS.indexOf(String(c.email||'').trim().toLowerCase())<0)throw erreur('interdit',403);
  return c;
}
// Le jeton d'accès du compte de service (OAuth 2.0, une assertion JWT signée par sa clé), gardé une heure.
async function acces(sa){
  if(ACCES.t&&ACCES.de===sa.client_email&&Date.now()<ACCES.exp-60e3)return ACCES.t;
  const t=Math.floor(Date.now()/1000);
  const a=enc({alg:'RS256',typ:'JWT'})+'.'+enc({iss:sa.client_email,scope:PORTEE,aud:JETON_URL,iat:t,exp:t+3600});
  let sig;
  try{sig=crypto.sign('RSA-SHA256',Buffer.from(a),sa.private_key).toString('base64url')}catch(_){throw erreur('cle',500,'la clé du compte de service est illisible')}
  const r=await fetch(JETON_URL,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},
    body:'grant_type='+encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')+'&assertion='+a+'.'+sig});
  const j=await r.json().catch(function(){return {}});
  if(!r.ok||!j.access_token)throw erreur('google',502,'Google refuse le compte de service');
  ACCES={t:j.access_token,exp:Date.now()+(Number(j.expires_in)||3600)*1000,de:sa.client_email};
  return ACCES.t;
}
// Un appel à l'API d'administration de Firebase Authentication (Identity Toolkit).
async function idt(sa,quoi,corps){
  const t=await acces(sa);
  const r=await fetch(IDT+encodeURIComponent(sa.project_id)+'/accounts:'+quoi,{method:'POST',
    headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify(corps)});
  const j=await r.json().catch(function(){return {}});
  if(!r.ok)throw erreur('google',502,(j.error&&j.error.message)||('Firebase '+r.status));
  return j;
}
async function lireCorps(req){
  if(req.body&&typeof req.body==='object')return req.body;
  if(typeof req.body==='string'){try{return JSON.parse(req.body)}catch(_){return {}}}
  return await new Promise(function(ok){let s='';req.on('data',function(c){s+=c;if(s.length>4096)s=s.slice(0,4096)});req.on('end',function(){try{ok(JSON.parse(s||'{}'))}catch(_){ok({})}});req.on('error',function(){ok({})})});
}
function repondre(res,statut,o){res.statusCode=statut;res.setHeader('content-type','application/json; charset=utf-8');res.setHeader('cache-control','no-store');res.end(JSON.stringify(o))}

module.exports=async function(req,res){
  if(req.method!=='POST')return repondre(res,405,{ok:false,raison:'methode'});
  const corps=await lireCorps(req);
  const action=String(corps.action||''), uid=corps.uid==null?'':String(corps.uid);
  if(ACTIONS.indexOf(action)<0)return repondre(res,400,{ok:false,raison:'action'});
  if(uid&&!/^[^\/\s]{1,128}$/.test(uid))return repondre(res,400,{ok:false,raison:'uid'});
  const sa=compteService();
  if(!sa)return repondre(res,200,action==='etat'?{ok:true,pret:false}:{ok:false,pret:false,raison:'cle'});
  try{
    const m=/^Bearer\s+(.+)$/i.exec(String(req.headers&&req.headers.authorization||''));
    const moi=await verifier(m&&m[1],sa.project_id);
    if(!uid){
      if(action==='etat')return repondre(res,200,{ok:true,pret:true});
      return repondre(res,400,{ok:false,pret:true,raison:'uid'});
    }
    if(uid===moi.sub&&action!=='etat')return repondre(res,400,{ok:false,pret:true,raison:'soi'});
    const L=await idt(sa,'lookup',{localId:[uid]});
    const u=(L.users||[])[0];
    if(!u){
      if(action==='etat'||action==='supprimer')return repondre(res,200,{ok:true,pret:true,existe:false,fait:action==='supprimer'?'absent':undefined});
      return repondre(res,404,{ok:false,pret:true,raison:'introuvable'});
    }
    const estAdmin=ADMINS.indexOf(String(u.email||'').trim().toLowerCase())>=0;
    if(action==='etat')return repondre(res,200,{ok:true,pret:true,existe:true,admin:estAdmin,compte:{desactive:!!u.disabled,creation:Number(u.createdAt)||null,
      derniere:Number(u.lastLoginAt)||null,verifie:!!u.emailVerified,fournisseurs:(u.providerUserInfo||[]).map(function(p){return p.providerId}).filter(Boolean)}});
    if(estAdmin)return repondre(res,403,{ok:false,pret:true,raison:'admin'});
    if(action==='suspendre')await idt(sa,'update',{localId:uid,disableUser:true,validSince:String(Math.floor(Date.now()/1000))});
    else if(action==='reactiver')await idt(sa,'update',{localId:uid,disableUser:false});
    else await idt(sa,'delete',{localId:uid});
    return repondre(res,200,{ok:true,pret:true,fait:action});
  }catch(e){
    const r=(e&&e.raison)||'google';
    if(r==='google'||r==='cle')console.error('membre :',action,(e&&e.message)||e);
    return repondre(res,(e&&e.statut)||502,{ok:false,pret:true,raison:r});
  }
};
// Pour les tests (outils/tests/admmembres.mjs) : vider les mémoires (clés de Google, jeton d'accès).
module.exports.outils={verifier:verifier,compteService:compteService,raz:function(){CERTS={k:null,exp:0};ACCES={t:'',exp:0,de:''}}};
