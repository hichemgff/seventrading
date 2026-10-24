// Injecté par testeurs-salle.mjs dans la page de chaque testeur : ce que voit le testeur (l'écran, ses éléments
// numérotés, le texte visible), le défilement, le retour à l'accueil d'une tâche, et les liens vers d'autres sites
// arrêtés (la salle de test ne quitte jamais Minotor).
(()=>{
  if(window.__tst)return;
  const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[«»"'’]/g,'').replace(/\s+/g,' ').trim();
  const VIS=e=>{if(!e||!e.isConnected)return false;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<0.05)return false;
    const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth};
  // Les écrans qui passent par-dessus les vues, du plus haut au plus bas : [sélecteur, écran, section, nom].
  const ECRANS=[
    ['#mt-cine','trading-compte-a-rebours','trading','Mode Trading › compte à rebours d’une annonce'],
    ['#mt-flash','trading-titre-urgent','trading','Mode Trading › titre urgent en grand'],
    ['#mt-pause','trading-pause','trading','Mode Trading › pause'],
    ['#mt-nx','trading-explication','trading','Mode Trading › explication d’une news'],
    ['#mt-bib','trading-bibliotheque','trading','Mode Trading › bibliothèque'],
    ['#mt','trading','trading','Mode Trading'],
    ['#eq-cfg','equation-strategie','equation','Équation du risque › Ta stratégie'],
    ['#eq','equation','equation','Équation du risque'],
    ['#md','monde','empire','Empire en 3D'],
    ['#vc-ov','certificat','coffre','Certificat'],
    ['#cpb','bilan','compta','Bilan pour le comptable'],
    ['.cpa-ov','centre-ajout','compta','Centre d’ajout (dépenses et payouts)'],
    ['#dsc-cfg','discipline-configurer','discipline','Discipline › Configurer'],
    ['#obj-cfg','objectifs-configurer','objectifs','Objectifs › Configurer'],
    ['#tv-imp-overlay','import-releve','fiche','Import d’un relevé de trades'],
    ['#jour-overlay','saisie-seance','fiche','Saisir une séance'],
    ['#val-overlay','validation','fiche','Validation d’un challenge'],
    ['#chart-modal-overlay','courbe-agrandie','fiche','Courbe agrandie'],
    ['#lk-overlay','lier-comptes','challenges','Lier des comptes'],
    ['#size-picker-overlay','ajout','ajout','Ajouter un compte'],
    ['#sf-prof','communaute-modifier-profil','communaute','Communauté › modifier mon profil'],
    ['#sf-story','communaute-story','communaute','Communauté › story'],
    ['#settings-overlay','profil','profil','Mon profil'],
    ['#cf-overlay','fenetre',null,'Fenêtre'],
    ['#outil-overlay','outil',null,'Outil'],
    ['#ob','onboarding','onboarding','Configuration du compte'],
    ['.jdk','palette','palette','Recherche (⌘K)'],
    ['.v2-aide','aide','aide','Aide des raccourcis'],
  ];
  // Ce qui s'ouvre par-dessus sans changer d'écran : [sélecteur, nom].
  const POPUPS=[['.jda-ov','Message de l’app'],['#kal-p','Panneau du jour'],['#cpf-portail > *','Fiche d’une offre'],['.cpt-menu','Menu ⋯ d’un compte'],
    ['.jd-cf-pop','Liste de choix'],['.jd-cal','Choix d’une date'],['#hud-notif-pop','Notifications'],['#hud-moi-pop','Menu du compte'],
    ['.cpf-pop','Menu'],['.st2-pop','Choix d’un mois'],['.cm-menu','Menu'],['.tu-bulle','Visite guidée'],['.sidebar.open','Menu ouvert']];
  const VUES={home:['accueil','Tableau de bord'],risk:['discipline','Discipline'],riskday:['discipline','Discipline'],stats:['stats','Statistiques'],
    calendar:['calendrier','Calendrier'],goals:['objectifs','Objectifs'],empire:['empire','Empire'],'compta-global':['compta','Comptabilité'],
    'compta-mensuel':['mois','Mois par mois'],payout:['coffre','Coffre-fort'],comparateur:['comparateur','Comparateur'],sim:['cycles','Cycles'],
    dico:['dico','Learning'],learning:['dico','Learning'],commu:['communaute','Communauté'],account:['fiche','Fiche d’un compte'],lien:['groupe','Page d’un groupe linké'],
    macro:['macro','Macroéconomie'],admin:['admin','Admin']};
  const NOMS_SECTIONS={accueil:'Tableau de bord',challenges:'Challenges',finances:'Financés',live:'Live',fiche:'Fiche d’un compte',ajout:'Ajouter un compte',
    equation:'Équation du risque',trading:'Mode Trading',discipline:'Discipline',stats:'Statistiques',calendrier:'Calendrier',objectifs:'Objectifs',
    empire:'Empire',compta:'Comptabilité',mois:'Mois par mois',coffre:'Coffre-fort',comparateur:'Comparateur',cycles:'Cycles',dico:'Learning',
    communaute:'Communauté',groupe:'Page d’un groupe linké',profil:'Mon profil',palette:'Recherche (⌘K)',aide:'Aide des raccourcis',
    onboarding:'Configuration du compte',macro:'Macroéconomie',admin:'Admin'};
  // Une fenêtre que la liste ne connaît pas (une feuille, une boîte de dialogue) : ce qui couvre le milieu de l'écran,
  // dans un bloc fixe assez grand qui n'est ni le menu ni la barre du haut.
  function dialogue(){
    for(const [x,y] of [[innerWidth/2,innerHeight/2],[innerWidth/2,innerHeight*0.35],[innerWidth/2,innerHeight*0.7]]){
      const h=document.elementFromPoint(x,y);if(!h)continue;
      for(let a=h;a&&a!==document.body&&a!==document.documentElement;a=a.parentElement){
        if(getComputedStyle(a).position!=='fixed')continue;
        if(a.closest('#sidebar,.hud-bar,.v2-tick,#boot-overlay,#login-overlay')||/^view-/.test(a.id))break;
        const r=a.getBoundingClientRect();if(r.width*r.height<innerWidth*innerHeight*0.12)break;
        return a}}
    return null}
  function titre(a){const d=a.querySelector('[role=dialog][aria-label]')||a;const l=d.getAttribute('aria-label');if(l)return l;
    const h=[...a.querySelectorAll('h1,h2,h3,h4,[role=heading]')].find(VIS);if(h)return txt(h).slice(0,50);
    return (txt(a).split(/\s{2,}|\n/)[0]||'').slice(0,40)}
  function ecran(){
    for(const [sel,ec,sec,nom] of ECRANS){const e=[...document.querySelectorAll(sel)].find(VIS);if(e)return {root:e,ecran:ec,section:sec,nom,overlay:true}}
    const dlg=dialogue();
    if(dlg){const B=vueCourante();const t=titre(dlg);return {root:dlg,ecran:B.section+'-fenetre',section:B.section,nom:B.nom+' › fenêtre « '+t+' »',detail:B.detail,overlay:true}}
    return vueCourante()}
  function vueCourante(){
    const v=typeof currentView!=='undefined'?currentView:'home';
    if(v==='dashboard'){const ph=typeof phaseVue==='function'?phaseVue():'challenge';
      const m={challenge:['challenges','Mes comptes › Challenges'],funded:['finances','Mes comptes › Financés'],live:['live','Mes comptes › Live']}[ph]||['challenges','Mes comptes'];
      return {root:document.getElementById('view-dashboard'),ecran:m[0],section:m[0],nom:m[1]}}
    const m=VUES[v]||[v,v];let detail='';
    if(v==='account'){const t=document.getElementById('acc-page-title');detail=t?t.textContent.trim():''}
    if(v==='commu'){const c=document.getElementById('cm');detail=c&&c.dataset.onglet?{fil:'Fil',classement:'Classement',comparer:'Comparer les séances',profil:'Mon profil',moi:'Mon profil'}[c.dataset.onglet]||c.dataset.onglet:''}
    return {root:document.getElementById('view-'+v)||document.body,ecran:m[0]+(v==='commu'&&detail?'-'+norm(detail).replace(/ /g,'-'):''),section:m[0],nom:m[1],detail}}
  function defileur(E){
    if(E.overlay){let best=null,ba=0;[E.root,...E.root.querySelectorAll('*')].forEach(e=>{if(e.scrollHeight>e.clientHeight+30){const s=getComputedStyle(e);
      if(/(auto|scroll)/.test(s.overflowY)&&VIS(e)){const r=e.getBoundingClientRect();const a=Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))*Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0));if(a>ba){ba=a;best=e}}}});
      if(best&&ba>innerWidth*innerHeight*0.15)return best}
    return document.scrollingElement}
  const SEL='a[href],button,[role=button],[role=tab],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox],[role=option],[role=switch],[role=checkbox],[role=radio],[role=slider],[role=link],[role=combobox],[role=spinbutton],input:not([type=hidden]),textarea,select,summary,[onclick],[contenteditable="true"],[contenteditable=""],[tabindex]:not([tabindex="-1"])';
  const txt=e=>(e.innerText||e.textContent||'').replace(/\s+/g,' ').trim();
  function libelle(e){
    let l=e.getAttribute('aria-label')||'';const tip=e.getAttribute('data-tip')||'';
    const t=e.tagName;
    if(t==='INPUT'||t==='TEXTAREA'){const lb=e.id&&document.querySelector('label[for="'+CSS.escape(e.id)+'"]');l=l||(lb&&txt(lb))||e.getAttribute('placeholder')||tip||e.name||''}
    else if(t==='SELECT'){l=l||tip||''}
    else{const x=txt(e);l=l||(x.length<=70?x:'')||tip||x}
    if(!l){const im=e.querySelector&&e.querySelector('img[alt]');if(im)l=im.alt}
    if(!l&&tip)l=tip;
    l=l.replace(/\s+/g,' ').trim();
    return l.length>80?l.slice(0,78)+'…':l}
  function role(e){const r=e.getAttribute('role'),t=e.tagName;
    if(t==='A')return 'lien';if(t==='SELECT')return 'liste';if(t==='TEXTAREA')return 'champ texte';
    if(t==='INPUT'){const y=e.type;return {checkbox:'case',radio:'choix',range:'curseur',file:'fichier',date:'champ date',time:'champ heure',month:'champ mois',number:'champ nombre',search:'recherche'}[y]||'champ'}
    return {tab:'onglet',switch:'interrupteur',checkbox:'case',radio:'choix',slider:'curseur',menuitem:'menu',menuitemradio:'menu',option:'option',link:'lien',combobox:'liste',spinbutton:'champ nombre'}[r]||(e.isContentEditable?'champ texte':'bouton')}
  function etat(e){const a=[];const at=k=>e.getAttribute(k);
    if(at('aria-selected')==='true'||at('aria-pressed')==='true'||at('aria-current')&&at('aria-current')!=='false'||(/\b(on|active|choisi|sel|selected)\b/.test(typeof e.className==='string'?e.className:'')&&!/^(INPUT|TEXTAREA)$/.test(e.tagName)&&txt(e).length<=30))a.push('choisi');
    if(at('aria-checked')==='true'||e.checked)a.push('coché');if(at('aria-checked')==='mixed')a.push('à moitié coché');
    if(at('aria-expanded')==='true')a.push('ouvert');else if(at('aria-expanded')==='false')a.push('fermé');
    if(e.disabled||at('aria-disabled')==='true')a.push('éteint');
    let v='';if(e.tagName==='SELECT'){const o=e.options[e.selectedIndex];v=o?o.text:''}else if(/^(INPUT|TEXTAREA)$/.test(e.tagName)&&!/^(checkbox|radio|file)$/.test(e.type))v=e.value;
    return (a.length?'('+a.join(', ')+')':'')+(v!==''?(a.length?' ':'')+'= « '+String(v).slice(0,40)+' »':'')}
  function atteint(e,r){const pts=[[r.left+r.width/2,r.top+r.height/2],[r.left+Math.min(6,r.width/3),r.top+r.height/2],[r.right-Math.min(6,r.width/3),r.top+r.height/2],[r.left+r.width/2,r.top+Math.min(5,r.height/3)]];
    for(const [x0,y0] of pts){const x=Math.min(Math.max(x0,1),innerWidth-2),y=Math.min(Math.max(y0,1),innerHeight-2);const h=document.elementFromPoint(x,y);if(h&&(h===e||e.contains(h)))return true}
    return false}
  function zone(e,E){if(e.closest('#sidebar'))return 'Menu';if(e.closest('.hud-bar'))return 'Barre du haut';if(e.closest('.v2-tick'))return 'Bande défilante';
    for(const [s,nom] of POPUPS){const p=e.closest(s);if(p)return 'Par-dessus ('+nom+')'}
    return E.overlay?'Fenêtre':'Page'}
  function elements(E){
    const vus=new Set();const L=[];
    const cands=new Set(document.querySelectorAll(SEL));
    // Ce qui se clique sans balise qui le dise (un écouteur posé en JS) : le curseur en main, pas hérité.
    document.querySelectorAll('body *').forEach(e=>{if(cands.has(e))return;const r=e.getBoundingClientRect();if(r.width<4||r.height<4||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)return;
      const s=getComputedStyle(e);if(s.cursor!=='pointer')return;const p=e.parentElement;if(p&&getComputedStyle(p).cursor==='pointer')return;cands.add(e)});
    cands.forEach(e=>{
      if(e.closest('[aria-hidden="true"],#boot-overlay,#login-overlay,.sidebar-scrim'))return;
      if(e.tagName==='INPUT'&&e.type==='hidden')return;
      const r=e.getBoundingClientRect();if(r.width<4||r.height<4||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)return;
      const s=getComputedStyle(e);
      // Au doigt, une liste de choix de la maison laisse passer le toucher (le document retrouve la liste sous le doigt) : elle compte quand même.
      const listeDoigt=e.tagName==='SELECT'&&s.pointerEvents==='none';
      if(s.visibility==='hidden'||s.display==='none'||(s.pointerEvents==='none'&&!listeDoigt))return;
      if(e.checkVisibility&&!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))return;
      if(!listeDoigt&&!atteint(e,r))return;
      L.push({e,r})});
    // Un élément dans un autre élément cliquable au même libellé ne compte qu'une fois (le plus large).
    const P=new Set(L.map(x=>x.e)), out=[];
    L.forEach(x=>{const l=libelle(x.e);x.l=l||'(icône sans nom)';
      for(let a=x.e.parentElement;a;a=a.parentElement){if(P.has(a)){const la=libelle(a);if(!l||la===l)return;break}}
      out.push(x)});
    out.sort((a,b)=>Math.abs(a.r.top-b.r.top)>8?a.r.top-b.r.top:a.r.left-b.r.left);
    return out}
  function texteVisible(racines){
    const items=[];const rg=document.createRange();
    racines.forEach(root=>{if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});let n;
      while((n=w.nextNode())){const p=n.parentElement;if(!p||p.closest('script,style,title,#sidebar,.hud-bar,.v2-tick,[aria-hidden="true"]'))continue;
        rg.selectNodeContents(n);const r=rg.getBoundingClientRect();if(r.width<1||r.height<1||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)continue;
        if(p.checkVisibility&&!p.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
        const h=document.elementFromPoint(Math.min(Math.max(r.left+r.width/2,1),innerWidth-2),Math.min(Math.max(r.top+r.height/2,1),innerHeight-2));
        if(h&&!(p===h||p.contains(h)||h.contains(p)))continue;
        items.push({y:Math.round(r.top),x:r.left,t:n.nodeValue.replace(/\s+/g,' ').trim()})}});
    items.sort((a,b)=>Math.abs(a.y-b.y)<7?a.x-b.x:a.y-b.y);
    const out=[];let cur=null;items.forEach(i=>{if(cur&&Math.abs(i.y-cur.y)<7)cur.t+=' '+i.t;else{cur={y:i.y,t:i.t};out.push(cur)}});
    let s=out.map(x=>x.t).join('\n');if(s.length>1500)s=s.slice(0,1500)+' …';return s}
  function hache(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return String(h)}
  const T={externe:''};
  T.observer=function(){
    document.querySelectorAll('[data-tst]').forEach(e=>e.removeAttribute('data-tst'));
    const E=ecran();const sc=defileur(E);
    const max=Math.max(0,sc.scrollHeight-sc.clientHeight), pct=max>0?Math.round(sc.scrollTop/max*100):100;
    const pops=POPUPS.map(([s,nom])=>{const e=[...document.querySelectorAll(s)].find(VIS);return e?{e,nom}:null}).filter(Boolean);
    const els=elements(E);
    const index={};const groupes=[];let coupes=0,nPage=0;
    els.forEach((x,i)=>{const n=i+1;x.e.setAttribute('data-tst',n);x.n=n;index[n]=x.l;x.z=zone(x.e,E)});
    const ordre=['Barre du haut','Menu','Bande défilante'];
    const parZone={};els.forEach(x=>{(parZone[x.z]=parZone[x.z]||[]).push(x)});
    Object.keys(parZone).sort((a,b)=>(ordre.indexOf(a)+1||9)-(ordre.indexOf(b)+1||9)).forEach(z=>{
      const compact=ordre.includes(z);
      const el=parZone[z].filter(x=>{if(compact)return true;nPage++;if(nPage>90){coupes++;return false}return true})
        .map(x=>({n:x.n,l:x.l,r:role(x.e),e:etat(x.e)}));
      if(el.length)groupes.push({zone:z,compact,el})});
    // Les bulles d'aide ouvertes (survol) : leur texte compte aussi.
    const bulles=[...document.querySelectorAll('[role=tooltip],[class*="tip"]')].filter(b=>VIS(b)&&!E.root.contains(b)&&getComputedStyle(b).position.match(/fixed|absolute/)&&txt(b).length>1&&txt(b).length<400);
    const texte=texteVisible([E.root].concat(pops.map(p=>p.e)))+(bulles.length?'\nBulle : '+bulles.map(txt).join(' | '):'');
    const ext=T.externe;T.externe='';
    const md=menuDefileur(),menuPlus=!!(md&&md.scrollTop+md.clientHeight<md.scrollHeight-4),menuHaut=!!(md&&md.scrollTop>4);
    return {ecran:E.ecran,section:E.section,nom:E.nom,detail:E.detail||'',nomSection:NOMS_SECTIONS[E.section]||E.nom,menuPlus,menuHaut,
      defil:{pct,max:Math.round(max)},popups:pops.map(p=>p.nom),texte,groupes,coupes,index,externe:ext,
      sig:hache(E.ecran+'|'+Math.round(sc.scrollTop)+'|'+(md?Math.round(md.scrollTop):'')+'|'+pops.map(p=>p.nom).join()+'|'+texte)};
  };
  T.parTexte=function(t){const q=norm(t);if(!q)return null;
    const L=[...document.querySelectorAll('[data-tst]')].map(e=>({n:+e.getAttribute('data-tst'),l:libelle(e)}));
    let b=L.find(x=>norm(x.l)===q);if(b)return b;
    const c=L.filter(x=>norm(x.l).includes(q)).sort((a,b)=>a.l.length-b.l.length);if(c.length)return c[0];
    const d=L.filter(x=>x.l&&q.includes(norm(x.l))&&norm(x.l).length>2).sort((a,b)=>b.l.length-a.l.length);return d[0]||null};
  // Le menu de gauche défile tout seul (« defiler menu » / « defiler menu haut »).
  const menuDefileur=()=>{const sb=document.getElementById('sidebar');if(!sb||!VIS(sb))return null;
    return [sb,...sb.querySelectorAll('*')].find(e=>e.scrollHeight>e.clientHeight+20&&/(auto|scroll)/.test(getComputedStyle(e).overflowY))||null};
  T.defiler=function(sens){
    if(/^menu/.test(sens)){const m=menuDefileur();if(m)m.scrollTop+=(/haut/.test(sens)?-1:1)*m.clientHeight*0.8;return}
    const sc=defileur(ecran());const el=sc===document.scrollingElement?null:sc;const h=(el?el.clientHeight:innerHeight)*0.8;
    const f=(y)=>{if(el)el.scrollTop=y;else window.scrollTo(0,y)};const cur=el?el.scrollTop:scrollY;
    if(/^h/.test(sens))f(cur-h);else if(/^d/.test(sens))f(0);else if(/^f/.test(sens))f(1e7);else f(cur+h)};
  T.accueil=function(){
    const essai=f=>{try{if(typeof window[f]==='function')window[f](true)}catch(_){}};
    try{if(document.getElementById('mt')&&typeof mtFermer==='function')mtFermer()}catch(_){}
    try{if(typeof fermerRituel==='function'&&document.getElementById('eq'))fermerRituel()}catch(_){}
    ['cpbFermer','cpaFermer','dscCfgFermer','objCfgFermer','kalFermer','closeSizePicker','mdFermer','vcFermer','closeSettings','outilFermer'].forEach(essai);
    try{closeModal()}catch(_){}
    document.querySelectorAll('.modal-overlay.active,.settings-overlay.active,[id$=overlay].active').forEach(m=>{if(!/login|boot/.test(m.id))m.classList.remove('active','on')});
    document.querySelectorAll('#cpb,#dsc-cfg,#obj-cfg,.cpa-ov,.jda-ov').forEach(e=>e.remove());
    try{const pt=document.getElementById('cpf-portail');if(pt)pt.innerHTML=''}catch(_){}
    try{closeSidebar()}catch(_){}
    switchView('home');window.scrollTo(0,0)};
  // Les liens vers d'autres sites ne partent pas : la salle de test le dit au testeur.
  document.addEventListener('click',ev=>{const a=ev.target&&ev.target.closest&&ev.target.closest('a[href]');if(!a)return;let u;try{u=new URL(a.href,location.href)}catch(_){return}
    if(u.origin!==location.origin&&u.protocol!=='blob:'){ev.preventDefault();T.externe=(u.host||u.protocol)+u.pathname.slice(0,40)}},true);
  const wo=window.open;window.open=function(u){try{const x=new URL(u,location.href);if(x.origin!==location.origin&&x.protocol!=='blob:'){T.externe=x.host+x.pathname.slice(0,40);return null}}catch(_){}
    return wo.apply(window,arguments)};
  window.__tst=T;
})();
