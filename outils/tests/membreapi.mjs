// La fonction Vercel api/membre.js (la connexion Firebase d'un membre, pour l'admin) — sans réseau : les clés de Google, le
// jeton d'accès et l'API d'administration de Firebase Authentication sont simulés (fetch), les jetons signés ici.
//   node membreapi.mjs
import {createRequire} from 'module'; import crypto from 'crypto'; import fs from 'fs'; import os from 'os'; import path from 'path';
import {execFileSync} from 'child_process';
const require=createRequire(import.meta.url);
const API=require('../../api/membre.js');
let ok=0,ko=0;const t=(nom,v,det)=>{if(v){ok++;console.log('✓',nom)}else{ko++;console.log('✗',nom,det!==undefined?'— '+JSON.stringify(det):'')}};

// Une clé « de Google » (son certificat X.509, comme ceux que Google publie) et une autre, étrangère.
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'membreapi-'));
execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',dir+'/g.key','-out',dir+'/g.crt','-days','2','-subj','/CN=securetoken'],{stdio:'ignore'});
const GKEY=fs.readFileSync(dir+'/g.key','utf8'), GCRT=fs.readFileSync(dir+'/g.crt','utf8');
const AUTRE=crypto.generateKeyPairSync('rsa',{modulusLength:2048}).privateKey;
const SA=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
const SAJ={type:'service_account',project_id:'seven-tracking',client_email:'firebase-adminsdk@seven-tracking.iam.gserviceaccount.com',
  private_key:SA.privateKey.export({type:'pkcs8',format:'pem'}).replace(/\n/g,'\\n')};
fs.rmSync(dir,{recursive:true,force:true});
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const maint=()=>Math.floor(Date.now()/1000);
function jeton(c,o){o=o||{};const h=b64({alg:'RS256',kid:o.kid||'k1',typ:'JWT'}), p=b64(Object.assign({aud:'seven-tracking',iss:'https://securetoken.google.com/seven-tracking',
  sub:'adm1',email:'hichemgff@gmail.com',iat:maint()-10,exp:maint()+3000,auth_time:maint()-60},c||{}));
  return h+'.'+p+'.'+crypto.sign('RSA-SHA256',Buffer.from(h+'.'+p),o.cle||GKEY).toString('base64url')}

// Google simulé : ses clés, son jeton d'accès, l'API d'administration (des comptes).
const COMPTES={u1:{localId:'u1',email:'nora@exemple.fr',disabled:false,createdAt:'1760000000000',lastLoginAt:'1761300000000',emailVerified:true,providerUserInfo:[{providerId:'password'}]},
  adm2:{localId:'adm2',email:'eyniss.bouzned@gmail.com',providerUserInfo:[{providerId:'google.com'}]}};
const appels=[];let nCerts=0,nJetons=0;
globalThis.fetch=async(url,o)=>{
  o=o||{};appels.push({url,o});
  const rep=(j,s,h)=>({ok:(s||200)<300,status:s||200,headers:{get:k=>(h||{})[k.toLowerCase()]||null},json:async()=>j});
  if(/securetoken@system/.test(url)){nCerts++;return rep({k1:GCRT},200,{'cache-control':'public, max-age=20000'})}
  if(/oauth2\.googleapis\.com\/token/.test(url)){nJetons++;
    const a=decodeURIComponent(/assertion=([^&]+)/.exec(o.body)[1]).split('.');
    const valide=crypto.verify('RSA-SHA256',Buffer.from(a[0]+'.'+a[1]),SA.publicKey,Buffer.from(a[2],'base64url'));
    const c=JSON.parse(Buffer.from(a[1],'base64url'));
    t('le jeton d’accès : une assertion signée par la clé du compte de service',valide&&c.iss===SAJ.client_email&&c.aud==='https://oauth2.googleapis.com/token'&&/identitytoolkit/.test(c.scope)&&c.exp-c.iat===3600,c);
    return rep({access_token:'acces-1',expires_in:3600})}
  const m=/identitytoolkit\.googleapis\.com\/v1\/projects\/seven-tracking\/accounts:(\w+)$/.exec(url);
  if(m){if(o.headers.authorization!=='Bearer acces-1')return rep({error:{message:'UNAUTHENTICATED'}},401);
    const b=JSON.parse(o.body);
    if(m[1]==='lookup'){const u=COMPTES[b.localId[0]];return rep(u?{users:[u]}:{})}
    if(m[1]==='update'){const u=COMPTES[b.localId];if(!u)return rep({error:{message:'USER_NOT_FOUND'}},400);u.disabled=!!b.disableUser;if(b.validSince)u.validSince=b.validSince;return rep({localId:b.localId})}
    if(m[1]==='delete'){delete COMPTES[b.localId];return rep({})}
  }
  return rep({},404);
};
const REPONSES=[];
async function appel(corps,o){
  o=o||{};const r={statusCode:0,h:{},corps:null,setHeader(k,v){this.h[k.toLowerCase()]=v},end(s){REPONSES.push(s);this.corps=JSON.parse(s)}};
  await API({method:o.methode||'POST',headers:o.jeton===null?{}:{authorization:'Bearer '+(o.jeton||jeton())},body:corps},r);
  return r;
}

// 1. Sans compte de service : la fonction le dit, rien d'autre.
delete process.env.FIREBASE_SERVICE_ACCOUNT;
let r=await appel({action:'etat'});
t('sans clé : « etat » dit pas relié',r.statusCode===200&&r.corps.ok===true&&r.corps.pret===false,r.corps);
r=await appel({action:'suspendre',uid:'u1'});
t('sans clé : « suspendre » refusé (cle), sans appeler Google',r.corps.ok===false&&r.corps.raison==='cle'&&!appels.length,r.corps);
t('aucune mise en cache (no-store)',r.h['cache-control']==='no-store');

// 2. Avec le compte de service (en JSON, puis en base64)
process.env.FIREBASE_SERVICE_ACCOUNT=JSON.stringify(SAJ);
t('le compte de service se lit (JSON, \\n de la clé rendus)',API.outils.compteService().private_key.includes('\n-----END')&&API.outils.compteService().project_id==='seven-tracking');
process.env.FIREBASE_SERVICE_ACCOUNT=Buffer.from(JSON.stringify(SAJ)).toString('base64');
t('… et en base64',!!API.outils.compteService()&&API.outils.compteService().client_email===SAJ.client_email);
r=await appel({action:'etat'},{methode:'GET'});
t('GET refusé (405)',r.statusCode===405);
r=await appel({action:'pirater',uid:'u1'});
t('une action inconnue (400)',r.statusCode===400&&r.corps.raison==='action');
r=await appel({action:'etat',uid:'a/b'});
t('un identifiant mal formé (400)',r.statusCode===400&&r.corps.raison==='uid');
r=await appel({action:'etat'},{jeton:null});
t('sans jeton (401)',r.statusCode===401&&r.corps.raison==='jeton',r.corps);
r=await appel({action:'etat'},{jeton:jeton({},{cle:AUTRE})});
t('un jeton signé par une autre clé (401)',r.statusCode===401,r.corps);
r=await appel({action:'etat'},{jeton:jeton({aud:'autre-projet',iss:'https://securetoken.google.com/autre-projet'})});
t('un jeton d’un autre projet (401)',r.statusCode===401,r.corps);
r=await appel({action:'etat'},{jeton:jeton({exp:maint()-5})});
t('un jeton expiré (401)',r.statusCode===401,r.corps);
r=await appel({action:'etat'},{jeton:jeton({},{kid:'inconnu'})});
t('une clé inconnue de Google (401, après une relecture des clés)',r.statusCode===401&&nCerts===2,{s:r.statusCode,nCerts});
r=await appel({action:'etat'},{jeton:jeton({email:'nora@exemple.fr',sub:'u1'})});
t('un membre qui n’est pas admin (403)',r.statusCode===403&&r.corps.raison==='interdit',r.corps);
r=await appel({action:'suspendre',uid:'u1'},{jeton:jeton({email:'HichemGFF@gmail.com '})});
t('l’e-mail de l’admin sans casse ni espace',r.statusCode===200&&r.corps.ok,r.corps);
COMPTES.u1.disabled=false;
r=await appel({action:'etat'});
t('« etat » : relié',r.statusCode===200&&r.corps.ok&&r.corps.pret===true,r.corps);
r=await appel({action:'etat',uid:'u1'});
t('« etat » d’un membre : sa connexion',r.corps.existe===true&&r.corps.compte.desactive===false&&r.corps.compte.derniere===1761300000000&&r.corps.compte.fournisseurs[0]==='password',r.corps);
r=await appel({action:'suspendre',uid:'adm1'});
t('jamais sur soi-même',r.statusCode===400&&r.corps.raison==='soi',r.corps);
r=await appel({action:'suspendre',uid:'adm2'});
t('jamais sur un admin',r.statusCode===403&&r.corps.raison==='admin'&&!COMPTES.adm2.disabled,r.corps);
r=await appel({action:'suspendre',uid:'u1'});
const up=appels.filter(a=>/accounts:update/.test(a.url)).pop();
t('suspendre : la connexion bloquée et ses sessions coupées',r.corps.ok&&r.corps.fait==='suspendre'&&COMPTES.u1.disabled===true&&Math.abs(+JSON.parse(up.o.body).validSince-maint())<5,{c:r.corps,u:COMPTES.u1});
r=await appel({action:'etat',uid:'u1'});
t('« etat » la dit bloquée',r.corps.compte.desactive===true);
r=await appel({action:'reactiver',uid:'u1'});
t('réactiver : la connexion rouverte',r.corps.ok&&COMPTES.u1.disabled===false,r.corps);
r=await appel({action:'reactiver',uid:'zz'});
t('un membre introuvable (404)',r.statusCode===404&&r.corps.raison==='introuvable');
r=await appel({action:'supprimer',uid:'u1'});
t('supprimer : la connexion effacée',r.corps.ok&&r.corps.fait==='supprimer'&&!COMPTES.u1,r.corps);
r=await appel({action:'supprimer',uid:'u1'});
t('supprimer une connexion déjà partie : rien à faire',r.corps.ok&&r.corps.existe===false,r.corps);
t('le jeton d’accès du compte de service est gardé (une seule demande)',nJetons===1,nJetons);
t('les clés de Google sont gardées (deux lectures en tout)',nCerts===2,nCerts);
t('jamais un jeton ni une clé dans une réponse',!REPONSES.some(s=>/acces-1|PRIVATE|BEGIN|eyJ/.test(s)),REPONSES.length);
// Une clé du compte de service illisible : la fonction le dit, sans rien envoyer.
API.outils.raz();
process.env.FIREBASE_SERVICE_ACCOUNT=JSON.stringify(Object.assign({},SAJ,{private_key:'pas une clé'}));
const avant=appels.length;
r=await appel({action:'suspendre',uid:'u9'});
t('une clé illisible : refus (cle), aucune requête à Google après les clés publiques',r.corps.ok===false&&r.corps.raison==='cle'&&!appels.slice(avant).some(a=>/oauth2|identitytoolkit/.test(a.url)),r.corps);
console.log(ok+' contrôles passent, '+ko+' échouent');
process.exit(ko?1:0);
