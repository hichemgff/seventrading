// L'écran d'accès et le préchargeur : animation, onglets, mot de passe, Google, Entrée.
//   node acces.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const SP=S+'shots/';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8406,W,H,false);
let nat=0;p.on('dialog',d=>{nat++;d.dismiss()});
// Préchargeur rejoué
await p.evaluate(()=>{const o=document.getElementById('boot-overlay');o.style.display='';document.getElementById('login-overlay').style.display='none';o.classList.add('hidden');runBootSequence()});
for(const t of [350,1100,2600]){await p.waitForTimeout(t-(t===350?0:t===1100?350:1100));await p.screenshot({path:SP+'au-boot-'+t+'-'+W+'.png'})}
console.log('boot actif:',await p.evaluate(()=>document.getElementById('boot-overlay').className),'message:',await p.evaluate(()=>document.getElementById('au-etat').textContent));
await p.evaluate(()=>{bootTerminer();document.getElementById('login-overlay').style.display='flex'});
await p.waitForTimeout(2200);
console.log('boot après fin:',await p.evaluate(()=>document.getElementById('boot-overlay').className));
await p.waitForTimeout(2200);
await p.screenshot({path:SP+'au-login-'+W+'.png'});
// Inscription, mot de passe, erreur
await p.click('#tab-signup');await p.waitForTimeout(700);
await p.fill('#signup-email','test@exemple.com');await p.type('#signup-password','Abcdef12!');await p.fill('#signup-password2','x');
await p.click('#auth-form-signup .au-oeil');
await p.click('#auth-form-signup .au-go');await p.waitForTimeout(600);
console.log('force:',await p.evaluate(()=>document.getElementById('au-force').dataset.n),'erreur:',await p.evaluate(()=>document.getElementById('signup-error').textContent),'type mdp:',await p.evaluate(()=>document.getElementById('signup-password').type));
await p.screenshot({path:SP+'au-signup-'+W+'.png'});
// Google sans Firebase (mock) → message
await p.evaluate(()=>{window.fbFns=Object.assign({},window.fbFns||{},{GoogleAuthProvider:function(){this.setCustomParameters=()=>{}},signInWithPopup:async()=>{const e=new Error('x');e.code='auth/operation-not-allowed';throw e}})});
await p.click('#auth-form-signup .au-google');await p.waitForTimeout(400);
console.log('google:',await p.evaluate(()=>document.getElementById('signup-error').textContent));
// Connexion : champs vides + Entrée
await p.click('#tab-login');await p.waitForTimeout(500);
await p.focus('#login-email');await p.keyboard.press('Enter');await p.waitForTimeout(300);
console.log('vide:',await p.evaluate(()=>document.getElementById('login-error').textContent));
console.log('natives:',nat,'erreurs:',errs.length?errs.slice(0,3):'aucune');
await fin();
