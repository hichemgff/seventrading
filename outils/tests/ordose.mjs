// La dose d'or : parcourt les vues et compte ce qui est doré (texte, icônes, cadres, fonds),
// pour garder l'or rare. Liste les sélecteurs les plus dorés de chaque vue.
//   node ordose.mjs [largeur hauteur] [detail]
import {ouvrir,empireGros,OBJECTIFS_JS,OBJECTIFS_VOIR_JS,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900), detail=process.argv.includes('detail');
const {p,errs,fin}=await ouvrir(8460+W%37,W,H,false);
await p.route(/flag-icons/,r=>r.continue());
await empireGros(p);
await p.evaluate(()=>{window.fbFns=null;currentUser={uid:'moi',email:'eyniss.bouzned@gmail.com'}});
const etats=[['accueil',"switchView('home')"],['tableau de bord',"switchView('dashboard')"],['objectifs',"switchView('goals')"],['dictionnaire',"switchView('dico')"],
  ['compta',"switchView('compta-global')"],['compta journal',"switchView('compta-global');cpVue('j')"],['compta feuille',"switchView('compta-global');cpVue('j');var r=document.querySelector('#cp-j-g .cpj-r');r&&cpjOuvrir(r.dataset.t,r.dataset.id)"],['stats',"switchView('stats')"],['cycles',"switchView('sim')"],['coffre',"switchView('payout')"],
  ['discipline',"switchView('risk')"],['calendrier',"switchView('calendar')"],['empire',"switchView('empire')"],['macro',"switchView('macro')"],
  ['comparateur',"switchView('comparateur');cpfAller('liste')"],['guides',"switchView('comparateur');cpfAller('guides')"],
  ['guide',"switchView('comparateur');cpfAller('guide','apex')"],['fiche compte',"openAccountPage(Object.keys(getUserData().accounts)[0])"]];
// L'accueil avec des objectifs de la semaine et du mois : le bloc « Tes objectifs » (en dernier).
etats.push(['accueil objectifs',OBJECTIFS_JS+";switchView('home');"+OBJECTIFS_VOIR_JS]);
let total=0;
for(const [nom,js] of etats){
  await p.evaluate(()=>{try{closeModal()}catch(e){};try{cpjFermer(true)}catch(e){}});
  await p.evaluate(js); await p.waitForTimeout(1600);
  await p.evaluate(()=>{document.querySelectorAll('.cpx-rv').forEach(e=>e.classList.add('vu'))});
  const r=await p.evaluate(()=>{
    const or=(c)=>{const m=String(c).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);if(!m)return 0;
      const a=m[4]==null?1:+m[4]; if(a<.12)return 0;
      let [r,g,b]=[+m[1]/255,+m[2]/255,+m[3]/255];const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(!d)return 0;
      const s=d/(1-Math.abs(2*l-1));let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360;
      return h>=36&&h<=58&&s>.35&&l>.3&&l<.9?a:0};
    const vue=document.querySelector('.view.active')||document.body, cpt={t:0,i:0,b:0,f:0}, sel={};
    const nom1=e=>{const c=[...(e.classList||[])].filter(x=>!/^jd-|^v2-/.test(x))[0];return e.tagName.toLowerCase()+(c?'.'+c:'')};
    const nomDe=e=>{let n=nom1(e);if(!/\./.test(n)&&e.parentElement){let a=e.parentElement;while(a&&!(a.classList&&[...a.classList].some(x=>!/^jd-|^v2-/.test(x))))a=a.parentElement;if(a)n=nom1(a)+' '+n}return n};
    const vis=e=>{const q=e.getBoundingClientRect();return q.width>0&&q.height>0&&q.bottom>0&&q.top<99999};
    vue.querySelectorAll('*').forEach(e=>{
      if(!vis(e)||e.closest('.hud,.v2-tick,.sidebar,.mapx-scene,.mapx-mini,.mapx-rose'))return;
      const s=getComputedStyle(e); if(+s.opacity<.1)return;
      const txt=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
      let k='';
      if(txt&&or(s.color)){cpt.t++;k='texte'}
      else if(e instanceof SVGElement&&(or(s.stroke)||or(s.fill))){cpt.i++;k='icône'}
      else if(!(e instanceof SVGElement)&&or(s.backgroundColor)>.12){cpt.f++;k='fond'}
      else if(!(e instanceof SVGElement)&&/gradient/.test(s.backgroundImage)&&/(212, 175, 55|243, 220, 138|231, 194, 90|184, 144, 42)/.test(s.backgroundImage)&&e.getBoundingClientRect().width<400){cpt.f++;k='fond'}
      if(k){const n=(e instanceof SVGElement?nomDe(e.closest('[class]:not(svg *)')||e):nomDe(e))+' ('+k+')';sel[n]=(sel[n]||0)+1}
    });
    return {cpt,top:Object.entries(sel).sort((a,b)=>b[1]-a[1]).slice(0,40)};
  });
  const n=r.cpt.t+r.cpt.i+r.cpt.f; total+=n;
  console.log(nom.padEnd(16),'texte '+String(r.cpt.t).padStart(3),'· icônes '+String(r.cpt.i).padStart(3),'· fonds '+String(r.cpt.f).padStart(3));
  if(detail)r.top.forEach(([s,c])=>console.log('      '+String(c).padStart(3)+'  '+s));
}
console.log('TOTAL',total);
console.log(errs.length?errs.slice(0,3).join('\n'):'NO ERRORS');
await fin();
