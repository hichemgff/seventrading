// Les styles du comparateur PUBLIC (vente/comparateur/) : ceux que l'appli applique vraiment à son comparateur.
// On ouvre le comparateur de l'appli dans tous ses états (liste, Financé, fiche, Affiner, comparaison, guides, un guide)
// et on garde chaque règle CSS qui touche un de ses éléments (ou html, body et ses parents), dans l'ordre de la page.
// Lancer depuis outils/tests : node ../vente/styles-comparateur.mjs  →  vente/comparateur/app.css et vente/comparateur/cadre.json
import fs from 'fs'; import path from 'path';
import {ouvrir, S} from '../tests/base.mjs';
const SORTIE=path.resolve(S,'../../vente/comparateur'); fs.mkdirSync(SORTIE,{recursive:true});
const {p,errs,fin}=await ouvrir(8480,1440,900,false);
await p.evaluate(()=>{for(const id of ['login-overlay','boot-overlay']){const o=document.getElementById(id);if(o)o.style.display='none'}
  window.saveUserData=async d=>{userDataCache=d};switchView('comparateur')});
await p.waitForTimeout(1500);
await p.evaluate(()=>{
  window.__garde=new Set();
  const racines=()=>[...document.querySelectorAll('#cpf-host,#cpf-portail,.cpf-tip,.cpf-dlg')];
  const chaine=new Set();{let e=document.getElementById('cpf-host');while(e){chaine.add(e);e=e.parentElement}}
  // Les états (survol, focus…) et les pseudo-éléments ôtés pour tester le sélecteur ; :is, :not, :has, :nth-… restent.
  const simple=s=>s.replace(/::[\w-]+(\((?:[^()]|\([^()]*\))*\))?/g,'')
    .replace(/:(hover|focus-visible|focus-within|focus|active|visited|target|before|after|first-letter|first-line|placeholder-shown|placeholder|selection|autofill|-webkit-[\w-]+|-moz-[\w-]+)(?![\w-])(\((?:[^()]|\([^()]*\))*\))?/g,'').trim();
  function touche(sel){
    for(const part of sel.split(/,(?![^(]*\))/)){
      let q=simple(part); if(!q||/[>+~]\s*$/.test(q))q=q.replace(/[>+~]\s*$/,'').trim(); if(!q)q='*';
      let L; try{L=document.querySelectorAll(q)}catch(e){if(/cp[fx]/.test(part))return true;continue}
      for(const el of L){if(chaine.has(el))return true;for(const r of racines())if(r.contains(el))return true}
    }
    return false;
  }
  function marche(regles){for(const r of regles){
    if(r instanceof CSSStyleRule){if(!window.__garde.has(r)&&touche(r.selectorText))window.__garde.add(r)}
    else if(r.cssRules&&!(r instanceof CSSKeyframesRule))marche(r.cssRules);
  }}
  window.__releve=()=>{for(const sh of document.styleSheets){try{marche(sh.cssRules)}catch(e){}}};
});
const etats=[
  ['liste',()=>{}],
  ['affiner',()=>{try{cpxAffiner(true)}catch(e){}}],
  ['fiche',()=>{try{cpxAffiner(false)}catch(e){};const o=cpfOffres('eval')[0];try{cpxFiche(o.id)}catch(e){}}],
  ['comparaison',()=>{try{cpxFermer()}catch(e){};const L=cpfOffres('eval');try{cpxSel(L[0].id);cpxSel(L[5].id);cpfModal(true)}catch(e){}}],
  ['taille et tri',()=>{try{cpxFermer();cpf.modal=false;cpf.sel=[]}catch(e){};try{cpxTaille(100000);cpfPreset(CPF_PRESETS[0].k);cpxTriPop()}catch(e){}}],
  ['liste',()=>{try{cpf.triPop=false;cpf.vueL='liste';renderComparateur()}catch(e){}}],
  ['financé',()=>{try{cpf.vueL='cartes';cpfOnglet('fin')}catch(e){}}],
  ['tout',()=>{try{cpfOnglet('eval');cpfMarche('')}catch(e){}}],
  ['guides',()=>{try{cpfAller('guides')}catch(e){}}],
  ['guide',()=>{try{cpfAller('guide','apex')}catch(e){}}],
];
for(const [nom,f] of etats){await p.evaluate(f);await p.waitForTimeout(500);await p.evaluate(()=>window.__releve());
  console.log(nom,await p.evaluate(()=>window.__garde.size))}
// une bulle data-tip montrée
await p.evaluate(()=>{try{cpfAller('liste')}catch(e){}});await p.waitForTimeout(400);
const t=await p.$('#cpf-host [data-tip]');if(t){await t.hover();await p.waitForTimeout(200);await p.evaluate(()=>window.__releve())}
const sortie=await p.evaluate(()=>{
  const G=window.__garde, out=[], polices=[], anims=new Set();
  function texte(r){const t=r.cssText,n=(t.match(/: unset;/g)||[]).length;if(n<150)return t;
    // all:unset écrit propriété par propriété : on garde le texte (les raccourcis à var() y restent entiers), sans les « unset ».
    const tout=r.style.getPropertyValue('all')||'unset',corps=t.slice(t.indexOf('{')+1,t.lastIndexOf('}'));
    const decl=corps.split(/;(?![^(]*\))/).map(d=>d.trim()).filter(d=>d&&!/^all\s*:/.test(d)&&d.slice(d.indexOf(':')+1).trim()!==tout);
    return r.selectorText+'{all:'+tout+(decl.length?';'+decl.join(';'):'')+'}'}
  function ecrit(regles){let s='';for(const r of regles){
    if(r instanceof CSSStyleRule){if(G.has(r)){s+=texte(r)+'\n';const a=r.style.animationName||r.style.animation||'';a.split(/[\s,]+/).forEach(x=>x&&anims.add(x))}}
    else if(r instanceof CSSMediaRule||r instanceof CSSSupportsRule||(window.CSSContainerRule&&r instanceof CSSContainerRule)||(window.CSSLayerBlockRule&&r instanceof CSSLayerBlockRule)){
      const dedans=ecrit(r.cssRules);if(dedans){const tete=r.cssText.slice(0,r.cssText.indexOf('{'));s+=tete+'{\n'+dedans+'}\n'}}
    else if(r instanceof CSSFontFaceRule)polices.push(r.cssText);
  }return s}
  for(const sh of document.styleSheets){try{out.push(ecrit(sh.cssRules))}catch(e){}}
  const images=[];for(const sh of document.styleSheets){try{for(const r of sh.cssRules)if(r instanceof CSSKeyframesRule&&anims.has(r.name))images.push(r.cssText)}catch(e){}}
  const chaine=[];{let e=document.getElementById('cpf-host');while(e&&e!==document.documentElement){chaine.unshift({t:e.tagName.toLowerCase(),id:e.id,c:e.className});e=e.parentElement}}
  return {css:polices.join('\n')+'\n'+out.join('')+images.join('\n'),html:document.documentElement.className,chaine,style:document.documentElement.getAttribute('style')||''};
});
fs.writeFileSync(path.join(SORTIE,'app.css'),'/* Extrait de l\'appli par outils/vente/styles-comparateur.mjs : ne pas éditer à la main. */\n'+sortie.css);
fs.writeFileSync(path.join(S,'../vente/cadre-comparateur.json'),JSON.stringify({html:sortie.html,chaine:sortie.chaine,style:sortie.style},null,1));
console.log('css',sortie.css.length,'html',sortie.html,'chaine',sortie.chaine.map(x=>x.t+'#'+x.id+'.'+x.c).join(' > '));
console.log('erreurs',errs.length,errs.slice(0,3).join(' | '));
await fin();
