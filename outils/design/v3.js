
/* ═══ MINOTOR V2 — LE MOUVEMENT ET L'ERGONOMIE ═══
   Tout vit sous « html.v2 » : l'ancien design n'en voit rien. Les
   animations se coupent en « Animations reduites » (Reglages > Apparence)
   ou quand le systeme demande moins de mouvement. Aucune ne touche aux
   donnees : elles decorent ce que les fonctions de rendu ont pose. */
(function(){
  var R=document.documentElement;
  var sysCalme=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  var fin=!!(window.matchMedia&&matchMedia('(pointer:fine)').matches);
  function prefAnim(){try{return localStorage.getItem('jdAnim')}catch(e){return null}}
  function calme(){var p=prefAnim();return p==='off'||(p!=='on'&&sysCalme)}
  function majCalme(){R.classList.toggle('v2-calme',calme())}
  majCalme();
  function v2(){return R.classList.contains('v2')}
  // Un ecran plein (acces, ouverture, onboarding) est-il affiche ?
  function montre(id){var e=document.getElementById(id);if(!e)return false;var s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>0.05}
  function actif(){return v2()&&!R.classList.contains('v2-calme')}
  window.jdAnimations=function(on){
    try{localStorage.setItem('jdAnim',on?'on':'off')}catch(e){}
    majCalme(); majReglages();
  };

  /* ── La barre de progression d'or ── */
  var prog=document.createElement('div');prog.id='v2-prog';document.body.appendChild(prog);
  function progres(){if(!actif())return;prog.classList.remove('go');void prog.offsetWidth;prog.classList.add('go')}

  /* ── L'entree d'une vue : la page, puis ses cartes en cascade ── */
  var CARTES='.home-hero,.kpi,.hacc,.hobj-c,.hfil,.account-card,.acc-grp-h,.metric-card,.st-c,.chart-card,.mapx-b,.m3-entree,.ledger,.cal-wrap,'
    +'.fc-hero,.acc-page-bar,.target-config,.rd-card,.rm-hero,.cal-sum,.mr-wrap,.acc-bar,.phase-row,.per-bar';
  var NUMS='.metric-value,.fc-h-bal,.acc-balance,.mapx-b-n b';
  function compte(el,delai){
    var fin_=el.textContent;
    if(!/^\s*[-+−]?\s*[$€]?\s*\d[\d.,  ]*\s*[%$€]?\s*(K|Ko)?\s*$/.test(fin_))return;
    var m=fin_.match(/-?[\d ,.]*\d/);if(!m)return;
    var brut=m[0],cible=parseFloat(brut.replace(/[  ]/g,'').replace(/,/g,''));
    if(!isFinite(cible)||Math.abs(cible)<2)return;
    var dec=(brut.split('.')[1]||'').length,sep=/,/.test(brut),D=1000,t0=0,ecrit=null;
    function pas(t){
      if(!t0)t0=t;
      // Un rendu a reecrit le chiffre entre deux trames : on s'efface.
      if(ecrit!==null&&el.textContent!==ecrit)return;
      var k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,4),v=cible*e;
      var s=Math.abs(v).toFixed(dec);
      if(sep)s=s.replace(/\B(?=(\d{3})+(?!\d))/g,',');
      ecrit=k<1?fin_.replace(brut,(v<0?'-':'')+s):fin_;
      el.textContent=ecrit;
      if(k<1)requestAnimationFrame(pas);
    }
    setTimeout(function(){requestAnimationFrame(pas)},delai||0);
  }
  function decore(el,i){
    // La courbe d'un compte se dessine, son aire monte, ses points se posent.
    el.querySelectorAll('.acc-chart-svg').forEach(function(sv){
      sv.querySelectorAll('path,polyline').forEach(function(p){
        var f=(p.getAttribute('fill')||'').toLowerCase(),da=p.getAttribute('stroke-dasharray');
        if(da)return;
        if(p.getAttribute('stroke')&&(f==='none'||f==='')){
          var L=0;try{L=p.getTotalLength()}catch(_){}
          if(L>0&&L<20000){p.style.setProperty('--len',L.toFixed(1));p.style.setProperty('--i',i);p.classList.add('v2-trace')}
        }else if(f&&f!=='none'){p.style.setProperty('--i',i);p.classList.add('v2-aire')}
      });
      sv.querySelectorAll('circle').forEach(function(c){c.style.setProperty('--i',i);c.classList.add('v2-point')});
    });
    el.querySelectorAll('.acc-target-fill,.acc-daily-fill,.hobj-bar i,.hacc-bar-fill').forEach(function(b){b.style.setProperty('--i',i);b.classList.add('v2-remplit')});
    el.querySelectorAll('.progress-dots').forEach(function(d){
      d.style.setProperty('--i',i);d.classList.add('v2-dots');
      d.querySelectorAll('.dot').forEach(function(x,k){x.style.setProperty('--d',k)});
    });
    var n=[];if(el.matches(NUMS))n.push(el);el.querySelectorAll(NUMS).forEach(function(x){n.push(x)});
    n.forEach(function(x){compte(x,i*38+150)});
  }
  function cascade(vue){
    if(!vue||!actif())return;
    var H=window.innerHeight,liste=[];
    vue.querySelectorAll(CARTES).forEach(function(el){
      if(!el.offsetParent)return;
      var p=el.parentElement&&el.parentElement.closest(CARTES);
      if(p&&vue.contains(p))return;                 // la carte parente anime deja
      var r=el.getBoundingClientRect();
      if(r.bottom<0||r.top>H+40)return;             // hors ecran : la revelation d'origine s'en charge
      liste.push({el:el,t:Math.round(r.top/8),l:r.left});
    });
    liste.sort(function(a,b){return a.t-b.t||a.l-b.l});
    liste.forEach(function(x,i){
      var el=x.el,k=Math.min(i,16);
      el.style.setProperty('--i',k);
      el.classList.remove('v2-st');void el.offsetWidth;el.classList.add('v2-st');
      var fini=function(ev){if(ev&&ev.target!==el)return;el.classList.remove('v2-st');el.removeEventListener('animationend',fini)};
      el.addEventListener('animationend',fini);setTimeout(fini,2200);
      decore(el,k);
    });
  }
  function entree(vue){
    if(!vue||!actif())return;
    vue.classList.remove('v2-entre');void vue.offsetWidth;vue.classList.add('v2-entre');
    clearTimeout(vue._v2t);vue._v2t=setTimeout(function(){vue.classList.remove('v2-entre')},1400);
    requestAnimationFrame(function(){requestAnimationFrame(function(){cascade(vue)})});
  }

  /* ── La barre laterale : l'indicateur qui glisse ── */
  var side=document.getElementById('sidebar'),ind=null;
  if(side){ind=document.createElement('div');ind.className='v2-nav-ind';side.insertBefore(ind,side.firstChild)}
  function placeInd(){
    if(!ind)return;
    var a=side.querySelector('.nav-item.active');
    // Sur la fiche d'un compte, le repere reste sur sa phase : on sait d'ou l'on vient.
    if(!a&&typeof currentView!=='undefined'&&currentView==='account'&&typeof currentPhase!=='undefined')a=side.querySelector('.nav-item[data-phase="'+(typeof phaseVue==='function'?phaseVue():currentPhase)+'"]');
    if(!a||!v2()||!a.offsetParent){ind.style.opacity=0;side.classList.remove('v2-ind');return}
    side.classList.add('v2-ind');
    // La premiere pose se fait sans glisser : le repere apparait a sa place.
    var premiere=ind.style.opacity!=='1';
    if(premiere)ind.style.transition='none';
    ind.style.height=a.offsetHeight+'px';
    ind.style.transform='translate3d(0,'+a.offsetTop+'px,0)';
    ind.style.opacity=1;
    if(premiere){void ind.offsetWidth;ind.style.transition=''}
  }
  // Un raccourci discret vers l'aide des raccourcis, en bas de la barre.
  if(side){
    var na=document.createElement('div');na.className='v2-nav-aide';
    na.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6.5 10h1M10.5 10h1M14.5 10h1M8 14h8"/></svg>Raccourcis clavier<kbd>?</kbd>';
    na.onclick=function(){aide(true)};
    var pied=side.querySelector('.nav-foot');side.insertBefore(na,pied||null);
  }

  /* ── Le fil d'Ariane de la barre haute ── */
  var brand=document.querySelector('.hud-brand'),crumb=null;
  if(brand){crumb=document.createElement('div');crumb.className='v2-crumb';crumb.innerHTML='<i></i><b></b>';brand.parentNode.insertBefore(crumb,brand.nextSibling)}
  var NOMS={account:'Fiche compte',lien:'Comptes linkés',riskday:'Journée',admin:'Admin'};
  function nomVue(){
    var a=side&&side.querySelector('.nav-item.active');
    if(a&&typeof currentView!=='undefined'&&currentView==='account')a=null;
    if(a){var t='';a.childNodes.forEach(function(n){if(n.nodeType===3)t+=n.nodeValue});t=t.trim();if(t)return t}
    var v=(typeof currentView!=='undefined')?currentView:'';
    if(v==='account'){var p=document.getElementById('acc-page-title');if(p&&p.textContent.trim()&&p.textContent.trim()!=='—')return p.textContent.trim();return 'Fiche compte'}
    return NOMS[v]||'';
  }
  function majCrumb(){
    if(!crumb)return;
    var b=crumb.querySelector('b'),n=nomVue();
    if(b.textContent!==n){b.textContent=n;b.classList.remove('v2-change');void b.offsetWidth;if(actif())b.classList.add('v2-change')}
    crumb.style.visibility=n?'visible':'hidden';
  }

  /* ── Apres chaque changement de vue ── */
  function apresVue(){
    progres();placeInd();majCrumb();
    entree(document.querySelector('.view.active'));
  }
  // Une section qui allume son entrée du menu sans changer de vue (Ma stratégie, equation.js) : le repère et le fil d'Ariane suivent.
  window.jdNavMaj=function(){try{placeInd();majCrumb()}catch(e){console.error('v2:',e)}};
  var sw=window.switchView;
  if(typeof sw==='function'){
    window.switchView=function(){var r=sw.apply(this,arguments);try{apresVue()}catch(e){console.error('v2:',e)}return r};
  }
  // Le premier ecran se montre quand l'acces et l'ouverture s'effacent.
  (function(){
    var vu=false;
    function guette(){
      if(vu)return;
      if(!montre('login-overlay')&&!montre('boot-overlay')){vu=true;apresVue();return}
      setTimeout(guette,250);
    }
    setTimeout(guette,300);
  })();
  window.addEventListener('resize',function(){placeInd()},{passive:true});
  // Les polices chargees ou un badge qui change deplacent les entrees : le repere suit.
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){placeInd()});
  if(side&&'ResizeObserver' in window)new ResizeObserver(function(){placeInd()}).observe(side);

  /* ── La barre haute s'epaissit quand la page defile ── */
  var tDef=0;
  window.addEventListener('scroll',function(){
    if(tDef)return;tDef=requestAnimationFrame(function(){tDef=0;R.classList.toggle('v2-defile',window.scrollY>6)});
  },{passive:true});

  /* ── Projecteur et inclinaison des cartes ── */
  var SPOT='.kpi,.hacc,.hobj-c,.metric-card,.st-c,.account-card,.mapx-b,.chart-card,.target-config,.orec,.onb2-path,.home-hero,.cpf-gcard';
  var TILT='.account-card,.hacc,.hobj-c,.kpi';
  var sous=null,px=0,py=0,rafP=0,cand=null;
  function lache(){if(sous){sous.classList.remove('v2-tilt');sous.style.removeProperty('--rx');sous.style.removeProperty('--ry')}sous=null}
  function vise(){
    rafP=0;var el=cand;
    if(el!==sous)lache();
    if(!el||!actif())return;
    sous=el;
    var r=el.getBoundingClientRect(),x=(px-r.left)/r.width,y=(py-r.top)/r.height;
    el.style.setProperty('--mx',(x*100).toFixed(1)+'%');el.style.setProperty('--my',(y*100).toFixed(1)+'%');
    if(el.matches(TILT)&&!el.querySelector(':focus')&&!el.closest('.lk-vol')){
      var a=el.classList.contains('account-card')?2.6:1.6;
      el.style.setProperty('--ry',((x-.5)*a*2).toFixed(2)+'deg');
      el.style.setProperty('--rx',((.5-y)*a*1.4).toFixed(2)+'deg');
      el.classList.add('v2-tilt');
    }
  }
  if(fin){
    document.addEventListener('pointermove',function(e){
      if(!v2())return;
      px=e.clientX;py=e.clientY;cand=e.target&&e.target.closest?e.target.closest(SPOT):null;
      if(!rafP)rafP=requestAnimationFrame(vise);
    },{passive:true});
    document.addEventListener('pointerleave',function(){cand=null;lache()});
    document.addEventListener('pointerdown',function(){if(sous&&sous.classList.contains('v2-tilt')){sous.style.setProperty('--rx','0deg');sous.style.setProperty('--ry','0deg')}},{passive:true});
  }

  /* ── L'enregistrement se voit ── */
  var hs=document.querySelector('.hud-status'),pastille=null,interagi=false,tOk=0;
  if(hs){pastille=document.createElement('div');pastille.className='v2-save';pastille.innerHTML='<i></i><span></span>';hs.insertBefore(pastille,hs.firstChild)}
  ['pointerdown','keydown'].forEach(function(ev){window.addEventListener(ev,function(){interagi=true},{capture:true,passive:true})});
  function etat(s){
    if(!pastille||!interagi||!v2())return;
    pastille.className='v2-save on '+s;
    pastille.querySelector('span').textContent=s==='save'?'Enregistrement…':s==='ok'?'Enregistré':'Échec de l\'enregistrement';
    clearTimeout(tOk);
    if(s!=='save')tOk=setTimeout(function(){pastille.classList.remove('on')},s==='ok'?1600:5000);
  }
  function enveloppe(){
    var o=window.saveUserData;
    if(typeof o!=='function'||o._v2)return;
    var w=function(){
      // jdSauverMuet : une écriture de suivi (notifications vues…) ne s'annonce pas.
      if(window.jdSauverMuet)return o.apply(this,arguments);
      etat('save');var r;
      try{r=o.apply(this,arguments)}catch(e){etat('err');throw e}
      Promise.resolve(r).then(function(){etat('ok')},function(){etat('err')});
      return r;
    };
    w._v2=true;window.saveUserData=w;
  }
  enveloppe();
  window.jdV2Enveloppe=enveloppe;
  // L'écriture elle-même a échoué (Firestore l'a refusée) : la pastille le dit.
  document.addEventListener('jd-ecriture-echec',function(){etat('err')});

  /* ── Raccourcis clavier : G puis une lettre, ? pour l'aide ── */
  var ALLER=[
    ['h','Tableau de bord','accueil',function(){switchView('home')}],
    ['c','Challenges','cible',function(){openPhase('challenge')}],
    ['f','Financés','carte',function(){openPhase('funded')}],
    ['r','Discipline','bouclier',function(){switchView('risk')}],
    ['k','Calendrier','calendrier',function(){switchView('calendar')}],
    ['o','Objectifs','drapeau',function(){switchView('goals')}],
    ['e','Empire','couronne',function(){switchView('empire')}],
    ['s','Statistiques','stats',function(){switchView('stats')}],
    ['m','Cycles','firme',function(){switchView('sim')}],
    ['t','Mode Trading','ecran',function(){if(typeof mtOuvrir==='function')mtOuvrir()}],
    ['a','Comptabilité','compta',function(){switchView('compta-global')}],
    ['n','Comptabilité, mois par mois','mois',function(){switchView('compta-mensuel')}],
    ['v','Coffre-fort','coffre',function(){switchView('payout')}],
    ['l','Learning','livre',function(){switchView('learning')}],
    ['d','Learning · Dictionnaire','livre',function(){switchView('dico')}],
    ['u','Communauté','commu',function(){switchView('commu')}],
    ['p','Minotor Pass','commu',function(){if(typeof psOuvrir==='function')psOuvrir('saison');else switchView('commu')}]
  ];
  // Les mêmes icônes au trait que la palette (⌘K).
  var ICA={
    accueil:'<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2"/>',
    carte:'<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18M15.5 15h2.5"/>',
    bouclier:'<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
    calendrier:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    mois:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/>',
    drapeau:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    compta:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    coffre:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="12" cy="12" r="3.2"/><path d="M12 8.8V7.5M12 16.5v-1.3M8.8 12H7.5M16.5 12h-1.3"/>',
    stats:'<path d="M4 20h16"/><rect x="6" y="11" width="3" height="7" rx="1"/><rect x="11" y="6" width="3" height="12" rx="1"/><rect x="16" y="13.5" width="3" height="4.5" rx="1"/>',
    firme:'<path d="M4 20h16M6 20V9l6-4 6 4v11"/><path d="M10 20v-5h4v5"/>',
    commu:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c.5-3.5 3-5.5 6-5.5s5.5 2 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.5c2.4.2 4 1.9 4.5 4.5"/>',
    globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>',
    ecran:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 2 2 4-4"/>',
    couronne:'<path d="M4 18h16l-1.5-10-4.5 4-2-6-2 6-4.5-4z"/><path d="M5 21h14"/>',
    loupe:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    menu:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/>',
    aide:'<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4M12 16.8h.01"/>',
    fermer:'<circle cx="12" cy="12" r="8.5"/><path d="M9 9l6 6M15 9l-6 6"/>',
    livre:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
    clavier:'<rect x="2.5" y="6" width="19" height="12" rx="3"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M6.5 13.8h.01M17.5 13.8h.01M9.5 13.8h5"/>',
    boussole:'<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'
  };
  // Le style Apple : les mêmes icônes, façon SF Symbols (outils/apple/symboles.js), quand le jeu est chargé.
  var ICA_SF={accueil:'square_grid_2x2',cible:'scope',carte:'creditcard',bouclier:'checkmark_shield',calendrier:'calendar',mois:'calendar_today',
    drapeau:'flag',compta:'money_dollar_circle',coffre:'lock_shield',stats:'chart_bar',firme:'cart',commu:'person_2',globe:'globe',ecran:'desktopcomputer',
    couronne:'building_columns',loupe:'search',menu:'sidebar_left',aide:'question_circle',fermer:'xmark_circle',livre:'book',clavier:'keyboard',boussole:'map'};
  function ica(k){if(typeof jdSF==='function'&&ICA_SF[k]&&JD_SF[ICA_SF[k]])return jdSF(ICA_SF[k]);return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(ICA[k]||'')+'</svg>'}
  var boite=document.createElement('div');boite.className='v2-aide';boite.setAttribute('data-casse','non');
  var mac=/Mac|iPhone|iPad/.test(navigator.platform||'');
  var mod=mac?'⌘':'Ctrl';
  function ligne(ic,txt,touches){return '<div class="v2-aide-r"><i class="v2-aide-ic">'+ica(ic)+'</i><b>'+txt+'</b><span>'+touches+'</span></div>'}
  boite.innerHTML='<div class="v2-aide-box" role="dialog" aria-label="Raccourcis clavier">'
    +'<div class="v2-aide-h"><i class="v2-aide-ic or">'+ica('clavier')+'</i><div><b>Raccourcis clavier</b><small>Va partout sans quitter le clavier.</small></div>'
      +'<button type="button" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div>'
    +'<div class="v2-aide-g"><h5>Actions</h5><div class="v2-aide-l">'
    +ligne('loupe','Tout chercher, aller partout','<kbd>'+mod+'</kbd><kbd>K</kbd>')
    +ligne('menu','Masquer ou afficher le menu','<kbd>'+mod+'</kbd><kbd>B</kbd>')
    +ligne('aide','Cette aide','<kbd>?</kbd>')
    +ligne('fermer','Fermer une fenêtre','<kbd>Échap</kbd>')
    +'</div></div>'
    // La visite guidée de l'app (outils/tutoriel/), relancée d'ici.
    +'<button type="button" class="v2-aide-visite"><i class="v2-aide-ic">'+ica('boussole')+'</i><span><b>Revoir la visite guidée</b><small>Le tour de Minotor en deux minutes, rubrique par rubrique.</small></span><em aria-hidden="true">→</em></button>'
    +'<div class="v2-aide-g"><h5>Aller à <em>appuie sur <kbd>G</kbd> puis la lettre</em></h5><div class="v2-aide-grille">'
    +ALLER.map(function(a){return '<button type="button" class="v2-aide-t" data-k="'+a[0]+'"><i class="v2-aide-ic">'+ica(a[2])+'</i><b>'+a[1]+'</b><kbd>'+a[0].toUpperCase()+'</kbd></button>'}).join('')
    +'</div></div><div class="v2-aide-f">Les raccourcis ne se déclenchent pas pendant la saisie dans un champ.</div></div>';
  document.body.appendChild(boite);
  boite.addEventListener('click',function(e){
    if(e.target===boite||e.target.closest('.v2-aide-h button')){aide(false);return}
    if(e.target.closest('.v2-aide-visite')){aide(false);if(typeof tuOuvrir==='function')setTimeout(function(){tuOuvrir()},60);return}
    // Une destination se clique aussi.
    var t=e.target.closest('.v2-aide-t');if(!t)return;
    var a=ALLER.filter(function(x){return x[0]===t.dataset.k})[0];
    aide(false);if(a)(window.jdTransition||function(f){f()})(a[3]);
  });
  function aide(on){boite.classList.toggle('on',!!on)}
  var puce=document.createElement('div');puce.className='v2-g';puce.innerHTML='<kbd>G</kbd><span>Aller à… H, C, F, R, K, O, E, S, M, A, N, V, D, U</span>';
  document.body.appendChild(puce);
  var arme=0;
  function desarme(){arme=0;puce.classList.remove('on')}
  function bloque(){
    if(['login-overlay','boot-overlay','ob','tu'].some(montre))return true;
    return !!document.querySelector('.modal-overlay.active,.settings-overlay.active,.jdk.on');
  }
  document.addEventListener('keydown',function(e){
    if(!v2())return;
    if(e.key==='Escape'&&boite.classList.contains('on')){aide(false);e.stopPropagation();return}
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
    if(e.key==='?'){if(!bloque()||boite.classList.contains('on')){aide(!boite.classList.contains('on'));e.preventDefault()}return}
    if(bloque()||boite.classList.contains('on'))return;
    var k=(e.key||'').toLowerCase();
    if(arme&&Date.now()-arme<1500){
      var a=ALLER.filter(function(x){return x[0]===k})[0];
      desarme();
      if(a){e.preventDefault();(window.jdTransition||function(f){f()})(a[3])}
      return;
    }
    if(k==='g'&&!e.shiftKey){arme=Date.now();puce.classList.add('on');setTimeout(function(){if(arme&&Date.now()-arme>=1450)desarme()},1500)}
  },true);

  /* ── Reglages > Apparence : les animations ── */
  function majReglages(){
    var sec=document.getElementById('jd-design');if(!sec)return;
    var seg=document.getElementById('jd-anim');
    if(!seg){
      var l=document.createElement('div');l.style.cssText='font-size:11px;color:var(--muted);margin:14px 0 8px';
      l.textContent='Animations et transitions';
      seg=document.createElement('div');seg.className='jd-design-seg';seg.id='jd-anim';
      seg.innerHTML='<button class="jd-design-b" data-a="on" onclick="jdAnimations(true)">Pleines</button><button class="jd-design-b" data-a="off" onclick="jdAnimations(false)">Réduites</button>';
      sec.appendChild(l);sec.appendChild(seg);
    }
    var on=!calme();
    seg.querySelectorAll('.jd-design-b').forEach(function(b){b.classList.toggle('on',(b.dataset.a==='on')===on)});
  }
  majReglages();

  /* ── Au changement de design, tout se recale ── */
  var maj=window.jdV2Maj;
  if(typeof maj==='function'){
    window.jdV2Maj=function(){maj.apply(this,arguments);placeInd();majCrumb();majReglages();if(!v2()){lache();aide(false);desarme()}};
  }
  placeInd();majCrumb();
  window.jdV2Entree=function(){apresVue()};
})();
