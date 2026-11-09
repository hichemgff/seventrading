// L'audit des pages de vente : on parcourt chaque page à petits pas, comme un visiteur, et à chaque arrêt on relève ce qui
// cloche (un élément resté invisible alors qu'on l'a dépassé, un texte coupé, ce qui sort de l'écran, une image déformée) et on
// garde une vue. Les vues font une planche par page : shots/audit-<page>-<largeur>.jpg.
// node vente-audit.mjs 1440 900 [page]   (page : accueil, comptes, …)
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process'; import {chromium} from 'playwright'; import {S,DECALAGE} from './base.mjs';
import {serveur} from '../vente/serveur.mjs';
const W=+process.argv[2]||1440,H=+process.argv[3]||900,SEUL=process.argv[4],PORT=8520+DECALAGE;
const PAGES=['','comptes/','comptabilite/','statistiques/','discipline/','objectifs/','ma-strategie/','mode-trading/','communaute/','learning/','comparateur/','tarifs/'].filter(c=>!SEUL||(c.replace(/\/$/,'')||'accueil')===SEUL);
const srv=serveur(PORT);const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const DOS=S+'shots/audit/';fs.mkdirSync(DOS,{recursive:true});
const constats=[];
for(const chemin of PAGES){
  const nom=chemin.replace(/\/$/,'')||'accueil';
  const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)|jsdelivr/,r=>r.abort());
  await p.goto('http://localhost:'+PORT+'/vente/'+chemin);await p.waitForTimeout(1200);
  const haut=await p.evaluate(()=>document.documentElement.scrollHeight);
  const pas=Math.round(H*.55);let i=0;const vues=[];
  for(let y=0;y<haut-H+pas;y+=pas){
    await p.evaluate(y=>scrollTo(0,y),Math.min(y,haut-H));
    await p.waitForTimeout(1100);
    const f=DOS+nom+'-'+W+'-'+String(i).padStart(2,'0')+'.jpg';
    await p.screenshot({path:f,type:'jpeg',quality:60});vues.push(f);
    const c=await p.evaluate(()=>{
      const out=[],vh=innerHeight,vw=innerWidth;
      const nomEl=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
      // 1. des éléments à apparition restés cachés alors qu'ils sont bien dans l'écran
      document.querySelectorAll('[data-anim],[data-mots],.mot>span').forEach(e=>{const r=e.getBoundingClientRect();
        if(r.height&&r.top>0&&r.bottom<vh*.9){const cs=getComputedStyle(e);if(+cs.opacity<.5)out.push('caché : '+nomEl(e)+' « '+e.textContent.trim().slice(0,40)+' »')}});
      // 2. ce qui dépasse à droite ou à gauche de l'écran (hors défilés voulus)
      document.querySelectorAll('main *').forEach(e=>{if(e.closest('.galerie,.defile,.pose,.cpf-zone,.fond,.fil-notifs,.liste-vive,.fenetre-ecrans,.visite-pieces,.scene3d,.fen'))return;const r=e.getBoundingClientRect();
        if(r.width&&r.height&&r.top<vh&&r.bottom>0&&(r.right>vw+1||r.left<-1))out.push('déborde : '+nomEl(e)+' ['+Math.round(r.left)+'→'+Math.round(r.right)+']')});
      // 3. du texte coupé (une ligne qui ne tient pas, sans points de suspension voulus)
      document.querySelectorAll('main h1,main h2,main h3,main p,main b,main small,main span,main a,main button,main div').forEach(e=>{if(e.closest('.cpf-zone,.liste-vive,.fen'))return;
        const r=e.getBoundingClientRect();if(!r.width||r.top>vh||r.bottom<0)return;const cs=getComputedStyle(e);
        if(e.childElementCount===0&&e.textContent.trim()&&e.scrollWidth>e.clientWidth+2&&cs.overflow!=='visible'&&cs.textOverflow!=='ellipsis')out.push('coupé : '+nomEl(e)+' « '+e.textContent.trim().slice(0,40)+' »')});
      // 4. deux blocs de texte qui se chevauchent
      const T=[...document.querySelectorAll('main h1,main h2,main h3,main p')].filter(e=>!e.closest('.cpf-zone,.pose,.diapo,.memo,.fen,details:not([open])')).map(e=>[e,e.getBoundingClientRect()]).filter(([e,r])=>r.width&&r.top<vh&&r.bottom>0&&getComputedStyle(e).opacity>.5);
      for(let a=0;a<T.length;a++)for(let c=a+1;c<T.length;c++){const [ea,A]=T[a],[eb,B]=T[c];if(ea.contains(eb)||eb.contains(ea))continue;
        const ix=Math.min(A.right,B.right)-Math.max(A.left,B.left),iy=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);if(ix>4&&iy>4)out.push('chevauche : '+nomEl(ea)+' / '+nomEl(eb))}
      // 5. les images déformées ou vides
      document.querySelectorAll('main img').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||r.top>vh||r.bottom<0||e.closest('.visite-pieces,.scene3d,.fenetre-ecrans,.fen'))return; // tournées exprès :
        if(e.complete&&!e.naturalWidth&&!/jsdelivr/.test(e.src))out.push('image vide : '+e.getAttribute('src'));
        const cs=getComputedStyle(e);if(cs.objectFit==='fill'&&e.naturalWidth){const k=(r.width/r.height)/(e.naturalWidth/e.naturalHeight);if(k<.97||k>1.03)out.push('image déformée : '+e.getAttribute('src')+' ×'+k.toFixed(2))}});
      return out;
    });
    c.forEach(x=>constats.push(nom+' @'+y+' : '+x));i++;
  }
  // La planche : quatre vues par rangée
  const L=vues.map(f=>'"'+f+'"').join(' ');
  try{execFileSync('bash',['-c','montage '+L+' -tile 4x -geometry '+(W>800?'480x300':'195x422')+'+4+4 -background "#333" "'+S+'shots/audit-'+nom+'-'+W+'.jpg"'])}catch(e){console.log('montage',e.message.slice(0,200))}
  errs.forEach(e=>constats.push(nom+' : ERREUR '+e));
  await p.close();
}
// Les constats, sans doublons
const vus=new Map();constats.forEach(c=>{const k=c.replace(/ @\d+ :/,' :');vus.set(k,(vus.get(k)||0)+1)});
console.log([...vus].map(([k,n])=>k+(n>1?' ×'+n:'')).join('\n')||'aucun constat');
await b.close();srv.close();
