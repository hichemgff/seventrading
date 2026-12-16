/* ═══ MINOTOR — LA FICHE D'UN COMPTE, sous le pupitre (outils/comptes/detail.js) ═══
   Choix de l'utilisateur : du haut de la fiche il ne garde que le pupitre (« la seule chose que j'aime
   bien c'est le haut ») ; tout le reste est refait dans le même langage, « beaucoup plus visuel », avec
   des animations : un sommaire collant, la courbe du compte, les séances au calendrier mois par mois,
   le carnet de trades, le journal des séances, puis les réglages du compte. Les identifiants d'avant
   restent (#fc-chart, #tv-sec, #modal-days, .dc-sum, .tv-seance…) : seul l'habit change.
   Le style Apple (choix de l'utilisateur, 13 octobre 2026 : « ça aussi c'est pas au design d'Apple ») : des plaques
   de verre sans liseré ni mot géant, des titres à tuile grise, l'anneau d'Activité à la place des crans, les pistes,
   les barres pleines et la petite courbe de la Bourse (apple-ui.js), la page de calendrier d'Apple, les listes des
   Réglages d'iOS pour les règles, les réglages, les séances et les payouts ; le vert ne dit qu'un gain, le rouge
   une perte, l'orange l'équilibre ; un sens (long, short) n'est ni l'un ni l'autre.
   Ordre de la page : Courbe · (financé : Payouts) · Calendrier · Carnet · Séances · Réglages. */
var CPD={mois:null,cle:'',tab:false,sel:-1,orig:null,ro:null,larg:0,tvj:null};

/* ── petits outils ── */
function cpdCorps(){var h=document.getElementById('modal-hero');return h&&h.closest('.modal-body')}
// Un montant court pour une case : « +$272 », « −$1.2K ».
function cpdC(v){v=Math.round(Number(v)||0);var a=Math.abs(v),s=v>0?'+':v<0?'−':'';return s+'$'+(a>=1000?(Math.round(a/100)/10).toString()+'K':a)}
function cpdJour(iso,long){var d=new Date(String(iso||'').slice(0,10)+'T00:00:00');if(isNaN(d))return '';return d.toLocaleDateString('fr-FR',long?{weekday:'long',day:'numeric',month:'long'}:{weekday:'short',day:'numeric',month:'short'})}
function cpdMaj(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1)}
function cpdTon(v){return v>0?'g':v<0?'p':'z'}
// Des graduations rondes entre deux valeurs.
function cpdGrad(min,max,n){
  var e=max-min||1, brut=e/(n||4), p=Math.pow(10,Math.floor(Math.log10(brut))), q=brut/p;
  var pas=(q<=1?1:q<=2?2:q<=2.5?2.5:q<=5?5:10)*p, a=Math.floor(min/pas)*pas, l=[];
  for(var v=a;v<=max+pas*.001;v+=pas)l.push(Math.round(v*100)/100);
  return {pas:pas,l:l};
}
CPT_IC.cible='<circle cx="8" cy="8" r="5.6"/><circle cx="8" cy="8" r="2.6"/><path d="M8 1v2.2M8 12.8V15M1 8h2.2M12.8 8H15"/>';
CPT_IC.etiq='<path d="M2.6 8.4V3.2c0-.4.3-.6.6-.6h5.2l5 5c.3.3.3.7 0 1l-4.2 4.2c-.3.3-.7.3-1 0z"/><circle cx="5.6" cy="5.6" r="1.1"/>';
CPT_IC.firme='<path d="M2.5 13.5h11M3.8 13.5V6.2L8 3.2l4.2 3v7.3"/><path d="M6.4 13.5v-3.2h3.2v3.2"/>';
CPT_IC.carnet='<rect x="3" y="2.2" width="10" height="11.6" rx="2"/><path d="M5.6 5.4h4.8M5.6 8h4.8M5.6 10.6h2.8"/>';
CPT_IC.cal='<rect x="2.4" y="3.2" width="11.2" height="10.4" rx="2.2"/><path d="M2.4 6.6h11.2M5.4 1.8v2.6M10.6 1.8v2.6"/>';
CPT_IC.play='<path d="M5.4 3.6v8.8l7-4.4z"/>';
CPT_IC.horloge='<circle cx="8" cy="8" r="5.8"/><path d="M8 4.8V8l2.2 1.4"/>';
CPT_IC.image='<rect x="2.4" y="3" width="11.2" height="10" rx="2"/><circle cx="6" cy="6.6" r="1.2"/><path d="M2.6 11.4l3.4-3 2.6 2.2 2-1.6 2.8 2.4"/>';
CPT_IC.crayon='<path d="M10.6 2.8l2.6 2.6-7.6 7.6H3v-2.6z"/><path d="M9.2 4.2l2.6 2.6"/>';
CPT_IC.losange='<path d="M8 2.4L13.6 8 8 13.6 2.4 8z"/>';
CPT_IC.tableau='<rect x="2.4" y="3" width="11.2" height="10" rx="2"/><path d="M2.4 6.4h11.2M2.4 9.7h11.2M6.2 3v10"/>';
CPT_IC.importer='<path d="M8 2.6v7.2M5 6.9L8 9.9l3-3"/><path d="M2.8 10.8v1.4c0 .7.6 1.2 1.2 1.2h8c.7 0 1.2-.5 1.2-1.2v-1.4"/>';
CPT_IC.refaire='<path d="M12.8 7.4A4.8 4.8 0 1 0 11.4 11"/><path d="M13 3.6v3.8H9.2"/>';
CPT_IC.vider='<path d="M3.2 4.6h9.6M6.4 4.6V3.2h3.2v1.4M4.6 4.6l.6 8.2c0 .5.4.9.9.9h3.8c.5 0 .9-.4.9-.9l.6-8.2"/>';
/* Les symboles façon SF Symbols (outils/apple/symboles.js, jdSF) : blancs ou gris, jamais verts ni rouges. Sans eux
   (ancien thème, module absent), le tracé au trait d'autrefois. */
var CPD_SF={courbe:'graph_square',usd:'money_dollar_circle',cal:'calendar',carnet:'book',liste:'list_bullet',reglages:'slider_horizontal_3',
  tableau:'square_list',importer:'tray_arrow_down',refaire:'arrow_clockwise',vider:'trash',info:'info_circle','chev-g':'chevron_left','chev-d':'chevron_right',
  bouclier:'checkmark_shield',coffre:'lock_shield',cible:'scope',etiq:'tag',firme:'building_2',horloge:'clock',image:'photo',crayon:'square_pencil',
  play:'play_fill',losange:'function',regle:'checkmark_circle',couches:'layers',plus:'plus',x:'xmark',ok:'checkmark_circle',feu:'exclamationmark_triangle',
  sablier:'hourglass',drapeau:'flag',micro:'mic',note:'star',danger:'exclamationmark_triangle',recul:'arrow_down_right',annonce:'speaker_3',
  dd:'shield_lefthalf_fill',payout:'money_dollar_circle',trades:'arrow_right_arrow_left',rythme:'chart_bar',date:'calendar_today',sablier2:'timer'};
function cpdIco(k,cls){
  var n=CPD_SF[k];
  if(n&&typeof jdSF==='function'&&typeof JD_SF==='object'&&JD_SF[n])return jdSF(n,'cpt-ic'+(cls?' '+cls:''));
  return cptIco(k,cls);
}
// La page de calendrier d'Apple (.ap-date) : le jour, le quantième, le mois.
function cpdPage(iso,cls){
  var d=iso?new Date(String(iso).slice(0,10)+'T00:00:00'):null;
  if(!d||isNaN(d))return '<span class="ap-date cpd-pg vide'+(cls?' '+cls:'')+'" aria-hidden="true"><b>—</b></span>';
  return '<span class="ap-date cpd-pg'+(cls?' '+cls:'')+'" aria-hidden="true"><i>'+cptE(d.toLocaleDateString('fr-FR',{weekday:'short'}).replace('.',''))+'</i>'
    +'<b>'+d.getDate()+'</b><em>'+cptE(d.toLocaleDateString('fr-FR',{month:'short'}).replace('.',''))+'</em></span>';
}
// L'en-tête d'une plaque : la tuile grise et son symbole blanc, le titre, sa phrase, puis ce qui se règle à droite.
function cpdTete(ic,titre,sous,droite){
  return '<header class="cpd-h"><span class="cpd-h-i" aria-hidden="true">'+cpdIco(ic)+'</span><span class="cpd-h-t"><b>'+titre+'</b>'+(sous?'<em>'+sous+'</em>':'')+'</span>'
    +(droite?'<span class="cpd-h-d">'+droite+'</span>':'')+'</header>';
}
// Le trait d'une légende, dessiné comme sur le graphique (plein ou en tirets).
function cpdLgSw(c){
  var s={cum:['#30D158',''],obj:['#AEAEB2','5 3.5'],boss:['#8E8E93','1.6 3'],buf:['#8E8E93','4 3.5'],dd:['#FF453A','5 3.5']}[c]||['#8E8E93',''];
  return '<svg class="cpd-lg-s" width="18" height="4" viewBox="0 0 18 4" aria-hidden="true" focusable="false"><path d="M1 2H17" fill="none" stroke="'+s[0]+'" stroke-width="2" stroke-linecap="round"'+(s[1]?' stroke-dasharray="'+s[1]+'"':'')+'/></svg>';
}
// Le socle Apple (apple-ui.js) est injecté avec les modules ; sans lui, rien (les chiffres disent déjà tout).
function cpdAp(f){return typeof window[f]==='function'?window[f]:function(){return ''}}

/* ══ 1. L'ordre de la page et le sommaire ══ */
function cpdOrdonner(b,E){
  if(!CPD.orig)CPD.orig=Array.prototype.slice.call(b.children);
  var q=function(s){return b.querySelector(':scope>'+s)};
  var titres=Array.prototype.slice.call(b.querySelectorAll(':scope>.section-title'));
  var tTxt=function(re){return titres.filter(function(t){return re.test(t.textContent)})[0]||null};
  var tProg=tTxt(/Progression/), tPar=tTxt(/Paramètres|Réglages/), tSea=tTxt(/^\s*Séances/);
  var fin=E.ph==='funded';
  var courbe=document.getElementById('cpd-courbe'), cal=document.getElementById('cpt-fcal'), tv=q('#tv-sec');
  var ana=cpdAnaTete(b), cpt=cpdCompteTete(b,E), vie=cpdVie(b);
  /* L'ordre (épuration demandée par l'utilisateur, 14 octobre 2026 : « beaucoup trop d'information et de répétition ») :
     le pupitre ; le sommaire ; les séances, la plus récente en haut ; pour un financé, les payouts ; l'analyse — courbe,
     calendrier, trades, un onglet à la fois ; puis « Le compte », replié : réglages, dates, drawdown, règles. */
  var l=[q('#modal-hero'),document.getElementById('cpd-nav'),tSea,q('#tv-file-jour'),q('#modal-days')];
  if(fin)l.push(q('#acc-dd'));
  l.push(ana,courbe,cal,tv,cpt,vie,tPar,q('.cfg-grid'));
  if(!fin)l.push(q('#acc-dd'));
  l.push(q('.acc-rules-section'));
  l=l.filter(Boolean);
  // Ce qui n'est plus montré part à la fin : la bande des chiffres (l'analyse les dit), le total réalisé, le reste à
  // faire (le pupitre les dit), le prochain payout (dans « Payouts »), l'ancien graphique et son titre.
  [q('#modal-kpi'),q('.modal-summary'),q('#modal-remaining'),q('#acc-jauge'),tProg,q('.chart-card')].forEach(function(x){if(x){x.classList.add('cpd-cache');l.push(x)}});
  [courbe,cal,tv].forEach(function(x){if(x)x.classList.add('cpd-anx')});
  // La fiche se réutilise d'un compte à l'autre : #acc-dd rangé dans « Le compte » pour un challenge en sort pour un financé.
  Array.prototype.forEach.call(b.querySelectorAll(':scope>.cpd-cmx'),function(x){x.classList.remove('cpd-cmx')});
  [vie,tPar,q('.cfg-grid'),fin?null:q('#acc-dd'),q('.acc-rules-section')].forEach(function(x){if(x)x.classList.add('cpd-cmx')});
  cpdAnaMontrer();
  var deja=true, enf=Array.prototype.slice.call(b.children).filter(function(x){return l.indexOf(x)>=0});
  for(var i=0;i<l.length;i++)if(enf[i]!==l[i]){deja=false;break}
  // Ne déplacer que si l'ordre a changé : déplacer un champ en cours de saisie lui ôterait la main.
  if(!deja)l.forEach(function(x){b.appendChild(x)});
  if(tPar&&!/Réglages/.test(tPar.textContent)){var n=tPar.lastChild;if(n&&n.nodeType===3)n.textContent='Réglages du compte'}
  if(tSea){tSea.id='cpd-t-seances';var ad=tSea.querySelector('.fc-add-day[title]');if(ad){ad.setAttribute('data-tip',ad.getAttribute('title'));ad.removeAttribute('title')}}
  if(tPar)tPar.id='cpd-t-reglages';
  // la tuile des titres : un symbole blanc sur le gris d'Apple
  [[tSea,'liste'],[tPar,'reglages']].forEach(function(x){var t=x[0], i=t&&t.querySelector('.cpt-st-i');if(i&&i.dataset.cpd!==x[1]){i.innerHTML=cpdIco(x[1]);i.dataset.cpd=x[1]}});
}
// L'ancien thème retrouve l'ordre d'origine de la fiche (et ses règles, ses réglages, tels qu'index.html les dessine).
function cpdRestaurer(){
  var b=cpdCorps();if(!b||!CPD.orig)return;
  CPD.orig.forEach(function(x){if(x.parentNode===b)b.appendChild(x)});
  var rg=b.querySelector('.acc-rules-section.cpd-rg');
  if(rg){
    rg.classList.remove('cpd','cpd-rg','vide');
    var hh=rg.querySelector('.acc-rules-header'), gr=rg.querySelector('#acc-rules-grid'), ad=rg.querySelector('.acc-rules-add');
    if(gr)rg.appendChild(gr);
    if(ad&&hh){ad.classList.remove('cpd-rg-add','ap-li');if(ad.dataset.cpdOrig!=null){ad.innerHTML=ad.dataset.cpdOrig;delete ad.dataset.cpdOrig}hh.appendChild(ad)}
    rg.querySelectorAll('.cpd-rg-b,.cpd-rg-p,.cpd-h-i,.cpd-dec').forEach(function(x){x.remove()});
    if(hh)hh.classList.remove('cpd-h');var tt=rg.querySelector('.cpd-rg-t');if(tt)tt.classList.remove('cpd-h-t','cpd-rg-t');
  }
  b.querySelectorAll('.cfg-grid .cpd-tu').forEach(function(x){x.remove()});
  b.querySelectorAll('.cpd-cache').forEach(function(x){x.classList.remove('cpd-cache')});
  b.querySelectorAll('.cpd-anx,.cpd-cmx').forEach(function(x){x.classList.remove('cpd-anx','cpd-cmx','on')});
  b.classList.remove('cpd-cf');
  var md=document.getElementById('modal-days');
  if(md){Array.prototype.slice.call(md.querySelectorAll(':scope>.day-card')).sort(function(x,y){return cpdIdx(x)-cpdIdx(y)}).forEach(function(c){c.classList.remove('cpd-jx');md.appendChild(c)});
    var vb=md.querySelector(':scope>.cpd-jv');if(vb)vb.remove()}
  // le reste à faire : la piste d'Apple n'existe qu'avec le nouveau design
  var mr=document.getElementById('modal-remaining');if(mr){mr.classList.remove('cpd-mr');delete mr.dataset.cpdSig;var v=mr.querySelector('.cpt-mr-viz');if(v&&v.querySelector('.cpd-mr-w'))v.remove()}
}
function cpdNavItems(E){
  var l=[{c:'cpd-t-seances',t:'Séances',ic:'liste',n:String(E.nSe)}];
  if(E.ph==='funded')l.push({c:'acc-dd',t:'Payouts',ic:'usd',n:E.nPay?'×'+E.nPay:''});
  l.push({c:'cpd-ana',t:'Analyse',ic:'courbe'},{c:'cpd-compte',t:'Le compte',ic:'reglages'});
  return l;
}
function cpdNavRendre(b,E){
  var nav=document.getElementById('cpd-nav');
  if(!nav){nav=document.createElement('nav');nav.id='cpd-nav';nav.className='cpd-nav';nav.setAttribute('aria-label','Sommaire de la fiche');nav.setAttribute('data-casse','non');nav.setAttribute('data-carre','');
    var k=document.getElementById('modal-kpi');k.parentNode.insertBefore(nav,k.nextSibling);cpdNavBrancher(nav)}
  var it=cpdNavItems(E);
  var html='<div class="cpd-nav-in" role="list"><i class="cpd-nav-pil" aria-hidden="true"></i>'+it.map(function(x){
    return '<button type="button" role="listitem" data-cible="'+x.c+'" onclick="cpdAller(\''+x.c+'\')">'+cpdIco(x.ic)+'<span>'+x.t+'</span>'+(x.n?'<em>'+cptE(x.n)+'</em>':'')+'</button>'}).join('')+'</div>'
    // L'action principale de la fiche, à portée de main une fois le pupitre passé (la barre collée) : saisir une séance.
    +(typeof cptSwing==='function'&&cptSwing()&&typeof swcPosition==='function'?'<button type="button" class="cpd-nav-plus" aria-haspopup="dialog" aria-label="Ouvrir une position sur ce compte" data-tip="Ouvrir une position sur ce compte" onclick="swcPosition(currentAccount)">'+cptIco('plus')+'<span>Position</span></button>'
      :typeof sjOuvrir==='function'?'<button type="button" class="cpd-nav-plus" aria-haspopup="dialog" aria-label="Saisir une séance" data-tip="Importer ton relevé ou saisir une séance" onclick="sjOuvrir()">'+cptIco('plus')+'<span>Séance</span></button>':'');
  if(nav.dataset.sig!==html){nav.innerHTML=html;nav.dataset.sig=html;requestAnimationFrame(cpdNavSuivre)}
}
function cpdNavHaut(){
  var nav=document.getElementById('cpd-nav');if(!nav)return 120;
  var t=parseFloat(getComputedStyle(nav).top)||100;return t+nav.offsetHeight+14;
}
function cpdAller(id){
  var e=document.getElementById(id);if(!e)return;
  // « Le compte » s'ouvre quand on y va.
  if(id==='cpd-compte'&&!cpdCompteOuvert())cpdCompteBasculer(true);
  CPD.navLock=Date.now();cpdNavMarquer(id);
  // Un bloc pas encore paru est encore décalé de son glissement d'arrivée : il paraît d'emblée, à sa place.
  if(e.classList.contains('cpt-rv')&&!e.classList.contains('vu')){e.classList.add('deja');cptVoir(e)}
  var y=e.getBoundingClientRect().top+window.scrollY-cpdNavHaut();
  window.scrollTo({top:Math.max(0,y),behavior:cptCalme()?'auto':'smooth'});
}
function cpdNavMarquer(id){
  var nav=document.getElementById('cpd-nav');if(!nav)return;
  var on=null;nav.querySelectorAll('.cpd-nav-in>button').forEach(function(x){var k=x.getAttribute('data-cible')===id;x.classList.toggle('on',k);if(k){on=x;x.setAttribute('aria-current','true')}else x.removeAttribute('aria-current')});
  var p=nav.querySelector('.cpd-nav-pil');
  if(p&&on){p.style.width=on.offsetWidth+'px';p.style.transform='translateX('+on.offsetLeft+'px)';p.style.opacity='1';
    var r=nav.querySelector('.cpd-nav-in');if(r&&r.scrollWidth>r.clientWidth){var c=on.offsetLeft-r.clientWidth/2+on.offsetWidth/2;r.scrollTo({left:c,behavior:'auto'})}}
}
function cpdNavSuivre(){
  var nav=document.getElementById('cpd-nav');if(!nav||!nav.offsetParent)return;
  nav.classList.toggle('colle',nav.getBoundingClientRect().top<=(parseFloat(getComputedStyle(nav).top)||0)+1&&window.scrollY>40);
  if(Date.now()-(CPD.navLock||0)<900)return;
  var ids=Array.prototype.map.call(nav.querySelectorAll('.cpd-nav-in>button'),function(x){return x.getAttribute('data-cible')});
  var lim=cpdNavHaut()+60, cour=ids[0];
  ids.forEach(function(id){var e=document.getElementById(id);if(e&&e.offsetParent&&e.getBoundingClientRect().top<=lim)cour=id});
  if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4)cour=ids[ids.length-1];
  cpdNavMarquer(cour);
}
function cpdNavBrancher(nav){
  var rq=0;
  window.addEventListener('scroll',function(){if(rq)return;rq=requestAnimationFrame(function(){rq=0;cpdNavSuivre()})},{passive:true});
  window.addEventListener('resize',function(){cpdNavSuivre()});
  nav.addEventListener('keydown',function(e){
    var l=Array.prototype.slice.call(nav.querySelectorAll('.cpd-nav-in>button')), i=l.indexOf(document.activeElement);if(i<0)return;
    var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?l.length-1:null;
    if(j==null)return;e.preventDefault();l[(j+l.length)%l.length].focus();
  });
}

/* ── L'analyse : la courbe, le calendrier et les trades dans une seule plaque, un onglet à la fois (l'épuration :
   chacun redisait les séances à sa façon) ; le choix se garde (localStorage jd-cpd-ana). ── */
var CPD_ANA=[['courbe','Courbe','cpd-courbe','courbe'],['cal','Calendrier','cpt-fcal','cal'],['trades','Trades','tv-sec','carnet']], CPD_ANA_SC=CPD_ANA;
// En mode Swing (outils/swing/sw-fiche.js), « Positions » prend la place de « Trades », et le choix se garde à part.
function cpdAnaCle(){return CPD_ANA!==CPD_ANA_SC?'jd-cpd-ana-sw':'jd-cpd-ana'}
function cpdAnaVue(){var v='';try{v=localStorage.getItem(cpdAnaCle())||''}catch(_){}return CPD_ANA.some(function(x){return x[0]===v})?v:'courbe'}
function cpdAnaTete(b){
  var h=document.getElementById('cpd-ana');
  if(!h){h=document.createElement('div');h.id='cpd-ana';h.className='cpd-ana';h.setAttribute('data-casse','non');h.setAttribute('data-carre','');b.appendChild(h)}
  var v=cpdAnaVue();
  var html='<span class="cpd-ana-t"><span class="cpd-h-i" aria-hidden="true">'+cpdIco('rythme')+'</span><b>Analyse</b></span>'
    +'<div class="cpd-ana-seg" role="tablist" aria-label="Analyse du compte">'+CPD_ANA.map(function(x){var on=x[0]===v;
      return '<button type="button" role="tab" id="cpd-ana-'+x[0]+'" aria-selected="'+on+'" aria-controls="'+x[2]+'" tabindex="'+(on?0:-1)+'"'+(on?' class="on"':'')
        +' onclick="cpdAnaChoisir(\''+x[0]+'\')">'+cpdIco(x[3])+'<span>'+x[1]+'</span></button>'}).join('')+'</div>';
  if(h.dataset.sig!==html){h.innerHTML=html;h.dataset.sig=html;cpdAnaBrancher(h)}
  return h;
}
// L'onglet choisi : sa section se montre, les deux autres attendent.
function cpdAnaMontrer(){
  var v=cpdAnaVue();
  // (les sections de l'autre mode attendent, cachées)
  CPD_ANA_SC.concat(typeof CPD_ANA_SW!=='undefined'?CPD_ANA_SW:[]).forEach(function(x){if(CPD_ANA.indexOf(x)<0){var e=document.getElementById(x[2]);if(e&&!CPD_ANA.some(function(y){return y[2]===x[2]}))e.classList.remove('on')}});
  CPD_ANA.forEach(function(x){var e=document.getElementById(x[2]);if(!e)return;
    e.classList.toggle('on',x[0]===v);e.setAttribute('role','tabpanel');e.setAttribute('aria-labelledby','cpd-ana-'+x[0])});
}
function cpdAnaChoisir(v,focus){
  if(!CPD_ANA.some(function(x){return x[0]===v}))return;
  try{localStorage.setItem(cpdAnaCle(),v)}catch(_){}
  var b=cpdCorps(), d=getUserData();if(!b)return;
  cpdAnaTete(b);cpdAnaMontrer();
  // Une section cachée s'est dessinée sans largeur : elle se redessine à sa taille, et paraît tout de suite.
  try{
    if(d&&currentAccount&&d.accounts[currentAccount]){
      var E=cptEtat(currentAccount,d,currentPhase);
      if(v==='courbe'){var c=document.getElementById('cpd-courbe');if(c)c.dataset.sig='';cpdCourbeRendre(b,E)}
      else if(v==='cal')cptCalRendre(E);
      else if(v==='pos'&&typeof swdMaj==='function')swdMaj();
    }
  }catch(e){console.warn('analyse',e)}
  var x=CPD_ANA.filter(function(y){return y[0]===v})[0], s=x&&document.getElementById(x[2]);
  if(s&&s.classList.contains('cpt-rv')&&!s.classList.contains('vu'))cptVoir(s);
  if(focus){var t=document.getElementById('cpd-ana-'+v);if(t)t.focus()}
}
function cpdAnaBrancher(h){
  var seg=h.querySelector('.cpd-ana-seg');if(!seg||seg.dataset.br)return;seg.dataset.br='1';
  seg.addEventListener('keydown',function(e){
    var i=CPD_ANA.map(function(x){return x[0]}).indexOf(cpdAnaVue()), n=CPD_ANA.length;
    var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?n-1:null;
    if(j==null)return;e.preventDefault();cpdAnaChoisir(CPD_ANA[(j+n)%n][0],true);
  });
}
/* ── « Le compte » : réglages, dates, drawdown (challenge) et règles, repliés en bas (on les règle une fois) ; ouvert ou
   fermé se garde (localStorage jd-cpd-compte). ── */
function cpdCompteOuvert(){try{return localStorage.getItem('jd-cpd-compte')==='1'}catch(_){return false}}
function cpdCompteTete(b,E){
  var h=document.getElementById('cpd-compte');
  if(!h){h=document.createElement('button');h.type='button';h.id='cpd-compte';h.className='cpd-cpt';h.setAttribute('data-casse','non');h.setAttribute('aria-controls','cpd-vie');
    h.addEventListener('click',function(){cpdCompteBasculer()});b.appendChild(h)}
  var o=cpdCompteOuvert(), fin=E&&E.ph==='funded';
  var html='<span class="cpd-h-i" aria-hidden="true">'+cpdIco('reglages')+'</span>'
    +'<span class="cpd-cpt-t"><b>Le compte</b><em>'+(typeof cptSwing==='function'&&cptSwing()?'La nuit et le week-end, le mode, les réglages'+(fin?'':', le drawdown')+' et les règles':'Réglages, dates du compte'+(fin?'':', drawdown')+' et règles')+'</em></span><span class="cpd-cpt-ch" aria-hidden="true"></span>';
  if(h.dataset.sig!==html){h.innerHTML=html;h.dataset.sig=html}
  h.setAttribute('aria-expanded',o?'true':'false');
  b.classList.toggle('cpd-cf',!o);
  return h;
}
function cpdCompteBasculer(force){
  var o=force!=null?!!force:!cpdCompteOuvert();
  try{localStorage.setItem('jd-cpd-compte',o?'1':'0')}catch(_){}
  var b=cpdCorps();if(!b)return;
  b.classList.toggle('cpd-cf',!o);
  var h=document.getElementById('cpd-compte');if(h)h.setAttribute('aria-expanded',o?'true':'false');
  // ce qui s'ouvre paraît tout de suite (il n'a pas pu paraître replié)
  if(o)b.querySelectorAll(':scope>.cpd-cmx').forEach(function(x){if(x.classList.contains('cpt-rv')&&!x.classList.contains('vu'))cptVoir(x)});
}
// La vie du compte (créé, passé, cramé, la durée) : descendue de la barre du haut dans « Le compte » (renderAccountLife y écrit).
function cpdVie(b){
  var h=document.getElementById('cpd-vie');
  if(!h){h=document.createElement('section');h.id='cpd-vie';h.className='cpd cpd-vie';h.setAttribute('data-casse','non');h.setAttribute('data-carre','');
    h.innerHTML=cpdTete('date','La vie du compte','Ouvert, validé ou cramé : les dates se corrigent ici')+'<div class="cpd-vie-c"></div>';b.appendChild(h)}
  return h;
}
/* ── Le journal : la plus récente en haut (l'ordre des séances reste S1 la plus ancienne), les dix dernières, puis « Voir
   les N plus anciennes ». Une séance ouverte d'ailleurs (le calendrier) se montre même parmi les plus anciennes. ── */
function cpdIdx(c){return +String((c&&c.id)||'').replace('dc-','')||0}
function cpdJournal(){
  var h=document.getElementById('modal-days');if(!h||!cptV2())return;
  var cards=Array.prototype.slice.call(h.querySelectorAll(':scope>.day-card')).sort(function(x,y){return cpdIdx(y)-cpdIdx(x)});
  var bt=h.querySelector(':scope>.cpd-jv');
  if(!cards.length){if(bt)bt.remove();return}
  cards.forEach(function(c){h.appendChild(c)});
  var cle=currentAccount+'|'+currentPhase;CPD.jTout=CPD.jTout||{};
  var tout=!!CPD.jTout[cle], n=cards.length, nb=0;
  cards.forEach(function(c,k){var x=k>=10&&!tout&&!c.classList.contains('open');c.classList.toggle('cpd-jx',x);if(x)nb++});
  if(n<=10){if(bt)bt.remove();return}
  if(!bt){bt=document.createElement('button');bt.type='button';bt.className='cpd-bt cpd-jv'}
  bt.setAttribute('aria-expanded',tout?'true':'false');
  bt.innerHTML=cpdIco(tout?'chev-g':'liste')+'<span>'+(tout?'Afficher seulement les 10 dernières':'Voir les '+nb+' séance'+(nb>1?'s':'')+' plus ancienne'+(nb>1?'s':''))+'</span>';
  bt.onclick=function(){CPD.jTout[cle]=!tout;cpdJournal();if(tout){var t=document.getElementById('cpd-t-seances');if(t)t.scrollIntoView({block:'start',behavior:cptCalme()?'auto':'smooth'})}};
  h.appendChild(bt);
}

/* ══ 2. La courbe du compte ══
   Le cumul séance après séance (pour un financé : le gain encore dans le compte, qui redescend à chaque
   payout), l'objectif et le mode boss — ou le buffer et le payout visé —, le seuil de liquidation quand
   le drawdown est suivi, le plus gros recul et le sommet ; dessous, le P&L de chaque séance. Un survol
   allume une séance, un clic l'ouvre ; au clavier, flèches puis Entrée. « Tableau » donne les chiffres. */
function cpdPoints(E){
  var fin=E.ph==='funded', L=fin?payoutsListe(E.pd):[], P=[], cum=0, poAv=0;
  var tv=cpdTvParJour(E);
  E.days.forEach(function(d,i){
    if(!cptFaite(d))return;
    var v=parseFloat(d.pl)||0;cum+=v;
    P.push({i:i,k:P.length+1,d:d,v:v,cum:cum,date:String(d.date||'').slice(0,10),po:0,so:0,tv:tv[String(d.date||'').slice(0,10)]||null});
  });
  if(fin)L.forEach(function(p){
    var cible=null;
    if(p.seance!=null)P.forEach(function(x){if(x.i<=p.seance)cible=x});
    else if(p.date)P.forEach(function(x){if(x.date&&x.date<=p.date)cible=x});
    if(!cible&&P.length)cible=P[0];
    if(cible)cible.po+=p.montant;
  });
  // Un achat payé avec le solde (pas un payout) : la courbe redescend d'autant, sans losange.
  if(fin&&typeof soldeSorties==='function')soldeSorties(E.pd).forEach(function(p){
    var cible=null;
    if(p.date)P.forEach(function(x){if(x.date&&x.date<=p.date)cible=x});
    if(!cible&&P.length)cible=P[0];
    if(cible)cible.so+=p.montant;
  });
  P.forEach(function(x){x.av=x.cum-poAv;poAv+=x.po+x.so;x.y=x.cum-poAv});
  return P;
}
function cpdLignes(E){
  var l=[], C=E.cyc;
  if(C){
    if(C.B>0)l.push({v:C.B,t:'Buffer',c:'buf'});
    l.push({v:C.need,t:'Payout n°'+C.n,c:'obj'});
  }else if(E.cible>0){
    l.push({v:E.cible,t:'Objectif',c:'obj'});
    if(E.st==='active')l.push({v:E.cible/2,t:'Mode boss',c:'boss'});
  }
  return l;
}
// Le seuil de liquidation après chaque séance (challenge, drawdown suivi).
function cpdSeuils(E,P){
  var D=E.dd;if(!D||!(D.base>0))return null;
  var base=D.base, haut=0, l=[-base];
  P.forEach(function(x){
    if(D.type==='trailing'&&x.d&&isFinite(parseFloat(x.d.ddReste)))l.push(x.cum-parseFloat(x.d.ddReste));
    else if(D.type==='statique')l.push(-base);
    else{haut=Math.max(haut,x.cum);l.push(Math.min(0,haut-base))}
  });
  return l;
}
// Les mots de la courbe : la séance en Scalping ; en Swing (outils/swing/sw-fiche.js), le jour (un jour de clôtures, ou une
// séance d'un compte des deux modes).
function cpdMots(){
  return typeof cptSwing==='function'&&cptSwing()?{un:'jour',des:'jours',Un:'Jour',S:'J',vert:'Jours verts',par:'Par jour',de:'du jour',du:'du jour ',perd:'aucun jour perdant',pf:'profit factor des jours',aucun:'Aucun jour tradé pour l’instant',vide:'La courbe se dessinera dès ta première position clôturée.',tab:'Les jours, un par ligne'}
    :{un:'séance',des:'séances',Un:'Séance',S:'S',vert:'Séances vertes',par:'Par séance',de:'de la séance',du:'de la séance ',perd:'aucune séance perdante',pf:'profit factor des séances',aucun:'Aucune séance pour l’instant',vide:'La courbe se dessinera dès la première séance : importe un CSV Tradovate dans le carnet, ou ajoute une séance avec « + Séance ».',tab:'Les séances, une par ligne'};
}
function cpdCourbeRendre(b,E){
  var h=document.getElementById('cpd-courbe');
  if(!h){
    h=document.createElement('section');h.id='cpd-courbe';h.className='cpd cpd-courbe';h.setAttribute('data-casse','non');h.setAttribute('data-carre','');
    var nav=document.getElementById('cpd-nav');(nav||document.getElementById('modal-kpi')).insertAdjacentElement('afterend',h);
  }
  var P=cpdPoints(E), n=P.length;
  var de=n?P[0].date:'', a=n?P[n-1].date:'';
  var M=cpdMots(), sous=n?n+' '+(n>1?M.des:M.un)+(de&&a?' · du '+cptDate(de)+' au '+cptDate(a,true):''):M.aucun;
  var lig=cpdLignes(E), seuils=cpdSeuils(E,P);
  var leg='<span class="cpd-lg">'+cpdLgSw('cum')+(E.cyc?'Dans le compte':'Cumul')+'</span>'
    +lig.map(function(x){return '<span class="cpd-lg">'+cpdLgSw(x.c)+cptE(x.t)+'</span>'}).join('')
    +(seuils?'<span class="cpd-lg">'+cpdLgSw('dd')+'Seuil de liquidation</span>':'');
  var tete=cpdTete('courbe','La courbe du compte',cptE(sous),n?'<span class="cpd-lgs">'+leg+'</span><button type="button" class="cpd-bt'+(CPD.tab?' on':'')+'" aria-pressed="'+(CPD.tab?'true':'false')+'" onclick="cpdTableau()">'+cpdIco('tableau')+'<span>Tableau</span></button>':'');
  var sig=JSON.stringify([E.n,E.ph,M.S,P.map(function(x){return [x.i,x.v,x.po,x.so,x.date,x.d.score||0]}),lig,seuils,CPD.tab]);
  if(h.dataset.sig===sig&&h.querySelector('.cpd-plot'))return;
  h.dataset.sig=sig;
  if(!n){h.innerHTML=tete+'<div class="cpd-vide">'+M.vide+'</div>';return}
  h.innerHTML=tete+'<div class="cpd-plot" tabindex="0" role="group" aria-label="La courbe du compte : flèches pour passer d’une séance à l’autre, Entrée pour l’ouvrir"></div>'
    +'<div class="cpd-ks">'+cpdCourbeKs(E,P)+'</div>'
    +(CPD.tab?cpdTableHTML(E,P):'');
  var plot=h.querySelector('.cpd-plot');
  cpdDessiner(plot,E,P,lig,seuils);
  cpdBrancherPlot(plot,E,P);
  if(!CPD.ro&&window.ResizeObserver){CPD.ro=new ResizeObserver(function(es){es.forEach(function(x){var w=Math.round(x.contentRect.width);if(Math.abs(w-(x.target._w||0))>4){x.target._w=w;var hh=document.getElementById('cpd-courbe');if(hh&&x.target.isConnected&&hh.contains(x.target)){var d=getUserData(),E0=x.target._E,cle=E0&&E0.n||currentAccount,ph=E0&&E0.ph||currentPhase;if(d&&cle&&d.accounts[cle]){var E2=cptEtat(cle,d,ph),P2=cpdPoints(E2);cpdDessiner(x.target,E2,P2,cpdLignes(E2),cpdSeuils(E2,P2),true);x.target._P=P2;x.target._E=E2}}}})})}
  if(CPD.ro){plot._w=Math.round(plot.clientWidth);CPD.ro.observe(plot)}
}
// Le dessin, en pixels réels (le texte et les points ne se déforment pas).
function cpdDessiner(plot,E,P,lig,seuils,redessin){
  // Sans séance (un redimensionnement qui arrive après un changement de compte ou de phase), rien à dessiner.
  if(!P||!P.length)return;
  var W=Math.max(240,plot.clientWidth||1000), tel=W<560;
  var gL=tel?6:10, gR=tel?46:62, H1=tel?190:262, gap=14, H2=tel?56:76, top=26, bas=26, H=top+H1+gap+H2+bas;
  var n=P.length, step=(W-gL-gR)/n, X=function(k){return k===0?gL:gL+(k-.5)*step};
  // L'échelle : la courbe, les repères, le seuil s'il n'écrase pas tout.
  var ys=[0];P.forEach(function(x){ys.push(x.av,x.y)});
  var dMin=Math.min.apply(null,ys), dMax=Math.max.apply(null,ys);
  lig.forEach(function(x){ys.push(x.v)});
  var sNow=seuils?seuils[seuils.length-1]:0, e0=Math.max.apply(null,ys)-Math.min.apply(null,ys)||1;
  // Le seuil se montre quand sa valeur du moment tient dans le champ sans l'écraser ; avant, il peut sortir par le bas.
  var seuilVu=seuils&&(Math.min(dMin,0)-sNow)<=e0*.6;
  if(seuilVu)ys.push(sNow);
  var mn=Math.min.apply(null,ys), mx=Math.max.apply(null,ys), pad=(mx-mn||1)*.08;mn-=pad;mx+=pad;
  var G=cpdGrad(mn,mx,tel?3:4);mn=Math.min(mn,G.l[0]);mx=Math.max(mx,G.l[G.l.length-1]);
  var Y=function(v){return top+H1-(v-mn)/(mx-mn)*H1}, y0=Y(0);
  var uid='cpd'+(++tvCourbeN);
  var s='<svg class="cpd-svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'
    +'<defs><clipPath id="'+uid+'c"><rect x="0" y="'+(top-6)+'" width="'+W+'" height="'+(H1+12)+'"/></clipPath></defs>';
  // la grille ; un repère de l'axe trop près d'une étiquette (objectif, mode boss, dernière valeur) s'efface
  var tagsY=lig.filter(function(x){return x.v>=mn&&x.v<=mx}).map(function(x){return Y(x.v)}).concat([Y(P[n-1].y)]);
  G.l.forEach(function(v){if(v<mn-1e-9||v>mx+1e-9)return;var y=Y(v).toFixed(1);
    s+='<line class="cpd-gr'+(Math.abs(v)<1e-9?' zero':'')+'" x1="'+gL+'" x2="'+(W-gR)+'" y1="'+y+'" y2="'+y+'"/>'
      +(tagsY.some(function(q){return Math.abs(q-y)<19})?'':'<text class="cpd-ax" x="'+(W-gR+8)+'" y="'+(+y+4)+'" text-anchor="start">'+cpdC(v)+'</text>')});
  // le plus gros recul (du sommet au creux qui le suit)
  // Le plus gros recul se lit sur le résultat de trading (un payout retiré n'est pas une perte) ;
  // sa bande ne se dessine que si aucun payout ne tombe entre le sommet et le creux.
  var R=cpdRecul(P), pic=R.pic, kPic=R.kPic, rec=R.rec, kA=R.kA, kB=R.kB, pA=R.pA;
  var bande=rec>0&&rec>(mx-mn)*.05&&kB>kA&&!P.some(function(x){return x.po&&x.k>=kA&&x.k<kB});
  if(bande){
    var yA=Y(pA), yB=Y(pA-rec);
    s+='<rect class="cpd-rec" x="'+X(kA).toFixed(1)+'" y="'+yA.toFixed(1)+'" width="'+(X(kB)-X(kA)).toFixed(1)+'" height="'+(yB-yA).toFixed(1)+'" rx="6"/>';
  }
  // les repères (objectif, mode boss, buffer, payout visé)
  lig.forEach(function(x){if(x.v<mn||x.v>mx)return;var y=Y(x.v).toFixed(1);s+='<line class="cpd-rp '+x.c+'" x1="'+gL+'" x2="'+(W-gR)+'" y1="'+y+'" y2="'+y+'"/>'});
  // le seuil de liquidation
  if(seuilVu){
    // En marches : le seuil tient pendant la séance et ne bouge qu'à sa clôture.
    var dS='M'+X(0).toFixed(1)+' '+Y(seuils[0]).toFixed(1);
    P.forEach(function(x,j){dS+=' L'+X(x.k).toFixed(1)+' '+Y(seuils[j]).toFixed(1)+' L'+X(x.k).toFixed(1)+' '+Y(seuils[j+1]).toFixed(1)});
    dS+=' L'+(W-gR).toFixed(1)+' '+Y(seuils[n]).toFixed(1);
    s+='<path class="cpd-dd" d="'+dS+'" clip-path="url(#'+uid+'c)"/>';
  }
  // la courbe : un trait plein, vert au-dessus de zéro, rouge en dessous, coupé tronçon par tronçon (jdDecoupeSigne)
  var d='M'+X(0).toFixed(1)+' '+y0.toFixed(1), Q=[[X(0),0]];
  P.forEach(function(x){d+=' L'+X(x.k).toFixed(1)+' '+Y(x.av).toFixed(1);Q.push([X(x.k),x.av]);
    if(x.po||x.so){d+=' L'+X(x.k).toFixed(1)+' '+Y(x.y).toFixed(1);Q.push([X(x.k),x.y])}});
  var dec=jdDecoupeSigne(Q,y0,top-12,top+H1+12,5);
  s+='<defs><clipPath id="'+uid+'h">'+dec.g+'</clipPath><clipPath id="'+uid+'b">'+dec.p+'</clipPath></defs>'
    +'<g class="cpd-ln">'+(dec.g?'<path class="g" pathLength="1" d="'+d+'" clip-path="url(#'+uid+'h)"/>':'')+(dec.p?'<path class="p" pathLength="1" d="'+d+'" clip-path="url(#'+uid+'b)"/>':'')+'</g>';
  // le fil de la dernière valeur, jusqu'à son étiquette sur l'axe
  var dl=P[n-1];s+='<line class="cpd-fil '+cpdTon(dl.y)+'" x1="'+X(dl.k).toFixed(1)+'" x2="'+(W-gR).toFixed(1)+'" y1="'+Y(dl.y).toFixed(1)+'" y2="'+Y(dl.y).toFixed(1)+'"/>';
  // le réticule (déplacé au survol) : deux filets gris
  s+='<line class="cpd-vx" x1="0" x2="0" y1="'+top+'" y2="'+(top+H1+gap+H2)+'"/><line class="cpd-vy" x1="'+gL+'" x2="'+(W-gR)+'" y1="0" y2="0"/>';
  // les points : la couleur dit la séance (verte, rouge) ; un losange gris le jour d'un payout
  P.forEach(function(x,j){
    var cx=X(x.k).toFixed(1), cy=Y(x.y).toFixed(1);
    if(x.po)s+='<g class="cpd-po" style="--k:'+j+'"><rect x="'+(cx-5.5)+'" y="'+(Y(x.av)+(Y(x.y)-Y(x.av))/2-5.5).toFixed(1)+'" width="11" height="11" rx="2" transform="rotate(45 '+cx+' '+(Y(x.av)+(Y(x.y)-Y(x.av))/2).toFixed(1)+')"/></g>';
    s+='<circle class="cpd-pt '+cpdTon(x.v)+(j===n-1?' der':'')+'" data-k="'+j+'" cx="'+cx+'" cy="'+cy+'" r="'+(j===n-1?5.2:3.6)+'" style="--k:'+j+'"/>';
  });
  // les barres des séances : le P&L de chacune, en volume (du bas vers le haut, à sa couleur)
  var z2=top+H1+gap+H2, mxv=1;P.forEach(function(x){mxv=Math.max(mxv,Math.abs(x.v))});
  var bw=Math.max(3,Math.min(22,step*.56));
  s+='<line class="cpd-gr sep" x1="'+gL+'" x2="'+(W-gR)+'" y1="'+(z2-H2-gap/2)+'" y2="'+(z2-H2-gap/2)+'"/>';
  P.forEach(function(x,j){
    var hh=Math.max(1.5,Math.abs(x.v)/mxv*(H2-4)), xx=X(x.k)-bw/2, r=Math.min(3,bw/2,hh);
    var p='M'+xx+' '+z2+' V'+(z2-hh+r)+' Q'+xx+' '+(z2-hh)+' '+(xx+r)+' '+(z2-hh)+' H'+(xx+bw-r)+' Q'+(xx+bw)+' '+(z2-hh)+' '+(xx+bw)+' '+(z2-hh+r)+' V'+z2+' Z';
    s+='<path class="cpd-bar '+cpdTon(x.v)+' up" data-k="'+j+'" d="'+p+'" style="--k:'+j+'"/>';
  });
  s+='<text class="cpd-ax v" x="'+(W-gR+8)+'" y="'+(z2-H2+9)+'" text-anchor="start">P&amp;L</text>';
  // les séances sous l'axe (une sur m quand c'est serré), et les bornes de dates
  var m=Math.max(1,Math.ceil(n/Math.max(1,Math.floor((W-gL-gR)/(tel?34:44)))));
  var MS=cpdMots().S;
  P.forEach(function(x,j){if(j%m&&j!==n-1)return;if(j!==n-1&&n-1-j<m*.6)return;s+='<text class="cpd-ax s" x="'+X(x.k).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle">'+MS+x.k+'</text>'});
  s+='</svg>';
  // les étiquettes en HTML : repères, sommet, recul, payouts, la dernière valeur, le seuil hors champ
  var et='';
  lig.forEach(function(x){if(x.v<mn||x.v>mx)return;var yy=Y(x.v).toFixed(1);
    et+='<span class="cpd-et rp d '+x.c+'" style="left:'+(W-gR-8)+'px;top:'+yy+'px">'+cptE(x.t)+'</span><span class="cpd-et tg o '+x.c+'" style="left:'+(W-gR+2)+'px;top:'+yy+'px">'+cpdC(x.v)+'</span>'});
  if(seuils&&!seuilVu)et+='<span class="cpd-et dd hors" style="left:'+(gL+8)+'px;top:'+(top+H1-4)+'px">Seuil de liquidation '+cpdC(sNow)+' ↓</span>';
  else if(seuilVu)et+='<span class="cpd-et dd fin" style="left:'+(W-gR)+'px;top:'+Y(sNow).toFixed(1)+'px">Seuil de liquidation <b>'+cpdC(sNow)+'</b></span>';
  if(R.hY>0&&R.kH>0&&R.kH!==n)et+='<span class="cpd-et som" style="left:'+X(R.kH).toFixed(1)+'px;top:'+Y(R.hY).toFixed(1)+'px">Sommet <b>'+cpdC(R.hY)+'</b></span>';
  if(bande)et+='<span class="cpd-et rec" style="left:'+((X(kA)+X(kB))/2).toFixed(1)+'px;top:'+Y(pA-rec).toFixed(1)+'px">Recul <b>'+cpdC(-rec)+'</b></span>';
  P.forEach(function(x){if(x.po||x.so)et+='<span class="cpd-et po" style="left:'+X(x.k).toFixed(1)+'px;top:'+Y(x.y).toFixed(1)+'px">'
    +(x.po?'Payout <b>'+cptM(x.po)+'</b>':'')+(x.po&&x.so?' · ':'')+(x.so?'Payé avec le solde <b>'+cptM(x.so)+'</b>':'')+'</span>'});
  var dr=P[n-1];
  et+='<span class="cpd-et der tg '+cpdTon(dr.y)+'" style="left:'+(W-gR+2)+'px;top:'+Y(dr.y).toFixed(1)+'px">'+cptS(dr.y)+'</span>'
    +'<span class="cpd-et vt" style="left:'+(W-gR+2)+'px;top:0"></span>';
  plot.style.height=H+'px';
  plot.innerHTML=s+'<div class="cpd-ets">'+et+'</div><div class="cpd-tip" role="status"></div>';
  plot._geo={X:X,Y:Y,step:step,gL:gL,gR:gR,W:W,top:top,H1:H1};plot._P=P;plot._E=E;
  if(redessin)plot.classList.add('sans-anim');
}
function cpdRecul(P){
  var c=0,pic=0,kPic=0,rec=0,kA=0,kB=0,pA=0,hY=0,kH=0,base=0;
  // en coordonnées de la courbe : le cumul moins ce qui a été retiré avant (la même chose qu'y, sans la marche du payout)
  P.forEach(function(x){
    var y=x.cum-base;
    if(y>pic){pic=y;kPic=x.k}
    if(pic-y>rec){rec=pic-y;kA=kPic;kB=x.k;pA=pic}
    if(x.y>hY){hY=x.y;kH=x.k}
    var dp=(x.po||0)+(x.so||0);if(dp){base+=dp;pic-=dp}
  });
  return {pic:pic,kPic:kPic,rec:rec,kA:kA,kB:kB,pA:pA,hY:hY,kH:kH};
}
function cpdTipHTML(E,x){
  var M=cpdMots(), fin=E.ph==='funded', h='<u>'+M.Un+' '+x.k+(x.date?' · '+cptE(cpdJour(x.date)):'')+'</u>'
    +'<span><em>P&amp;L '+M.de+'</em><b class="'+(x.v>0?'hausse':x.v<0?'baisse':'')+'">'+cptS(x.v)+'</b></span>'
    +'<span><em>'+(fin?'Gain dans le compte':'Cumul')+'</em><b>'+cptS(x.y)+'</b></span>';
  if(x.po)h+='<span><em>Payout retiré</em><b>'+cptM(x.po)+'</b></span>';
  if(x.so)h+='<span><em>Payé avec le solde</em><b>'+cptM(x.so)+'</b></span>';
  if(x.tv)h+='<span><em>Carnet</em><b>'+x.tv.n+' trade'+(x.tv.n>1?'s':'')+' · '+Math.round(x.tv.g/x.tv.n*100)+' % gagnés</b></span>';
  if(x.d&&x.d.score)h+='<span><em>Note</em><b>'+x.d.score+'/10</b></span>';
  return h+(M.S==='S'?'<small>Clic : ouvrir la séance</small>':'');
}
function cpdViser(plot,j){
  var P=plot._P,E=plot._E,g=plot._geo;if(!P||!g)return;
  var tip=plot.querySelector('.cpd-tip'), vx=plot.querySelector('.cpd-vx');
  plot.querySelectorAll('.cpd-pt.on,.cpd-bar.on').forEach(function(e){e.classList.remove('on')});
  if(j<0||j>=P.length){plot.classList.remove('vise');if(tip)tip.classList.remove('on');CPD.sel=-1;return}
  CPD.sel=j;var x=P[j], cx=g.X(x.k);
  plot.classList.add('vise');
  if(vx){vx.setAttribute('x1',cx);vx.setAttribute('x2',cx)}
  plot.querySelectorAll('[data-k="'+j+'"]').forEach(function(e){e.classList.add('on')});
  var cy=g.Y(x.y), vy=plot.querySelector('.cpd-vy'), vt=plot.querySelector('.cpd-et.vt');
  if(vy){vy.setAttribute('y1',cy);vy.setAttribute('y2',cy)}
  if(vt){vt.textContent=cptS(x.y);vt.style.top=cy.toFixed(1)+'px'}
  if(tip){tip.innerHTML=cpdTipHTML(E,x);tip.classList.add('on');tip.style.left=(g.gL+4)+'px';tip.style.top='0px'}
}
function cpdBrancherPlot(plot,E,P){
  var kDe=function(e){var g=plot._geo;if(!g)return -1;var r=plot.getBoundingClientRect(), x=e.clientX-r.left;if(x<g.gL-4||x>g.W-g.gR+4)return -1;return Math.max(0,Math.min(plot._P.length-1,Math.floor((x-g.gL)/g.step)))};
  plot.addEventListener('pointermove',function(e){cpdViser(plot,kDe(e))});
  plot.addEventListener('pointerleave',function(){if(document.activeElement!==plot)cpdViser(plot,-1)});
  plot.addEventListener('click',function(e){var k=kDe(e);if(k>=0&&plot._P[k])cptAllerSeance(plot._P[k].i)});
  plot.addEventListener('blur',function(){cpdViser(plot,-1)});
  plot.addEventListener('keydown',function(e){
    var n=plot._P.length, j=CPD.sel;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();j=j<0?(e.key==='ArrowRight'?0:n-1):Math.max(0,Math.min(n-1,j+(e.key==='ArrowRight'?1:-1)));cpdViser(plot,j)}
    else if(e.key==='Home'||e.key==='End'){e.preventDefault();cpdViser(plot,e.key==='Home'?0:n-1)}
    else if(e.key==='Enter'&&j>=0){e.preventDefault();cptAllerSeance(plot._P[j].i)}
    else if(e.key==='Escape')cpdViser(plot,-1);
  });
}
function cpdCourbeKs(E,P){
  var R=cpdRecul(P), pic=R.hY, kp=R.kH, rec=R.rec, ka=R.kA, kb=R.kB;
  var g=P.filter(function(x){return x.v>0}), p=P.filter(function(x){return x.v<0});
  var sg=g.reduce(function(s,x){return s+x.v},0), sp=p.reduce(function(s,x){return s+x.v},0);
  var pf=sp?Math.abs(sg/sp):0, moy=P.length?P.reduce(function(s,x){return s+x.v},0)/P.length:0;
  var k=function(lab,val,sub,cls){return '<span class="cpd-k'+(cls?' '+cls:'')+'"><em>'+lab+'</em><b>'+val+'</b><small>'+sub+'</small></span>'};
  var M=cpdMots();
  return k('Sommet',pic>0?cptS(pic):'—',pic>0?M.un+' '+kp:'pas encore au-dessus du départ',pic>0?'v':'')
    +k('Plus gros recul',rec>0?cptS(-rec):'—',rec>0?(ka?M.du+ka:'du départ')+' '+(M.S==='S'?'à la ':'au ')+kb:'aucun recul',rec>0?'r':'')
    +k(M.vert,P.length?Math.round(g.length/P.length*100)+' %':'—',g.length+' sur '+P.length)
    +k('Gain / perte moyens',(g.length?cpdC(sg/g.length):'—')+' / '+(p.length?cpdC(sp/p.length):'—'),pf?M.pf+' '+pf.toFixed(2).replace('.',','):M.perd)
    +k(M.par,P.length?cptS(moy):'—','en moyenne',moy>0?'v':moy<0?'r':'');
}
function cpdTableHTML(E,P){
  var fin=E.ph==='funded';
  var M=cpdMots();
  return '<div class="cpd-tab"><table><caption>'+M.tab+'</caption><thead><tr><th scope="col">'+M.Un+'</th><th scope="col">Date</th><th scope="col" class="r">P&amp;L</th>'
    +(fin?'<th scope="col" class="r">Payout</th>':'')+'<th scope="col" class="r">'+(fin?'Dans le compte':'Cumul')+'</th></tr></thead><tbody>'
    +P.map(function(x){return '<tr><td>'+M.S+x.k+'</td><td>'+cptE(cpdJour(x.date)||'—')+'</td><td class="r '+(x.v>0?'hausse':x.v<0?'baisse':'')+'">'+cptS(x.v)+'</td>'
      +(fin?'<td class="r">'+(x.po?cptM(x.po):'')+(x.so?(x.po?' · ':'')+cptM(x.so)+' payés avec le solde':'')+'</td>':'')+'<td class="r">'+cptS(x.y)+'</td></tr>'}).join('')
    +'</tbody></table></div>';
}
function cpdTableau(){CPD.tab=!CPD.tab;var h=document.getElementById('cpd-courbe');if(h)h.dataset.sig='';var d=getUserData();if(d&&currentAccount&&d.accounts[currentAccount]){var E=cptEtat(currentAccount,d,currentPhase);cpdCourbeRendre(cpdCorps(),E)}}

/* ══ 3. Les séances au calendrier, mois par mois ══
   Chaque mois en grille (lundi d'abord), une case par jour tradé : le remplissage gris d'Apple, son P&L en
   vert ou en rouge (rien d'autre n'est coloré), son rang de séance, un losange gris les jours de payout ;
   la semaine se totalise à droite. Deux mois côte à côte (un au téléphone), ‹ › pour remonter. Dessous :
   par jour de la semaine et semaine par semaine, en barres pleines de part et d'autre de zéro. */
var CPD_MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function cpdIso(t){return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}
function cpdCalHTML(E,larg){
  var par={}, poJ={};
  E.days.forEach(function(d,i){
    var k=String(d.date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||!cptFaite(d))return;
    var o=par[k]||(par[k]={pl:0,i:i,n:0,k:0});o.pl+=parseFloat(d.pl)||0;o.n++;
  });
  var rang=0;E.days.forEach(function(d,i){if(cptFaite(d)){rang++;var k=String(d.date||'').slice(0,10);if(par[k]&&par[k].i===i)par[k].k=rang}});
  (E.pay||[]).forEach(function(p){if(p.date)poJ[p.date]=(poJ[p.date]||0)+p.montant});
  var ks=Object.keys(par).sort();if(!ks.length)return '';
  var auj=typeof todayISO==='function'?todayISO():cpdIso(new Date());
  var der=ks[ks.length-1], recent=E.st==='active'&&(cptJours(der,auj)||0)<=45;
  var finM=(recent&&auj>der?auj:der).slice(0,7), m0=ks[0].slice(0,7), mois=[];
  for(var y=+m0.slice(0,4),mo=+m0.slice(5,7);(y+'-'+String(mo).padStart(2,'0'))<=finM;mo++){if(mo>12){mo=1;y++}var mk=y+'-'+String(mo).padStart(2,'0');if(mk>finM)break;mois.push(mk)}
  var V=larg>=860?2:1, max=Math.max(0,mois.length-V);
  // Un autre compte, ou un mois de plus ou de moins : retour aux derniers mois.
  var cle=E.n+'|'+E.ph+'|'+mois.length+'|'+V;if(CPD.cle!==cle){CPD.cle=cle;CPD.mois=null}
  var deb=CPD.mois==null?max:Math.max(0,Math.min(max,CPD.mois));CPD.mois=deb;
  var vis=mois.slice(deb,deb+V), cases=0;
  var html=vis.map(function(mk,mi){
    var y=+mk.slice(0,4), m=+mk.slice(5,7)-1, t1=new Date(y,m,1), nbJ=new Date(y,m+1,0).getDate(), dec=(t1.getDay()+6)%7;
    var tot=0,nS=0,nV=0;
    var g='<span class="cpd-mj">L</span><span class="cpd-mj">M</span><span class="cpd-mj">M</span><span class="cpd-mj">J</span><span class="cpd-mj">V</span><span class="cpd-mj we">S</span><span class="cpd-mj we">D</span><span class="cpd-mj sem">Sem.</span>';
    var lignes=Math.ceil((dec+nbJ)/7);
    for(var r=0;r<lignes;r++){
      var sTot=0,sN=0;
      for(var c=0;c<7;c++){
        var j=r*7+c-dec+1, d=r*7+c;
        if(j<1||j>nbJ){g+='<span class="cpd-j hors"></span>';continue}
        var k=mk+'-'+String(j).padStart(2,'0'), o=par[k], we=c>=5, cls=(we?' we':'')+(k===auj?' auj':'')+(k>auj?' futur':'');
        if(o){
          tot+=o.pl;nS++;if(o.pl>0)nV++;sTot+=o.pl;sN++;cases++;
          var tip='Séance '+o.k+' · '+cpdJour(k)+' · '+cptS(o.pl)+(o.n>1?' ('+o.n+' séances)':'')+(poJ[k]?' · payout '+cptM(poJ[k]):'');
          g+='<button type="button" class="cpd-j '+cpdTon(o.pl)+cls+(poJ[k]?' po':'')+'" style="--r:'+r+';--c:'+c+'" data-tip="'+cptE(tip)+'" aria-label="'+cptE(tip)+'" onclick="cptAllerSeance('+o.i+')">'
            +'<i>'+j+'</i><b>'+cpdC(o.pl)+'</b><em>S'+o.k+'</em></button>';
        }else g+='<span class="cpd-j'+cls+'" style="--r:'+r+';--c:'+c+'"><i>'+j+'</i></span>';
      }
      g+='<span class="cpd-w '+(sN?cpdTon(sTot):'')+'">'+(sN?'<b>'+cpdC(sTot)+'</b><em>'+sN+' séance'+(sN>1?'s':'')+'</em>':'')+'</span>';
    }
    return '<div class="cpd-m" style="--mi:'+mi+'"><div class="cpd-m-h"><b>'+cpdMaj(CPD_MOIS[m])+' '+y+'</b>'
      +(nS?'<span><b class="'+(tot>0?'hausse':tot<0?'baisse':'')+'">'+cptS(tot)+'</b><em>'+nS+' séance'+(nS>1?'s':'')+' · '+nV+' verte'+(nV>1?'s':'')+'</em></span>':'<span><em>aucune séance</em></span>')+'</div>'
      +'<div class="cpd-m-g">'+g+'</div></div>';
  }).join('');
  var tv=0,tr=0;ks.forEach(function(k){if(par[k].pl>0)tv++;else if(par[k].pl<0)tr++});
  var nav=mois.length>V?'<span class="cpd-cal-nav"><button type="button" class="cpd-rd" aria-label="Mois précédent" '+(deb<=0?'disabled':'')+' onclick="cpdMoisDecaler(-1)">'+cpdIco('chev-g')+'</button>'
    +'<em>'+(deb+1)+(V>1?'–'+(deb+V):'')+' sur '+mois.length+' mois</em>'
    +'<button type="button" class="cpd-rd" aria-label="Mois suivant" '+(deb>=max?'disabled':'')+' onclick="cpdMoisDecaler(1)">'+cpdIco('chev-d')+'</button></span>':'';
  return cpdTete('cal','Les séances au calendrier',ks.length+' jour'+(ks.length>1?'s':'')+' tradé'+(ks.length>1?'s':'')+' · <b class="hausse">'+tv+' vert'+(tv>1?'s':'')+'</b> · <b class="baisse">'+tr+' rouge'+(tr>1?'s':'')+'</b>',nav)
    +'<div class="cpd-mois v'+V+'">'+html+'</div>'
    +'<div class="cpd-cal-b">'+cpdSemaineHTML(par,ks)+cpdSemainesHTML(par,ks)+'</div>';
}
CPT_IC['chev-g']='<path d="M9.8 3.4L5.2 8l4.6 4.6"/>';
CPT_IC['chev-d']='<path d="M6.2 3.4L10.8 8l-4.6 4.6"/>';
function cpdMoisDecaler(s){CPD.mois=(CPD.mois||0)+s;var d=getUserData();if(d&&currentAccount&&d.accounts[currentAccount]){var h=document.getElementById('cpt-fcal');if(h){h.classList.add('glisse-'+(s>0?'d':'g'));setTimeout(function(){h.classList.remove('glisse-d','glisse-g')},500)}cptCalRendre(cptEtat(currentAccount,d,currentPhase))}}
// Par jour de la semaine : ce que chaque jour a rapporté, en colonnes de part et d'autre de zéro.
function cpdSemaineHTML(par,ks){
  var sem=[0,1,2,3,4,5,6].map(function(){return {n:0,s:0,v:0}});
  ks.forEach(function(k){var w=(new Date(k+'T00:00:00').getDay()+6)%7;sem[w].n++;sem[w].s+=par[k].pl;if(par[k].pl>0)sem[w].v++});
  var mx=1,top=-1,ts=-Infinity,neg=false,pos=false;sem.forEach(function(x,i){mx=Math.max(mx,Math.abs(x.s));if(x.s<0)neg=true;if(x.s>0)pos=true;if(x.n&&x.s>ts){ts=x.s;top=i}});
  // Tout au-dessus de zéro (ou tout en dessous) : la ligne de base passe au bord, les barres prennent toute la hauteur.
  var sens=neg&&pos?'mix':neg?'neg':'pos';
  var N=['Lun.','Mar.','Mer.','Jeu.','Ven.','Sam.','Dim.'], L=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
  var cols=sem.map(function(x,i){
    if(i>=5&&!x.n)return '';
    var h=x.n?Math.max(3,Math.abs(x.s)/mx*100):0, t=L[i]+' · '+(x.n?cptS(x.s)+' sur '+x.n+' séance'+(x.n>1?'s':'')+' · '+x.v+' verte'+(x.v>1?'s':''):'aucune séance');
    return '<span class="cpd-dj'+(x.n?'':' vide')+(i===top&&ts>0?' top':'')+'" style="--k:'+i+'" data-tip="'+cptE(t)+'" aria-label="'+cptE(t)+'" role="img">'
      +'<span class="cpd-dj-c"><i class="'+cpdTon(x.s)+(x.s<0?' dn':'')+'" style="--h:'+h.toFixed(1)+'%"></i></span>'
      +'<b class="'+(x.s>0?'hausse':x.s<0?'baisse':'')+'">'+(x.n?cpdC(x.s):'—')+'</b><em>'+N[i]+'</em><small>'+(x.n?x.n+' séance'+(x.n>1?'s':''):'')+'</small></span>';
  }).join('');
  return '<div class="cpd-bloc"><span class="cpd-lab">Par jour de la semaine</span><div class="cpd-djs '+sens+'">'+cols+'</div></div>';
}
// Semaine par semaine : les 8 dernières, une barre de part et d'autre d'un axe.
function cpdSemainesHTML(par,ks){
  var S={};
  ks.forEach(function(k){var t=new Date(k+'T00:00:00');t.setDate(t.getDate()-(t.getDay()+6)%7);var w=cpdIso(t);var o=S[w]||(S[w]={s:0,n:0});o.s+=par[k].pl;o.n++});
  var l=Object.keys(S).sort().slice(-8), mx=1;l.forEach(function(w){mx=Math.max(mx,Math.abs(S[w].s))});
  var rows=l.map(function(w,i){var o=S[w], p=Math.max(2,Math.abs(o.s)/mx*100);
    return '<div class="cpd-sw" style="--k:'+i+'"><em>Sem. du '+cptE(cptDate(w))+'</em><span class="cpd-sw-t"><i class="'+cpdTon(o.s)+'" style="--w:'+p.toFixed(1)+'%"></i></span>'
      +'<b class="'+(o.s>0?'hausse':o.s<0?'baisse':'')+'">'+cptS(o.s)+'</b><small>'+o.n+' séance'+(o.n>1?'s':'')+'</small></div>'}).join('');
  return '<div class="cpd-bloc"><span class="cpd-lab">Semaine par semaine</span><div class="cpd-sws">'+rows+'</div></div>';
}

/* ══ 4. Le carnet de trades ══
   Les briques du carnet (le net, les cadrans, les mesures, le graphique, les séances) sont les mêmes
   pour le compte entier et pour une séance : elles sont redessinées ici, et valent pour les deux. */
// Les trades du carnet, rangés par jour (pour la courbe et le journal des séances).
function cpdTvParJour(E){
  var pd=E.pd, tr=pd&&pd.tv&&Array.isArray(pd.tv.trades)?pd.tv.trades:[];
  if(!tr.length)return {};
  var taux=tvTauxFn(pd,E.a), o={};
  tr.forEach(function(t){var x=o[t.date]||(o[t.date]={n:0,g:0,net:0,l:[]});var v=tvNet(t,taux);x.n++;if(v>0)x.g++;x.net+=v;x.l.push({t:t,v:v})});
  Object.keys(o).forEach(function(k){o[k].l.sort(function(a,b){return String(a.t.t0).localeCompare(String(b.t.t0))})});
  return o;
}
function cpdFraisContrat(R){return R.contrats?R.frais/R.contrats:0}
function cpdTvNet(R,taux,sous){
  var brut=R.brut, fr=R.frais, net=R.net, w1, w2, c1, c2;
  // La cascade : du brut, les frais mordent la fin ; ce qui reste est le net.
  if(brut>0&&net>=0){w1=net/brut*100;w2=fr/brut*100;c1='g';c2='p'}
  else if(brut>0){w1=0;w2=100;c1='g';c2='p'}
  else{var t=Math.abs(brut)+fr||1;w1=Math.abs(brut)/t*100;w2=fr/t*100;c1='p';c2='p2'}
  var fc=cpdFraisContrat(R);
  return '<div class="cpd-tvn">'
    +'<div class="cpd-tvn-g"><em>P&amp;L net · après frais</em><b class="'+(net>0?'hausse':net<0?'baisse':'')+'" data-v="'+net.toFixed(2)+'">'+tvSigne(net)+'</b><small>'+cptE(sous)+'</small></div>'
    +'<div class="cpd-casc"><div class="cpd-casc-l">'
      +'<span><em>Brut (CSV)</em><b class="'+(brut>0?'hausse':brut<0?'baisse':'')+'">'+tvSigne(brut)+'</b></span><i aria-hidden="true">−</i>'
      +'<span><em>Frais &amp; commissions</em><b class="baisse">−'+tvUsd(fr)+'</b></span><i aria-hidden="true">=</i>'
      +'<span><em>Net</em><b class="'+(net>0?'hausse':net<0?'baisse':'')+'">'+tvSigne(net)+'</b></span></div>'
      +'<div class="cpd-casc-b" role="img" aria-label="Sur le brut, les frais pèsent '+(brut>0?Math.round(fr/brut*100)+' %':'en plus de la perte')+'"><i class="'+c1+'" style="--w:'+w1.toFixed(1)+'%"></i><i class="'+c2+'" style="--w:'+w2.toFixed(1)+'%"></i></div>'
      +'<small>'+(brut>0?'Les frais prennent <b>'+Math.round(fr/brut*100)+' %</b> du brut':'Les frais s’ajoutent à la perte')+' · '+R.contrats+' contrat'+(R.contrats>1?'s':'')+(fc?' × '+tvUsd(fc)+' A/R':'')+'</small></div>'
    +'<div class="cpd-tvn-k">'
      +'<span class="cpd-k"><em>Espérance par trade</em><b class="'+(R.esper>0?'hausse':R.esper<0?'baisse':'')+'">'+tvSigne(R.esper)+'</b><small>sur '+R.n+' trade'+(R.n>1?'s':'')+'</small></span>'
      +'<span class="cpd-k"><em>Profit factor des trades</em><b>'+(R.pf?R.pf.toFixed(2).replace('.',','):'—')+'</b><small>'+(R.pf>=1?'les gains couvrent les pertes':R.pf?'les pertes pèsent plus':'aucune perte')+'</small></span>'
    +'</div></div>';
}
/* Les trois cadrans du carnet (choix de l'utilisateur : l'anneau à crans « pas au style d'Apple, faut changer ») :
   la réussite dans l'anneau d'Activité partagé (gagnés en vert, breakeven en orange, perdus en rouge, apAnneau) ;
   le sens des positions en gris — un long ou un short n'est ni un gain ni une perte — et la réussite de chacun en
   piste (apProg) ; le gain moyen contre la perte moyenne en barres pleines de part et d'autre d'un axe gris. */
function cpdTvCadrans(R){
  var ech=Math.max(R.moyG,Math.abs(R.moyP))||1, an=cpdAp('apAnneau'), pg=cpdAp('apProg');
  var reussite='<div class="cpd-tvc r"><span class="cpd-lab">Réussite</span><div class="cpd-tvc-f">'
    +an([{v:R.g,t:'pos'},{v:R.be,t:'ora'},{v:R.p,t:'neg'}],{ep:11,w:108,cls:'cpd-an',c:'<b>'+Math.round(R.tauxG)+' %</b><em>gagnés</em>',lib:Math.round(R.tauxG)+' % des trades gagnés'})
    +'<span class="cpd-leg">'
      +'<span><i class="g"></i>Gagnés<b>'+R.g+'</b><em>'+tvPct(R.tauxG)+'</em></span>'
      +'<span><i class="z"></i>Breakeven<b>'+R.be+'</b><em>'+tvPct(R.tauxBE)+'</em></span>'
      +'<span><i class="p"></i>Perdus<b>'+R.p+'</b><em>'+tvPct(R.tauxP)+'</em></span></span></div></div>';
  var sens='<div class="cpd-tvc s"><span class="cpd-lab">Sens des positions</span>'
    +'<div class="cpd-ls" role="img" aria-label="'+Math.round(R.pcLong)+' % de longs, '+Math.round(R.pcShort)+' % de shorts"><i class="l" style="--w:'+R.pcLong.toFixed(1)+'%"></i><i class="s" style="--w:'+R.pcShort.toFixed(1)+'%"></i></div>'
    +'<div class="cpd-ls-l">'
      +'<span><em><i class="cpd-ls-k l" aria-hidden="true"></i>▲ Long</em><b>'+R.longs+'</b><small>'+tvPct(R.pcLong)+' des trades</small>'+pg(R.reussiteLong/100,{t:'pos',h:5,cls:'cpd-ls-p',tip:'Réussite des longs : '+Math.round(R.reussiteLong)+' %'})+'<small>'+Math.round(R.reussiteLong)+' % gagnés</small></span>'
      +'<span><em><i class="cpd-ls-k s" aria-hidden="true"></i>▼ Short</em><b>'+R.shorts+'</b><small>'+tvPct(R.pcShort)+' des trades</small>'+pg(R.reussiteShort/100,{t:'pos',h:5,cls:'cpd-ls-p',tip:'Réussite des shorts : '+Math.round(R.reussiteShort)+' %'})+'<small>'+Math.round(R.reussiteShort)+' % gagnés</small></span>'
    +'</div></div>';
  var bal='<div class="cpd-tvc b"><span class="cpd-lab">Gain moyen contre perte moyenne</span>'
    +'<div class="cpd-bal" role="img" aria-label="Perte moyenne '+tvUsd(R.moyP)+', gain moyen '+tvUsd(R.moyG)+'"><span class="p"><i style="--w:'+(Math.abs(R.moyP)/ech*100).toFixed(1)+'%"></i></span><span class="axe"></span><span class="g"><i style="--w:'+(R.moyG/ech*100).toFixed(1)+'%"></i></span></div>'
    +'<div class="cpd-bal-l"><span><em>Perte moyenne</em><b class="baisse">'+tvUsd(R.moyP)+'</b><small>'+tvPts(R.moyPtsP)+' pts</small></span>'
      +'<span class="d"><em>Gain moyen</em><b class="hausse">'+tvUsd(R.moyG)+'</b><small>'+tvPts(R.moyPtsG)+' pts</small></span></div>'
    +'<div class="cpd-bal-r">Ratio gain / perte <b>'+(R.ratio?R.ratio.toFixed(2).replace('.',','):'—')+'</b><em>'+(R.ratio>=1?'tes gains sont plus grands que tes pertes':R.ratio?'tes pertes sont plus grandes que tes gains':'')+'</em></div></div>';
  return '<div class="cpd-tvcs">'+reussite+sens+bal+'</div>';
}
function cpdTvGrille(R,jour){
  var c=function(l,v,cls,sub){return '<span class="cpd-k'+(cls?' '+cls:'')+'"><em>'+l+'</em><b>'+v+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span>'};
  return '<div class="cpd-tvg">'
    +(jour?c('Trades',R.n,'',R.g+' gagnés'):c('Séances',R.jours,'',R.n+' trades'))
    +c('Contrats',R.contrats,'','clip moyen '+(Math.round(R.moyClip*100)/100).toString().replace('.',','))
    +c('Durée moyenne',tvDuree(R.moySec),'','par trade')
    +c('Meilleur trade',tvSigne(R.best),'v')
    +c('Pire trade',tvSigne(R.pire),'r')
    +c('Frais / trade',tvUsd(R.fraisTrade),'',R.brut>0?tvPct(R.frais/R.brut*100)+' du brut':'')
    +c('Max run-up',tvUsd(R.runup),'v','plus forte remontée')
    +c('Max drawdown',tvUsd(R.dd),'r','plus fort recul')
    +c('Série gagnante',R.serieG,'v','d’affilée')
    +c('Série perdante',R.serieP,'r','d’affilée')
    +'</div>';
}
/* Trade par trade (choix de l'utilisateur, d'après sa capture) : une barre par trade, partie de zéro — verte au-dessus,
   rouge en dessous —, graduations à gauche, quadrillage plein et discret, heures en bas ; un trade nul est un petit trait
   orange. Les barres sont pleines et dessinées en SVG (coins arrondis d'Apple, en pourcentages : elles suivent la largeur) ;
   par-dessus, une colonne transparente par trade (.tv-bar) porte la bulle du trade (tvBrancherTip) et, au survol, les
   autres barres passent à une teinte pleine plus sourde (cpdTptViser). Une séance de 16 trades au plus a une carte par
   trade : neutre, le résultat en vert ou en rouge, le sens en gris (un long n'est pas un gain). */
function cpdTvCourbe(trades,taux,titre,val){
  if(!trades.length)return '';
  var cum=0, P=trades.map(function(t,i){var n=tvNet(t,taux);cum=Math.round((cum+n)*100)/100;return {i:i,t:t,net:n,cum:cum}});
  var n=P.length, peu=n<=16, dense=n>60;
  var mx=0, mn=0;P.forEach(function(p){mx=Math.max(mx,p.net);mn=Math.min(mn,p.net)});
  var G=cpdGrad(mn,mx,4);mx=Math.max(mx,G.l[G.l.length-1]);mn=Math.min(mn,G.l[0]);
  var e=(mx-mn)||1, Y=function(v){return (mx-v)/e*100}, z=Y(0);
  var pas=Math.max(1,Math.ceil(n/(peu?n:9))), cols='', barres='', heures='';
  // la barre occupe le milieu de sa colonne ; serrées, elles gardent un écart
  var ins=peu?.24:dense?.12:.2, bw=(1-2*ins)/n*100, rx=dense?1.5:peu?4:3;
  P.forEach(function(p){
    var h=Math.abs(p.net)/e*100, x=((p.i+ins)/n*100).toFixed(3), k=Math.min(p.i,90);
    if(h<.6)barres+='<rect class="z" data-k="'+p.i+'" x="'+x+'%" y="'+z.toFixed(3)+'%" width="'+bw.toFixed(3)+'%" height="3" rx="1.5" transform="translate(0 -1.5)"/>';
    else barres+='<rect class="'+(p.net>0?'g up':'p dn')+'" data-k="'+p.i+'" x="'+x+'%" y="'+(p.net>=0?Y(p.net):z).toFixed(3)+'%" width="'+bw.toFixed(3)+'%" height="'+h.toFixed(3)+'%" rx="'+rx+'" style="--k:'+k+'"/>';
    cols+='<div class="tv-bar cpd-wf-c" data-k="'+p.i+'"'
      +' data-n="'+(p.i+1)+'" data-h="'+esc(String(p.t.t0||'').slice(0,8))+' → '+esc(String(p.t.t1||'').slice(0,8))+'"'
      +' data-s="'+(p.t.sens==='L'?'LONG':'SHORT')+'" data-q="'+p.t.qty+'" data-net="'+p.net.toFixed(2)+'" data-cum="'+p.cum.toFixed(2)+'"'
      +' data-e="'+tvPrix(p.t.ent)+'" data-x="'+tvPrix(p.t.sor)+'" data-d="'+esc(tvDuree(p.t.sec))+'"></div>';
    if(p.i%pas===0)heures+='<span style="left:'+((p.i+.5)/n*100).toFixed(2)+'%">'+esc(String(p.t.t0||'').slice(0,5))+'</span>';
  });
  var ax='', gr='';
  G.l.forEach(function(v){if(v<mn-1e-9||v>mx+1e-9)return;var y=Y(v).toFixed(2);ax+='<span style="top:'+y+'%">'+cpdC(v)+'</span>';gr+='<i style="top:'+y+'%"'+(Math.abs(v)<1e-9?' class="zero"':'')+'></i>'});
  var t=/history|cumulé, frais/i.test(titre||'')?'Trade par trade':/séance/i.test(titre||'')?'La séance, trade par trade':(titre||'');
  var der=P[n-1], g=P.filter(function(p){return p.net>0}).length;
  var cartes='';
  if(peu)cartes='<div class="cpd-trs">'+P.map(function(p){
    var pts=tvPoints(p.t), L=p.t.sens==='L';
    return '<div class="cpd-tr '+cpdTon(p.net)+'" style="--k:'+p.i+'"><div class="cpd-tr-h"><b>#'+(p.i+1)+'</b><em>'+esc(String(p.t.t0||'').slice(0,5))+'</em>'
      +'<span class="cpd-sens">'+(L?'▲ Long':'▼ Short')+'</span></div>'
      +'<b class="cpd-tr-v '+(p.net>0?'hausse':p.net<0?'baisse':'nul')+'">'+tvSigne(p.net)+'</b>'
      +'<div class="cpd-tr-m"><span>'+p.t.qty+' contrat'+(p.t.qty>1?'s':'')+'</span><span class="'+(pts>0?'hausse':pts<0?'baisse':'')+'">'+tvPts(pts)+' pts</span><span>'+esc(tvDuree(p.t.sec))+'</span></div>'
      +'<div class="cpd-tr-c"><em>cumul</em><b class="'+(p.cum>0?'hausse':p.cum<0?'baisse':'')+'">'+tvSigne(p.cum)+'</b></div></div>'}).join('')+'</div>';
  return '<div class="cpd-tvb cpd-tpt'+(peu?' peu':'')+(dense?' dense':'')+'">'
    +'<div class="cpd-tvb-h"><span><b>'+cptE(t)+'</b><em>'+n+' trade'+(n>1?'s':'')+' · '+g+' gagnant'+(g>1?'s':'')+'</em></span><span class="cpd-tvb-v '+(der.cum>0?'hausse':der.cum<0?'baisse':'')+'">'+cptE(val||'')+'</span></div>'
    +'<div class="cpd-tpt-p"><div class="cpd-tvb-y">'+ax+'</div><div class="cpd-tpt-z">'
      +'<div class="cpd-wf-g" aria-hidden="true">'+gr+'</div>'
      +'<svg class="cpd-tpt-s" width="100%" height="100%" aria-hidden="true" focusable="false">'+barres+'</svg>'
      +'<div class="cpd-wf">'+cols+'</div>'
      +'<div class="cpd-tpt-x" aria-hidden="true">'+heures+'</div>'
    +'</div></div>'
    +cartes
    +'</div>';
}
/* Les graphiques en barres SVG à colonnes de survol (trade par trade, le matelas séance après séance, la répartition de
   la fenêtre « agrandir ») : au survol ou au focus d'une colonne, sa barre garde sa couleur et les autres passent à une
   teinte pleine plus sourde (jamais d'opacité). */
var CPD_VISE=[['.cpd-tpt','.cpd-wf-c'],['.cpd-dd-hb','.cpd-dd-hk>button'],['.cpg-rp','.cpg-rp-k>span']];
(function(){
  var cour=null;
  function trouve(t){
    if(!t||!t.closest)return null;
    for(var i=0;i<CPD_VISE.length;i++){var c=t.closest(CPD_VISE[i][0]+' '+CPD_VISE[i][1]);if(c)return {c:c,z:c.closest(CPD_VISE[i][0])}}
    return null;
  }
  function viser(o){
    var c=o&&o.c;if(cour===c)return;
    if(cour&&cour._z){cour._z.classList.remove('vise');cour._z.querySelectorAll('svg rect.on').forEach(function(r){r.classList.remove('on')})}
    cour=c;
    if(c){c._z=o.z;o.z.classList.add('vise');var r=o.z.querySelector('svg rect[data-k="'+c.getAttribute('data-k')+'"]');if(r)r.classList.add('on')}
  }
  window.cpdViserBarre=function(e){viser(trouve(e))};
  document.addEventListener('pointerover',function(e){viser(trouve(e.target))},true);
  document.addEventListener('focusin',function(e){viser(trouve(e.target))});
  document.addEventListener('focusout',function(e){if(cour&&e.target===cour)viser(null)});
  document.documentElement.addEventListener('pointerleave',function(){viser(null)});
})();
// Le code-barres des trades d'une séance : les barres pleines d'Apple autour d'une ligne de zéro (apBarres).
function cpdMiniCode(l,max){
  if(!l.length)return '';
  l=l.slice(0,max||40);
  // jamais plus large que sa colonne (120 px), jamais plus étroit que 48 px : les barres partent de la gauche
  var n=l.length, bw=n>24?2:n>14?3:5, gap=n>24?1:2;
  return cpdAp('apBarres')(l.map(function(x){return {v:Math.round(x.v*100)/100}}),{w:Math.max(48,n*(bw+gap)-gap),h:26,gap:gap,max:bw,r:n>24?1:1.5,gauche:true,cls:'cpd-mc'});
}
/* Séance par séance : une liste groupée d'Apple — le jour, le code-barres de ses trades, ce qu'elle a donné, le net, et le
   chevron à droite qui pivote quand la séance se déplie (son tableau de trades). */
function cpdTvSeances(C,taux){
  var S=tvSeances(C.tv.trades,taux);
  return '<div class="cpd-tvss"><span class="cpd-lab">Séance par séance <em>'+S.length+' séance'+(S.length>1?'s':'')+' importée'+(S.length>1?'s':'')+'</em></span><div class="cpd-tvs-g">'+S.map(function(s){
    var cle=currentAccount+'|'+currentPhase+'|'+s.date, plie=tvPlis[cle]?'':' plie';
    var l=s.trades.map(function(t){return {v:tvNet(t,taux)}}), g=l.filter(function(x){return x.v>0}).length, dt=new Date(s.date+'T00:00:00');
    return '<div class="tv-seance cpd-tvs'+plie+'">'
      +'<button type="button" class="tv-s-h" aria-expanded="'+(plie?'false':'true')+'" onclick="tvPlier(\''+s.date+'\')">'
        +'<span class="cpd-tvs-d"><b>'+cptE(cpdMaj(dt.toLocaleDateString('fr-FR',{weekday:'long'})))+'</b><em>'+cptE(cptDate(s.date,true))+'</em></span>'
        +'<span class="cpd-tvs-c">'+cpdMiniCode(l)+'</span>'
        +'<span class="cpd-tvs-n"><b>'+s.trades.length+' trade'+(s.trades.length>1?'s':'')+'</b><em>'+Math.round(g/s.trades.length*100)+' % gagnés · brut '+tvSigne(s.brut)+' · frais −'+tvUsd(s.frais)+'</em></span>'
        +'<span class="tv-s-p '+(s.net>0?'hausse':s.net<0?'baisse':'')+'">'+tvSigne(s.net)+'</span>'
        +'<span class="tv-s-ch" aria-hidden="true"></span>'
      +'</button>'+tvTable(s.trades,taux)+'</div>';
  }).join('')+'</div></div>';
}
(function(){
  var o={b:window.tvBandeau,c:window.tvCadrans,g:window.tvGrille,k:window.tvCourbe,s:window.tvSeancesHTML};
  var env=function(nom,f){var orig=o[nom];return function(){if(!cptV2()||typeof orig!=='function')return orig&&orig.apply(this,arguments);try{return f.apply(this,arguments)}catch(e){console.warn('carnet',e);return orig.apply(this,arguments)}}};
  if(o.b)window.tvBandeau=env('b',cpdTvNet);
  if(o.c)window.tvCadrans=env('c',cpdTvCadrans);
  if(o.g)window.tvGrille=env('g',cpdTvGrille);
  if(o.k)window.tvCourbe=env('k',cpdTvCourbe);
  // (l'épuration : la liste « séance par séance » du carnet redisait le journal, qui montre déjà chaque séance et ses trades)
  if(o.s)window.tvSeancesHTML=env('s',function(){return ''});
})();
// L'en-tête du carnet : la tuile grise, le titre, la phrase, les boutons (importer, réappliquer, vider) à symbole.
function cpdTvTete(){
  var s=document.getElementById('tv-sec');if(!s)return;
  var hd=s.querySelector('.tv-hd');if(!hd)return;
  s.querySelectorAll(':scope>.cpd-dec').forEach(function(x){x.remove()});
  s.classList.add('cpd','cpd-tv');s.setAttribute('data-casse','non');
  var h4=hd.querySelector('h4'), p=hd.querySelector('p');
  if(h4&&!hd.querySelector('.cpd-h-i')){h4.insertAdjacentHTML('beforebegin','<span class="cpd-h-i" aria-hidden="true">'+cpdIco('carnet')+'</span>');}
  if(h4)h4.textContent='Le carnet de trades';
  var d=getUserData(), a=d&&currentAccount&&d.accounts[currentAccount], pd=a&&a[currentPhase], T=pd&&pd.tv&&pd.tv.trades||[];
  if(p){var jours={};T.forEach(function(t){jours[t.date]=1});var nj=Object.keys(jours).length;
    p.textContent=T.length?'Relevé Tradovate · '+T.length+' trade'+(T.length>1?'s':'')+' sur '+nj+' séance'+(nj>1?'s':'')+' : le net après frais, et ce que les chiffres disent de ta façon de trader.'
      :'Importe tes relevés Tradovate : le net après frais de chaque trade, et ce que les chiffres disent de ta façon de trader.'}
  var act=document.getElementById('tv-act');
  if(act)act.querySelectorAll('.tv-b').forEach(function(b){
    if(b.dataset.cpd)return;b.dataset.cpd='1';
    var t=b.textContent, ic=/Importer/.test(t)?'importer':/Réappliquer/.test(t)?'refaire':/Vider/.test(t)?'vider':'';
    if(ic)b.innerHTML=cpdIco(ic)+'<span>'+cptE(t.replace(/^[^A-Za-zÀ-ÿ]+/,''))+'</span>';
  });
}
(function(){
  var oR=window.tvRendre;
  if(typeof oR==='function')window.tvRendre=function(){var r=oR.apply(this,arguments);try{if(cptV2())cpdTvTete()}catch(e){console.warn('carnet',e)}return r};
})();

/* ══ 5. Le journal des séances ══
   Une séance repliée se lit comme une ligne d'une liste d'Apple (choix de l'utilisateur : la petite courbe et la note en
   dix crans « plus d'actualité ») : la page de calendrier de sa date, son rang, le jour et son état (« Positive » en vert,
   sans point), ses horaires et ce qu'elle porte (icônes grises), la petite courbe de ses trades façon Bourse (apSpark), sa
   note dans une petite jauge (apJauge), le P&L en vert ou en rouge, le cumul après elle, et le chevron. */
var CPD_MARQUES={vid:['play','Séance filmée'],hr:['horloge',''],shot:['image','Capture du graphique'],note:['crayon','Notes de session'],vxk:['micro','Vocal'],po:['usd',''],vrf:['regle','Séance vérifiée']};
// La petite courbe d'une séance : le cumul de ses trades, depuis zéro, façon Bourse (trait plein, ligne de départ en filet).
function cpdSpark(l,W,H){
  if(!l||!l.length)return '';
  var c=0, v=[0];l.forEach(function(x){c+=x.v;v.push(Math.round(c*100)/100)});
  return cpdAp('apSpark')(v,{w:W||96,h:H||30,cls:'cpd-sp'});
}
function cpdResume(d,i){
  var data=getUserData(), pd=data.accounts[currentAccount][currentPhase], st=d.status||(d.validated?'validated':''), pl=parseFloat(d.pl)||0;
  if(!CPD.tvj||CPD.tvj.cle!==currentAccount+'|'+currentPhase){var E0={pd:pd,a:data.accounts[currentAccount]};CPD.tvj={cle:currentAccount+'|'+currentPhase,o:cpdTvParJour(E0)}}
  var cum=0;(pd.days||[]).forEach(function(j,k){if(k<=i)cum+=parseFloat(j.pl)||0});
  var m=[];
  if(lienOK(d.video))m.push(['vid',cpdEstYT(d.video)?'Séance filmée · YouTube':'Séance filmée']);
  if(d.notes)m.push(['note','Notes de session']);
  if(Array.isArray(d.vocaux)&&d.vocaux.length)m.push(['vxk',d.vocaux.length+' vocal'+(d.vocaux.length>1?'s':'')+' dans les notes']);
  if(Number(d.payout)>0)m.push(['po','Payout retiré : '+argentDD(Number(d.payout))]);
  // Une séance vérifiée (ses trades viennent de Tradovate par la synchro, outils/tradovate/verifiee.js) : son sceau en tête.
  if(typeof tvvSeance==='function'){
    if(!CPD.tvv||CPD.tvv.cle!==CPD.tvj.cle)CPD.tvv={cle:CPD.tvj.cle,X:tvvCtx(data.accounts[currentAccount],pd)};
    var V=tvvSeance(data.accounts[currentAccount],pd,d,CPD.tvv.X);
    if(V&&V.v)m.unshift(['vrf',tvvTip(V)]);
  }
  var marques=m.map(function(x){var yt=x[0]==='vid'&&cpdEstYT(d.video);
    var ic=yt?CPD_YT:x[0]==='vxk'&&typeof VX_IC!=='undefined'&&VX_IC.micro?VX_IC.micro:x[0]==='vrf'&&typeof tvvSceau==='function'?tvvSceau():cpdIco(CPD_MARQUES[x[0]][0]);
    return '<i class="dm '+x[0]+(yt?' yt':'')+'" data-tip="'+cptE(x[1])+'" aria-label="'+cptE(x[1])+'">'+ic+'</i>'}).join('');
  var et=st==='validated'?['ok','Positive']:st==='failed'?['ko','Négative']:st==='zero'?['eq','Breakeven']:['vide','À saisir'];
  var dt=d.date?new Date(d.date+'T00:00:00'):null, iso=String(d.date||'').slice(0,10), tj=CPD.tvj.o[iso];
  var sc=Number(d.score)||0, pls=plagesDe(d), meta=[];
  if(pls.length)meta.push('<span class="dc-sess" data-tip="'+cptE(plagesTotalTxt(d))+'">'+cpdIco('horloge')+cptE(pls.map(plageTxt).join(' · '))+'</span>');
  if(tj)meta.push('<span>'+cpdIco('carnet')+tj.n+' trade'+(tj.n>1?'s':'')+' · '+Math.round(tj.g/tj.n*100)+' % gagnés</span>');
  else if(!pls.length)meta.push('<span class="sans">'+(d.date?'Aucun relevé importé':'Séance à compléter')+'</span>');
  var ton=pl>0?'g':pl<0?'p':(st==='zero'?'z':'n'), jg=cpdAp('apJauge');
  return '<div class="dc-sum cpd-ds t-'+ton+'" onclick="jourBascule('+i+')">'
    +cpdPage(d.date,'cpd-ds-cal')
    +'<span class="cpd-ds-i">'
      +'<span class="cpd-ds-t"><span class="dc-n">S'+(i+1)+'</span><b>'+(dt?'<span class="lg">'+cptE(cpdMaj(dt.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})))+'</span><span class="ct">'+cptE(cpdMaj(dt.toLocaleDateString('fr-FR',{weekday:'long'})))+'</span>':'Date à renseigner')+'</b><span class="cpd-ds-st '+et[0]+'">'+et[1]+'</span></span>'
      +'<span class="cpd-ds-m">'+meta.join('')+(marques?'<span class="dc-marks">'+marques+'</span>':'')+'</span>'
    +'</span>'
    +'<span class="cpd-ds-c"'+(tj?' data-tip="La séance, trade par trade"':'')+'>'+(tj?cpdSpark(tj.l,96,30):'')+'</span>'
    +'<span class="dc-sc cpd-sc '+(sc?'s'+(sc<=3?'lo':sc<=6?'mi':'hi'):'vide')+'" data-tip="'+(sc?'Note de la séance : '+sc+'/10 · '+CPD_NOTE[sc]:'Séance pas encore notée')+'">'
      +(sc?jg(sc,10,{note:true,w:32,lib:'Note : '+sc+' sur 10'}):jg(0,10,{t:'neu',w:32,txt:'–',lib:'Pas encore notée'}))+'</span>'
    +'<span class="cpd-ds-r"><b class="dc-pl '+(pl>0?'up':pl<0?'down':'')+'">'+(pl?cptS(pl):'—')+'</b><small>cumul '+cptS(cum)+'</small></span>'
    +'<span class="dc-ch" aria-hidden="true"></span>'
    +'</div>';
}
(function(){
  var oJ=window.jourResume, oD=window.renderDays;
  if(typeof oJ==='function')window.jourResume=function(d,i){if(!cptV2())return oJ.apply(this,arguments);try{return cpdResume(d,i)}catch(e){console.warn('séance',e);return oJ.apply(this,arguments)}};
  // Le carnet par jour se relit à chaque rendu des séances (un import vient de l'enrichir).
  if(typeof oD==='function')window.renderDays=function(){CPD.tvj=null;CPD.tvv=null;var r=oD.apply(this,arguments);try{if(cptV2())cpdSeancesHabiller()}catch(e){console.warn('séances',e)}return r};
})();
// Le vrai logo YouTube (le lien d'une séance filmée), sinon une icône de lecture.
var CPD_YT='<svg class="cpd-yt" viewBox="0 0 28 20" aria-hidden="true"><rect x="0" y="0" width="28" height="20" rx="5.6" fill="#FF0000"/><path d="M11.2 5.6v8.8l7.4-4.4z" fill="#fff"/></svg>';
function cpdEstYT(u){return /youtu\.?be/i.test(String(u||''))}
/* La séance dépliée (choix de l'utilisateur : « pas fou, tu peux faire mieux », puis le style Apple) : des groupes au
   remplissage gris d'Apple, chacun titré d'une petite tuile grise — en tête le résultat (le P&L en grand, l'état en
   sélecteur segmenté), la date et son relevé, la note sur 10 (sa jauge, et les dix notes en sélecteur : seule la
   note choisie s'allume, plus de crans) ; puis les horaires et la vidéo côte à côte, les notes, le graphique de la
   séance et le détail de la séance (plus l’équation du risque : choix de l'utilisateur, 15 octobre 2026). La capture du graphique n'est plus proposée (le graphique de la
   séance la remplace) : elle reste cachée, et un relevé Tradovate lâché sur la séance va toujours dans son carnet. */
var CPD_CHAMPS=[[/^P&L/,'usd','res'],[/Plages/,'horloge','hor'],[/Note de session/,'note','note'],[/Vidéo/,'play','vid'],[/Capture/,'image','cap'],[/Notes de session/,'crayon','txt'],
  [/Payout retiré/,'payout','po'],[/Drawdown restant/,'dd','dd']];
var CPD_NOTE=['','À oublier','Très difficile','Difficile','Fragile','Moyenne','Correcte','Bonne','Très bonne','Excellente','Parfaite'];
function cpdSeancesHabiller(){
  var data=getUserData(), pd=data&&currentAccount&&data.accounts[currentAccount]&&data.accounts[currentAccount][currentPhase];
  document.querySelectorAll('#modal-days .day-card').forEach(function(c){
    var i=+String(c.id).replace('dc-',''), d=pd&&pd.days&&pd.days[i]||{}, body=c.querySelector('.dc-body');
    if(!body||body.dataset.cpd)return;body.dataset.cpd='1';
    var hd=body.querySelector('.day-card-header'), grid=body.querySelector('.day-card-grid');if(!hd||!grid)return;
    var sb=document.createElement('div');sb.className='cpd-sb';
    var champ={};
    Array.prototype.slice.call(grid.children).forEach(function(f){
      var l=f.querySelector(':scope>.day-field-label'), t=l?l.textContent.trim():'', k=null, ic=null;
      if(f.querySelector('.tvj'))k='tvj';
      else CPD_CHAMPS.some(function(x){if(x[0].test(t)){ic=x[1];k=x[2];return true}return false});
      k=k||'autre';f.classList.add('cpd-sbt','k-'+k);champ[k]=f;
      if(l&&ic&&!l.querySelector('.cpd-fi'))l.insertAdjacentHTML('afterbegin','<span class="cpd-fi" aria-hidden="true">'+cpdIco(ic)+'</span>');
    });
    // le résultat : le P&L en grand, l'état dessous
    var res=champ.res;
    if(res){
      var inp=res.querySelector('input');
      if(inp){var w=document.createElement('span');w.className='cpd-sb-mt';w.innerHTML='<i aria-hidden="true">$</i>';inp.parentNode.insertBefore(w,inp);w.appendChild(inp);inp.setAttribute('aria-label','P&L de la séance en dollars')}
      var stg=hd.querySelector('.day-status-group');if(stg)res.appendChild(stg);
      var lb=res.querySelector('.day-field-label');if(lb)lb.lastChild.textContent='Résultat de la séance';
    }
    // la date et son relevé
    var dw=hd.querySelector('.day-date-wrap');
    var dt=document.createElement('div');dt.className='day-field cpd-sbt k-date';
    dt.innerHTML='<div class="day-field-label"><span class="cpd-fi" aria-hidden="true">'+cpdIco('cal')+'</span>Date et relevé</div>';
    if(dw){var dl=dw.querySelector('.day-date-lbl');if(dl)dl.remove();dt.appendChild(dw)}
    var tj=CPD.tvj&&CPD.tvj.o&&CPD.tvj.o[String(d.date||'').slice(0,10)];
    dt.insertAdjacentHTML('beforeend','<small class="cpd-sb-aide">'+(tj?tj.n+' trade'+(tj.n>1?'s':'')+' importé'+(tj.n>1?'s':'')+' · dépose un autre relevé pour compléter':'Dépose le CSV Tradovate ou TopStep de la séance n’importe où sur sa carte')+'</small>');
    // la note sur 10 : sa petite jauge (apJauge) et son mot, puis les dix notes en sélecteur — seule la note choisie s'allume
    var nt=champ.note;
    if(nt){var sc=Number(d.score)||0, lb2=nt.querySelector('.day-field-label');if(lb2)lb2.lastChild.textContent='Note de la séance';
      nt.classList.add(sc<=3?'slo':sc<=6?'smi':'shi');
      var bar=nt.querySelector('.score-bar');
      if(bar){bar.setAttribute('role','group');bar.setAttribute('aria-label','Note de la séance sur 10');
        bar.insertAdjacentHTML('beforebegin','<div class="cpd-sb-nv">'+(sc?cpdAp('apJauge')(sc,10,{note:true,w:40,lib:'Note : '+sc+' sur 10'})+'<span><b>'+CPD_NOTE[sc]+'</b><em>'+sc+' sur 10</em></span>'
          :cpdAp('apJauge')(0,10,{t:'neu',w:40,txt:'–',lib:'Pas encore notée'})+'<span class="vide"><b>Pas encore notée</b><em>choisis une note de 1 à 10</em></span>')+'</div>')}
      nt.querySelectorAll('.score-cell').forEach(function(x){var v=+x.textContent;x.classList.toggle('cpd-sel',v===sc);
        x.setAttribute('role','button');x.setAttribute('tabindex','0');x.setAttribute('aria-label','Noter '+x.textContent+' sur 10');x.setAttribute('aria-pressed',v===sc?'true':'false');
        x.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();x.click()}}});
    }
    // la vidéo : le logo de la plateforme ; un lien YouTube, Vimeo ou Twitch se lit ici, dans la séance (video.js : il ne
    // sort plus du site) ; un autre lien reste un lien, qui l'ouvre ailleurs
    var vd=champ.vid;
    if(vd){var a=vd.querySelector('.day-vid');
      if(a){var yt=cpdEstYT(a.getAttribute('href')), lit=typeof vdoInfo==='function'&&!!vdoInfo(a.getAttribute('href'));
        a.innerHTML=(yt?CPD_YT:cpdIco('play'))+'<span>'+(lit?cptE(a.textContent.replace(/^[^A-Za-zÀ-ÿ]+/,'')):'Ouvrir le lien')+'</span>';a.classList.add(yt?'yt':'au')}
      var fi=vd.querySelector('.cpd-fi');if(fi&&cpdEstYT(d.video))fi.outerHTML='<span class="cpd-fi yt" aria-hidden="true">'+CPD_YT+'</span>';
      if(typeof vdoChamp==='function')vdoChamp(vd,i,d.video)}
    if(champ.cap)champ.cap.classList.add('cpd-cache');
    // l'ordre des plaques
    var haut=document.createElement('div');haut.className='cpd-sb-haut';
    [res,dt,nt].forEach(function(x){if(x)haut.appendChild(x)});
    sb.appendChild(haut);
    [champ.po,champ.dd,champ.autre,champ.hor,champ.vid,champ.txt,champ.tvj,champ.cap].forEach(function(x){if(x)sb.appendChild(x)});
    // le débrief qui s'écrit tout seul (debrief.js), en tête de la séance
    if(typeof dbfPoser==='function')dbfPoser(sb,i);
    grid.replaceWith(sb);
    if(!hd.querySelector('input,button,select'))hd.remove();
    // un relevé lâché sur la séance va dans son carnet (la zone de capture n'est plus montrée)
    body.addEventListener('dragover',function(e){if(e.dataTransfer&&Array.prototype.some.call(e.dataTransfer.items||[],function(x){return x.kind==='file'})){e.preventDefault();c.classList.add('cpd-depot')}});
    body.addEventListener('dragleave',function(e){if(!body.contains(e.relatedTarget))c.classList.remove('cpd-depot')});
    body.addEventListener('drop',function(e){c.classList.remove('cpd-depot');var f=e.dataTransfer&&e.dataTransfer.files;if(!f||!f.length||e.target.closest('.shot-zone'))return;
      var l=Array.prototype.slice.call(f).filter(tvEstCsv);if(!l.length)return;e.preventDefault();e.stopPropagation();tvFichier(l,i,null,true)});
  });
  document.querySelectorAll('#modal-days .day-st-btn').forEach(function(b){
    if(b.dataset.cpd)return;b.dataset.cpd='1';
    // le sélecteur segmenté d'Apple : le mot seul, sans point de couleur ; le choix en vigueur porte le pouce gris
    var t=b.classList.contains('ok')?'Positive':b.classList.contains('fail')?'Négative':'Breakeven';
    b.textContent=t;b.removeAttribute('title');b.setAttribute('aria-pressed',b.classList.contains('active')?'true':'false');b.setAttribute('data-tip',b.classList.contains('ok')?'Séance positive (P&L > 0)':b.classList.contains('fail')?'Séance négative (P&L < 0)':'Breakeven (P&L = 0 ou aucun trade)');
  });
  document.querySelectorAll('#modal-days [title]').forEach(function(x){if(!x.closest('.sg')){x.setAttribute('data-tip',x.getAttribute('title'));x.removeAttribute('title')}});
  try{cpdJournal()}catch(e){console.warn('journal',e)}
}

/* ══ 6. Les réglages du compte : la liste des Réglages d'iOS ══
   Objectif, nom, prop firm : une ligne chacun (l'ancienne ligne du buffer Apex est cachée, detail.css : la plaque Payouts
   règle le buffer de toutes les firmes) — la tuile grise et son symbole blanc, le libellé et sa
   précision, le champ à droite (le champ d'Apple, gris sans filet). Le reste à faire dessous : ses trois chiffres et la
   piste d'Apple (apProg) — plus de carte encadrée de vert ni de piste hachurée. */
function cpdReglagesHabiller(b){
  var ic=[['#modal-target','cible'],['#modal-buffer','coffre'],['#modal-displayname','etiq'],['#modal-propfirm','firme']];
  ic.forEach(function(x){
    var inp=b.querySelector(x[0]), t=inp&&inp.closest('.target-config');if(!t)return;
    t.querySelectorAll('.target-config-label .cpd-fi').forEach(function(f){f.remove()});
    if(!t.querySelector(':scope>.cpd-tu'))t.insertAdjacentHTML('afterbegin','<span class="cpd-tu" aria-hidden="true">'+cpdIco(x[1])+'</span>');
  });
}
// Le reste à faire en piste d'Apple : la même part que la fiche (le challenge, ou l'étape du cycle d'un financé).
function cpdResteRendre(E){
  var h=document.getElementById('modal-remaining');if(!h)return;
  var v=h.querySelector('.cpt-mr-viz');
  if(!v){v=document.createElement('div');v.className='cpt-mr-viz';v.setAttribute('data-carre','');var g=h.querySelector('.modal-remaining-grid');h.insertBefore(v,g?g.nextSibling:null)}
  var C=E.cyc, tot, fait, pct;
  if(C){tot=C.need;fait=C.gain;pct=tot>0?Math.max(0,Math.min(100,fait/tot*100)):0}
  else{tot=E.cible;fait=E.total;pct=Math.max(0,Math.min(100,+E.pct||0))}
  // un challenge validé est fait ; la partie financée d'un compte validé suit son cycle (le payout à venir)
  if(E.st==='passed'&&!C)pct=100;
  var t=fait<0?'neg':fait>0?'pos':'neu';
  // le repère : le mode boss (50 %) d'un challenge, le buffer d'un financé — un filet gris qui coupe la piste
  var rep=C&&C.B>0&&tot>0?C.B/tot*100:(C?null:50);
  // la fiche (fiche.js) réécrit ce bloc à chaque rendu : la piste ne se remplit qu'à la première fois ou quand la part change
  var sig=Math.round(pct*10)+'|'+t+'|'+(rep==null?'':Math.round(rep)), meme=h.dataset.cpdSig===sig;h.dataset.cpdSig=sig;
  v.innerHTML='<span class="cpt-mr-l"><b>'+Math.round(pct)+' %</b> fait'+(pct>=100?'':' · '+Math.round(100-pct)+' % à faire')+'</span>'
    +'<span class="cpd-mr-w">'+cpdAp('apProg')(pct/100,{t:t,h:8,cls:'cpd-mr-pg'+(meme?' deja':''),lib:Math.round(pct)+' % de '+(C?'l’étape':'l’objectif')+' fait'})
    +(rep!=null&&rep>0&&rep<100?'<u style="--at:'+rep.toFixed(1)+'%" data-tip="'+(C?'Buffer':'Mode boss (50 %)')+'"></u>':'')+'</span>';
  h.classList.add('cpd-mr');
}

// L'ancien thème : la fiche reprend ses blocs d'origine (fiche.js ne passe par cpdRendre qu'avec le nouveau design ;
// sans cela, basculer de thème sans recharger laissait la fiche habillée à la manière d'Apple).
(function(){
  var oH=window.ficheHero;
  if(typeof oH==='function')window.ficheHero=function(){if(!cptV2()){try{cpdRestaurer()}catch(e){console.warn('fiche',e)}}return oH.apply(this,arguments)};
})();
/* ══ Le rendu d'ensemble, appelé par la fiche (cptFicheRendre) ══ */
function cpdRendre(E){
  var b=cpdCorps();if(!b)return;
  if(!cptV2()){cpdRestaurer();return}
  // L'analyse du mode affiché : en Swing, Courbe · Calendrier · Positions (sw-fiche.js).
  CPD_ANA=typeof cptSwing==='function'&&cptSwing()&&typeof CPD_ANA_SW!=='undefined'?CPD_ANA_SW:CPD_ANA_SC;
  b.classList.add('cpd-on');
  b.classList.remove('t-pos','t-neg','t-li','t-nul','t-vide','t-off');b.classList.add(E.ton);
  try{cpdNavRendre(b,E)}catch(e){console.warn('sommaire',e)}
  try{cpdCourbeRendre(b,E)}catch(e){console.warn('courbe',e)}
  var cal=document.getElementById('cpt-fcal');
  cpdOrdonner(b,E);
  try{cpdReglagesHabiller(b);cpdResteRendre(E);cpdTvTete();cpdReglesRendre(b)}catch(e){console.warn('fiche',e)}
  // Le total, au pied du journal : la part de l'objectif (ou de l'étape du cycle) en barre.
  var sm=b.querySelector(':scope>.modal-summary');
  if(sm){sm.classList.add('cpd-som');var pf=E.st==='passed'&&!E.cyc?100:Math.max(0,Math.min(100,+E.pct||0));sm.style.setProperty('--p',pf.toFixed(1)+'%');sm.style.setProperty('--pf',(pf/100).toFixed(4));sm.classList.toggle('neg',E.total<0)}
  requestAnimationFrame(cpdNavSuivre);
}

/* ══ 7. Le prochain payout (financé) ══
   Choix de l'utilisateur (« trop plat et fade », puis le style Apple : le cadran à crans « n'a plus de sens ») : le reste
   au cœur de l'anneau d'Activité (vert : un gain en route vers le payout), puis quatre instruments — la progression en
   piste d'Apple, les séances qu'il faut à ton rythme (un chiffre clair), la date sur la page de calendrier d'Apple, ton
   rythme en barres pleines des dernières séances. Les chiffres sont ceux d'avant (jaugeHTML) : même moyenne, même date en
   jours ouvrés. */
function cpdJaugeHTML(nom,ph,cible,total){
  var d=getUserData()||{}, a=(d.accounts||{})[nom];
  if(ph!=='funded'||!a||(a.state||'active')!=='active'||!(cible>0))return '';
  var pd=a.funded||{}, reste=Math.max(0,cible-total), pct=Math.max(0,Math.min(100,total/cible*100));
  var jr=(pd.days||[]).map(function(x){return Number(x.pl)||0}).filter(function(v){return v});
  var tous=[];Object.values(d.accounts).forEach(function(x){((x.funded&&x.funded.days)||[]).forEach(function(j){var v=Number(j.pl)||0;if(v)tous.push(v)})});
  var base=jr.length>=3?jr:tous, moy=base.length?base.reduce(function(s,v){return s+v},0)/base.length:0, best=base.length?Math.max.apply(null,base):0;
  var seances=reste<=0?0:(moy>0?Math.ceil(reste/moy):null), portee=reste>0&&best>=reste;
  var dIso=seances==null?null:(seances===0?(typeof todayISO==='function'?todayISO():cpdIso(new Date())):jaugeJoursOuvres(seances));
  if(dIso instanceof Date)dIso=cpdIso(dIso);
  var C=a.funded?fundedCycle(a,pd,null):null, n=C?C.n:1;
  // l'anneau d'Activité : la part du payout faite, en vert plein ; au centre, ce qu'il reste
  var centre=reste<=0?'<b class="hausse">100 %</b><em>payout atteint</em>'
    :'<b data-v="'+Math.round(reste)+'">'+cptM(reste)+'</b><em>restant</em><small>'+Math.round(pct)+' % fait</small>';
  var an=cpdAp('apAnneau')(pct/100,{t:'pos',ep:9,w:200,cls:'cpd-jg-an',c:centre,lib:Math.round(pct)+' % du payout n°'+n+' fait'});
  var sea=seances==null?'<b>—</b><small>pas encore de rythme positif</small>':seances===0?'<b>0</b><small>c’est prêt</small>'
    :'<b>'+seances+'</b><small>séance'+(seances>1?'s':'')+' à ton rythme</small>';
  var page=dIso?cpdPage(dIso,'cpd-jg-page')
    +'<span class="cpd-jg-dt"><b>'+(seances===0?'Aujourd’hui':cptE(fmtDay(dIso)))+'</b><small>'+(seances===0?'tu peux le demander':'en jours ouvrés, à ton rythme')+'</small></span>':'<span class="cpd-jg-dt"><b>—</b><small>il faut un rythme positif</small></span>';
  // ton rythme : les dernières séances en barres pleines autour de zéro (apBarres)
  var der=jr.slice(-12);
  var bars=der.length?cpdAp('apBarres')(der.map(function(v){return {v:v,tip:cptS(v)}}),{w:Math.min(168,der.length*15),h:30,gap:3,max:12,r:2,gauche:true,cls:'cpd-jg-ry'}):'';
  return '<section class="cpd cpd-jg'+(reste<=0?' pret':'')+(portee?' portee':'')+'" id="cpd-jauge" data-casse="non" data-carre>'
    +cpdTete('usd','Prochain payout',(C&&C.B>0&&C.etape==='buffer'?'Le buffer d’abord, puis le payout n°'+n:'Le payout n°'+n)+' · objectif '+cptM(cible)+' sur le gain encore dans le compte',
      reste<=0?'<span class="ap-badge cpd-jg-ok">'+cpdIco('ok')+'Payout disponible</span>':'')
    +'<div class="cpd-jg-c">'
      +'<div class="cpd-jg-g">'+an+'</div>'
      +'<div class="cpd-jg-ks">'
        +'<div class="cpd-jg-k"><em>Progression</em><b>'+Math.round(pct)+' %</b><small>'+cptS(total)+' sur '+cptM(cible)+'</small>'+cpdAp('apProg')(pct/100,{t:'pos',h:6,cls:'cpd-jg-pg'})+'</div>'
        +'<div class="cpd-jg-k"><em>Séances restantes</em>'+sea+'</div>'
        +'<div class="cpd-jg-k date"><em>Date probable</em><div class="cpd-jg-dl">'+page+'</div></div>'
        +'<div class="cpd-jg-k"><em>Ton rythme</em><b class="'+(moy>0?'hausse':moy<0?'baisse':'')+'">'+(moy?cptS(moy):'—')+'</b><small>par séance'+(jr.length>=3?' sur ce compte':' sur tes financés')+'</small>'
          +bars+'</div>'
      +'</div></div>'
    +(portee?'<div class="cpd-jg-portee"><span class="cpd-tu" aria-hidden="true">'+cpdIco('cible')+'</span><span>À portée d’une seule bonne séance : ta meilleure a fait <b class="hausse">'+cptS(best)+'</b>.</span></div>':'')
    +'</section>';
}

/* ══ 8. Le drawdown d'un challenge, les retraits d'un financé et les règles du compte ══
   Choix de l'utilisateur (« pas au niveau du design du reste de la page », puis le style Apple) : le drawdown et les
   retraits dans des plaques de verre, les règles en liste des Réglages d'iOS. Les chiffres sont ceux d'index.html
   (ddEtat, fundedCycle, payoutsListe), les champs et les gestes aussi (ddChoisirType, ddChoisirBase, ddSaisir,
   bufferChoisir, payoutViseChoisir, signalerPayout, retirerPayout, addAccountRule, updateAccountRule,
   removeAccountRule) ; les classes que lisent les tests restent (.dd-c, .dd-l, .dd-v, .dd-seg, .dd-saisie, .po-l, .po-x).
   Le matelas est la piste d'Apple : verte, orange sous 50 %, rouge sous 25 % ; ses repères sont des filets. */
CPT_IC.info='<circle cx="8" cy="8" r="6"/><path d="M8 7.3v3.4M8 5.2v.1"/>';
function cpdDdNiv(room,base){var r=base>0?room/base:0;return r<.25?'ko':r<.5?'mi':r>1?'up':'ok'}
// Le matelas séance après séance : ce qu'il restait à la clôture de chaque séance (EOD : le seuil d'avant minuit,
// recalculé ensuite comme ddEtat ; sur le solde : le seuil qui a suivi les trades de la séance ; statique : le seuil fixe ;
// trailing : la saisie de la plateforme).
function cpdDdHisto(acc){
  var t=ddType(acc), base=ddBase(acc), pd=acc.challenge||{days:[]}, size=Number(acc.size)||0, auj=todayISO(), L=[];
  if(!(base>0))return L;
  if(t==='trailing'){
    (pd.days||[]).forEach(function(d,i){var iso=String(d.date||'').slice(0,10);if(typeof d.ddReste==='number'&&isFinite(d.ddReste))L.push({iso:iso,room:d.ddReste,i:i})});
    return L.sort(function(a,b){return a.iso<b.iso?-1:a.iso>b.iso?1:0});
  }
  var parDate={}, ids={}, avant=0, PJ=t==='solde'&&typeof cvlParJour==='function'?cvlParJour(pd):null;
  (pd.days||[]).forEach(function(d,i){
    var iso=String(d.date||'').slice(0,10), v=(parseFloat(d.pl)||0)-(Number(d.payout)>0?Number(d.payout):0);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)){avant+=v;return}
    parDate[iso]=(parDate[iso]||0)+v;if(ids[iso]==null)ids[iso]=i;
  });
  var bal=size+avant, seuil=t==='statique'?size-base:Math.max(size-base,Math.min(size,size-base+Math.max(0,avant)));
  Object.keys(parDate).sort().forEach(function(iso){
    // sur le solde : le seuil monte pendant la séance, au plus haut de ses trades clôturés (ddPicJour d'index.html)
    if(t==='solde'){var pic=typeof ddPicJour==='function'?ddPicJour(acc,pd,iso,PJ):null;if(pic!=null)seuil=Math.max(seuil,Math.min(size,bal+pic-base))}
    bal+=parDate[iso];
    if(t==='solde')seuil=Math.max(seuil,Math.min(size,bal-base));
    L.push({iso:iso,room:bal-seuil,seuil:seuil,solde:bal,i:ids[iso]});
    if(t==='eod'&&iso<auj)seuil=Math.max(seuil,Math.min(size,bal-base));
  });
  return L;
}
function cpdDdEtat(niv,room){
  return niv==='ko'?(room<=0?'Liquidé':'Sous 25 % : danger'):niv==='mi'?'Sous 50 % : prudence':niv==='up'?'Au-dessus de la base':'Marge confortable';
}
function cpdDdHTML(nom){
  var acc=getUserData().accounts[nom];if(!acc)return '';
  var E=ddEtat(acc,'challenge'), t=ddType(acc), base=ddBase(acc), size=Number(acc.size)||0;
  var TY={eod:'EOD',trailing:'Trailing',solde:'Sur le solde',statique:'Statique'};
  var seg=function(v){return '<button type="button" class="dd-seg'+(t===v?' on':'')+'" aria-pressed="'+(t===v)+'" onclick="ddChoisirType(\''+v+'\')">'+TY[v]+'</button>'};
  var sous=!E?'Indique la base pour suivre ce qu’il te reste avant la liquidation'
    :t==='eod'?'Fin de journée · base '+argentDD(E.base)+' · le seuil remonte à minuit (heure de Paris)'
    :t==='statique'?'Statique · base '+argentDD(E.base)+' · le seuil ne bouge jamais'
    :t==='solde'?'Sur le solde · base '+argentDD(E.base)+' · le seuil suit ton plus haut solde clôturé'
    :'Trailing · base '+argentDD(E.base)+' · à reporter après chaque séance';
  var niv=E?cpdDdNiv(E.room,E.base):'';
  var tete=cpdTete('dd','Drawdown',cptE(sous),'<span class="dd-segs" role="group" aria-label="Type de drawdown">'+seg('eod')+seg('trailing')+seg('solde')+seg('statique')+'</span>'
      +'<label class="dd-base"><span>Base</span><span class="jd-usd"><input type="number" min="0" step="50" inputmode="decimal" value="'+(base||'')+'" placeholder="2000" aria-label="Drawdown de base" onchange="ddChoisirBase(this.value)"/></span></label>');
  if(!E)return '<section class="cpd cpd-dd" data-casse="non" data-carre>'+tete
    +'<div class="cpd-vide">Indique le drawdown de base de ce compte (en haut à droite) : la plaque suivra ce qu’il te reste avant la liquidation, séance après séance.</div></section>';
  var pctT=E.room/E.base*100, pct=Math.max(0,Math.min(100,pctT)), ton=niv==='ko'?'neg':niv==='mi'?'ora':'pos';
  // le matelas : la piste d'Apple, les repères de 25 % et de 50 % en filets
  var bat='<div class="cpd-dd-bat" role="img" aria-label="'+cptE('Matelas : '+Math.round(pctT)+' % du drawdown de base, liquidation à '+argentDD(E.seuil))+'">'
      +'<div class="cpd-dd-q" aria-hidden="true"><span style="--at:25%">25 %</span><span style="--at:50%">50 %</span></div>'
      +'<div class="cpd-dd-pg">'+cpdAp('apProg')(pct/100,{t:ton,h:12,cls:'cpd-dd-pr'})+'<u style="--at:25%" aria-hidden="true"></u><u style="--at:50%" aria-hidden="true"></u></div>'
      +'<div class="cpd-dd-ech"><span class="g"><b>Liquidation</b><small>'+argentDD(E.seuil)+'</small></span>'
        +'<span class="d"><b>Base</b><small>'+argentDD(E.base)+'</small></span></div></div>';
  var etat=cpdDdEtat(niv,E.room);
  var tete2='<div class="cpd-dd-c">'
    +'<div class="dd-c fort '+niv+'"><span class="dd-l">Drawdown restant</span><b class="dd-v">'+argentDD(E.room)+'</b>'
      +'<span class="dd-s">'+Math.round(pctT)+' % du drawdown de base'+((E.type==='eod'||E.type==='solde')&&E.jourPL?' · aujourd’hui '+(E.jourPL>0?'+':'')+argentDD(E.jourPL):'')+'</span>'
      +'<span class="ap-badge cpd-dd-et '+niv+(niv==='ko'?' ap-t-neg':niv==='mi'?' ap-t-ora':'')+'">'+cpdIco(niv==='ko'||niv==='mi'?'feu':'bouclier')+cptE(etat)+'</span></div>'
    +bat+'</div>';
  // les instruments : le seuil, le solde (les deux .dd-c que lit le test), puis ce que dit l'histoire
  var H=cpdDdHisto(acc), auj=todayISO();
  var haut=size;H.forEach(function(x){if((x.iso<auj||E.type==='solde')&&x.solde>haut)haut=x.solde});
  if(E.type==='solde')haut=Math.max(haut,Math.min(size,E.seuil)+E.base);
  var bas=null;H.forEach(function(x){if(!bas||x.room<bas.room)bas=x});
  var k3=E.type==='eod'||E.type==='solde'?'<div class="cpd-k"><em>'+(E.type==='solde'?'Plus haut solde clôturé':'Plus haut solde de clôture')+'</em><b>'+argentDD(haut)+'</b><small>'+(E.verrou?'seuil verrouillé au départ':'le seuil le suit, moins la base')+'</small></div>'
    :E.type==='trailing'?'<div class="cpd-k'+(E.aSaisir?' a':'')+'"><em>Dernière saisie</em><b>'+(E.saisie?cptE(cptDate(E.saisie)):'—')+'</b><small>'+(E.aSaisir?'la dernière séance est à saisir':E.saisie?'à jour':'aucune séance saisie')+'</small></div>'
    :'<div class="cpd-k"><em>Base</em><b>'+argentDD(E.base)+'</b><small>perte totale tolérée</small></div>';
  var k4=bas&&H.length>1?'<div class="cpd-k '+(cpdDdNiv(bas.room,E.base)==='ko'?'r':cpdDdNiv(bas.room,E.base)==='mi'?'a':'')+'"><em>Plus bas atteint</em><b>'+argentDD(bas.room)+'</b><small>'+(bas.iso?cptE(cptDate(bas.iso))+' · ':'')+Math.round(bas.room/E.base*100)+' % de la base</small></div>'
    :E.type==='trailing'?'<div class="cpd-k"><em>Saisies</em><b>'+H.length+'</b><small>'+(H.length?'une de plus et le matelas se trace':'reporte-le après chaque séance')+'</small></div>'
    :'<div class="cpd-k"><em>Séances suivies</em><b>'+H.length+'</b><small>'+(H.length?'une séance de plus et le matelas se trace':'aucune séance datée')+'</small></div>';
  var ks='<div class="cpd-ks cpd-dd-ks">'
    +'<div class="dd-c"><span class="dd-l">Seuil de liquidation</span><b class="dd-v">'+argentDD(E.seuil)+'</b><span class="dd-s">'+(E.type==='eod'||E.type==='solde'?(E.verrou?'Verrouillé au solde de départ':'Solde sous lequel le compte tombe'):E.type==='statique'?'Fixe : le départ moins la base':'Solde actuel moins le restant')+'</span></div>'
    +'<div class="dd-c"><span class="dd-l">Solde</span><b class="dd-v">'+argentDD(E.solde)+'</b><span class="dd-s">départ '+argentDD(size)+'</span></div>'
    +k3+k4+'</div>';
  // le matelas séance après séance : des barres pleines (SVG) ; par-dessus, un bouton par séance (bulle, clic = la séance)
  var hist='';
  if(H.length>1){
    var D=H.slice(-30), n0=H.length-D.length, an=String(D[0].iso).slice(0,4)!==String(D[D.length-1].iso).slice(0,4);
    var nD=D.length, ins=nD>18?.14:.24, bw=(1-2*ins)/nD*100, barres='', btns='';
    D.forEach(function(x,j){
      var p=Math.max(3,Math.min(100,x.room/E.base*100)), nv=cpdDdNiv(x.room,E.base);
      var tip=(x.iso?cptDate(x.iso)+' · ':'')+'il restait '+argentDD(x.room)+' ('+Math.round(x.room/E.base*100)+' %)'+(x.seuil!=null?' · seuil '+argentDD(x.seuil):'');
      barres+='<rect class="'+(nv==='ko'?'p':nv==='mi'?'z':'g')+'" data-k="'+j+'" x="'+((j+ins)/nD*100).toFixed(3)+'%" y="'+(100-p).toFixed(3)+'%" width="'+bw.toFixed(3)+'%" height="'+p.toFixed(3)+'%" rx="'+(nD>18?2:3.5)+'" style="--k:'+j+'"/>';
      btns+='<button type="button" class="'+nv+'" data-k="'+j+'" data-tip="'+cptE(tip)+'" aria-label="'+cptE('Séance '+(n0+j+1)+' : '+tip)+'"'+(x.i!=null?' onclick="cptAllerSeance('+x.i+')"':' tabindex="-1"')+'></button>';
    });
    hist='<div class="cpd-dd-h"><div class="cpd-lab">Ton matelas, séance après séance <em>ce qu’il restait à la clôture'+(H.length>D.length?' · les '+D.length+' dernières':'')+'</em></div>'
      +'<div class="cpd-dd-hb"><i class="l50" aria-hidden="true"><em>50 %</em></i><i class="l25" aria-hidden="true"><em>25 %</em></i>'
        +'<svg class="cpd-dd-hs" width="100%" height="100%" aria-hidden="true" focusable="false">'+barres+'</svg>'
        +'<div class="cpd-dd-hk">'+btns+'</div></div>'
      +'<div class="cpd-dd-hx" aria-hidden="true"><span>'+cptE(D[0].iso?cptDate(D[0].iso,an):'S'+(n0+1))+'</span><span>'+cptE(D[D.length-1].iso?cptDate(D[D.length-1].iso,an):'S'+H.length)+'</span></div></div>';
  }
  // trailing : la saisie de la plateforme
  var sai='';
  if(E.type==='trailing'){
    var j=E.jour, i=j?(acc.challenge.days||[]).indexOf(j):-1;
    sai='<div class="dd-saisie cpd-dd-sai"><label><span>Drawdown restant après la dernière séance'+(j&&j.date?' ('+cptE(fmtDay(String(j.date).slice(0,10)))+')':'')+'</span>'
      +'<span class="jd-usd"><input type="number" step="0.01" inputmode="decimal" '+(i<0?'disabled ':'')+'value="'+(j&&typeof j.ddReste==='number'?j.ddReste:'')+'" placeholder="'+(i<0?'Aucune séance':'Affiché par ta plateforme')+'" onchange="ddSaisir('+i+',this.value)"/></span></label>'
      +(E.aSaisir?'<span class="ap-badge ap-t-ora cpd-dd-et mi">'+cpdIco('sablier')+'À saisir</span>':'')+'</div>';
  }
  var ex=E.type==='statique'?'Drawdown statique : le seuil reste au solde de départ moins '+argentDD(E.base)+', quoi qu’il arrive.'
    :E.type==='eod'?'Drawdown de fin de journée : le profit de la séance s’ajoute à ce qu’il te reste, la perte s’en retire. À minuit (heure de Paris), le seuil remonte au plus haut solde de clôture moins '+argentDD(E.base)+' : après une journée record, tu repars avec '+argentDD(E.base)+'.'
    :E.type==='solde'?'Drawdown sur le solde (le trailing de la plupart des prop firms de forex) : le seuil suit ton plus haut solde clôturé moins '+argentDD(E.base)+', trade après trade ; tes gains latents ne le font pas monter. Il ne redescend jamais'+(E.verrou?', et il est figé au solde de départ':' et, chez la plupart des firmes, il se fige au solde de départ')+'. Minotor le lit sur ton relevé, sinon sur la clôture de chaque séance.'
    :'Drawdown trailing : il suit ton plus haut en cours de séance, que seule la plateforme connaît. Reporte-le après chaque fin de séance'+(E.saisie?' — dernière saisie le '+fmtDay(E.saisie):'')+'.';
  return '<section class="cpd cpd-dd n-'+niv+'" data-casse="non" data-carre>'+tete+tete2+ks+hist+sai
    +'<p class="dd-hint cpd-dd-ex">'+cpdIco('info')+'<span>'+cptE(ex)+'</span></p></section>';
}
// Les retraits d'un financé ou d'un live : solde, payouts retirés, retirable, la règle de payout de la firme (lue dans le
// comparateur : formule, buffer, plafond, objectif, minimum), puis la liste des payouts (une liste d'Apple).
// La règle de payout en liste des Réglages d'iOS : une ligne par élément ; la formule se choisit quand la firme en a plusieurs.
function cpdRegleHTML(acc,C){
  var R=C.R||{}, size=Number(acc.size)||0, L=[], li=function(ico,t,em,v,tip){
    return '<div class="ap-li"'+(tip?' data-tip="'+cptE(tip)+'"':'')+'><span class="ap-tu" aria-hidden="true">'+cpdIco(ico)+'</span>'
      +'<span class="ap-li-t"><b>'+t+'</b>'+(em?'<em>'+em+'</em>':'')+'</span>'+(v!=null?'<span class="ap-li-v">'+v+'</span>':'')+'</div>'};
  if(R.live&&R.lr){
    // Le compte live que décrit le comparateur (le PRO+ de Take Profit Trader) : son buffer, son rythme, son profit split,
    // son drawdown (que chaque payout grignote).
    var lr=R.lr, saisiL=typeof acc.buffer==='number', dt=lr.ddType&&typeof wcfDdType==='function'?wcfDdType(lr.ddType):'';
    L.push(li('firme',cptE(R.f&&R.f.nom||acc.propFirm||'La firme')+(R.formule?' · '+cptE(R.formule):''),'le compte live',null));
    L.push(li('coffre','Buffer',saisiL?'saisi sur le compte':'aucun : tout le gain se retire',C.B>0?argentDD(C.B):'Aucun',R.bTxt));
    L.push(li('rythme','Payouts',R.jour1?'chaque jour, dès le premier':cptE(R.freq||'selon la firme'),null,R.freq));
    if(lr.split)L.push(li('couches','Profit split','ta part de chaque payout',cptE(lr.split)));
    if(dt)L.push(li('dd','Drawdown',(typeof ddTypeNom==='function'?ddTypeNom(dt):dt)+(dt==='eod'?' : un payout fait baisser le solde, pas le seuil':''),null));
    return '<div class="ap-gr cpd-pr"><div class="ap-gr-t">La règle de payout <em>d’après le comparateur</em></div><div class="ap-gr-b">'+L.join('')+'</div>'
      +(lr.note?'<p class="ap-gr-p">'+cptE(lr.note)+'</p>':'')+'</div>';
  }
  if(R.live)return '<div class="ap-gr cpd-pr"><div class="ap-gr-t">La règle de payout</div><div class="ap-gr-b">'
    +li('info','Compte live','les règles du comparateur décrivent le financé',null)+'</div>'
    +'<p class="ap-gr-p">Si ta firme garde un buffer sur ce compte live, saisis-le dans « Buffer » ; ton payout visé, dans « Payout visé ».</p></div>';
  if(!R.f)return '<div class="ap-gr cpd-pr"><div class="ap-gr-t">La règle de payout</div><div class="ap-gr-b">'
    +li('info','Firme absente du comparateur',cptE(acc.propFirm&&acc.propFirm!=='—'?acc.propFirm:'prop firm à renseigner'),null)+'</div>'
    +'<p class="ap-gr-p">Saisis ton buffer et ton payout visé : le cycle les suit.</p></div>';
  var fins=prFormules(R.f,size), fmId=R.fm&&!R.commun?R.fm.id:'';
  var choix=fins.length>1?'<select class="cpd-pr-sel" aria-label="Ta formule financée" onchange="cpdFormuleChoisir(this.value)">'
      +(fmId?'':'<option value="" selected>Choisis ta formule…</option>')
      +fins.map(function(x){return '<option value="'+cptE(x.id)+'"'+(x.id===fmId?' selected':'')+'>'+cptE(x.nom)+'</option>'}).join('')+'</select>':null;
  var fem=R.commun?'même règle pour toutes ses formules':R.fm?(R.devine?'devinée d’après ton challenge : vérifie':(fins.length>1?'ta formule financée':'la seule formule financée')):'plusieurs formules : choisis la tienne';
  L.push(li('firme',cptE(R.f.nom)+(R.fm&&!R.commun?' · '+cptE(R.formule):''),fem,choix));
  // le buffer : celui du cycle (saisi ou la règle)
  var saisi=typeof acc.buffer==='number'||(/apex/i.test(acc.propFirm||'')&&Number(acc.apexBuffer)>0);
  var bTxt=saisi?'saisi sur le compte'+(R.B>0&&Math.abs(R.B-C.B)>=.5?' · la règle dit '+argentDD(R.B):'')
    :R.B>0?cptE(R.bTxt||'règle de la firme'):R.bInconnu?'la firme en demande un : saisis son montant':'aucun dans la règle';
  L.push(li('coffre','Buffer',bTxt,C.B>0?argentDD(C.B):'Aucun',R.bTxt?R.bTxt:''));
  // le plafond du payout en cours, la part du gain, l'objectif, le minimum
  var K=C.capN||{};
  if(K.v>0||R.capTxt){
    var cv=K.v>0?argentDD(K.v):'Aucun', cem=K.approx?'entre '+argentDD(K.lo)+' et '+argentDD(K.hi)+' selon le n° (au moins ton dernier)':cptE(R.capTxt||'');
    L.push(li('payout','Plafond du payout n°'+C.n,cem,cv,R.capTxt));
  }
  if(R.pct>0)L.push(li('couches','Part du gain','au plus, à chaque payout',Math.round(R.pct*100)+' %'));
  if(R.obj1>0||R.objN>0)L.push(li('cible','Objectif du payout',(R.obj1?argentDD(R.obj1)+' avant le 1er':'')+(R.objN?(R.obj1?', puis ':'')+argentDD(R.objN)+' depuis le dernier payout':''),argentDD(C.obj||R.obj1)));
  if(R.min>0)L.push(li('regle','Minimum d’une demande','',argentDD(R.min)));
  if(R.nMax>0)L.push(li('rythme','Payouts sur le compte',C.fini?'le maximum de la formule est atteint':'au plus, puis le compte se clôt',C.n-1+' / '+R.nMax));
  // Les jours d'un cycle et la cohérence (demande de l'utilisateur, 14 octobre 2026) : ce que le cycle demande en plus.
  var jj=function(x){return x+' jour'+(x>1?'s':'')};
  if(R.jg>0)L.push(li('cal','Jours gagnants',(R.jgMin>0?'d’au moins '+argentDD(R.jgMin)+(R.jgApprox?' (le minimum dépend de la taille)':''):'en gain')+', dans chaque cycle'+(R.jApprox?' · le plus clément de ses formules':''),jj(R.jg)));
  if(R.jMin>0)L.push(li('date','Jours de trading','au moins, dans chaque cycle',jj(R.jMin)));
  if(R.coh&&R.coh.length)L.push(li('couches','Cohérence','la part de la meilleure journée dans le profit du cycle, au plus'+(R.coh.length>1?' (selon le n° du payout)':''),R.coh.map(function(v){return Math.round(v*100)+' %'}).join(' → ')));
  if(R.netPos)L.push(li('rythme','Cycle en gain','le profit depuis le dernier payout doit rester positif',null));
  if(R.tous>0)L.push(li('horloge','Délai','un payout tous les '+R.tous+' jours',null));
  if(R.freq)L.push(li('horloge','Fréquence',cptE(R.freq),null,R.freq));
  return '<div class="ap-gr cpd-pr"><div class="ap-gr-t">La règle de payout <em>d’après le comparateur</em></div><div class="ap-gr-b">'+L.join('')+'</div>'
    +'<p class="ap-gr-p">Le retirable suit cette règle : ce qui dépasse le buffer, dans la limite du plafond'+(R.pct>0?' et de la part du gain':'')+(R.jg||R.jMin||(R.coh&&R.coh.length)?', une fois les jours et la cohérence tenus':'')+'. Un buffer ou un payout visé saisis passent avant.</p></div>';
}
async function cpdFormuleChoisir(v){
  var data=getUserData(), a=currentAccount&&data.accounts[currentAccount];
  if(!a||!v)return;
  var f=prFirme(a), fm=f&&(f.finances||[]).find(function(x){return x.id===v});
  if(!fm)return;
  a.cpf={f:f.id,p:fm.id,t:Number(a.size)||0,type:'fin',formule:fm.nom};
  await saveUserData(data);
  try{updateModalSummary()}catch(_){}
  renderAccounts();
}
/* ── Les payouts d'un financé (l'épuration : « Prochain payout » et « Retraits » ne font plus qu'une plaque) ──
   L'en-tête et ses réglages (buffer, payout visé) ; le prochain payout — l'anneau d'Activité vers lui, au centre ce qui
   reste à faire (le seul « reste » de la plaque), et à côté ce qu'il faut pour le demander, ligne par ligne (le buffer, le
   montant, les jours et la cohérence de la firme) — et le rythme ; les trois chiffres (solde, payouts retirés, retirable) ;
   la règle de payout de la firme, repliée (ouverte quand la formule est à choisir ou devinée) ; la liste des payouts. */
function cpdManque(C){
  // chaque jour dès le premier (le live PRO+ de Take Profit Trader) : le prochain gain, ou la perte à reprendre
  if(C.jour1&&!(C.gain-(C.retenu||0)>0))return C.gain<0?{v:-C.gain,t:'la perte à reprendre avant le prochain payout'}:{v:0,big:'Prochain gain',t:C.retenu>0?'ta part de chaque gain se retire, chaque jour ; celle de la firme reste dans le compte':'chaque gain se retire, chaque jour'};
  if(C.B>0&&C.gain<C.B)return {v:C.B-C.gain,t:'avant le buffer de '+argentDD(C.B)};
  if(C.lim==='objectif')return {v:Math.max(0,C.obj-C.depuis),t:'avant l’objectif de '+argentDD(C.obj)+(C.n>1?' depuis le dernier payout':'')};
  if(C.lim==='minimum')return {v:Math.max(0,C.min-C.dessus),t:'avant le minimum de '+argentDD(C.min)+' par demande'};
  var c=(C.manque||[]).find(function(x){return x.k===C.lim})||(C.manque||[])[0];
  // Quand il ne manque que des jours (ou une date), le grand chiffre les dit : « 3 jours », pas « $0 ».
  if(c&&(c.k==='jours'||c.k==='gagnants')){var r=Math.max(0,(c.req||0)-(c.fait||0));
    return {v:0,big:r+' jour'+(r>1?'s':''),t:(c.k==='jours'?'de trading':c.min>0?'d’au moins '+argentDD(c.min):'gagnant'+(r>1?'s':''))+' encore à faire · '+c.fait+' / '+c.req}}
  if(c&&c.k==='delai'){var d=String(c.le||'').split('-');return {v:0,big:d.length===3?d[2]+'/'+d[1]:String(c.le||''),t:'un payout tous les '+c.n+' jours : la prochaine demande permise'}}
  if(c&&c.k==='cycle')return {v:Math.max(0,-(Number(c.cP)||0)),t:'pour repasser le cycle en gain'};
  if(c&&typeof prCondTxt==='function')return {v:c.k==='coherence'?c.besoin:0,t:prCondTxt(c,true)};
  return {v:0,t:C.B>0?'tout le gain est dans le buffer':'pas encore de gain'};
}
function cpdJoursV(c){return '<span class="cpd-co-jr">'+(typeof cptJoursHTML==='function'?cptJoursHTML(c,{detail:true}):'')+'<b>'+Math.min(c.fait,c.req)+' / '+c.req+'</b></span>'}
// Ce qu'il faut pour demander le payout n°N, ligne par ligne (une liste d'Apple : le rond plein des Rappels quand c'est tenu).
function cpdCondsHTML(C){
  var L=[], j=function(n){return n+' jour'+(n>1?'s':'')};
  var li=function(ok,t,em,v){return '<div class="ap-li cpd-co'+(ok?' ok':'')+'"><span class="cpd-co-i" aria-hidden="true">'+(ok?cpdIco('ok'):'')+'</span>'
    +'<span class="ap-li-t"><b>'+t+'</b>'+(em?'<em>'+em+'</em>':'')+'</span>'+(v!=null?'<span class="ap-li-v">'+v+'</span>':'')+'</div>'};
  if(C.B>0)L.push(li(C.gain>=C.B,'Le buffer de '+argentDD(C.B),C.bSrc==='saisi'?'saisi sur le compte : il reste dans le compte':'la règle de la firme : il reste dans le compte',C.gain>=C.B?null:'encore '+argentDD(C.B-C.gain)));
  L.push(li(C.gain>=C.need,'Le payout n°'+C.n+' : '+argentDD(C.P),'un gain de '+argentDD(C.need)+' dans le compte'+(C.B>0?', buffer compris':'')+(C.s<1?' · ta part '+Math.round(C.s*100)+' % du profit, celle de la firme y reste':''),null));
  (C.conds||[]).forEach(function(c){
    // les jours : une case par jour exigé (cptJoursHTML), pleine quand il est fait, une bulle par case (date et résultat)
    if(c.k==='jours')L.push(li(c.ok,'Jours de trading','au moins '+j(c.req)+' dans le cycle',cpdJoursV(c)));
    else if(c.k==='gagnants')L.push(li(c.ok,'Jours gagnants'+(c.min>0?' ≥ '+argentDD(c.min):''),'au moins '+j(c.req)+' dans le cycle'+(c.approx?' (le minimum dépend de la taille)':'')
      +(c.X&&c.X.length?' · '+c.X.length+' jour'+(c.X.length>1?'s':'')+' gagnant'+(c.X.length>1?'s':'')+' sous le minimum':''),cpdJoursV(c)));
    else if(c.k==='coherence')L.push(li(c.ok,'Cohérence '+Math.round(c.c*100)+' %',c.best>0?'ta meilleure journée du cycle ('+argentDD(c.best)+') fait '+Math.round(c.cP>0?c.best/c.cP*100:100)+' % de son profit':'la meilleure journée ne dépasse pas cette part du profit',c.ok?null:'encore '+argentDD(c.besoin)));
    else if(c.k==='cycle')L.push(li(c.ok,'Le cycle en gain','le profit depuis le dernier payout reste positif',c.ok?null:cptS(c.cP)));
    else if(c.k==='delai'){var d=String(c.le||'').split('-');L.push(li(c.ok,'Un payout tous les '+c.n+' jours','depuis le dernier (ou l’ouverture)',c.ok?null:'dès le '+(d.length===3?d[2]+'/'+d[1]:c.le)))}
  });
  if(C.obj>0)L.push(li(!(C.depuis<C.obj),'L’objectif du payout : '+argentDD(C.obj),C.n>1?'depuis le dernier payout':'avant le premier',C.depuis<C.obj?'encore '+argentDD(C.obj-C.depuis):null));
  if(C.min>0)L.push(li(C.lim!=='minimum','Le minimum d’une demande : '+argentDD(C.min),'',C.lim==='minimum'?'encore '+argentDD(Math.max(0,C.min-C.dessus)):null));
  return '<div class="ap-gr cpd-cos"><div class="ap-gr-t">Pour demander le payout n°'+C.n+'</div><div class="ap-gr-b">'+L.join('')+'</div></div>';
}
// Le prochain payout : l'anneau, le rythme (séances qu'il faut à ton rythme, jours de la firme compris) et la date probable.
function cpdProchainHTML(a,pd,C){
  if((a.state||'active')!=='active'||!(C.need>0))return '';
  var d=getUserData()||{}, reste=Math.max(0,C.need-C.gain), pct=Math.max(0,Math.min(100,C.gain/C.need*100));
  var jr=(pd.days||[]).map(function(x){return Number(x.pl)||0}).filter(function(v){return v});
  var tous=[];Object.values(d.accounts||{}).forEach(function(x){((x.funded&&x.funded.days)||[]).forEach(function(j){var v=Number(j.pl)||0;if(v)tous.push(v)})});
  var base=jr.length>=3?jr:tous, moy=base.length?base.reduce(function(s,v){return s+v},0)/base.length:0;
  var jm=0, delai='';(C.manque||[]).forEach(function(c){if(c.k==='jours'||c.k==='gagnants')jm=Math.max(jm,c.req-c.fait);if(c.k==='delai')delai=c.le});
  var sa=reste<=0?0:(moy>0?Math.ceil(reste/moy):null), se=sa==null?null:Math.max(sa,jm);
  var dIso=se==null?null:(se===0?todayISO():jaugeJoursOuvres(se));if(dIso instanceof Date)dIso=cpdIso(dIso);
  if(dIso&&delai&&delai>dIso)dIso=delai;
  var c0=(C.manque||[]).filter(function(c){return c.k!=='coherence'})[0];
  var centre=C.etape==='dispo'?'<b class="hausse">✓</b><em>payout n°'+C.n+' disponible</em>'
    :C.attente&&c0?'<b>'+(c0.k==='delai'?'—':Math.max(0,c0.req-c0.fait))+'</b><em>'+cptE(c0.k==='jours'?'jour'+(c0.req-c0.fait>1?'s':'')+' de trading':c0.k==='gagnants'?'jour'+(c0.req-c0.fait>1?'s':'')+' gagnant'+(c0.req-c0.fait>1?'s':'')+(c0.min>0?' ≥ '+argentDD(c0.min):''):prCondTxt(c0,true))+'</em><small>l’argent est là</small>'
    :'<b data-v="'+Math.round(reste)+'">'+cptM(reste)+'</b><em>avant le payout n°'+C.n+'</em><small>'+Math.round(pct)+' % fait</small>';
  var an=cpdAp('apAnneau')(pct/100,{t:'pos',ep:9,w:180,cls:'cpd-jg-an',c:centre,lib:Math.round(pct)+' % du payout n°'+C.n+' fait'});
  var ry=C.etape==='dispo'?'Tu peux le demander maintenant.'
    :moy>0?'À ton rythme ('+cptS(moy)+' par séance'+(jr.length>=3?'':' sur tes financés')+') : '+(se?se+' séance'+(se>1?'s':''):'c’est prêt')+(dIso&&se?', vers le '+cptE(fmtDay(dIso)):'')+'.'
    :'Il faut un rythme positif pour estimer la date.';
  return '<div class="cpd-pp">'+'<div class="cpd-pp-g">'+an+'</div>'
    +'<div class="cpd-pp-d">'+cpdCondsHTML(C)+'<p class="cpd-pp-ry">'+cpdIco('rythme')+'<span>'+ry+'</span></p></div></div>';
}
/* Un payout chaque jour dès le premier, sans buffer (le compte live PRO+ de Take Profit Trader ; demande de l'utilisateur,
   20 octobre 2026) : pas de palier à atteindre — l'anneau dit ce qui se retire aujourd'hui ; à côté, la règle en une ligne,
   le drawdown restant (chaque payout le grignote : il fait baisser le solde, jamais le seuil) et ce qu'il en resterait
   demain si tu retires tout aujourd'hui (ddApres : la clôture du jour compte avant le retrait), puis ta part (profit split). */
function cpdJour1HTML(a,pd,C){
  if((a.state||'active')!=='active')return '';
  var D=null;try{D=typeof ddEtat==='function'?ddEtat(a,'funded'):null}catch(_){D=null}
  if(D&&!(D.base>0&&isFinite(D.room)))D=null;
  var dispo=C.etape==='dispo', att=dispo?false:!!C.attente;
  var centre=dispo?'<b class="hausse" data-v="'+Math.round(C.libre)+'">'+cptM(C.libre)+'</b><em>à retirer</em><small>payout n°'+C.n+'</small>'
    :att?'<b>'+cptM(C.gain)+'</b><em>'+cptE(prCondTxt((C.manque||[])[0],true)||'en attente')+'</em><small>payout n°'+C.n+'</small>'
    :C.gain<0?'<b>'+cptM(-C.gain)+'</b><em>à reprendre</em><small>avant le payout n°'+C.n+'</small>'
    :C.po>0?'<b>✓</b><em>tout est retiré</em><small>le payout n°'+C.n+' au prochain gain</small>'
    :'<b>'+cptM(0)+'</b><em>pas encore de gain</em><small>un payout chaque jour</small>';
  var an=cpdAp('apAnneau')(dispo?1:0,{t:'pos',ep:9,w:180,cls:'cpd-jg-an',c:centre,lib:dispo?cptM(C.libre)+' à retirer, payout n°'+C.n:'payout n°'+C.n+' au prochain gain'});
  var li=function(ico,t,em,v,cls){return '<div class="ap-li'+(cls?' '+cls:'')+'"><span class="ap-tu" aria-hidden="true">'+cpdIco(ico)+'</span>'
    +'<span class="ap-li-t"><b>'+t+'</b>'+(em?'<em>'+em+'</em>':'')+'</span>'+(v!=null?'<span class="ap-li-v">'+v+'</span>':'')+'</div>'};
  var L=[];
  var sp=typeof splitDefaut==='function'?splitDefaut(a,payoutsListe(pd).length):100;
  L.push(li('rythme','Un payout chaque jour','dès le premier, sans buffer : '+(sp<100?'ta part ('+sp+' %) de ':'')+'tout gain au-dessus du solde de départ ('+cptM(Number(a.size)||0)+') se retire',dispo?'<span class="hausse">✓ '+cptM(C.libre)+'</span>':null));
  // Sans base de drawdown : la saisir ici (ddChoisirBase), celle de la firme pour cette taille en exemple.
  if(!D){
    var dd0=0;try{(((C.R||{}).f||{}).finances||[]).some(function(fm){var x=prTaille(fm,Number(a.size)||0);if(x&&Number(x.dd)>0){dd0=Number(x.dd);return true}return false})}catch(_){dd0=0}
    L.push(li('dd','Drawdown de base','pour suivre ce que chaque payout en grignote',
      '<label class="dd-base cpd-j1-base"><span class="jd-usd"><input type="number" min="0" step="50" inputmode="decimal" placeholder="'+(dd0||2000)+'" aria-label="Drawdown de base" onchange="ddChoisirBase(this.value)"/></span></label>'));
  }
  if(D){
    var q=D.room/D.base*100;
    L.push(li('dd','Drawdown restant','seuil de liquidation '+cptM(D.seuil)+(D.verrou?' (figé au solde de départ)':'')+' · chaque payout le grignote',
      '<span class="cpd-j1-dd'+(q<25?' baisse':'')+'">'+cptM(D.room)+'</span><small> / '+cptM(D.base)+'</small>'));
    if(dispo&&typeof ddApres==='function'){
      var ap=ddApres(D,C.libre);
      if(ap!=null)L.push(li('payout','Si tu retires tes '+cptM(C.libre)+' aujourd’hui',
        ap<=0?'tu serais au seuil de liquidation : garde une marge':D.type==='eod'?'le seuil suit ta clôture du jour, le solde redescend au départ':'le solde redescend, le seuil reste',
        '<span class="'+(ap<=0?'baisse':'')+'">'+cptM(Math.max(0,ap))+'</span><small> demain</small>',ap<=0?'cpd-j1-al':''));
    }
  }
  // Le profit split : ta part sort du compte (l'anneau, « à retirer ») ; celle de la firme reste dans le solde.
  if(dispo&&sp<100)L.push(li('couches','La part de la firme','profit split '+sp+'/'+(100-sp)+' : elle reste dans le solde du compte',cptM(Math.max(0,C.dessus-C.libre))));
  var ry=D?(D.type==='eod'?'Un payout fait baisser ton solde, jamais le seuil : le seuil suit ta meilleure clôture. Si tu retires ta journée chaque jour, ton drawdown ne bouge que les jours où tu fais mieux que ta meilleure journée.'
      :'Un payout fait baisser ton solde, jamais le seuil : il grignote ton drawdown.')
    :'Chaque payout fait baisser ton solde, jamais le seuil : avec la base de ton drawdown, Minotor suit ce qu’il en reste.';
  return '<div class="cpd-pp cpd-j1">'+'<div class="cpd-pp-g">'+an+'</div>'
    +'<div class="cpd-pp-d"><div class="ap-gr cpd-cos cpd-j1l"><div class="ap-gr-t">Chaque jour, dès le premier</div><div class="ap-gr-b">'+L.join('')+'</div></div>'
    +'<p class="cpd-pp-ry">'+cpdIco('info')+'<span>'+cptE(ry)+'</span></p></div></div>';
}
var CPD_PR={};
function cpdRegleBasculer(nom){CPD_PR[nom]=!CPD_PR[nom];var s=document.querySelector('#acc-dd .cpd-prw');if(s){s.classList.toggle('ouv',!!CPD_PR[nom]);var b=s.querySelector('.cpd-prb');if(b)b.setAttribute('aria-expanded',CPD_PR[nom]?'true':'false')}}
function cpdRetraitsHTML(nom){
  var acc=getUserData().accounts[nom];if(!acc)return '';
  var pd=acc.funded||{days:[]}, size=Number(acc.size)||0;
  var total=(pd.days||[]).reduce(function(s,d){return s+(parseFloat(d.pl)||0)},0);
  var po=payoutsTotal(pd), solde=size+total-po, deb=soldeSortiesTotal(pd), poP=po-deb, so=soldeSorties(pd);
  var C0=fundedCycle(acc,pd,total), bc=C0.B, l=payoutsListe(pd), n=l.length;
  // Le champ Buffer montre celui du cycle : saisi, sinon la règle de la firme (vide la rend, 0 = aucun).
  var b=typeof acc.buffer==='number'?acc.buffer:(bc>0?Math.round(bc):''), regle=C0.bSrc==='firme';
  var sous=(n?n+' payout'+(n>1?'s':'')+' retiré'+(n>1?'s':'')+' · '+argentDD(poP)+' sorti'+(n>1?'s':'')+' du compte':'Aucun payout retiré pour l’instant')+(deb?' · '+argentDD(deb)+' payés avec le solde':'');
  var tete=cpdTete('usd','Payouts',cptE(sous),'<label class="dd-base"'+(regle?' data-tip="La règle de '+cptE(acc.propFirm||'la firme')+' (comparateur) : tape 0 si ton compte n’en a pas"':'')+'><span>Buffer'+(regle?' · règle':'')+'</span><span class="jd-usd"><input type="number" min="0" step="50" inputmode="decimal" value="'+b+'" placeholder="Aucun" aria-label="Buffer" onchange="bufferChoisir(this.value)"/></span></label>'
      +'<label class="dd-base" data-tip="Le montant de payout que tu vises à chaque cycle ; vide = '+(C0.pSrc==='jour'?'tout le gain, chaque jour (la règle du compte live)':C0.pSrc==='minimum'?'le minimum d’une demande chez la firme (le payout s’ouvre dès qu’il peut sortir)':C0.pSrc==='plafond'?'le plafond de la firme':'celui de ton dernier payout')+'"><span>Payout visé</span><span class="jd-usd"><input type="number" min="0" step="50" inputmode="decimal" value="'+(Number(acc.payoutVise)||'')+'" placeholder="'+(C0.pSrc==='jour'?'Chaque jour':Math.round(C0.P))+'" aria-label="Payout visé" onchange="payoutViseChoisir(this.value)"/></span></label>');
  var pp='';try{pp=C0.jour1?cpdJour1HTML(acc,pd,C0):cpdProchainHTML(acc,pd,C0)}catch(e){console.warn('prochain payout',e)}
  var M=cpdManque(C0), peut=C0.libre>0;
  var retSous=peut?(C0.lim?cptRetSous({cyc:C0,nPay:n})+(C0.lim==='plafond'||C0.lim==='part'?' · '+argentDD(C0.dessus)+' au-dessus du buffer':C0.lim==='split'?' · sur '+argentDD(C0.dessus)+(C0.B>0?' au-dessus du buffer':' de profit'):''):(bc>0?'buffer de '+argentDD(bc)+' à garder'+(regle?' · règle de la firme':''):'pas de buffer')):M.t;
  var ks='<div class="cpd-ks cpd-rt-ks">'
    +'<div class="dd-c"><span class="dd-l">Solde</span><b class="dd-v">'+argentDD(solde)+'</b><span class="dd-s">'+(po?'après '+argentDD(poP)+' retirés'+(deb?' et '+argentDD(deb)+' payés avec le solde':''):'aucun payout retiré')+'</span></div>'
    +'<div class="dd-c"><span class="dd-l">Payouts retirés</span><b class="dd-v">'+argentDD(poP)+'</b><span class="dd-s">'+(n?n+' payout'+(n>1?'s':''):'Signale-les sur la séance')+'</span></div>'
    +'<div class="dd-c fort '+(peut?'up':'')+'"><span class="dd-l">'+(peut?'Retirable':'Avant de pouvoir retirer')+'</span><b class="dd-v">'+(peut?argentDD(C0.libre):M.big?cptE(M.big):argentDD(M.v))+'</b><span class="dd-s">'+cptE(retSous)+'</span></div>'
    +'</div>';
  var ligne=function(r,k,cls,titre,sousT,montant,retirer,tipX){
    return '<div class="po-l'+(cls?' '+cls:'')+'" style="--k:'+k+'">'+cpdPage(r.date,'cpd-rt-pg')
      +'<span class="cpd-rt-t"><b>'+titre+'</b><em>'+sousT+'</em></span>'
      +'<b class="cpd-rt-m">'+montant+'</b>'
      +(retirer?'<button type="button" class="po-x" data-tip="'+tipX+'" aria-label="'+tipX+'" onclick="retirerPayout('+r.compte+')">'+cpdIco('x')+'</button>':'<i class="po-x0" aria-hidden="true"></i>')
      +'</div>'};
  var liste=l.length?'<div class="cpd-lab cpd-rt-lab">Les payouts <em>du plus récent au plus ancien</em></div><div class="po-liste cpd-rt-l">'+l.map(function(r,k){
      return ligne(r,k,'','Payout n°'+(n-k),cptE((r.date?fmtDay(r.date):'Sans date')+' · '+(r.seance!=null?'Séance '+(r.seance+1):r.groupe?'Payout groupé':'Sur le compte')),
        '<span class="hausse">'+argentDD(r.montant)+'</span>'+(r.part?(r.split>0&&r.split<100?'<small data-tip="Ta part du profit (profit split '+r.split+' %) : c’est ce qui est sorti du compte et ce que tu as reçu ; la part de la firme est restée dans le solde">ta part · '+r.split+' %</small>':'')
          :r.cpta&&r.split?'<small data-tip="Ta part après le profit split, en comptabilité">'+argentDD(payoutNet(r.montant,r.split))+' pour toi</small>':''),
        r.compte!=null,'Retirer ce payout');
    }).join('')+'</div>'
    :'<div class="cpd-vide cpd-rt-vide">Aucun payout pour l’instant : signale-le ici ou sur la séance où tu l’as demandé.</div>';
  // Les achats payés avec le solde : ils sortent du compte sans être des payouts.
  if(so.length)liste+='<div class="cpd-lab cpd-rt-lab">Payés avec le solde <em>pas des payouts : seul le solde baisse</em></div><div class="po-liste cpd-rt-l">'+so.map(function(r,k){
      return ligne(r,k,'so',cptE(r.lib||'Payé avec le solde'),cptE((r.date?fmtDay(r.date):'Sans date')+' · payé avec le solde'+(r.dep?' · dépense à 0 $':'')),
        '<span class="baisse">−'+argentDD(r.montant)+'</span>',true,'Annuler cette sortie');
    }).join('')+'</div>';
  // La règle de payout, repliée : elle s'ouvre seule quand la formule est à choisir, devinée, ou absente du comparateur.
  var rg='';try{rg=cpdRegleHTML(acc,C0)}catch(e){console.warn('règle de payout',e)}
  var R=C0.R||{}, aVoir=!R.f||(R.live&&!R.lr)||R.devine||(R.ambigu&&R.ambigu.length>0);
  if(rg&&!aVoir){var ouv=!!CPD_PR[nom];
    rg='<div class="cpd-prw'+(ouv?' ouv':'')+'"><button type="button" class="cpd-prb" aria-expanded="'+ouv+'" onclick="cpdRegleBasculer(\''+cptJs(nom)+'\')">'+cpdIco('regle')
      +'<span>La règle de payout de '+cptE(R.f&&R.f.nom||acc.propFirm||'la firme')+(R.formule?' · '+cptE(R.formule):'')+'</span><i class="cpd-prb-ch" aria-hidden="true"></i></button>'
      +'<div class="cpd-prz">'+rg+'</div></div>'}
  return '<section class="cpd cpd-rt" data-casse="non" data-carre>'+tete+pp+ks+rg+liste
    +'<div class="po-act"><button type="button" class="cpd-bt" onclick="signalerPayout(currentAccount)">'+cpdIco('plus')+'<span>Signaler un payout</span></button>'
    +'<button type="button" class="cpd-bt" onclick="payerAvecSolde(currentAccount)" data-tip="Un compte, un reset… payé avec l’argent du compte : le solde baisse, sans compter comme un payout">'+cpdIco('usd')+'<span>Payé avec le solde</span></button>'
    +'<p class="dd-hint cpd-dd-ex">'+cpdIco('info')+'<span>Sur le compte, ou sur la séance où il a été demandé : ton payout — ta part du profit, après le profit split — sort du solde du compte et rejoint la comptabilité ; la part de la firme reste dans le solde.</span></p></div></section>';
}
(function(){
  var oD=window.ddPanneauHTML, oR=window.retraitsPanneauHTML;
  if(typeof oD==='function')window.ddPanneauHTML=function(nom){if(!cptV2())return oD.apply(this,arguments);try{return cpdDdHTML(nom)}catch(e){console.warn('drawdown',e);return oD.apply(this,arguments)}};
  if(typeof oR==='function')window.retraitsPanneauHTML=function(nom){if(!cptV2())return oR.apply(this,arguments);try{return cpdRetraitsHTML(nom)}catch(e){console.warn('retraits',e);return oR.apply(this,arguments)}};
})();
/* Les règles du compte (choix de l'utilisateur : la plaque à cartes, tuiles vertes et rouges, numéros en filigrane « pas
   au design d'Apple ») : la liste des Réglages d'iOS — le titre au-dessus, puis le bloc arrondi, une ligne par règle (la
   tuile grise au symbole blanc selon sa nature, le libellé et sa précision, la valeur à droite, la croix pour la retirer)
   et « Ajouter une règle » en dernière ligne. Les champs d'index.html restent (un clic sur un texte le modifie). */
var CPD_RG_SF=[[/clip|contrat|taille|size/i,'couches'],[/drawdown|\bdd\b/i,'dd'],[/perte|stop|loss/i,'recul'],[/news|annonce|cpi|nfp|fomc/i,'annonce'],
  [/heure|horaire|session|fen[eê]tre/i,'horloge'],[/objectif|target|cible/i,'cible'],[/payout|retrait|buffer/i,'payout'],[/trade/i,'trades']];
function cpdRegleIco(r){
  var t=((r.querySelector('.acc-rule-label')||{}).textContent||'');
  for(var i=0;i<CPD_RG_SF.length;i++)if(CPD_RG_SF[i][0].test(t))return CPD_RG_SF[i][1];
  return r.classList.contains('clip')?'couches':r.classList.contains('danger')?'danger':'regle';
}
function cpdReglesHabiller(s){
  if(!s)return;
  s.querySelectorAll('#acc-rules-grid .acc-rule').forEach(function(r){
    var ic=r.querySelector('.cpt-rl-i');
    if(!ic){r.insertAdjacentHTML('afterbegin','<span class="cpt-rl-i" aria-hidden="true"></span>');ic=r.querySelector('.cpt-rl-i')}
    var k=cpdRegleIco(r);if(ic.dataset.cpd!==k){ic.innerHTML=cpdIco(k);ic.dataset.cpd=k}
    var x=r.querySelector('.acc-rule-del');
    if(x){x.removeAttribute('title');x.setAttribute('data-tip','Supprimer la règle');x.setAttribute('aria-label','Supprimer la règle');if(!x.dataset.cpd){x.innerHTML=cpdIco('x');x.dataset.cpd='1'}}
    [['label','Libellé de la règle'],['value','Valeur de la règle'],['desc','Précision']].forEach(function(f){var e=r.querySelector('.acc-rule-'+f[0]);if(e&&!e.hasAttribute('aria-label'))e.setAttribute('aria-label',f[1])});
  });
}
function cpdReglesSous(s){
  var sub=s&&s.querySelector('.acc-rules-sub');if(!sub)return;
  var n=s.querySelectorAll('#acc-rules-grid .acc-rule').length;
  var t=n?n+' règle'+(n>1?'s':'')+' propre'+(n>1?'s':'')+' à ce compte':'Aucune règle pour ce compte : ajoute ton clip size, ta perte max du jour…';
  if(sub.textContent!==t)sub.textContent=t;
  s.classList.toggle('vide',!n);
}
function cpdReglesRendre(b){
  var s=b.querySelector(':scope>.acc-rules-section');if(!s)return;
  if(!s.classList.contains('cpd-rg')){
    // pas de data-casse ici : les libellés des règles sont souvent saisis en capitales (« CLIP SIZE »), le normaliseur les remet en casse de phrase
    s.classList.remove('cpd');s.classList.add('cpd-rg');s.setAttribute('data-carre','');
    s.querySelectorAll(':scope>.cpd-dec').forEach(function(x){x.remove()});
    var h=s.querySelector('.acc-rules-header'), g=s.querySelector('#acc-rules-grid'), add=s.querySelector('.acc-rules-add');
    if(h){
      h.classList.add('cpd-h');
      var t=h.querySelector(':scope>div');if(t)t.classList.add('cpd-h-t','cpd-rg-t');
      if(!h.querySelector('.cpd-h-i'))h.insertAdjacentHTML('afterbegin','<span class="cpd-h-i" aria-hidden="true">'+cpdIco('bouclier')+'</span>');
    }
    var bl=document.createElement('div');bl.className='cpd-rg-b';
    if(g){g.parentNode.insertBefore(bl,g);bl.appendChild(g)}else s.appendChild(bl);
    if(add){if(add.dataset.cpdOrig==null)add.dataset.cpdOrig=add.innerHTML;add.classList.add('cpd-rg-add');add.innerHTML='<span class="cpd-tu" aria-hidden="true">'+cpdIco('plus')+'</span><span>Ajouter une règle</span>';bl.appendChild(add)}
    if(!s.querySelector('.cpd-rg-p'))s.insertAdjacentHTML('beforeend','<p class="cpd-rg-p">Un clic sur un texte le modifie ; la croix retire la règle.</p>');
  }
  cpdReglesHabiller(s);
  cpdReglesSous(s);
}
(function(){
  var oA=window.renderAccountRules;
  if(typeof oA==='function')window.renderAccountRules=function(){var r=oA.apply(this,arguments);try{if(cptV2()){var s=document.querySelector('.acc-rules-section');cpdReglesHabiller(s);cpdReglesSous(s)}}catch(e){}return r};
})();

/* ══ La fenêtre « agrandir la courbe » (Equity · P&L par séance · Répartition), refaite (choix de l'utilisateur :
   « c'est de l'ancien design, il faut upgrade », puis le style Apple) : en-tête à logo et phase (une pastille grise),
   le sélecteur segmenté des vues, une bande de sept chiffres à filets, la courbe du compte de la fiche (mêmes repères,
   survol, clavier, clic = la séance), les séances en barres pleines, la répartition des séances en barres pleines, puis
   toutes les séances en cartes neutres à page de calendrier (le P&L seul en vert ou en rouge). L'ancien thème garde
   la fenêtre d'origine (son contenu est remis tel quel). ══ */
(function(){
  var orig=window.renderChartModal;if(typeof orig!=='function')return;
  var VUES=[['equity','Courbe','courbe'],['bars','Séances','rythme'],['dist','Répartition','repart']];
  CPD_SF.repart='chart_bar_square';
  function boite(){return document.querySelector('#chart-modal-overlay .chart-modal')}
  window.renderChartModal=function(){
    var bx=boite();if(!bx)return orig.apply(this,arguments);
    if(!bx._orig)bx._orig=bx.innerHTML;
    if(!cptV2()){if(bx.classList.contains('cpg')){bx.classList.remove('cpg');bx.innerHTML=bx._orig}return orig.apply(this,arguments)}
    var n=chartModalState.account, data=getUserData();if(!n||!data.accounts[n])return;
    var E=cptEtat(n,data,currentPhase), S=computeAccountStats(E.pd), P=cpdPoints(E), mode=chartModalState.mode||'equity';
    bx.classList.add('cpg');bx.setAttribute('data-casse','non');
    var ph=E.demo?['Démo','dmo']:currentPhase==='challenge'?['Challenge','ch']:(typeof estLive==='function'&&estLive(E.a||data.accounts[n])?['Live','li']:['Financé','fi']);
    var fm=function(v){return (v>0?'+':v<0?'−':'')+'$'+Math.abs(Math.round(v)).toLocaleString('en-US')};
    var cl=function(v){return v>0?'hausse':v<0?'baisse':'nul'};
    var pf=S.profitFactor===Infinity?'∞':S.profitFactor?S.profitFactor.toFixed(2):'—';
    var k=function(lib,val,sous,c){return '<span class="cpg-k"><em>'+lib+'</em><b class="'+(c||'')+'">'+val+'</b>'+(sous?'<small>'+sous+'</small>':'')+'</span>'};
    var ks='<div class="cpg-ks" data-carre>'
      +k('P&amp;L total',fm(S.total),S.tradedDays+' séance'+(S.tradedDays>1?'s':''),cl(S.total))
      +k('Réussite',Math.round(S.winRate)+' %',S.wins+' gagnante'+(S.wins>1?'s':'')+' sur '+S.tradedDays)
      +k('Profit factor',pf,S.losses?'gains ÷ pertes':'aucune perte')
      +k('Meilleure',fm(S.best),'séance',cl(S.best))
      +k('Pire',fm(S.worst),'séance',cl(S.worst))
      +k('Plus gros recul',S.maxDD>0?'−$'+Math.round(S.maxDD).toLocaleString('en-US'):'$0','depuis un sommet',S.maxDD>0?'baisse':'')
      +k('Moyenne',fm(S.avgPerDay),'par séance',cl(S.avgPerDay))
      +'</div>';
    var rail='<div class="cpg-rail" role="tablist" aria-label="Vue">'+VUES.map(function(v){
      return '<button type="button" role="tab" class="chart-tab'+(mode===v[0]?' active':'')+'" data-mode="'+v[0]+'" aria-selected="'+(mode===v[0])+'" onclick="setChartMode(\''+v[0]+'\')">'+cpdIco(v[2])+'<span>'+v[1]+'</span></button>'}).join('')+'</div>';
    var sous=[cptE(E.firme||'—'),E.size?'$'+Math.round(E.size/1000)+'K':'',P.length+' séance'+(P.length>1?'s':'')].filter(Boolean).join(' · ');
    var tete='<header class="cpg-h"><span class="cpg-lg">'+cptLogo(E.firme,'',E.demo)+'</span><span class="cpg-t"><b>'+cptE(E.nom)+'</b><small><i class="ap-badge cpg-ph '+ph[1]+'">'+ph[0]+'</i>'+sous+'</small></span>'
      +rail+'<button type="button" class="chart-modal-close cpg-x" onclick="closeChartModal()" aria-label="Fermer">'+cpdIco('x')+'</button></header>';
    // la vue
    var vue='';
    if(!P.length)vue='<div class="cpg-vide">La courbe se dessinera dès la première séance.</div>';
    else if(mode==='equity')vue='<div class="cpg-plot cpd-plot" tabindex="0" role="group" aria-label="La courbe du compte : flèches pour passer d’une séance à l’autre, Entrée pour l’ouvrir"></div>';
    else if(mode==='bars')vue=cpgBarres(P,fm);
    else vue=cpgRepart(P,fm);
    // les séances en cartes : neutres, la page de calendrier d'Apple, le P&L en vert ou en rouge
    var cartes=E.days.map(function(d,i){
      var f=cptFaite(d), v=parseFloat(d.pl)||0;
      var pl=typeof plagesDe==='function'?plagesDe(d):[];
      return '<div class="cpg-s '+(f?cl(v):'avenir')+'">'+cpdPage(d.date,'cpg-pg')
        +'<span class="cpg-s-t"><b>Séance '+(i+1)+'</b><small>'+(pl.length&&typeof plageTxt==='function'?cptE(pl.map(plageTxt).join(' · ')):f?'':'à venir')+'</small></span>'
        +'<span class="cpg-s-v '+cl(v)+'">'+(f?fm(v):'—')+'</span></div>';
    }).join('');
    bx.innerHTML=tete+'<div class="cpg-b">'+ks+'<section class="cpg-pl" data-carre>'+vue+'</section>'
      +'<section class="cpg-se"><h3>Toutes les séances <span class="ap-badge">'+E.days.length+'</span></h3><div class="cpg-ss">'+cartes+'</div></section></div>';
    if(mode==='equity'&&P.length){
      var plot=bx.querySelector('.cpg-plot');
      requestAnimationFrame(function(){try{cpdDessiner(plot,E,P,cpdLignes(E),cpdSeuils(E,P));cpdBrancherPlot(plot,E,P);plot.addEventListener('click',function(){if(plot._P)closeChartModal()},true)}catch(e){console.warn('courbe',e)}});
    }
  };
  /* Les séances en barres : une barre pleine par séance, partie de la ligne de zéro, la valeur au bout. Dessinées en
     pourcentages (sans viewBox étiré) : les coins et les chiffres ne se déforment jamais, à toutes les largeurs. */
  window.cpgBarres=function(P,fm){
    var up=Math.max(0,Math.max.apply(null,P.map(function(x){return x.v}))), dn=Math.max(0,-Math.min.apply(null,P.map(function(x){return x.v}))), tt=(up+dn)||1;
    var T=11, B=82, y0=T+(B-T)*up/tt, ech=(B-T)/tt, n=P.length, ins=n>40?.14:.2, bw=(1-2*ins)/n*100, peu=n<=24, rx=n>40?2:4;
    var b=P.map(function(x,i){
      var h=Math.max(.6,Math.abs(x.v)*ech), cx=((i+.5)/n*100).toFixed(3), y=x.v>=0?y0-h:y0, c=x.v>0?'p':x.v<0?'n':'z';
      return '<g class="'+c+'"><rect class="'+(x.v>=0?'up':'dn')+'" x="'+((i+ins)/n*100).toFixed(3)+'%" y="'+y.toFixed(3)+'%" width="'+bw.toFixed(3)+'%" height="'+h.toFixed(3)+'%" rx="'+rx+'" style="--k:'+i+'"/>'
        +(peu?'<text x="'+cx+'%" y="'+(x.v>=0?y:y+h).toFixed(3)+'%" dy="'+(x.v>=0?-7:15)+'">'+fm(x.v)+'</text>':'')
        +'<text class="ax" x="'+cx+'%" y="100%" dy="-4">S'+x.k+'</text></g>'}).join('');
    return '<div class="cpg-pt"><span class="cpg-pt-t">Le P&amp;L de chaque séance</span><svg class="cpg-bars" width="100%" height="100%" role="img" aria-label="Le P&amp;L de chaque séance">'
      +'<line class="z0" x1="0" x2="100%" y1="'+y0.toFixed(3)+'%" y2="'+y0.toFixed(3)+'%"/>'+b+'</svg></div>';
  };
  /* La répartition : combien de séances dans chaque tranche de résultat — une barre pleine par tranche (aucune pour une
     tranche vide), le nombre au-dessus, les bornes dessous ; au survol, la tranche garde sa couleur et les autres
     passent à une teinte pleine plus sourde. */
  window.cpgRepart=function(P,fm){
    var v=P.map(function(x){return x.v}), lo=Math.min.apply(null,v), hi=Math.max.apply(null,v), N=Math.min(10,Math.max(4,Math.ceil(Math.sqrt(P.length))+2));
    if(lo===hi){lo-=1;hi+=1}
    var pas=(hi-lo)/N, B=[];for(var i=0;i<N;i++)B.push({a:lo+i*pas,b:lo+(i+1)*pas,n:0});
    v.forEach(function(x){var i=Math.min(N-1,Math.floor((x-lo)/pas));B[i].n++});
    var mx=Math.max.apply(null,B.map(function(x){return x.n}))||1, ins=.18, bw=(1-2*ins)/N*100, rects='', hits='', bornes='';
    B.forEach(function(x,i){
      var mil=(x.a+x.b)/2, c=x.b<=0?'n':x.a>=0?'p':(mil>=0?'p':'n'), h=x.n/mx*86;
      if(x.n)rects+='<rect class="'+c+'" data-k="'+i+'" x="'+((i+ins)/N*100).toFixed(3)+'%" y="'+(100-h).toFixed(3)+'%" width="'+bw.toFixed(3)+'%" height="'+h.toFixed(3)+'%" rx="4" style="--k:'+i+'"/>';
      var tip=x.n+' séance'+(x.n>1?'s':'')+' entre '+fm(x.a)+' et '+fm(x.b);
      hits+='<span data-k="'+i+'" style="--h:'+h.toFixed(2)+'%" data-tip="'+cptE(tip)+'" aria-label="'+cptE(tip)+'" role="img">'+(x.n?'<b>'+x.n+'</b>':'')+'</span>';
      bornes+='<small>'+fm(x.a)+'<br>'+fm(x.b)+'</small>';
    });
    return '<div class="cpg-rp"><span class="cpg-pt-t">Combien de séances dans chaque tranche</span>'
      +'<div class="cpg-rp-z"><svg class="cpg-rp-s" width="100%" height="100%" aria-hidden="true" focusable="false"><line class="z0" x1="0" x2="100%" y1="100%" y2="100%"/>'+rects+'</svg>'
      +'<div class="cpg-rp-k">'+hits+'</div></div><div class="cpg-rp-x" aria-hidden="true">'+bornes+'</div></div>';
  };
})();
