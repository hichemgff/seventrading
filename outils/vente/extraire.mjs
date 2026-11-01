// La page de vente (vente/) : ses données et ses captures, tirées de l'appli elle-même.
// - vente/resume.json : les évaluations futures du comparateur (score Minotor, prix, promo, règles), calculées par cpf.js ;
// - vente/img/*.png : les vrais écrans, avec le trader de démonstration (Thomas, testeurs-demo.mjs).
// Lancer depuis outils/tests (les dépendances y sont) : node ../vente/extraire.mjs
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
// L'Empire est fermé en production (« Bientôt ») : les captures le montrent fermé, comme un membre le voit.
process.env.JD_EMPIRE='0';
import {ouvrir, S} from '../tests/base.mjs';
import {installerDemo} from '../tests/testeurs-demo.mjs';
const RACINE=path.resolve(S,'../..'), SORTIE=path.join(RACINE,'vente');
const seulement=process.argv[2]; // « donnees » ou « captures »

const {p,errs,fin}=await ouvrir(8460,1440,900,false);
if(seulement!=='captures'){
  const d=await p.evaluate(()=>{
    const logos={}, firmes={};
    const L=cpfOffres('eval').filter(o=>cpfMarcheDe(o.f)==='futures').map(o=>{
      const f=o.f,l=o.l,s=cpfScore(o);
      if(!firmes[f.id]){firmes[f.id]={nom:f.nom,pays:f.paysNom||'',annee:f.annee||null,pop:cpfPopMot(f)[0],popN:cpfPopMot(f)[1],
        trust:f.trust&&f.trust.note?{note:f.trust.note,avis:f.trust.avis||0}:null};if(f.logo)logos[f.id]=f.logo}
      return {f:f.id,formule:o.p.nom||'',t:+l.t,prix:l.prix==null?null:+l.prix,promo:cpfPromoActive(l)?+l.promo:null,code:cpfPromoActive(l)?(l.codeCache?'':l.code||''):'',
        remise:cpfPromoActive(l)?(l.remise||''):'',activation:+l.activation||0,ddType:l.ddType||'',dd:l.dd==null?null:+l.dd,objectif:l.objectif==null?null:+l.objectif,
        constance:l.constance==null?null:+l.constance,jours:l.jours==null?null:+l.jours,dll:l.dll==null?null:+l.dll,score:s==null?null:Math.round(s*10)/10};
    }).filter(o=>o.score!=null&&o.prix!=null);
    return {releve:new Date().toISOString().slice(0,10),firmes,logos,offres:L};
  });
  // Les logos à part, en petits fichiers (la page reste légère : chacun ne se charge que s'il est montré).
  fs.mkdirSync(path.join(SORTIE,'logos'),{recursive:true});
  for(const [id,uri] of Object.entries(d.logos)){const m=uri.match(/^data:image\/(\w+);base64,(.+)$/);if(!m)continue;
    const ext=m[1]==='jpeg'?'jpg':m[1].replace('svg+xml','svg');fs.writeFileSync(path.join(SORTIE,'logos',id+'.'+ext),Buffer.from(m[2],'base64'));d.firmes[id].logo='logos/'+id+'.'+ext}
  delete d.logos;
  fs.writeFileSync(path.join(SORTIE,'resume.json'),JSON.stringify(d));
  console.log('offres',d.offres.length,'firmes',Object.keys(d.firmes).length);
}
if(seulement!=='donnees'){
  await installerDemo(p);
  await p.evaluate(()=>{const o=document.getElementById('login-overlay');if(o)o.style.display='none';const b=document.getElementById('boot-overlay');if(b)b.style.display='none'});
  const vues=[['accueil','home'],['comptes','dashboard'],['stats','stats'],['compta','compta-global'],['commu','commu'],['discipline','risk'],['comparateur','comparateur'],['objectifs','goals'],['coffre','payout']];
  for(const [nom,v] of vues){
    await p.evaluate(v=>{window.scrollTo(0,0);switchView(v);if(v==='dashboard'&&typeof openPhase==='function')openPhase('challenge')},v);await p.waitForTimeout(2200);
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(300);
    await p.screenshot({path:path.join(SORTIE,'img',nom+'.png')});console.log('capture',nom);
  }
  // Les écrans de plus (pages produit détaillées) : Ma stratégie, Learning, le calendrier du mois dernier, la Communauté par rubrique.
  const plus=[['strategie',()=>{if(typeof eqOuvrir==='function')eqOuvrir()},()=>{if(typeof eqFermer==='function')eqFermer()}],
    ['learning',()=>switchView('learning')],
    ['calendrier',()=>{switchView('calendar');const t=parisNow();t.setDate(1);t.setMonth(t.getMonth()-1);kalAllerMois(isoDay(t).slice(0,7))}],
    ['commu-classement',()=>{switchView('commu');socOnglet('classement')}],
    ['commu-explorer',()=>{switchView('commu');socOnglet('explorer')}],
    ['commu-pass',()=>{switchView('commu');socOnglet('pass')}]];
  for(const [nom,ouvre,ferme] of plus){
    try{await p.evaluate(ouvre);await p.waitForTimeout(2600);await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(300);
      await p.screenshot({path:path.join(SORTIE,'img',nom+'.png')});console.log('capture',nom);if(ferme)await p.evaluate(ferme)}catch(e){console.log(nom,e.message.slice(0,120))}
  }
  try{await p.evaluate(()=>mtOuvrir());await p.waitForTimeout(4000);await p.screenshot({path:path.join(SORTIE,'img','trading.png')});console.log('capture trading')}catch(e){console.log('trading',e.message)}
  // Au téléphone : l'accueil, les comptes, la Communauté (pour le cadre de téléphone des pages produit)
  try{await p.evaluate(()=>{const o=document.getElementById('mt-ov')||document.querySelector('.mt-ov');if(typeof mtFermer==='function')mtFermer()})}catch(e){}
  // L'écran utile de l'iPhone 18 Pro : 402 × 874 points, moins la barre d'état (54) et la barre d'accueil (34).
  await p.setViewportSize({width:402,height:786});await p.waitForTimeout(800);
  for(const [nom,v] of [['tel-accueil','home'],['tel-comptes','dashboard'],['tel-commu','commu']]){
    await p.evaluate(v=>{window.scrollTo(0,0);switchView(v);if(v==='dashboard'&&typeof openPhase==='function')openPhase('challenge')},v);await p.waitForTimeout(2000);
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(300);
    await p.screenshot({path:path.join(SORTIE,'img',nom+'.png')});console.log('capture',nom);
  }
  // En WebP, 1440 px de large : la page de vente reste légère.
  for(const f of fs.readdirSync(path.join(SORTIE,'img')).filter(f=>f.endsWith('.png'))){
    const src=path.join(SORTIE,'img',f);execFileSync('convert',[src,'-quality','82',src.replace(/\.png$/,'.webp')]);fs.unlinkSync(src)}
}
console.log('erreurs',errs.length,errs.slice(0,3).join(' | '));
await fin();
