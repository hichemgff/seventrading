// Les contrôles de la Communauté (partagés par commu.mjs et cminsta.mjs) : ce qui déborde, un libellé qui sort de son
// bouton, des étiquettes d'axe qui se chevauchent, un bloc écrasé, les cibles de moins de 40 px au doigt, rien de natif,
// et les montants visibles hors d'une séance publiée ou d'un payout (data-montant).
//   await poserControles(p, zonesEnPlus) ; const controle=controleur(p, ok, mobile) ; await controle('étape')
export async function poserControles(p,zones){
  await p.evaluate((zones)=>{
    const nom=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
    const ZONES='#cm-seuil,#soc-profil,#soc-signal,.cm-fil,.cm-pf,#sf-prof.on,#sf-story.on'+(zones?','+zones:'');
    window.__cm={
      // Les montants visibles hors d'une séance publiée ou d'un payout.
      montants(sel){
        const out=[];
        document.querySelectorAll(sel).forEach(root=>{
          const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
          while((n=w.nextNode())){
            const t=n.nodeValue;if(!/\$\s?\d|\d\s?\$|\d\s?€|\bUSD\b/.test(t))continue;
            const el=n.parentElement;if(!el||!el.getClientRects().length||el.closest('[data-montant]'))continue;
            out.push(nom(el)+' « '+t.trim().slice(0,30)+' »');
          }
        });
        return out;
      },
      // Ce qui sort de l'écran sans un conteneur qui défile ou coupe.
      debords(){
        const vw=document.documentElement.clientWidth,out=[];
        if(document.documentElement.scrollWidth>vw+1)out.push('page '+document.documentElement.scrollWidth+' > '+vw);
        document.querySelectorAll(ZONES).forEach(z=>z.querySelectorAll('*').forEach(e=>{
          const r=e.getBoundingClientRect();if(!r.width||!r.height||(r.right<=vw+1&&r.left>=-1))return;
          let a=e.parentElement;
          while(a&&a!==document.body){const s=getComputedStyle(a);
            if(/(auto|scroll|hidden|clip)/.test(s.overflowX)){const ra=a.getBoundingClientRect();if(ra.right<=vw+1&&ra.left>=-1)return}
            a=a.parentElement}
          out.push(nom(e)+' '+Math.round(r.left)+'→'+Math.round(r.right));
        }));
        return out.slice(0,8);
      },
      // Les cibles de moins de 40 px (au doigt). Un lien dans une phrase et le nom d'un auteur (son avatar,
      // juste à côté, mène au même endroit) en sont dispensés.
      petites(){
        const out=[];
        document.querySelectorAll(ZONES).forEach(z=>z.querySelectorAll('button,[role=tab],[role=radio],[role=button],[role=option],input:not([type=hidden]):not([type=file]),textarea').forEach(e=>{
          if(e.closest('.cm-texte p,.cm-c p,.cm-ex-t,.cm-e-note,.cm-pf-bio,.cm-pa-p,.cm-qui'))return;
          const t=e.matches('input[type=checkbox]')?(e.closest('label')||e):e;
          if(!t.getClientRects().length)return;
          const r=t.getBoundingClientRect();if(r.width<1||r.height<1)return;
          if(r.height<39.5||r.width<39.5)out.push(nom(t)+' '+Math.round(r.width)+'×'+Math.round(r.height));
        }));
        return [...new Set(out)].slice(0,10);
      },
      // Un libellé qui sort de son bouton (il déborde sur ses voisins), ou un nom de rubrique coupé.
      // Le texte d'un bloc qui coupe exprès (points de suspension) n'est compté que pour les rubriques.
      serres(){
        const out=[];
        document.querySelectorAll(ZONES).forEach(z=>z.querySelectorAll('button,[role=tab],[role=radio],[role=button],a.cm-btn').forEach(e=>{
          if(!e.getClientRects().length||!e.clientWidth)return;
          const r=e.getBoundingClientRect(),w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
          for(let t;(t=w.nextNode());){
            if(!t.nodeValue.trim())continue;
            let a=t.parentElement,coupe=false;
            while(a){if(/(hidden|clip|auto|scroll)/.test(getComputedStyle(a).overflowX)){coupe=true;break}if(a===e)break;a=a.parentElement}
            if(coupe){const el=t.parentElement;if(el.closest('.cm-tabs')&&el.getBoundingClientRect().width>1&&el.scrollWidth>el.clientWidth+1)out.push('rubrique coupée « '+t.nodeValue.trim()+' »');continue}
            const g=document.createRange();g.selectNodeContents(t);const q=g.getBoundingClientRect();
            if(q.width&&(q.right>r.right+1||q.left<r.left-1))out.push(nom(e)+' « '+t.nodeValue.trim().slice(0,24)+' » '+Math.round(q.width)+' px pour '+Math.round(r.width));
          }
        }));
        return [...new Set(out)].slice(0,8);
      },
      // Les étiquettes d'un axe (mois de l'année, heures d'une séance, jours) ne se chevauchent pas.
      chevauche(){
        const out=[];
        document.querySelectorAll(ZONES).forEach(z=>z.querySelectorAll('.cm-histo-x,.cm-axe,.cm-c4-j').forEach(row=>{
          const r=[...row.children].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!=='none'&&e.textContent.trim())
            .map(e=>({t:e.textContent.trim(),b:e.getBoundingClientRect()})).filter(x=>x.b.width).sort((a,b)=>a.b.left-b.b.left);
          for(let i=1;i<r.length;i++)if(r[i].b.left<r[i-1].b.right-.5)out.push('« '+r[i-1].t+' » / « '+r[i].t+' »');
        }));
        return out.slice(0,6);
      },
      // Un bloc écrasé : son contenu est plus haut que lui et déborde sur ses voisins (un interrupteur
      // à hauteur minimale dans une colonne qui défile, par exemple).
      ecrases(){
        const out=[];
        document.querySelectorAll(ZONES).forEach(z=>z.querySelectorAll('.cm-sw,.cm-ligne,.cm-res-l,.cm-champ,.cm-seg button,.cm-menu-l button,.cm-e-photo,.cm-in,.cm-btn,.cm-pres').forEach(e=>{
          if(!e.getClientRects().length||!e.clientHeight)return;
          if(/(hidden|clip|auto|scroll)/.test(getComputedStyle(e).overflowY))return;
          if(e.scrollHeight>e.clientHeight+2)out.push(nom(e)+' « '+e.textContent.trim().slice(0,22)+' » '+e.scrollHeight+' px pour '+e.clientHeight);
        }));
        return [...new Set(out)].slice(0,8);
      },
      // Rien de natif : title, select, case à cocher visible.
      natif(){
        const out=[];
        document.querySelectorAll(ZONES).forEach(z=>{
          z.querySelectorAll('[title]').forEach(e=>out.push('title sur '+nom(e)));
          z.querySelectorAll('select').forEach(e=>{if(e.getClientRects().length)out.push('select '+nom(e))});
          z.querySelectorAll('input[type=checkbox]').forEach(e=>{if(e.getClientRects().length&&parseFloat(getComputedStyle(e).opacity)>.01)out.push('case visible '+nom(e))});
        });
        return out;
      }
    };
  },zones);
}
export function controleur(p,ok,mobile){
  return async(etape,o={})=>{
    const r=await p.evaluate(o=>({deb:__cm.debords(),ser:__cm.serres(),chv:__cm.chevauche(),ecr:__cm.ecrases(),pet:o.mobile?__cm.petites():[],nat:__cm.natif()}),{mobile});
    ok(!r.deb.length,etape+' : rien ne déborde'+(r.deb.length?' — '+r.deb.join(' | '):''));
    ok(!r.ser.length,etape+' : aucun libellé ne sort de son bouton'+(r.ser.length?' — '+r.ser.join(' | '):''));
    ok(!r.chv.length,etape+' : aucune étiquette d’axe n’en chevauche une autre'+(r.chv.length?' — '+r.chv.join(' | '):''));
    ok(!r.ecr.length,etape+' : aucun bloc écrasé (texte qui déborde sur le voisin)'+(r.ecr.length?' — '+r.ecr.join(' | '):''));
    if(mobile)ok(!r.pet.length,etape+' : cibles d’au moins 40 px'+(r.pet.length?' — '+r.pet.join(' | '):''));
    ok(!r.nat.length,etape+' : rien de natif (title, select, case visible)'+(r.nat.length?' — '+r.nat.join(' | '):''));
  };
}
