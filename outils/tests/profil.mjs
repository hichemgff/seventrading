import {ouvrir,empireGros,S} from './base.mjs';
for(const [W,H] of [[1440,900],[390,844]]){
const {p,errs,fin}=await ouvrir(8783+W%7,W,H,false);
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};currentUser=currentUser||{uid:'moi',email:'tom@jedusor.fr'};
  window.fbAuth=window.fbAuth||{};});
await p.click('#hud-moi-b');await p.waitForTimeout(300);
const btn=await p.evaluate(()=>{const b=[...document.querySelectorAll('#hud-moi-pop button')].find(x=>/Mon profil/.test(x.textContent));return b.innerText+' / visible='+(b.offsetWidth>0)});
console.log(W,'bouton :',btn);
await p.click('#hud-moi-pop button:has-text("Mon profil")');
await p.waitForTimeout(1200);
console.log('sections :',await p.evaluate(()=>[...document.querySelectorAll('#pf-corps .settings-section-title')].map(e=>e.innerText).join(' | ')),
  '| anciens :',await p.evaluate(()=>!!document.getElementById('jd-design')||document.body.innerHTML.includes('quickAddAccount(')));
await p.screenshot({path:S+'shots/profil_'+W+'.png'});
// Enregistrer l'identité
await p.fill('#pf-pseudo','x');await p.click('text=Enregistrer');await p.waitForTimeout(200);
console.log('pseudo court :',await p.evaluate(()=>document.getElementById('pf-msg-info').innerText));
await p.fill('#pf-pseudo','TomJedusor');await p.fill('#pf-prenom','Tom');await p.fill('#pf-nom','Jedusor');await p.fill('#pf-tel','06 12 34 56 78');
await p.click('text=Enregistrer');await p.waitForTimeout(300);
console.log('enregistré :',await p.evaluate(()=>JSON.stringify({m:document.getElementById('pf-msg-info').innerText,profil:getUserData().profil,pseudo:getUserData().social.pseudo,hud:document.getElementById('hud-user').innerText})));
// Photo
await p.setInputFiles('#pf-file',{name:'a.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR4AWP4z8DwnwEIGBgYGP4DAB3bA/2r6vX0AAAAAElFTkSuQmCC','base64')});
await p.waitForTimeout(600);
console.log('photo :',await p.evaluate(()=>{const d=getUserData().profil.photo||'';return d.slice(0,23)+' '+d.length+'o | hud photo='+document.querySelector('.hud-stat').classList.contains('a-photo')+' | img='+!!document.querySelector('#pf-corps img.pf-av')}));
// Mot de passe : contrôles locaux
await p.fill('#pf-mdp','abcdef');await p.fill('#pf-mdp1','123');await p.click('text=Changer le mot de passe');await p.waitForTimeout(150);
console.log('mdp court :',await p.evaluate(()=>document.getElementById('pf-msg-mdp').innerText));
await p.fill('#pf-mdp1','1234567');await p.fill('#pf-mdp2','7654321');await p.click('text=Changer le mot de passe');await p.waitForTimeout(150);
console.log('mdp différents :',await p.evaluate(()=>document.getElementById('pf-msg-mdp').innerText));
await p.fill('#pf-mail','pasunmail');await p.click("text=Changer d'adresse");await p.waitForTimeout(150);
console.log('mail invalide :',await p.evaluate(()=>document.getElementById('pf-msg-mail').innerText));
await p.evaluate(()=>document.querySelector('.settings-box').scrollTop=180);await p.waitForTimeout(200);await p.screenshot({path:S+'shots/profil2_'+W+'.png'});
await p.evaluate(()=>{closeSettings();});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/profil_hud_'+W+'.png',clip:{x:0,y:0,width:W,height:70}});
console.log(errs.join('\n')||'NO ERRORS');await fin();
}
