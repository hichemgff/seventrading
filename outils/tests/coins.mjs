// Plus de cartes à coins carrés : parcourt les vues, fenêtres et onglets, liste les blocs
// à fond ou cadre aux coins < 6 px (hors titres en dégradé de texte).
//   node coins.mjs [largeur hauteur]   (captures dans shots/coins/)
import fs from 'fs';
import {ouvrir,empireGros,OBJECTIFS_JS,OBJECTIFS_VOIR_JS,S} from './base.mjs';
const D=S+'shots/coins/'; fs.mkdirSync(D,{recursive:true});
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,fin}=await ouvrir(8386+(W<700?1:0),W,H,false);
await empireGros(p);
await p.evaluate(()=>{window.fbFns=null;currentUser={uid:'moi',email:'hichemgff@gmail.com'};try{appliquerAccesAdmin()}catch(e){}});
const ferme=()=>p.evaluate(()=>{document.querySelectorAll('.modal-overlay.active,.settings-overlay.active,[id$=overlay].on,[id$=overlay].active').forEach(m=>{if(!/login|boot/.test(m.id))m.classList.remove('active','on')});try{closeModal()}catch(e){};try{cpjFermer(true)}catch(e){}});
const etats=[];
const vues=['home','dashboard','goals','learning','dico','compta-global','compta-mensuel','stats','sim','payout','risk','calendar','empire','macro','commu','comparateur','admin'];
vues.forEach(v=>etats.push(['vue '+v,`switchView('${v}')`]));
// (Statistiques, refonte, étape 3 : les rangs repliés ouverts, leur corps compris)
etats.push(['stats rangs',"switchView('stats');document.querySelectorAll('#st2 .st2-repli').forEach(function(a){st2RangOuvrir(a.id)})"]);
etats.push(['compta journal',"switchView('compta-global');cpVue('j')"],['compta feuille',"switchView('compta-global');cpVue('j');var r=document.querySelector('#cp-j-g .cpj-r');r&&cpjOuvrir(r.dataset.t,r.dataset.id)"]);
etats.push(['funded',"openPhase('funded')"],['challenge',"openPhase('challenge')"]);
etats.push(['page compte',"openAccountPage(Object.keys(getUserData().accounts)[0])"]);
etats.push(['page compte financé',"openAccountPage(Object.keys(getUserData().accounts).find(k=>getUserData().accounts[k].phase==='funded'))"]);
etats.push(['fiche modale',"openModal(Object.keys(getUserData().accounts)[0])"]);
[0,1,2,3].forEach(i=>etats.push(['assistant '+i,`addAccount();wizState.size=50000;wizState.firm='Apex';wizStep=${i};renderWiz()`]));
etats.push(['mon profil',"openSettings()"]);
['fil','classement','comparer'].forEach(t=>etats.push(['commu '+t,`switchView('commu');socOnglet('${t}')`]));
etats.push(['profil commu',"switchView('commu');sfProfil(sfMoi())"]);
etats.push(['guides',"switchView('comparateur');cpfAller('guides')"],['guide apex',"switchView('comparateur');cpfAller('guide','apex')"]);
['pilotage','comptes','pf','com','firmes'].forEach(t=>etats.push(['admin '+t,`switchView('admin');cpfAdmOnglet('${t}')`]));
// L'accueil avec des objectifs de la semaine et du mois : le bloc « Tes objectifs » (en dernier).
etats.push(['accueil objectifs',OBJECTIFS_JS+";switchView('home');"+OBJECTIFS_VOIR_JS+";(document.querySelector('#acc2 .a2o')||document.querySelector('#obj-acc')).scrollIntoView()"]);
const total={};
for(const [nom,js] of etats){
  await ferme();
  try{await p.evaluate(js)}catch(e){console.log('!',nom,e.message.slice(0,80));continue}
  await p.waitForTimeout(700);
  await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,25))}scrollTo(0,0)});
  const r=await p.evaluate(()=>{
    const out={};
    const nomE=e=>(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).filter(c=>!/^(on|active|open|show)$/.test(c)).slice(0,2).join('.'):''));
    document.querySelectorAll('body *').forEach(e=>{
      if(/^(NAV|TABLE|TBODY|THEAD|TFOOT|TR|TD|TH|INPUT|SELECT|TEXTAREA|IMG|CANVAS|SVG|VIDEO|IFRAME|HR|PATH|G|RECT|LINE|TEXT|CIRCLE|OPTION|LABEL|I|B|EM|SPAN|STRONG|SMALL|U)$/i.test(e.tagName))return;
      if(e.closest('svg,.mapx-scene,#boot-overlay,#login-overlay,.jd-cf-pop,.jd-cal,.cpf-tip,[data-carre]'))return;   // data-carre : carré par choix (un graphique), comme pour le filet de v12.js
      const r=e.getBoundingClientRect(); if(r.width<70||r.height<26)return;
      if(r.width>=innerWidth-4)return;
      const s=getComputedStyle(e); if(s.display==='none'||s.visibility==='hidden'||+s.opacity<0.05)return;
      let el=e,vis=true;while(el&&el!==document.body){const c=getComputedStyle(el);if(c.display==='none'||c.visibility==='hidden'){vis=false;break}el=el.parentElement}
      if(!vis)return;
      const rad=Math.max(parseFloat(s.borderTopLeftRadius)||0,parseFloat(s.borderBottomRightRadius)||0);
      if(rad>=6)return;
      const bws=['Top','Right','Bottom','Left'].filter(k=>parseFloat(s['border'+k+'Width'])>0&&!/rgba\(.*, 0\)$/.test(s['border'+k+'Color']));
      const bg=(s.backgroundColor!=='rgba(0, 0, 0, 0)'&&!/, 0\)$/.test(s.backgroundColor))||s.backgroundImage!=='none';
      const ins=/inset/.test(s.boxShadow);
      if(!(bg||bws.length>=3||ins))return;
      // un enfant qui remplit un parent arrondi qui le découpe n'a pas de coin visible
      const pa=e.parentElement;if(pa){const ps=getComputedStyle(pa),pr=pa.getBoundingClientRect();if(parseFloat(ps.borderTopLeftRadius)>=6&&ps.overflow!=='visible')return}
      const k=nomE(e);(out[k]=out[k]||{n:0,w:Math.round(r.width),h:Math.round(r.height),rad:rad,bg:bg,b:bws.length}).n++;
    });
    // Les petits (pastilles, onglets, petits boutons) : coins < 4 px.
    document.querySelectorAll('body *').forEach(e=>{
      if(/^(TABLE|TBODY|THEAD|TFOOT|TR|TD|TH|INPUT|SELECT|TEXTAREA|IMG|CANVAS|SVG|VIDEO|IFRAME|HR|PATH|G|RECT|LINE|TEXT|CIRCLE|OPTION)$/i.test(e.tagName))return;
      if(e.closest('svg,.mapx-scene,#boot-overlay,#login-overlay,.jd-cf-pop,.jd-cal,.cpf-tip,.cpf-th,[data-carre],.v2-tick,.lk-pile'))return;
      const r=e.getBoundingClientRect(); if(!(r.width<70||r.height<26)||r.width<14||r.height<14||r.height>40)return;
      const s=getComputedStyle(e); if(s.display==='none'||s.visibility==='hidden'||+s.opacity<0.05)return;
      let el=e,vis=true;while(el&&el!==document.body){const c=getComputedStyle(el);if(c.display==='none'||c.visibility==='hidden'){vis=false;break}el=el.parentElement}
      if(!vis)return;
      const rad=Math.max(parseFloat(s.borderTopLeftRadius)||0,parseFloat(s.borderBottomRightRadius)||0);
      if(rad>=4)return;
      const bws=['Top','Right','Bottom','Left'].filter(k=>parseFloat(s['border'+k+'Width'])>0&&!/rgba\(.*, 0\)$/.test(s['border'+k+'Color']));
      const bg=(s.backgroundColor!=='rgba(0, 0, 0, 0)'&&!/, 0\)$/.test(s.backgroundColor))||(s.backgroundImage!=='none'&&s.backgroundClip!=='text'&&s.webkitBackgroundClip!=='text');
      if(!(bg||bws.length>=3||/inset/.test(s.boxShadow)))return;
      const pa=e.parentElement;if(pa){const ps=getComputedStyle(pa);if(parseFloat(ps.borderTopLeftRadius)>=6&&ps.overflow!=='visible')return}
      const k='petit '+nomE(e);(out[k]=out[k]||{n:0,w:Math.round(r.width),h:Math.round(r.height),rad:rad,bg:bg,b:bws.length}).n++;
    });
    return out;
  });
  for(const k in r){if(!total[k]){total[k]=Object.assign({etat:nom},r[k]);
    try{const l=p.locator(k.replace(/^petit /,'').replace(/^([a-z0-9]+)/,'$1').replace(/#([^.]+)/,'#$1')).first();
      if(await l.count()&&await l.isVisible()){await l.scrollIntoViewIfNeeded({timeout:1500});const bb=await l.boundingBox();
        if(bb)await p.screenshot({path:D+(W<700?'m_':'')+k.replace(/[^a-z0-9-]/gi,'_').slice(0,60)+'.png',clip:{x:Math.max(0,bb.x-8),y:Math.max(0,bb.y-8),width:Math.min(W-Math.max(0,bb.x-8),bb.width+16,700),height:Math.min(260,bb.height+16)},timeout:3000})}}catch(e){}
  } else total[k].n+=r[k].n}
}
const L=Object.entries(total).filter(([k])=>!/b30-name|home-hello|cpf-th/.test(k)).sort((a,b)=>b[1].n-a[1].n);

L.forEach(([k,v])=>console.log(String(v.n).padStart(4),k.slice(0,70).padEnd(70),v.w+'x'+v.h,'r'+v.rad,v.bg?'fond':'',v.b?'bord'+v.b:'','·',v.etat));
console.log(L.length?L.length+' bloc(s) à coins carrés':'aucune carte à coins carrés');
// Pas de carte derrière les cartes : un conteneur habillé (fond, cadre) dont les enfants
// cartes arrondies remplissent l'essentiel — sauf barres et sélecteurs à onglets (aussi la rangée collée des statistiques au
// téléphone, ses deux boutons : .st2-dk-r, .stm-dk-r).
const nids=new Set();
for(const v of vues){
  await ferme(); await p.evaluate(v=>{try{switchView(v)}catch(e){}},v); await p.waitForTimeout(700);
  (await p.evaluate(()=>{
    // (statistiques, refonte, étape 10) un cadre : un fond, ou une bordure sur trois côtés au moins — un filet seul en haut sépare
    // deux blocs (les parties « à plat » des statistiques au téléphone), il n'habille pas une carte
    const carte=e=>{const s=getComputedStyle(e);const bg=!/rgba\([^)]*,\s*0\)$|transparent/.test(s.backgroundColor)||s.backgroundImage!=='none';const b=['Top','Right','Bottom','Left'].filter(k=>parseFloat(s['border'+k+'Width'])>0&&!/, 0\)$/.test(s['border'+k+'Color'])).length>=3;return (bg||b)&&e.getBoundingClientRect().width>60};
    const out=[];
    document.querySelectorAll('.view.active *').forEach(e=>{
      if(!e.getClientRects().length||!carte(e)||e.closest('.st-bar,.hacc-bar,.cyc-tabs,.pf2-gam,.sf-post,.acc-seg,.cpf-tabs,.acc-target-bar,.per-bar,.mc-card,.sf-av,.cpf-range-t,.cpf-adm-sec,.sv-m,.cpx-tl-b,.cpx-ctr-b,.cpx-fm-r,.cpx-fr-l,.cpx-sty-r,.cpx-lec-j,.cpx-cw-bar,.cpt-pst-r,.st2-ja-r,.a2-ca-dd,.st2-dk-r,.stm-dk-r')||e.tagName==='SPAN')return;
      // Un puits creusé des statistiques (.st2-puits) n'est pas une carte : c'est le fond d'un graphique.
      const kids=[...e.children].filter(c=>c.getClientRects().length&&carte(c)&&!c.matches('.st2-puits')&&parseFloat(getComputedStyle(c).borderTopLeftRadius)>=6);
      const r=e.getBoundingClientRect(),a=kids.reduce((s,c)=>{const q=c.getBoundingClientRect();return s+q.width*q.height},0);
      if(kids.length&&a>0.5*r.width*r.height)out.push(e.tagName.toLowerCase()+'.'+[...e.classList].slice(0,3).join('.')+' ⟵ '+[...kids[0].classList].slice(0,2).join('.'));
    });return out})).forEach(x=>nids.add(x));
}
console.log(nids.size?'CARTES DANS DES CARTES :\n  '+[...nids].join('\n  '):'aucune carte derrière les cartes');
await fin();
