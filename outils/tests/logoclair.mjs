// Les logos des prop firms (et des plateformes) se voient dans les deux apparences : node logoclair.mjs [W H]
// Un logo du comparateur est dessiné pour une tuile sombre (souvent un symbole blanc) : en mode clair, sa tuile doit le
// rester, sinon il disparaît sur le blanc. Pour chaque logo visible de chaque vue, la part de ses pixels qui se détache du
// fond qu'on voit derrière lui (contraste ≥ 1,6), face à celle qu'il montre sur sa tuile sombre (#0D0D0F) : un logo qui
// en perd plus d'un quart est signalé.
import {ouvrir,empireGros,OBJECTIFS_JS,S} from './base.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
let ko=0;const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c){ko++;process.exitCode=1}};

const AUDIT=async()=>{
  const cv=document.createElement('canvas');cv.width=cv.height=40;const x=cv.getContext('2d',{willReadFrequently:true});
  const cv2=document.createElement('canvas').getContext('2d');
  const rgba=s=>{if(!s||s==='transparent')return [0,0,0,0];let m=s.match(/^rgba?\(([^)]+)\)/);
    if(m){const v=m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);return [v[0],v[1],v[2],v.length>3?v[3]:1]}
    m=s.match(/^color\(srgb ([^)]+)\)/);if(m){const v=m[1].split(/[\s\/]+/).filter(Boolean).map(parseFloat);return [v[0]*255,v[1]*255,v[2]*255,v.length>3?v[3]:1]}
    cv2.fillStyle='#000';cv2.fillStyle=s;const f=cv2.fillStyle;if(f.startsWith('#'))return [parseInt(f.slice(1,3),16),parseInt(f.slice(3,5),16),parseInt(f.slice(5,7),16),1];
    m=f.match(/^rgba?\(([^)]+)\)/);if(m){const v=m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);return [v[0],v[1],v[2],v.length>3?v[3]:1]}return [0,0,0,0]};
  const lin=c=>{c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)},L=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]);
  const ctr=(a,b)=>{const p=L(a),q=L(b);return (Math.max(p,q)+.05)/(Math.min(p,q)+.05)};
  const over=(t,b)=>{const a=t[3];return [t[0]*a+b[0]*(1-a),t[1]*a+b[1]*(1-a),t[2]*a+b[2]*(1-a),1]};
  const page=jdClair()?[242,242,247,1]:[0,0,0,1];
  const fondDe=e=>{const pile=[];for(let n=e;n;n=n.parentElement){const b=rgba(getComputedStyle(n).backgroundColor);if(b[3]>0)pile.push(b);if(b[3]>=.99)break}
    let f=page;for(let i=pile.length-1;i>=0;i--)f=over(pile[i],f);return f};
  const nom=e=>{let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;if(e.classList.length)s+='.'+[...e.classList].slice(0,2).join('.');return s};
  const chemin=e=>{const r=[];for(let n=e;n&&n!==document.body&&r.length<4;n=n.parentElement)r.unshift(nom(n));return r.join(' > ')};
  const logos=new Map();(cpfDonnees().firmes||[]).forEach(f=>{if(f.logo)logos.set(f.logo,f.nom)});
  Object.values(cpfDonnees().plateformes||{}).forEach(q=>{if(q.logo)logos.set(q.logo,q.nom)});
  // La référence de chaque logo : la part qui se voit sur la tuile sombre pour laquelle il est dessiné (#0D0D0F).
  const ref=new Map();
  const part=(im,f)=>{x.clearRect(0,0,40,40);try{x.drawImage(im,0,0,40,40)}catch(e){return null}
    const d=x.getImageData(0,0,40,40).data;let tot=0,vis=0;
    for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;tot++;if(ctr([d[i],d[i+1],d[i+2]],f)>=1.6)vis++}return tot?vis/tot:null};
  const out=[],vus=new Set();let n=0;
  for(const im of document.querySelectorAll('img')){
    const nomF=logos.get(im.getAttribute('src'));if(!nomF)continue;
    if(im.closest('#md,#vc-ov,[aria-hidden="true"],.cpb-doc,#cpb-print,.cpx-pf-l'))continue;   // .cpx-pf-l : les plateformes du guide, sur une tuile blanche dans les deux apparences
    const r=im.getBoundingClientRect();if(r.width<10||r.height<10||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
    let op=1;for(let e=im;e;e=e.parentElement){const c=getComputedStyle(e);op*=+c.opacity;if(c.visibility==='hidden'||c.display==='none'){op=0;break}}if(op<.5)continue;
    if(!im.complete||!im.naturalWidth)continue;
    n++;
    const src=im.getAttribute('src');if(!ref.has(src))ref.set(src,part(im,[13,13,15,1]));
    const f=fondDe(im.parentElement||im),q=part(im,f),r0=ref.get(src);if(q==null||r0==null)continue;
    // Un logo se voit au moins aux trois quarts de ce qu'il montre sur sa tuile sombre.
    if(q<r0*.75){const k=nomF+' · '+chemin(im);if(!vus.has(k)){vus.add(k);out.push(Math.round(q*100)+' % visible (sur sa tuile : '+Math.round(r0*100)+' %) · '+k+' · fond rgb('+f.slice(0,3).map(Math.round)+')')}}
  }
  return {n,out};
};

const {p,errs,fin}=await ouvrir(8960+(W%7),W,H,false);
await empireGros(p);await p.evaluate(OBJECTIFS_JS);
const geler=()=>p.evaluate(()=>{document.querySelectorAll('.cpx-rv,.jd-rv,.dsc-rv,.obj-pl,.cpd').forEach(e=>e.classList.add('vu','fini'));
  document.getAnimations().forEach(a=>{try{const t=a.effect.getComputedTiming();if(t.iterations===Infinity){a.currentTime=0;a.pause()}else a.finish()}catch(e){}})});
const VUES=[['home'],['phase','challenge'],['phase','funded'],['phase','live'],['fiche'],['comparateur'],['comparateur-liste'],['comparateur-swing'],['guides'],['guide'],
  ['sim'],['compta-global'],['compta-journal'],['payout'],['stats'],['calendar'],['goals'],['risk'],['empire'],['trading'],['equation']];
const R={},NV={};
for(const app of ['sombre','clair']){
  await p.evaluate(a=>jdApparence(a,{local:true}),app);await p.waitForTimeout(300);
  let n=0;const tout=[];
  for(const v of VUES){
    await p.evaluate(v=>{scrollTo(0,0);try{fermerRituel()}catch(e){}try{mtFermer()}catch(e){}
      if(v[0]==='phase')openPhase(v[1]);
      else if(v[0]==='fiche'){openPhase('funded');const d=getUserData();openAccountPage(Object.keys(d.accounts).find(k=>/-F$/.test(k)&&d.accounts[k].state==='active'))}
      else if(v[0]==='comparateur'){cpf.swing=false;cpf.vueL='cartes';switchView('comparateur');cpfAller('liste')}
      else if(v[0]==='comparateur-liste'){cpf.swing=false;cpf.vueL='liste';switchView('comparateur');cpfAller('liste')}
      else if(v[0]==='comparateur-swing'){cpf.vueL='cartes';cpf.swing=true;cpf.swingAutres=true;switchView('comparateur');cpfAller('liste')}
      else if(v[0]==='guides'){cpf.swing=false;switchView('comparateur');cpfAller('guides')}
      else if(v[0]==='guide'){switchView('comparateur');cpfAller('guide','phidias')}
      else if(v[0]==='compta-journal'){switchView('compta-global');if(typeof cpVue==='function')cpVue('j')}
      else if(v[0]==='equation'){const d=getUserData();d.eqProfil=d.eqProfil||{v:1,marche:'NQ',contrat:'micro',ampMin:60,heures:{sessions:['ouverture'],perso:[]},arbre:{challenge:1,funded:2,live:3},annonces:'reduis',maj:Date.now()};ouvrirRituel()}
      else if(v[0]==='trading')mtOuvrir();
      else switchView(v[0])},v);
    await p.waitForTimeout(v[0]==='equation'||v[0]==='trading'?2200:1300);await geler();
    for(const y of [0,1,2,3]){
      await p.evaluate(y=>{const el=document.querySelector('#eq-main')||document.querySelector('#mt.on .mt-salle')||document.querySelector('#mt.on');
        if(el&&el.scrollHeight>el.clientHeight+20)el.scrollTop=y*innerHeight*.8;else scrollTo(0,y*innerHeight*.8)},y);
      await p.waitForTimeout(250);await geler();
      const o=await p.evaluate(AUDIT);n+=o.n;o.out.forEach(t=>tout.push(v.join('-')+' · '+t));NV[app+' '+v.join('-')]=(NV[app+' '+v.join('-')]||0)+o.n;
      if(app==='clair'&&y===0)await p.screenshot({path:S+'shots/logoclair_'+v.join('-')+'_'+W+'.png'});
    }
  }
  await p.evaluate(()=>{try{fermerRituel()}catch(e){}try{mtFermer()}catch(e){}});await p.keyboard.press('Escape');
  const u=[...new Set(tout)];R[app]=u;
  ok(n>40,app+' : des logos regardés ('+n+')');
  ok(!u.length,app+' : chaque logo de prop firm se voit sur son fond'+(u.length?' — '+u.length+' : '+u.slice(0,6).join(' | '):''));
}
R.vues=NV;fs.writeFileSync(S+'shots/logoclair_'+W+'.json',JSON.stringify(R,null,1));
ok(!errs.length,'aucune erreur'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));
await fin();
console.log(ko?ko+' ÉCHEC(S)':'TOUT EST OK');
