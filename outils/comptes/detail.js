/* ═══ MINOTOR — LA FICHE D'UN COMPTE, sous le pupitre (outils/comptes/detail.js) ═══
   Choix de l'utilisateur : du haut de la fiche il ne garde que le pupitre (« la seule chose que j'aime
   bien c'est le haut ») ; tout le reste est refait dans le même langage, « beaucoup plus visuel », avec
   des animations : un sommaire collant, la courbe du compte, les séances au calendrier mois par mois,
   le carnet de trades, le journal des séances, puis les réglages du compte. Les identifiants d'avant
   restent (#fc-chart, #tv-sec, #modal-days, .dc-sum, .tv-seance…) : seul l'habit change.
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

/* ══ 1. L'ordre de la page et le sommaire ══ */
function cpdOrdonner(b,E){
  if(!CPD.orig)CPD.orig=Array.prototype.slice.call(b.children);
  var q=function(s){return b.querySelector(':scope>'+s)};
  var titres=Array.prototype.slice.call(b.querySelectorAll(':scope>.section-title'));
  var tTxt=function(re){return titres.filter(function(t){return re.test(t.textContent)})[0]||null};
  var tProg=tTxt(/Progression/), tPar=tTxt(/Paramètres|Réglages/), tSea=tTxt(/^\s*Séances/);
  var fin=E.ph==='funded';
  var l=[q('#modal-hero'),q('#modal-kpi'),document.getElementById('cpd-nav'),document.getElementById('cpd-courbe')];
  if(fin)l.push(q('#acc-jauge'),q('#acc-dd'));
  l.push(document.getElementById('cpt-fcal'),q('#tv-sec'),tSea,q('#tv-file-jour'),q('#modal-days'),q('.modal-summary'),tPar,q('.cfg-grid'),q('#modal-remaining'));
  if(!fin)l.push(q('#acc-dd'));
  l.push(q('.acc-rules-section'));
  if(!fin)l.push(q('#acc-jauge'));
  l=l.filter(Boolean);
  // Ce qui n'est plus montré (l'ancien graphique et son titre) part à la fin.
  [tProg,q('.chart-card')].forEach(function(x){if(x){x.classList.add('cpd-cache');l.push(x)}});
  var deja=true, enf=Array.prototype.slice.call(b.children).filter(function(x){return l.indexOf(x)>=0});
  for(var i=0;i<l.length;i++)if(enf[i]!==l[i]){deja=false;break}
  // Ne déplacer que si l'ordre a changé : déplacer un champ en cours de saisie lui ôterait la main.
  if(!deja)l.forEach(function(x){b.appendChild(x)});
  if(tPar&&!/Réglages/.test(tPar.textContent)){var n=tPar.lastChild;if(n&&n.nodeType===3)n.textContent='Réglages du compte'}
  if(tSea){tSea.id='cpd-t-seances';var ad=tSea.querySelector('.fc-add-day[title]');if(ad){ad.setAttribute('data-tip',ad.getAttribute('title'));ad.removeAttribute('title')}}
  if(tPar)tPar.id='cpd-t-reglages';
}
// L'ancien thème retrouve l'ordre d'origine de la fiche.
function cpdRestaurer(){
  var b=cpdCorps();if(!b||!CPD.orig)return;
  CPD.orig.forEach(function(x){if(x.parentNode===b)b.appendChild(x)});
  var rg=b.querySelector('.acc-rules-section.cpd-rg');if(rg){rg.classList.remove('cpd','cpd-rg','vide');rg.querySelectorAll('.cpd-dec,.cpd-h-i').forEach(function(x){x.remove()});var hh=rg.querySelector('.acc-rules-header');if(hh)hh.classList.remove('cpd-h');var tt=rg.querySelector('.cpd-rg-t');if(tt)tt.classList.remove('cpd-h-t','cpd-rg-t');var ad=rg.querySelector('.acc-rules-add');if(ad)ad.classList.remove('cpd-bt')}
  b.querySelectorAll('.cpd-cache').forEach(function(x){x.classList.remove('cpd-cache')});
}
function cpdNavItems(E){
  var tv=E.tv, l=[{c:'cpd-courbe',t:'Courbe',ic:'courbe'}];
  if(E.ph==='funded')l.push({c:'acc-jauge',t:'Payouts',ic:'usd',n:E.nPay?'×'+E.nPay:''});
  l.push({c:'cpt-fcal',t:'Calendrier',ic:'cal'},{c:'tv-sec',t:'Carnet',ic:'carnet',n:tv?tv.n+' trades':''},
    {c:'cpd-t-seances',t:'Séances',ic:'liste',n:String(E.nSe)},{c:'cpd-t-reglages',t:'Réglages',ic:'reglages'});
  return l;
}
function cpdNavRendre(b,E){
  var nav=document.getElementById('cpd-nav');
  if(!nav){nav=document.createElement('nav');nav.id='cpd-nav';nav.className='cpd-nav';nav.setAttribute('aria-label','Sommaire de la fiche');nav.setAttribute('data-casse','non');nav.setAttribute('data-carre','');
    var k=document.getElementById('modal-kpi');k.parentNode.insertBefore(nav,k.nextSibling);cpdNavBrancher(nav)}
  var it=cpdNavItems(E);
  var html='<div class="cpd-nav-in" role="list"><i class="cpd-nav-pil" aria-hidden="true"></i>'+it.map(function(x){
    return '<button type="button" role="listitem" data-cible="'+x.c+'" onclick="cpdAller(\''+x.c+'\')">'+cptIco(x.ic)+'<span>'+x.t+'</span>'+(x.n?'<em>'+cptE(x.n)+'</em>':'')+'</button>'}).join('')+'</div>';
  if(nav.dataset.sig!==html){nav.innerHTML=html;nav.dataset.sig=html;requestAnimationFrame(cpdNavSuivre)}
}
function cpdNavHaut(){
  var nav=document.getElementById('cpd-nav');if(!nav)return 120;
  var t=parseFloat(getComputedStyle(nav).top)||100;return t+nav.offsetHeight+14;
}
function cpdAller(id){
  var e=document.getElementById(id);if(!e)return;
  CPD.navLock=Date.now();cpdNavMarquer(id);
  // Un bloc pas encore paru est encore décalé de son glissement d'arrivée : il paraît d'emblée, à sa place.
  if(e.classList.contains('cpt-rv')&&!e.classList.contains('vu')){e.classList.add('deja');cptVoir(e)}
  var y=e.getBoundingClientRect().top+window.scrollY-cpdNavHaut();
  window.scrollTo({top:Math.max(0,y),behavior:cptCalme()?'auto':'smooth'});
}
function cpdNavMarquer(id){
  var nav=document.getElementById('cpd-nav');if(!nav)return;
  var on=null;nav.querySelectorAll('button').forEach(function(x){var k=x.getAttribute('data-cible')===id;x.classList.toggle('on',k);if(k){on=x;x.setAttribute('aria-current','true')}else x.removeAttribute('aria-current')});
  var p=nav.querySelector('.cpd-nav-pil');
  if(p&&on){p.style.width=on.offsetWidth+'px';p.style.transform='translateX('+on.offsetLeft+'px)';p.style.opacity='1';
    var r=nav.querySelector('.cpd-nav-in');if(r&&r.scrollWidth>r.clientWidth){var c=on.offsetLeft-r.clientWidth/2+on.offsetWidth/2;r.scrollTo({left:c,behavior:'auto'})}}
}
function cpdNavSuivre(){
  var nav=document.getElementById('cpd-nav');if(!nav||!nav.offsetParent)return;
  nav.classList.toggle('colle',nav.getBoundingClientRect().top<=(parseFloat(getComputedStyle(nav).top)||0)+1&&window.scrollY>40);
  if(Date.now()-(CPD.navLock||0)<900)return;
  var ids=Array.prototype.map.call(nav.querySelectorAll('button'),function(x){return x.getAttribute('data-cible')});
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
    var l=Array.prototype.slice.call(nav.querySelectorAll('button')), i=l.indexOf(document.activeElement);if(i<0)return;
    var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?l.length-1:null;
    if(j==null)return;e.preventDefault();l[(j+l.length)%l.length].focus();
  });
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
    l.push({v:C.B+C.P,t:E.apex?'Payout Apex':'Payout n°'+C.n,c:'obj'});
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
function cpdCourbeRendre(b,E){
  var h=document.getElementById('cpd-courbe');
  if(!h){
    h=document.createElement('section');h.id='cpd-courbe';h.className='cpd cpd-courbe';h.setAttribute('data-casse','non');h.setAttribute('data-carre','');
    var nav=document.getElementById('cpd-nav');(nav||document.getElementById('modal-kpi')).insertAdjacentElement('afterend',h);
  }
  var P=cpdPoints(E), n=P.length;
  var de=n?P[0].date:'', a=n?P[n-1].date:'';
  var sous=n?n+' séance'+(n>1?'s':'')+(de&&a?' · du '+cptDate(de)+' au '+cptDate(a,true):''):'Aucune séance pour l’instant';
  var lig=cpdLignes(E), seuils=cpdSeuils(E,P);
  var leg='<span class="cpd-lg"><i class="l-cum"></i>'+(E.cyc?'Dans le compte':'Cumul')+'</span>'
    +lig.map(function(x){return '<span class="cpd-lg"><i class="l-'+x.c+'"></i>'+cptE(x.t)+'</span>'}).join('')
    +(seuils?'<span class="cpd-lg"><i class="l-dd"></i>Seuil de liquidation</span>':'');
  var tete='<span class="cpd-dec" aria-hidden="true"><i class="mot">Courbe</i><i class="sol"></i><i class="halo"></i></span>'
    +'<header class="cpd-h"><span class="cpd-h-i" aria-hidden="true">'+cptIco('courbe')+'</span><span class="cpd-h-t"><b>La courbe du compte</b><em>'+cptE(sous)+'</em></span>'
    +'<span class="cpd-h-d">'+(n?'<span class="cpd-lgs">'+leg+'</span><button type="button" class="cpd-bt'+(CPD.tab?' on':'')+'" aria-pressed="'+(CPD.tab?'true':'false')+'" onclick="cpdTableau()">'+cptIco('tableau')+'<span>Tableau</span></button>':'')+'</span></header>';
  var sig=JSON.stringify([E.n,E.ph,P.map(function(x){return [x.i,x.v,x.po,x.so,x.date,x.d.score||0]}),lig,seuils,CPD.tab]);
  if(h.dataset.sig===sig&&h.querySelector('.cpd-plot'))return;
  h.dataset.sig=sig;
  if(!n){h.innerHTML=tete+'<div class="cpd-vide">La courbe se dessinera dès la première séance : importe un CSV Tradovate dans le carnet, ou ajoute une séance avec « + Séance ».</div>';return}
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
  var W=Math.max(300,plot.clientWidth||1000), tel=W<560;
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
      +(tagsY.some(function(q){return Math.abs(q-y)<14})?'':'<text class="cpd-ax" x="'+(W-gR+8)+'" y="'+(+y+4)+'" text-anchor="start">'+cpdC(v)+'</text>')});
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
  // le réticule (déplacé au survol) : deux pointillés
  s+='<line class="cpd-vx" x1="0" x2="0" y1="'+top+'" y2="'+(top+H1+gap+H2)+'"/><line class="cpd-vy" x1="'+gL+'" x2="'+(W-gR)+'" y1="0" y2="0"/>';
  // les points : la couleur dit la séance (verte, rouge), le dernier respire
  P.forEach(function(x,j){
    var cx=X(x.k).toFixed(1), cy=Y(x.y).toFixed(1);
    if(x.po)s+='<g class="cpd-po" style="--k:'+j+'"><rect x="'+(cx-5.5)+'" y="'+(Y(x.av)+(Y(x.y)-Y(x.av))/2-5.5).toFixed(1)+'" width="11" height="11" rx="2" transform="rotate(45 '+cx+' '+(Y(x.av)+(Y(x.y)-Y(x.av))/2).toFixed(1)+')"/></g>';
    if(j===n-1)s+='<circle class="cpd-halo '+cpdTon(x.y)+'" cx="'+cx+'" cy="'+cy+'" r="5.2"/>';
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
  P.forEach(function(x,j){if(j%m&&j!==n-1)return;if(j!==n-1&&n-1-j<m*.6)return;s+='<text class="cpd-ax s" x="'+X(x.k).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle">S'+x.k+'</text>'});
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
  var fin=E.ph==='funded', h='<u>Séance '+x.k+(x.date?' · '+cptE(cpdJour(x.date)):'')+'</u>'
    +'<span><em>P&amp;L de la séance</em><b class="'+(x.v>0?'hausse':x.v<0?'baisse':'')+'">'+cptS(x.v)+'</b></span>'
    +'<span><em>'+(fin?'Gain dans le compte':'Cumul')+'</em><b>'+cptS(x.y)+'</b></span>';
  if(x.po)h+='<span><em>Payout retiré</em><b>'+cptM(x.po)+'</b></span>';
  if(x.so)h+='<span><em>Payé avec le solde</em><b>'+cptM(x.so)+'</b></span>';
  if(x.tv)h+='<span><em>Carnet</em><b>'+x.tv.n+' trade'+(x.tv.n>1?'s':'')+' · '+Math.round(x.tv.g/x.tv.n*100)+' % gagnés</b></span>';
  if(x.d&&x.d.score)h+='<span><em>Note</em><b>'+x.d.score+'/10</b></span>';
  return h+'<small>Clic : ouvrir la séance</small>';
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
  return k('Sommet',pic>0?cptS(pic):'—',pic>0?'séance '+kp:'pas encore au-dessus du départ',pic>0?'v':'')
    +k('Plus gros recul',rec>0?cptS(-rec):'—',rec>0?(ka?'de la séance '+ka:'du départ')+' à la '+kb:'aucun recul',rec>0?'r':'')
    +k('Séances vertes',P.length?Math.round(g.length/P.length*100)+' %':'—',g.length+' sur '+P.length)
    +k('Gain / perte moyens',(g.length?cpdC(sg/g.length):'—')+' / '+(p.length?cpdC(sp/p.length):'—'),pf?'profit factor '+pf.toFixed(2).replace('.',','):'aucune séance perdante')
    +k('Par séance',P.length?cptS(moy):'—','en moyenne',moy>0?'v':moy<0?'r':'');
}
function cpdTableHTML(E,P){
  var fin=E.ph==='funded';
  return '<div class="cpd-tab"><table><caption>Les séances, une par ligne</caption><thead><tr><th scope="col">Séance</th><th scope="col">Date</th><th scope="col" class="r">P&amp;L</th>'
    +(fin?'<th scope="col" class="r">Payout</th>':'')+'<th scope="col" class="r">'+(fin?'Dans le compte':'Cumul')+'</th></tr></thead><tbody>'
    +P.map(function(x){return '<tr><td>S'+x.k+'</td><td>'+cptE(cpdJour(x.date)||'—')+'</td><td class="r '+(x.v>0?'hausse':x.v<0?'baisse':'')+'">'+cptS(x.v)+'</td>'
      +(fin?'<td class="r">'+(x.po?cptM(x.po):'')+(x.so?(x.po?' · ':'')+cptM(x.so)+' payés avec le solde':'')+'</td>':'')+'<td class="r">'+cptS(x.y)+'</td></tr>'}).join('')
    +'</tbody></table></div>';
}
function cpdTableau(){CPD.tab=!CPD.tab;var h=document.getElementById('cpd-courbe');if(h)h.dataset.sig='';var d=getUserData();if(d&&currentAccount&&d.accounts[currentAccount]){var E=cptEtat(currentAccount,d,currentPhase);cpdCourbeRendre(cpdCorps(),E)}}

/* ══ 3. Les séances au calendrier, mois par mois ══
   Chaque mois en grille (lundi d'abord), une case par jour tradé : son P&L, son rang de séance, la
   couleur pleine à la mesure du résultat, un losange les jours de payout ; la semaine se totalise à
   droite. Deux mois côte à côte (un au téléphone), ‹ › pour remonter. Dessous : par jour de la semaine
   et semaine par semaine, en barres de part et d'autre de zéro. */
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
  var mx=1;ks.forEach(function(k){mx=Math.max(mx,Math.abs(par[k].pl))});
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
          g+='<button type="button" class="cpd-j '+cpdTon(o.pl)+cls+(poJ[k]?' po':'')+'" style="--i:'+(.22+.62*Math.abs(o.pl)/mx).toFixed(2)+';--r:'+r+';--c:'+c+'" data-tip="'+cptE(tip)+'" aria-label="'+cptE(tip)+'" onclick="cptAllerSeance('+o.i+')">'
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
  var nav=mois.length>V?'<span class="cpd-cal-nav"><button type="button" class="cpd-rd" aria-label="Mois précédent" '+(deb<=0?'disabled':'')+' onclick="cpdMoisDecaler(-1)">'+cptIco('chev-g')+'</button>'
    +'<em>'+(deb+1)+(V>1?'–'+(deb+V):'')+' sur '+mois.length+' mois</em>'
    +'<button type="button" class="cpd-rd" aria-label="Mois suivant" '+(deb>=max?'disabled':'')+' onclick="cpdMoisDecaler(1)">'+cptIco('chev-d')+'</button></span>':'';
  return '<span class="cpd-dec" aria-hidden="true"><i class="mot">Calendrier</i><i class="sol"></i><i class="halo"></i></span>'
    +'<header class="cpd-h"><span class="cpd-h-i" aria-hidden="true">'+cptIco('cal')+'</span><span class="cpd-h-t"><b>Les séances au calendrier</b><em>'+ks.length+' jour'+(ks.length>1?'s':'')+' tradé'+(ks.length>1?'s':'')+' · <b class="hausse">'+tv+' vert'+(tv>1?'s':'')+'</b> · <b class="baisse">'+tr+' rouge'+(tr>1?'s':'')+'</b></em></span>'
    +'<span class="cpd-h-d">'+nav+'</span></header>'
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
      +'<span class="cpd-k"><em>Profit factor</em><b>'+(R.pf?R.pf.toFixed(2).replace('.',','):'—')+'</b><small>'+(R.pf>=1?'les gains couvrent les pertes':R.pf?'les pertes pèsent plus':'aucune perte')+'</small></span>'
    +'</div></div>';
}
// Un cadran de crans (le même que le pupitre) : la part de chaque issue, d'un coup d'œil.
function cpdCrans(parts,R0){
  var N=40, rI=R0-11, rE=R0-2, s='', tot=parts.reduce(function(a,p){return a+p.v},0)||1, k=0, cum=0;
  parts.forEach(function(p){p.n=Math.round((cum+p.v)/tot*N)-Math.round(cum/tot*N);cum+=p.v});
  for(var i=0;i<N;i++){
    var a=(-90+i*360/N)*Math.PI/180, c='', acc=0;
    for(var q=0;q<parts.length;q++){acc+=parts[q].n;if(i<acc){c=parts[q].c;break}}
    s+='<line class="cr '+c+'" style="--i:'+i+'" x1="'+(R0+rI*Math.cos(a)).toFixed(2)+'" y1="'+(R0+rI*Math.sin(a)).toFixed(2)+'" x2="'+(R0+rE*Math.cos(a)).toFixed(2)+'" y2="'+(R0+rE*Math.sin(a)).toFixed(2)+'"/>';
  }
  return '<svg class="cpd-crans" viewBox="0 0 '+(R0*2)+' '+(R0*2)+'" aria-hidden="true">'+s+'</svg>';
}
function cpdTvCadrans(R){
  var n=R.n||1, ech=Math.max(R.moyG,Math.abs(R.moyP))||1;
  var reussite='<div class="cpd-tvc r"><span class="cpd-lab">Réussite</span><div class="cpd-tvc-f">'
    +'<span class="cpd-cad">'+cpdCrans([{v:R.g,c:'g'},{v:R.be,c:'z'},{v:R.p,c:'p'}],60)+'<span><b>'+Math.round(R.tauxG)+' %</b><em>gagnés</em></span></span>'
    +'<span class="cpd-leg">'
      +'<span><i class="g"></i>Gagnés<b>'+R.g+'</b><em>'+tvPct(R.tauxG)+'</em></span>'
      +'<span><i class="z"></i>Breakeven<b>'+R.be+'</b><em>'+tvPct(R.tauxBE)+'</em></span>'
      +'<span><i class="p"></i>Perdus<b>'+R.p+'</b><em>'+tvPct(R.tauxP)+'</em></span></span></div></div>';
  var sens='<div class="cpd-tvc s"><span class="cpd-lab">Sens des positions</span>'
    +'<div class="cpd-ls" role="img" aria-label="'+Math.round(R.pcLong)+' % de longs, '+Math.round(R.pcShort)+' % de shorts"><i class="l" style="--w:'+R.pcLong.toFixed(1)+'%"></i><i class="s" style="--w:'+R.pcShort.toFixed(1)+'%"></i></div>'
    +'<div class="cpd-ls-l">'
      +'<span><em>Long</em><b>'+R.longs+'</b><small>'+tvPct(R.pcLong)+' des trades</small><span class="cpd-mini" data-tip="Réussite des longs"><i style="--w:'+R.reussiteLong.toFixed(1)+'%"></i></span><small>'+Math.round(R.reussiteLong)+' % gagnés</small></span>'
      +'<span><em>Short</em><b>'+R.shorts+'</b><small>'+tvPct(R.pcShort)+' des trades</small><span class="cpd-mini" data-tip="Réussite des shorts"><i style="--w:'+R.reussiteShort.toFixed(1)+'%"></i></span><small>'+Math.round(R.reussiteShort)+' % gagnés</small></span>'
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
   rouge en dessous, coins arrondis du côté de la donnée —, graduations à gauche, quadrillage discret, heures en bas ;
   un trade nul est un petit cadre pointillé ; survoler une barre la cerne et ouvre la bulle du trade (tvBrancherTip). */
function cpdTvCourbe(trades,taux,titre,val){
  if(!trades.length)return '';
  var cum=0, P=trades.map(function(t,i){var n=tvNet(t,taux);cum=Math.round((cum+n)*100)/100;return {i:i,t:t,net:n,cum:cum}});
  var n=P.length, peu=n<=16;
  var mx=0, mn=0;P.forEach(function(p){mx=Math.max(mx,p.net);mn=Math.min(mn,p.net)});
  var G=cpdGrad(mn,mx,4);mx=Math.max(mx,G.l[G.l.length-1]);mn=Math.min(mn,G.l[0]);
  var e=(mx-mn)||1, Y=function(v){return (mx-v)/e*100}, z=Y(0);
  var pas=Math.max(1,Math.ceil(n/(peu?n:9))), cols='', heures='', vg='';
  P.forEach(function(p){
    var h=Math.abs(p.net)/e*100, nul=h<.6, haut=p.net>=0;
    cols+='<div class="tv-bar cpd-wf-c" style="--k:'+Math.min(p.i,90)+'"'
      +' data-n="'+(p.i+1)+'" data-h="'+esc(String(p.t.t0||'').slice(0,8))+' → '+esc(String(p.t.t1||'').slice(0,8))+'"'
      +' data-s="'+(p.t.sens==='L'?'LONG':'SHORT')+'" data-q="'+p.t.qty+'" data-net="'+p.net.toFixed(2)+'" data-cum="'+p.cum.toFixed(2)+'"'
      +' data-e="'+tvPrix(p.t.ent)+'" data-x="'+tvPrix(p.t.sor)+'" data-d="'+esc(tvDuree(p.t.sec))+'">'
      +(nul?'<i class="nul" style="top:'+(z-1.6).toFixed(2)+'%"></i>'
        :'<i class="'+(haut?'g up':'p dn')+'" style="top:'+(haut?Y(p.net):z).toFixed(2)+'%;height:'+h.toFixed(2)+'%"></i>')
      +'</div>';
    if(p.i%pas===0)heures+='<span style="left:'+((p.i+.5)/n*100).toFixed(2)+'%">'+esc(String(p.t.t0||'').slice(0,5))+'</span>';
  });
  for(var k=1;k<n;k++)if(k%(peu?1:pas)===0)vg+='<b style="left:'+(k/n*100).toFixed(3)+'%"></b>';
  var ax='', gr='';
  G.l.forEach(function(v){if(v<mn-1e-9||v>mx+1e-9)return;var y=Y(v).toFixed(2);ax+='<span style="top:'+y+'%">'+cpdC(v)+'</span>';gr+='<i style="top:'+y+'%"'+(Math.abs(v)<1e-9?' class="zero"':'')+'></i>'});
  var t=/history|cumulé, frais/i.test(titre||'')?'Trade par trade':/séance/i.test(titre||'')?'La séance, trade par trade':(titre||'');
  var der=P[n-1], g=P.filter(function(p){return p.net>0}).length;
  var cartes='';
  if(peu)cartes='<div class="cpd-trs">'+P.map(function(p){
    var pts=tvPoints(p.t);
    return '<div class="cpd-tr '+cpdTon(p.net)+'" style="--k:'+p.i+'"><div class="cpd-tr-h"><b>#'+(p.i+1)+'</b><em>'+esc(String(p.t.t0||'').slice(0,5))+'</em>'
      +'<span class="cpd-sens '+(p.t.sens==='L'?'l':'s')+'">'+(p.t.sens==='L'?'▲ Long':'▼ Short')+'</span></div>'
      +'<b class="cpd-tr-v '+(p.net>0?'hausse':p.net<0?'baisse':'')+'">'+tvSigne(p.net)+'</b>'
      +'<div class="cpd-tr-m"><span>'+p.t.qty+' contrat'+(p.t.qty>1?'s':'')+'</span><span class="'+(pts>0?'hausse':pts<0?'baisse':'')+'">'+tvPts(pts)+' pts</span><span>'+esc(tvDuree(p.t.sec))+'</span></div>'
      +'<div class="cpd-tr-c"><em>cumul</em><b class="'+(p.cum>0?'hausse':p.cum<0?'baisse':'')+'">'+tvSigne(p.cum)+'</b></div></div>'}).join('')+'</div>';
  return '<div class="cpd-tvb cpd-tpt'+(peu?' peu':'')+(n>60?' dense':'')+'">'
    +'<div class="cpd-tvb-h"><span><b>'+cptE(t)+'</b><em>'+n+' trade'+(n>1?'s':'')+' · '+g+' gagnant'+(g>1?'s':'')+'</em></span><span class="cpd-tvb-v '+(der.cum>0?'hausse':der.cum<0?'baisse':'')+'">'+cptE(val||'')+'</span></div>'
    +'<div class="cpd-tpt-p"><div class="cpd-tvb-y">'+ax+'</div><div class="cpd-tpt-z">'
      +'<div class="cpd-wf-g" aria-hidden="true">'+gr+vg+'</div>'
      +'<div class="cpd-wf">'+cols+'</div>'
      +'<div class="cpd-tpt-x" aria-hidden="true">'+heures+'</div>'
    +'</div></div>'
    +cartes
    +'</div>';
}
// Les séances du carnet : la date, le code-barres de ses trades, le net.
function cpdMiniCode(l,max){
  if(!l.length)return '';
  l=l.slice(0,max||40);
  var mx=1;l.forEach(function(x){mx=Math.max(mx,Math.abs(x.v))});
  var w=l.length>24?2.4:l.length>14?3.2:4, g=1.6, H=24, z=H/2, s='';
  l.forEach(function(x,i){var h=Math.max(1.6,Math.abs(x.v)/mx*(z-1));s+='<rect class="'+cpdTon(x.v)+'" x="'+(i*(w+g)).toFixed(1)+'" y="'+(x.v>=0?z-h:z).toFixed(1)+'" width="'+w+'" height="'+h.toFixed(1)+'" rx="1" style="--k:'+i+'"/>'});
  var W=l.length*(w+g)-g;
  return '<svg class="cpd-mc" width="'+W.toFixed(1)+'" height="'+H+'" viewBox="0 0 '+W.toFixed(1)+' '+H+'" aria-hidden="true"><line x1="0" x2="'+W.toFixed(1)+'" y1="'+z+'" y2="'+z+'"/>'+s+'</svg>';
}
function cpdTvSeances(C,taux){
  var S=tvSeances(C.tv.trades,taux);
  return '<div class="cpd-tvss"><span class="cpd-lab">Séance par séance <em>'+S.length+' séance'+(S.length>1?'s':'')+' importée'+(S.length>1?'s':'')+'</em></span>'+S.map(function(s){
    var cle=currentAccount+'|'+currentPhase+'|'+s.date, plie=tvPlis[cle]?'':' plie';
    var l=s.trades.map(function(t){return {v:tvNet(t,taux)}}), g=l.filter(function(x){return x.v>0}).length, dt=new Date(s.date+'T00:00:00');
    return '<div class="tv-seance cpd-tvs'+plie+'">'
      +'<button type="button" class="tv-s-h" aria-expanded="'+(plie?'false':'true')+'" onclick="tvPlier(\''+s.date+'\')">'
        +'<span class="tv-s-ch" aria-hidden="true"></span>'
        +'<span class="cpd-tvs-d"><b>'+cptE(cpdMaj(dt.toLocaleDateString('fr-FR',{weekday:'long'})))+'</b><em>'+cptE(cptDate(s.date,true))+'</em></span>'
        +cpdMiniCode(l)
        +'<span class="cpd-tvs-n"><b>'+s.trades.length+' trade'+(s.trades.length>1?'s':'')+'</b><em>'+Math.round(g/s.trades.length*100)+' % gagnés · brut '+tvSigne(s.brut)+' · frais −'+tvUsd(s.frais)+'</em></span>'
        +'<span class="tv-s-p '+(s.net>0?'hausse':s.net<0?'baisse':'')+'">'+tvSigne(s.net)+'</span>'
      +'</button>'+tvTable(s.trades,taux)+'</div>';
  }).join('')+'</div>';
}
(function(){
  var o={b:window.tvBandeau,c:window.tvCadrans,g:window.tvGrille,k:window.tvCourbe,s:window.tvSeancesHTML};
  var env=function(nom,f){var orig=o[nom];return function(){if(!cptV2()||typeof orig!=='function')return orig&&orig.apply(this,arguments);try{return f.apply(this,arguments)}catch(e){console.warn('carnet',e);return orig.apply(this,arguments)}}};
  if(o.b)window.tvBandeau=env('b',cpdTvNet);
  if(o.c)window.tvCadrans=env('c',cpdTvCadrans);
  if(o.g)window.tvGrille=env('g',cpdTvGrille);
  if(o.k)window.tvCourbe=env('k',cpdTvCourbe);
  if(o.s)window.tvSeancesHTML=env('s',cpdTvSeances);
})();
// L'en-tête du carnet : le titre, la phrase, les boutons (importer, réappliquer, vider) en icônes.
function cpdTvTete(){
  var s=document.getElementById('tv-sec');if(!s)return;
  var hd=s.querySelector('.tv-hd');if(!hd)return;
  if(!s.querySelector(':scope>.cpd-dec'))s.insertAdjacentHTML('afterbegin','<span class="cpd-dec" aria-hidden="true"><i class="mot">Carnet</i><i class="sol"></i><i class="halo"></i></span>');
  s.classList.add('cpd','cpd-tv');s.setAttribute('data-casse','non');
  var h4=hd.querySelector('h4'), p=hd.querySelector('p');
  if(h4&&!hd.querySelector('.cpd-h-i')){h4.insertAdjacentHTML('beforebegin','<span class="cpd-h-i" aria-hidden="true">'+cptIco('carnet')+'</span>');}
  if(h4)h4.textContent='Le carnet de trades';
  var d=getUserData(), a=d&&currentAccount&&d.accounts[currentAccount], pd=a&&a[currentPhase], T=pd&&pd.tv&&pd.tv.trades||[];
  if(p){var jours={};T.forEach(function(t){jours[t.date]=1});var nj=Object.keys(jours).length;
    p.textContent=T.length?'Relevé Tradovate · '+T.length+' trade'+(T.length>1?'s':'')+' sur '+nj+' séance'+(nj>1?'s':'')+' : le net après frais, et ce que les chiffres disent de ta façon de trader.'
      :'Importe tes relevés Tradovate : le net après frais de chaque trade, et ce que les chiffres disent de ta façon de trader.'}
  var act=document.getElementById('tv-act');
  if(act)act.querySelectorAll('.tv-b').forEach(function(b){
    if(b.dataset.cpd)return;b.dataset.cpd='1';
    var t=b.textContent, ic=/Importer/.test(t)?'importer':/Réappliquer/.test(t)?'refaire':/Vider/.test(t)?'vider':'';
    if(ic)b.innerHTML=cptIco(ic)+'<span>'+cptE(t.replace(/^[^A-Za-zÀ-ÿ]+/,''))+'</span>';
  });
}
(function(){
  var oR=window.tvRendre;
  if(typeof oR==='function')window.tvRendre=function(){var r=oR.apply(this,arguments);try{if(cptV2())cpdTvTete()}catch(e){console.warn('carnet',e)}return r};
})();

/* ══ 5. Le journal des séances ══
   Une séance repliée se lit d'un coup d'œil, comme une ligne d'un journal de bord : son rang sur le fil,
   le jour, l'état, ce qu'elle porte (horaires, vidéo, capture, notes, payout, équation), sa note sur 10
   en crans, le code-barres de ses trades, son P&L et le cumul après elle. */
var CPD_MARQUES={vid:['play','Séance filmée'],hr:['horloge',''],shot:['image','Capture du graphique'],note:['crayon','Notes de session'],vxk:['','Vocal'],po:['usd',''],eq:['losange','Équation du risque']};
// La petite courbe d'une séance : le cumul de ses trades, une seule couleur pleine (le signe du net).
function cpdSpark(l,W,H){
  W=W||150;H=H||38;
  if(!l||!l.length)return '<svg class="cpd-sp vide" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><line x1="2" x2="'+(W-2)+'" y1="'+H/2+'" y2="'+H/2+'"/></svg>';
  var c=0, v=[0];l.forEach(function(x){c+=x.v;v.push(c)});
  var mn=Math.min.apply(null,v), mx=Math.max.apply(null,v), e=(mx-mn)||1, n=v.length-1;
  var X=function(k){return 3+k/n*(W-9)}, Y=function(y){return 4+(mx-y)/e*(H-8)};
  var d=v.map(function(y,k){return (k?'L':'M')+X(k).toFixed(1)+' '+Y(y).toFixed(1)}).join(' ');
  var t=cpdTon(c), z=Y(0).toFixed(1);
  return '<svg class="cpd-sp '+t+'" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'
    +'<line class="z" x1="2" x2="'+(W-2)+'" y1="'+z+'" y2="'+z+'"/>'
    +'<path class="a" d="'+d+' L'+X(n).toFixed(1)+' '+z+' L'+X(0).toFixed(1)+' '+z+' Z"/>'
    +'<path class="l" pathLength="1" d="'+d+'"/><circle cx="'+X(n).toFixed(1)+'" cy="'+Y(c).toFixed(1)+'" r="3"/></svg>';
}
/* Une séance repliée (refaite à la demande de l'utilisateur : « tu peux largement mieux faire ») : une fiche de
   séance lisible d'un coup d'œil — la date en page de calendrier à la couleur du résultat (avec son rang), le jour
   et son état, ses horaires et ce qu'elle porte, la petite courbe de ses trades, la note dans un anneau, le P&L en
   grand, sa barre d'ampleur (face à la plus grosse séance) et le cumul après elle. */
function cpdResume(d,i){
  var data=getUserData(), pd=data.accounts[currentAccount][currentPhase], st=d.status||(d.validated?'validated':''), pl=parseFloat(d.pl)||0;
  if(!CPD.tvj||CPD.tvj.cle!==currentAccount+'|'+currentPhase){var E0={pd:pd,a:data.accounts[currentAccount]};CPD.tvj={cle:currentAccount+'|'+currentPhase,o:cpdTvParJour(E0)}}
  var cum=0,mx=1;(pd.days||[]).forEach(function(j,k){var v=parseFloat(j.pl)||0;if(k<=i)cum+=v;mx=Math.max(mx,Math.abs(v))});
  var m=[];
  if(lienOK(d.video))m.push(['vid',cpdEstYT(d.video)?'Séance filmée · YouTube':'Séance filmée']);
  if(d.notes)m.push(['note','Notes de session']);
  if(Array.isArray(d.vocaux)&&d.vocaux.length)m.push(['vxk',d.vocaux.length+' vocal'+(d.vocaux.length>1?'s':'')+' dans les notes']);
  if(Number(d.payout)>0)m.push(['po','Payout retiré : '+argentDD(Number(d.payout))]);
  if(d.risk&&Object.keys(d.risk).some(function(k){return d.risk[k]}))m.push(['eq','Équation du risque']);
  var marques=m.map(function(x){var yt=x[0]==='vid'&&cpdEstYT(d.video);return '<i class="dm '+x[0]+(yt?' yt':'')+'" data-tip="'+cptE(x[1])+'" aria-label="'+cptE(x[1])+'">'+(x[0]==='vxk'?(typeof VX_IC!=='undefined'?VX_IC.micro:'♪'):yt?CPD_YT:cptIco(CPD_MARQUES[x[0]][0]))+'</i>'}).join('');
  var et=st==='validated'?['ok','Positive']:st==='failed'?['ko','Négative']:st==='zero'?['eq','Breakeven']:['vide','À saisir'];
  var dt=d.date?new Date(d.date+'T00:00:00'):null, iso=String(d.date||'').slice(0,10), tj=CPD.tvj.o[iso];
  var sc=Number(d.score)||0, scc=sc<=3?'lo':sc<=6?'mi':'hi', crans='';for(var k=1;k<=10;k++)crans+='<i'+(k<=sc?' class="on"':'')+'></i>';
  var pls=plagesDe(d), mn=plagesMinutes(d);
  var meta=[];
  if(pls.length)meta.push('<span class="dc-sess" data-tip="'+cptE(plagesTotalTxt(d))+'">'+cptIco('horloge')+cptE(pls.map(plageTxt).join(' · '))+'</span>');
  if(tj)meta.push('<span>'+cptIco('carnet')+tj.n+' trade'+(tj.n>1?'s':'')+' · '+Math.round(tj.g/tj.n*100)+' % gagnés</span>');
  else if(!pls.length)meta.push('<span class="sans">'+(d.date?'Aucun relevé importé':'Séance à compléter')+'</span>');
  var ton=pl>0?'g':pl<0?'p':(st==='zero'?'z':'n');
  return '<div class="dc-sum cpd-ds t-'+ton+'" onclick="jourBascule('+i+')">'
    +'<span class="cpd-ds-cal" aria-hidden="true"><em>'+(dt?cptE(cpdMaj(dt.toLocaleDateString('fr-FR',{weekday:'short'}).replace('.',''))):'—')+'</em><b>'+(dt?dt.getDate():'?')+'</b><small>'+(dt?cptE(dt.toLocaleDateString('fr-FR',{month:'short'}).replace('.','')):'')+'</small></span>'
    +'<span class="cpd-ds-i">'
      +'<span class="cpd-ds-t"><span class="dc-n">S'+(i+1)+'</span><b>'+(dt?cptE(cpdMaj(dt.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))):'Date à renseigner')+'</b><span class="cpd-ds-st '+et[0]+'">'+et[1]+'</span></span>'
      +'<span class="cpd-ds-m">'+meta.join('')+'<span class="dc-marks">'+marques+'</span></span>'
    +'</span>'
    +'<span class="cpd-ds-c" data-tip="'+cptE(tj?'La séance, trade par trade (cumul)':'Pas encore de relevé Tradovate')+'">'+cpdSpark(tj&&tj.l,148,38)+'</span>'
    +(sc?'<span class="dc-sc cpd-sc s'+scc+'" data-tip="Note de la séance : '+sc+'/10 · '+CPD_NOTE[sc]+'"><span class="cpd-sc-c" aria-hidden="true">'+crans+'</span><b>'+sc+'</b><small>/10</small></span>':'<span class="cpd-sc vide" data-tip="Séance pas encore notée"><span class="cpd-sc-c" aria-hidden="true">'+crans+'</span><small>—</small></span>')
    +'<span class="cpd-ds-r"><b class="dc-pl '+(pl>0?'up':pl<0?'down':'')+'">'+(pl?cptS(pl):'—')+'</b>'
      +'<i class="cpd-ds-mag"><i style="--w:'+(Math.abs(pl)/mx*100).toFixed(1)+'%"></i></i>'
      +'<small>cumul '+cptS(cum)+'</small></span>'
    +'<span class="dc-ch" aria-hidden="true"></span>'
    +'</div>';
}
(function(){
  var oJ=window.jourResume, oD=window.renderDays;
  if(typeof oJ==='function')window.jourResume=function(d,i){if(!cptV2())return oJ.apply(this,arguments);try{return cpdResume(d,i)}catch(e){console.warn('séance',e);return oJ.apply(this,arguments)}};
  // Le carnet par jour se relit à chaque rendu des séances (un import vient de l'enrichir).
  if(typeof oD==='function')window.renderDays=function(){CPD.tvj=null;var r=oD.apply(this,arguments);try{if(cptV2())cpdSeancesHabiller()}catch(e){console.warn('séances',e)}return r};
})();
// Le vrai logo YouTube (le lien d'une séance filmée), sinon une icône de lecture.
var CPD_YT='<svg class="cpd-yt" viewBox="0 0 28 20" aria-hidden="true"><rect x="0" y="0" width="28" height="20" rx="5.6" fill="#FF0000"/><path d="M11.2 5.6v8.8l7.4-4.4z" fill="#fff"/></svg>';
function cpdEstYT(u){return /youtu\.?be/i.test(String(u||''))}
/* La séance dépliée, en plaques (choix de l'utilisateur : « pas fou, tu peux faire mieux ») : en tête le
   résultat (le P&L en grand, l'état), la date et son relevé, la note sur 10 en jauge ; puis les horaires et la
   vidéo côte à côte, les notes, le graphique de la séance, le détail de la séance et l’équation. La capture du
   graphique n'est plus proposée (le graphique de la séance la remplace) : elle reste cachée, et un relevé
   Tradovate lâché sur la séance va toujours dans son carnet. */
var CPD_CHAMPS=[[/^P&L/,'usd','res'],[/Plages/,'horloge','hor'],[/Note de session/,'regle','note'],[/Vidéo/,'play','vid'],[/Capture/,'image','cap'],[/Notes de session/,'crayon','txt'],
  [/Payout retiré/,'coffre','po'],[/Drawdown restant/,'bouclier','dd']];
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
      if(f.querySelector('.tvj'))k='tvj';else if(f.querySelector('.drisk'))k='eq';
      else CPD_CHAMPS.some(function(x){if(x[0].test(t)){ic=x[1];k=x[2];return true}return false});
      k=k||'autre';f.classList.add('cpd-sbt','k-'+k);champ[k]=f;
      if(l&&ic&&!l.querySelector('.cpd-fi'))l.insertAdjacentHTML('afterbegin','<span class="cpd-fi" aria-hidden="true">'+cptIco(ic)+'</span>');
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
    dt.innerHTML='<div class="day-field-label"><span class="cpd-fi" aria-hidden="true">'+cptIco('cal')+'</span>Date et relevé</div>';
    if(dw){var dl=dw.querySelector('.day-date-lbl');if(dl)dl.remove();dt.appendChild(dw)}
    var tj=CPD.tvj&&CPD.tvj.o&&CPD.tvj.o[String(d.date||'').slice(0,10)];
    dt.insertAdjacentHTML('beforeend','<small class="cpd-sb-aide">'+(tj?tj.n+' trade'+(tj.n>1?'s':'')+' importé'+(tj.n>1?'s':'')+' · dépose un autre relevé pour compléter':'Dépose le CSV Tradovate de la séance n’importe où sur sa carte')+'</small>');
    // la note sur 10, en jauge
    var nt=champ.note;
    if(nt){var sc=Number(d.score)||0, lb2=nt.querySelector('.day-field-label');if(lb2)lb2.lastChild.textContent='Note de la séance';
      nt.classList.add(sc<=3?'slo':sc<=6?'smi':'shi');
      var bar=nt.querySelector('.score-bar');
      if(bar)bar.insertAdjacentHTML('beforebegin','<div class="cpd-sb-nv">'+(sc?'<b>'+sc+'</b><em>/10</em><span>'+CPD_NOTE[sc]+'</span>':'<span class="vide">Pas encore notée · un clic sur la jauge</span>')+'</div>');
      nt.querySelectorAll('.score-cell').forEach(function(x){x.setAttribute('role','button');x.setAttribute('tabindex','0');x.setAttribute('aria-label','Noter '+x.textContent+' sur 10');
        x.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();x.click()}}});
    }
    // la vidéo : le logo de la plateforme
    var vd=champ.vid;
    if(vd){var a=vd.querySelector('.day-vid');if(a){var yt=cpdEstYT(a.getAttribute('href'));a.innerHTML=(yt?CPD_YT:cptIco('play'))+'<span>'+cptE(a.textContent.replace(/^[^A-Za-zÀ-ÿ]+/,''))+'</span>';a.classList.add(yt?'yt':'au')}
      var fi=vd.querySelector('.cpd-fi');if(fi&&cpdEstYT(d.video))fi.outerHTML='<span class="cpd-fi yt" aria-hidden="true">'+CPD_YT+'</span>'}
    if(champ.cap)champ.cap.classList.add('cpd-cache');
    // l'ordre des plaques
    var haut=document.createElement('div');haut.className='cpd-sb-haut';
    [res,dt,nt].forEach(function(x){if(x)haut.appendChild(x)});
    sb.appendChild(haut);
    [champ.po,champ.dd,champ.autre,champ.hor,champ.vid,champ.txt,champ.tvj,champ.eq,champ.cap].forEach(function(x){if(x)sb.appendChild(x)});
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
    var t=b.classList.contains('ok')?'Positive':b.classList.contains('fail')?'Négative':'Breakeven';
    b.innerHTML='<i aria-hidden="true"></i>'+t;b.removeAttribute('title');b.setAttribute('data-tip',b.classList.contains('ok')?'Séance positive (P&L > 0)':b.classList.contains('fail')?'Séance négative (P&L < 0)':'Breakeven (P&L = 0 ou aucun trade)');
  });
  document.querySelectorAll('#modal-days [title]').forEach(function(x){if(!x.closest('.sg')){x.setAttribute('data-tip',x.getAttribute('title'));x.removeAttribute('title')}});
}

/* ══ 6. Les réglages du compte : une icône par plaque ══ */
function cpdReglagesHabiller(b){
  var ic=[['#modal-target','cible'],['#modal-buffer','coffre'],['#modal-displayname','etiq'],['#modal-propfirm','firme']];
  ic.forEach(function(x){
    var inp=b.querySelector(x[0]), t=inp&&inp.closest('.target-config');if(!t||t.querySelector('.cpd-fi'))return;
    var l=t.querySelector('.target-config-label');if(l)l.insertAdjacentHTML('afterbegin','<span class="cpd-fi" aria-hidden="true">'+cptIco(x[1])+'</span>');
  });
}

/* ══ Le rendu d'ensemble, appelé par la fiche (cptFicheRendre) ══ */
function cpdRendre(E){
  var b=cpdCorps();if(!b)return;
  if(!cptV2()){cpdRestaurer();return}
  b.classList.add('cpd-on');
  b.classList.remove('t-pos','t-neg','t-li','t-nul','t-vide','t-off');b.classList.add(E.ton);
  try{cpdNavRendre(b,E)}catch(e){console.warn('sommaire',e)}
  try{cpdCourbeRendre(b,E)}catch(e){console.warn('courbe',e)}
  var cal=document.getElementById('cpt-fcal');
  cpdOrdonner(b,E);
  try{cpdReglagesHabiller(b);cpdTvTete();cpdReglesRendre(b)}catch(e){console.warn('fiche',e)}
  // Le total, au pied du journal : la part de l'objectif (ou de l'étape du cycle) en barre.
  var sm=b.querySelector(':scope>.modal-summary');
  if(sm){sm.classList.add('cpd-som');var pf=E.st==='passed'?100:Math.max(0,Math.min(100,+E.pct||0));sm.style.setProperty('--p',pf.toFixed(1)+'%');sm.style.setProperty('--pf',(pf/100).toFixed(4));sm.classList.toggle('neg',E.total<0)}
  requestAnimationFrame(cpdNavSuivre);
}

/* ══ 7. Le prochain payout (financé) : un pupitre, plus une liste plate ══
   Choix de l'utilisateur (« trop plat et fade ») : le reste en grand au cœur d'un cadran de crans qui
   s'allument, puis quatre instruments dessinés — la progression en barre, les séances qu'il faut à ton
   rythme en pastilles, la date en petite page de calendrier, ton rythme en barres des dernières séances.
   Les chiffres sont ceux d'avant (jaugeHTML) : même moyenne, même date en jours ouvrés. */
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
  var date=dIso?new Date(String(dIso).slice(0,10)+'T00:00:00'):null;
  var C=a.funded?fundedCycle(a,pd,null):null, n=C?C.n:1;
  // le cadran : 60 crans, la tête qui respire
  var N=60, R0=110, s='';
  for(var i=0;i<N;i++){var an=(-90+i*360/N)*Math.PI/180, on=i<Math.round(pct/100*N), lg=i%5===0?14:9;
    s+='<line class="cr'+(on?' on':'')+'" style="--i:'+i+'" x1="'+(R0+(R0-6-lg)*Math.cos(an)).toFixed(2)+'" y1="'+(R0+(R0-6-lg)*Math.sin(an)).toFixed(2)+'" x2="'+(R0+(R0-6)*Math.cos(an)).toFixed(2)+'" y2="'+(R0+(R0-6)*Math.sin(an)).toFixed(2)+'"/>'}
  var at=(-90+pct*3.6)*Math.PI/180, hx=R0+(R0-30)*Math.cos(at), hy=R0+(R0-30)*Math.sin(at), Cc=2*Math.PI*(R0-30);
  var cad='<svg class="cpd-jg-cad" viewBox="0 0 220 220" aria-hidden="true">'+s
    +'<circle class="an-f" cx="110" cy="110" r="'+(R0-30)+'"/><circle class="an-v" cx="110" cy="110" r="'+(R0-30)+'" transform="rotate(-90 110 110)" style="stroke-dasharray:'+(Cc*pct/100).toFixed(1)+' '+Cc.toFixed(1)+'"/>'
    +(pct>0&&pct<100?'<circle class="tete" cx="'+hx.toFixed(1)+'" cy="'+hy.toFixed(1)+'" r="6"/>':'')+'</svg>';
  // les séances à ton rythme, en pastilles
  var pips='';
  if(seances!=null&&seances>0&&seances<=24){for(var k=0;k<seances;k++)pips+='<i style="--k:'+k+'"></i>'}
  var sea=seances==null?'<b>—</b><small>pas encore de rythme positif</small>':seances===0?'<b>0</b><small>c’est prêt</small>'
    :'<b>'+seances+'</b><small>séance'+(seances>1?'s':'')+' à ton rythme</small>'+(pips?'<span class="cpd-jg-pips">'+pips+'</span>':'<span class="cpd-jg-bar"><i style="--w:100%"></i></span>');
  // la date en petite page de calendrier
  var page=date?'<span class="cpd-jg-page"><em>'+cptE(date.toLocaleDateString('fr-FR',{month:'short'}).replace('.',''))+'</em><b>'+date.getDate()+'</b><small>'+cptE(date.toLocaleDateString('fr-FR',{weekday:'short'}).replace('.',''))+'</small></span>'
    +'<span class="cpd-jg-dt"><b>'+(seances===0?'Aujourd’hui':cptE(fmtDay(dIso)))+'</b><small>'+(seances===0?'tu peux le demander':'en jours ouvrés, à ton rythme')+'</small></span>':'<span class="cpd-jg-dt"><b>—</b><small>il faut un rythme positif</small></span>';
  // ton rythme : les dernières séances en barres, la moyenne en trait
  var der=jr.slice(-12), mx=1;der.forEach(function(v){mx=Math.max(mx,Math.abs(v))});
  var bars=der.map(function(v,k){return '<i class="'+cpdTon(v)+'" style="--h:'+Math.max(6,Math.abs(v)/mx*100).toFixed(0)+'%;--k:'+k+'"></i>'}).join('');
  var moyH=moy>0?Math.min(100,moy/mx*100):0;
  return '<section class="cpd cpd-jg'+(reste<=0?' pret':'')+(portee?' portee':'')+'" id="cpd-jauge" data-casse="non" data-carre>'
    +'<span class="cpd-dec" aria-hidden="true"><i class="mot">Payout</i><i class="sol"></i><i class="halo"></i></span>'
    +'<header class="cpd-h"><span class="cpd-h-i" aria-hidden="true">'+cptIco('usd')+'</span><span class="cpd-h-t"><b>Prochain payout</b><em>'+(C&&C.B>0&&C.etape==='buffer'?'Le buffer d’abord, puis le payout n°'+n:'Le payout n°'+n)+' · objectif '+cptM(cible)+' sur le gain encore dans le compte</em></span>'
    +(reste<=0?'<span class="cpd-h-d"><span class="cpd-jg-ok">'+cptIco('ok')+'Payout disponible</span></span>':'')+'</header>'
    +'<div class="cpd-jg-c">'
      +'<div class="cpd-jg-g">'+cad+'<span class="cpd-jg-ce"><b data-v="'+Math.round(reste)+'">'+(reste<=0?'✓':cptM(reste))+'</b><em>'+(reste<=0?'payout atteint':'restant')+'</em><small>'+Math.round(pct)+' % fait</small></span></div>'
      +'<div class="cpd-jg-ks">'
        +'<div class="cpd-jg-k"><em>Progression</em><b>'+Math.round(pct)+' %</b><small>'+cptS(total)+' sur '+cptM(cible)+'</small><span class="cpd-jg-bar"><i style="--w:'+pct.toFixed(1)+'%"></i></span></div>'
        +'<div class="cpd-jg-k"><em>Séances restantes</em>'+sea+'</div>'
        +'<div class="cpd-jg-k date"><em>Date probable</em><div class="cpd-jg-dl">'+page+'</div></div>'
        +'<div class="cpd-jg-k"><em>Ton rythme</em><b class="'+(moy>0?'hausse':moy<0?'baisse':'')+'">'+(moy?cptS(moy):'—')+'</b><small>par séance'+(jr.length>=3?' sur ce compte':' sur tes financés')+'</small>'
          +(bars?'<span class="cpd-jg-ry">'+bars+(moyH?'<u style="--m:'+moyH.toFixed(0)+'%"></u>':'')+'</span>':'')+'</div>'
      +'</div></div>'
    +(portee?'<div class="cpd-jg-portee">'+cptIco('cible')+'<span>À portée d’une seule bonne séance : ta meilleure a fait <b>'+cptS(best)+'</b>.</span></div>':'')
    +'</section>';
}

/* ══ 8. Le drawdown d'un challenge, les retraits d'un financé et les règles du compte, en plaques ══
   Choix de l'utilisateur (« pas au niveau du design du reste de la page ») : la même matière que la courbe ou le
   prochain payout. Les chiffres sont ceux d'index.html (ddEtat, fundedCycle, payoutsListe), les champs et les
   gestes aussi (ddChoisirType, ddChoisirBase, ddSaisir, bufferChoisir, payoutViseChoisir, signalerPayout,
   retirerPayout) ; les classes que lisent les tests restent (.dd-c, .dd-l, .dd-v, .dd-seg, .dd-saisie, .po-l, .po-x).
   Le vert ne reste que sur les chiffres : le matelas est en argent, ambre sous 50 %, rouge sous 25 %. */
CPT_IC.info='<circle cx="8" cy="8" r="6"/><path d="M8 7.3v3.4M8 5.2v.1"/>';
function cpdDdNiv(room,base){var r=base>0?room/base:0;return r<.25?'ko':r<.5?'mi':r>1?'up':'ok'}
// Le matelas séance après séance : ce qu'il restait à la clôture de chaque séance (EOD : le seuil d'avant minuit,
// recalculé ensuite comme ddEtat ; statique : le seuil fixe ; trailing : la saisie de la plateforme).
function cpdDdHisto(acc){
  var t=ddType(acc), base=ddBase(acc), pd=acc.challenge||{days:[]}, size=Number(acc.size)||0, auj=todayISO(), L=[];
  if(!(base>0))return L;
  if(t==='trailing'){
    (pd.days||[]).forEach(function(d,i){var iso=String(d.date||'').slice(0,10);if(typeof d.ddReste==='number'&&isFinite(d.ddReste))L.push({iso:iso,room:d.ddReste,i:i})});
    return L.sort(function(a,b){return a.iso<b.iso?-1:a.iso>b.iso?1:0});
  }
  var parDate={}, ids={}, avant=0;
  (pd.days||[]).forEach(function(d,i){
    var iso=String(d.date||'').slice(0,10), v=(parseFloat(d.pl)||0)-(Number(d.payout)>0?Number(d.payout):0);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)){avant+=v;return}
    parDate[iso]=(parDate[iso]||0)+v;if(ids[iso]==null)ids[iso]=i;
  });
  var bal=size+avant, seuil=t==='statique'?size-base:Math.max(size-base,Math.min(size,size-base+Math.max(0,avant)));
  Object.keys(parDate).sort().forEach(function(iso){
    bal+=parDate[iso];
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
  var TY={eod:'EOD',trailing:'Trailing',statique:'Statique'};
  var seg=function(v){return '<button type="button" class="dd-seg'+(t===v?' on':'')+'" aria-pressed="'+(t===v)+'" onclick="ddChoisirType(\''+v+'\')">'+TY[v]+'</button>'};
  var sous=!E?'Indique la base pour suivre ce qu’il te reste avant la liquidation'
    :t==='eod'?'Fin de journée · base '+argentDD(E.base)+' · le seuil remonte à minuit (heure de Paris)'
    :t==='statique'?'Statique · base '+argentDD(E.base)+' · le seuil ne bouge jamais'
    :'Trailing · base '+argentDD(E.base)+' · à reporter après chaque séance';
  var niv=E?cpdDdNiv(E.room,E.base):'';
  var tete='<span class="cpd-dec" aria-hidden="true"><i class="mot">Drawdown</i><i class="sol"></i><i class="halo"></i></span>'
    +'<header class="cpd-h"><span class="cpd-h-i" aria-hidden="true">'+cptIco('bouclier')+'</span><span class="cpd-h-t"><b>Drawdown</b><em>'+cptE(sous)+'</em></span>'
    +'<span class="cpd-h-d"><span class="dd-segs" role="group" aria-label="Type de drawdown">'+seg('eod')+seg('trailing')+seg('statique')+'</span>'
      +'<label class="dd-base"><span>Base</span><span class="jd-usd"><input type="number" min="0" step="50" inputmode="decimal" value="'+(base||'')+'" placeholder="2000" aria-label="Drawdown de base" onchange="ddChoisirBase(this.value)"/></span></label></span></header>';
  if(!E)return '<section class="cpd cpd-dd" data-casse="non" data-carre>'+tete
    +'<div class="cpd-vide">Indique le drawdown de base de ce compte (en haut à droite) : la plaque suivra ce qu’il te reste avant la liquidation, séance après séance.</div></section>';
  var pctT=E.room/E.base*100, pct=Math.max(0,Math.min(100,pctT));
  // le matelas en crans : 40, le quart du bas marqué (la zone de danger)
  var N=40, on=Math.round(pct/100*N), crans='';
  for(var k=0;k<N;k++)crans+='<i class="'+(k<on?'on':'')+(k<N/4?' dg':'')+'" style="--k:'+k+'"></i>';
  var bat='<div class="cpd-dd-bat" role="img" aria-label="'+cptE('Matelas : '+Math.round(pctT)+' % du drawdown de base, liquidation à '+argentDD(E.seuil))+'">'
      +'<div class="cpd-dd-q" aria-hidden="true"><span class="dg" style="--at:25%">25 %</span><span style="--at:50%">50 %</span></div>'
      +'<div class="cpd-dd-cr">'+crans+'<u class="dz" aria-hidden="true"></u></div>'
      +'<div class="cpd-dd-ech"><span class="g"><b>Liquidation</b><small>'+argentDD(E.seuil)+'</small></span>'
        +'<span class="d"><b>Base</b><small>'+argentDD(E.base)+'</small></span></div></div>';
  var tete2='<div class="cpd-dd-c">'
    +'<div class="dd-c fort '+niv+'"><span class="dd-l">Drawdown restant</span><b class="dd-v">'+argentDD(E.room)+'</b>'
      +'<span class="dd-s">'+Math.round(pctT)+' % du drawdown de base'+(E.type==='eod'&&E.jourPL?' · aujourd’hui '+(E.jourPL>0?'+':'')+argentDD(E.jourPL):'')+'</span>'
      +'<span class="cpd-dd-et '+niv+'">'+cptIco(niv==='ko'||niv==='mi'?'feu':'bouclier')+cptE(cpdDdEtat(niv,E.room))+'</span></div>'
    +bat+'</div>';
  // les instruments : le seuil, le solde (les deux .dd-c que lit le test), puis ce que dit l'histoire
  var H=cpdDdHisto(acc), auj=todayISO();
  var haut=size;H.forEach(function(x){if(x.iso<auj&&x.solde>haut)haut=x.solde});
  var bas=null;H.forEach(function(x){if(!bas||x.room<bas.room)bas=x});
  var k3=E.type==='eod'?'<div class="cpd-k"><em>Plus haut solde de clôture</em><b>'+argentDD(haut)+'</b><small>'+(E.verrou?'seuil verrouillé au départ':'le seuil le suit, moins la base')+'</small></div>'
    :E.type==='trailing'?'<div class="cpd-k'+(E.aSaisir?' a':'')+'"><em>Dernière saisie</em><b>'+(E.saisie?cptE(cptDate(E.saisie)):'—')+'</b><small>'+(E.aSaisir?'la dernière séance est à saisir':E.saisie?'à jour':'aucune séance saisie')+'</small></div>'
    :'<div class="cpd-k"><em>Base</em><b>'+argentDD(E.base)+'</b><small>perte totale tolérée</small></div>';
  var k4=bas&&H.length>1?'<div class="cpd-k '+(cpdDdNiv(bas.room,E.base)==='ko'?'r':cpdDdNiv(bas.room,E.base)==='mi'?'a':'')+'"><em>Plus bas atteint</em><b>'+argentDD(bas.room)+'</b><small>'+(bas.iso?cptE(cptDate(bas.iso))+' · ':'')+Math.round(bas.room/E.base*100)+' % de la base</small></div>'
    :E.type==='trailing'?'<div class="cpd-k"><em>Saisies</em><b>'+H.length+'</b><small>'+(H.length?'une de plus et le matelas se trace':'reporte-le après chaque séance')+'</small></div>'
    :'<div class="cpd-k"><em>Séances suivies</em><b>'+H.length+'</b><small>'+(H.length?'une séance de plus et le matelas se trace':'aucune séance datée')+'</small></div>';
  var ks='<div class="cpd-ks cpd-dd-ks">'
    +'<div class="dd-c"><span class="dd-l">Seuil de liquidation</span><b class="dd-v">'+argentDD(E.seuil)+'</b><span class="dd-s">'+(E.type==='eod'?(E.verrou?'Verrouillé au solde de départ':'Solde sous lequel le compte tombe'):E.type==='statique'?'Fixe : le départ moins la base':'Solde actuel moins le restant')+'</span></div>'
    +'<div class="dd-c"><span class="dd-l">Solde</span><b class="dd-v">'+argentDD(E.solde)+'</b><span class="dd-s">départ '+argentDD(size)+'</span></div>'
    +k3+k4+'</div>';
  // le matelas séance après séance
  var hist='';
  if(H.length>1){
    var D=H.slice(-30), n0=H.length-D.length, an=String(D[0].iso).slice(0,4)!==String(D[D.length-1].iso).slice(0,4);
    var barres=D.map(function(x,j){
      var p=Math.max(3,Math.min(100,x.room/E.base*100)), nv=cpdDdNiv(x.room,E.base);
      var tip=(x.iso?cptDate(x.iso)+' · ':'')+'il restait '+argentDD(x.room)+' ('+Math.round(x.room/E.base*100)+' %)'+(x.seuil!=null?' · seuil '+argentDD(x.seuil):'');
      return '<button type="button" class="'+nv+'" style="--h:'+p.toFixed(1)+'%;--k:'+j+'" data-tip="'+cptE(tip)+'" aria-label="'+cptE('Séance '+(n0+j+1)+' : '+tip)+'"'+(x.i!=null?' onclick="cptAllerSeance('+x.i+')"':' tabindex="-1"')+'></button>';
    }).join('');
    hist='<div class="cpd-dd-h"><div class="cpd-lab">Ton matelas, séance après séance <em>ce qu’il restait à la clôture'+(H.length>D.length?' · les '+D.length+' dernières':'')+'</em></div>'
      +'<div class="cpd-dd-hb">'+barres+'<u class="l50" aria-hidden="true"></u><u class="l25" aria-hidden="true"></u></div>'
      +'<div class="cpd-dd-hx" aria-hidden="true"><span>'+cptE(D[0].iso?cptDate(D[0].iso,an):'S'+(n0+1))+'</span><span>'+cptE(D[D.length-1].iso?cptDate(D[D.length-1].iso,an):'S'+H.length)+'</span></div></div>';
  }
  // trailing : la saisie de la plateforme
  var sai='';
  if(E.type==='trailing'){
    var j=E.jour, i=j?(acc.challenge.days||[]).indexOf(j):-1;
    sai='<div class="dd-saisie cpd-dd-sai"><label><span>Drawdown restant après la dernière séance'+(j&&j.date?' ('+cptE(fmtDay(String(j.date).slice(0,10)))+')':'')+'</span>'
      +'<span class="jd-usd"><input type="number" step="0.01" inputmode="decimal" '+(i<0?'disabled ':'')+'value="'+(j&&typeof j.ddReste==='number'?j.ddReste:'')+'" placeholder="'+(i<0?'Aucune séance':'Affiché par ta plateforme')+'" onchange="ddSaisir('+i+',this.value)"/></span></label>'
      +(E.aSaisir?'<span class="cpd-dd-et mi">'+cptIco('sablier')+'À saisir</span>':'')+'</div>';
  }
  var ex=E.type==='statique'?'Drawdown statique : le seuil reste au solde de départ moins '+argentDD(E.base)+', quoi qu’il arrive.'
    :E.type==='eod'?'Drawdown de fin de journée : le profit de la séance s’ajoute à ce qu’il te reste, la perte s’en retire. À minuit (heure de Paris), le seuil remonte au plus haut solde de clôture moins '+argentDD(E.base)+' : après une journée record, tu repars avec '+argentDD(E.base)+'.'
    :'Drawdown trailing : il suit ton plus haut en cours de séance, que seule la plateforme connaît. Reporte-le après chaque fin de séance'+(E.saisie?' — dernière saisie le '+fmtDay(E.saisie):'')+'.';
  return '<section class="cpd cpd-dd n-'+niv+'" data-casse="non" data-carre>'+tete+tete2+ks+hist+sai
    +'<p class="dd-hint cpd-dd-ex">'+cptIco('info')+'<span>'+cptE(ex)+'</span></p></section>';
}
// Les retraits d'un financé ou d'un live : solde, payouts retirés, retirable, puis la liste des payouts.
function cpdRetraitsHTML(nom){
  var acc=getUserData().accounts[nom];if(!acc)return '';
  var pd=acc.funded||{days:[]}, size=Number(acc.size)||0;
  var total=(pd.days||[]).reduce(function(s,d){return s+(parseFloat(d.pl)||0)},0);
  var po=payoutsTotal(pd), solde=size+total-po, deb=soldeSortiesTotal(pd), poP=po-deb, so=soldeSorties(pd);
  var C0=fundedCycle(acc,pd,total), bc=C0.B, libre=solde-size-bc, l=payoutsListe(pd), n=l.length;
  // Le champ Buffer montre celui du cycle : saisi, sinon la règle de la firme (vide la rend, 0 = aucun).
  var b=typeof acc.buffer==='number'?acc.buffer:(bc>0?Math.round(bc):''), regle=C0.bSrc==='firme';
  var sous=(n?n+' payout'+(n>1?'s':'')+' retiré'+(n>1?'s':'')+' · '+argentDD(poP)+' sorti'+(n>1?'s':'')+' du compte':'Aucun payout retiré pour l’instant')+(deb?' · '+argentDD(deb)+' payés avec le solde':'');
  var tete='<span class="cpd-dec" aria-hidden="true"><i class="mot">Retraits</i><i class="sol"></i><i class="halo"></i></span>'
    +'<header class="cpd-h"><span class="cpd-h-i" aria-hidden="true">'+cptIco('coffre')+'</span><span class="cpd-h-t"><b>Retraits</b><em>'+cptE(sous)+'</em></span>'
    +'<span class="cpd-h-d"><label class="dd-base"'+(regle?' data-tip="La règle de '+cptE(acc.propFirm||'la firme')+' (comparateur) : tape 0 si ton compte n’en a pas"':'')+'><span>Buffer'+(regle?' · règle':'')+'</span><span class="jd-usd"><input type="number" min="0" step="50" inputmode="decimal" value="'+b+'" placeholder="Aucun" aria-label="Buffer" onchange="bufferChoisir(this.value)"/></span></label>'
      +'<label class="dd-base" data-tip="Le montant de payout que tu vises à chaque cycle ; vide = celui de ton dernier payout"><span>Payout visé</span><span class="jd-usd"><input type="number" min="0" step="50" inputmode="decimal" value="'+(Number(acc.payoutVise)||'')+'" placeholder="'+Math.round(C0.P)+'" aria-label="Payout visé" onchange="payoutViseChoisir(this.value)"/></span></label></span></header>';
  var prochain=C0.etape==='dispo'?'<div class="cpd-k v"><em>Payout n°'+C0.n+'</em><b>Disponible</b><small>retirable '+argentDD(C0.libre)+'</small></div>'
    :C0.etape==='buffer'?'<div class="cpd-k"><em>Ensuite : payout n°'+C0.n+'</em><b>'+argentDD(C0.P)+'</b><small>visé une fois le buffer fait</small></div>'
    :'<div class="cpd-k"><em>Payout n°'+C0.n+'</em><b>'+argentDD(C0.reste)+'</b><small>encore à faire · '+Math.round(C0.pct)+' % de l’étape</small></div>';
  var ks='<div class="cpd-ks cpd-rt-ks">'
    +'<div class="dd-c"><span class="dd-l">Solde</span><b class="dd-v">'+argentDD(solde)+'</b><span class="dd-s">'+(po?'après '+argentDD(poP)+' retirés'+(deb?' et '+argentDD(deb)+' payés avec le solde':''):'aucun payout retiré')+'</span></div>'
    +'<div class="dd-c"><span class="dd-l">Payouts retirés</span><b class="dd-v">'+argentDD(poP)+'</b><span class="dd-s">'+(n?n+' payout'+(n>1?'s':''):'Signale-les sur la séance')+'</span></div>'
    +'<div class="dd-c fort '+(libre>0?'up':'')+'"><span class="dd-l">'+(libre>0?'Retirable':'Avant de pouvoir retirer')+'</span><b class="dd-v">'+argentDD(Math.abs(libre))+'</b><span class="dd-s">'+(bc>0?'buffer de '+argentDD(bc)+' à garder'+(regle?' · règle de la firme':''):'pas de buffer')+'</span></div>'
    +prochain+'</div>';
  var liste=l.length?'<div class="cpd-lab cpd-rt-lab">Les payouts <em>du plus récent au plus ancien</em></div><div class="po-liste cpd-rt-l">'+l.map(function(r,k){
      var d=r.date?new Date(r.date+'T00:00:00'):null, ok=d&&!isNaN(d);
      var page=ok?'<span class="cpd-rt-pg" aria-hidden="true"><em>'+cptE(d.toLocaleDateString('fr-FR',{month:'short'}).replace('.',''))+'</em><b>'+d.getDate()+'</b></span>':'<span class="cpd-rt-pg vide" aria-hidden="true"><b>—</b></span>';
      return '<div class="po-l" style="--k:'+k+'">'+page
        +'<span class="cpd-rt-t"><b>Payout n°'+(n-k)+'</b><em>'+cptE((r.date?fmtDay(r.date):'Sans date')+' · '+(r.seance!=null?'Séance '+(r.seance+1):r.groupe?'Payout groupé':'Sur le compte'))+'</em></span>'
        +'<b class="cpd-rt-m">'+argentDD(r.montant)+(r.cpta&&r.split?'<small data-tip="Ta part après le profit split, en comptabilité">'+argentDD(payoutNet(r.montant,r.split))+' pour toi</small>':'')+'</b>'
        +(r.compte!=null?'<button type="button" class="po-x" data-tip="Retirer ce payout" aria-label="Retirer ce payout" onclick="retirerPayout('+r.compte+')">'+cptIco('x')+'</button>':'<i class="po-x0" aria-hidden="true"></i>')
        +'</div>';
    }).join('')+'</div>'
    :'<div class="cpd-vide cpd-rt-vide">Aucun payout pour l’instant : signale-le ici ou sur la séance où tu l’as demandé.</div>';
  // Les achats payés avec le solde : ils sortent du compte sans être des payouts.
  if(so.length)liste+='<div class="cpd-lab cpd-rt-lab">Payés avec le solde <em>pas des payouts : seul le solde baisse</em></div><div class="po-liste cpd-rt-l">'+so.map(function(r,k){
      var d=r.date?new Date(r.date+'T00:00:00'):null, ok=d&&!isNaN(d);
      var page=ok?'<span class="cpd-rt-pg" aria-hidden="true"><em>'+cptE(d.toLocaleDateString('fr-FR',{month:'short'}).replace('.',''))+'</em><b>'+d.getDate()+'</b></span>':'<span class="cpd-rt-pg vide" aria-hidden="true"><b>—</b></span>';
      return '<div class="po-l so" style="--k:'+k+'">'+page
        +'<span class="cpd-rt-t"><b>'+cptE(r.lib||'Payé avec le solde')+'</b><em>'+cptE((r.date?fmtDay(r.date):'Sans date')+' · payé avec le solde'+(r.dep?' · dépense à 0 $':''))+'</em></span>'
        +'<b class="cpd-rt-m">−'+argentDD(r.montant)+'</b>'
        +'<button type="button" class="po-x" data-tip="Annuler cette sortie" aria-label="Annuler cette sortie" onclick="retirerPayout('+r.compte+')">'+cptIco('x')+'</button></div>';
    }).join('')+'</div>';
  return '<section class="cpd cpd-rt" data-casse="non" data-carre>'+tete+ks+liste
    +'<div class="po-act"><button type="button" class="cpd-bt" onclick="signalerPayout(currentAccount)">'+cptIco('plus')+'<span>Signaler un payout</span></button>'
    +'<button type="button" class="cpd-bt" onclick="payerAvecSolde(currentAccount)" data-tip="Un compte, un reset… payé avec l’argent du compte : le solde baisse, sans compter comme un payout">'+cptIco('usd')+'<span>Payé avec le solde</span></button>'
    +'<p class="dd-hint cpd-dd-ex">'+cptIco('info')+'<span>Sur le compte, ou sur la séance où il a été demandé : son montant sort du solde du compte, et ta part (après le profit split) rejoint la comptabilité.</span></p></div></section>';
}
(function(){
  var oD=window.ddPanneauHTML, oR=window.retraitsPanneauHTML;
  if(typeof oD==='function')window.ddPanneauHTML=function(nom){if(!cptV2())return oD.apply(this,arguments);try{return cpdDdHTML(nom)}catch(e){console.warn('drawdown',e);return oD.apply(this,arguments)}};
  if(typeof oR==='function')window.retraitsPanneauHTML=function(nom){if(!cptV2())return oR.apply(this,arguments);try{return cpdRetraitsHTML(nom)}catch(e){console.warn('retraits',e);return oR.apply(this,arguments)}};
})();
// Les règles du compte : la section d'index.html devient une plaque (une fois), les cartes gardent leurs champs.
function cpdReglesSous(s){
  var sub=s&&s.querySelector('.acc-rules-sub');if(!sub)return;
  var n=s.querySelectorAll('#acc-rules-grid .acc-rule').length;
  var t=n?n+' règle'+(n>1?'s':'')+' propre'+(n>1?'s':'')+' à ce compte · clique sur un texte pour le modifier':'Aucune règle pour ce compte : ajoute ton clip size, ta perte max du jour…';
  if(sub.textContent!==t)sub.textContent=t;
  s.classList.toggle('vide',!n);
}
function cpdReglesRendre(b){
  var s=b.querySelector(':scope>.acc-rules-section');if(!s)return;
  if(!s.classList.contains('cpd-rg')){
    // pas de data-casse ici : les libellés des règles sont souvent saisis en capitales (« CLIP SIZE »), le normaliseur les remet en casse de phrase
    s.classList.add('cpd','cpd-rg');s.setAttribute('data-carre','');
    s.insertAdjacentHTML('afterbegin','<span class="cpd-dec" aria-hidden="true"><i class="mot">Règles</i><i class="sol"></i><i class="halo"></i></span>');
    var h=s.querySelector('.acc-rules-header');
    if(h){
      h.classList.add('cpd-h');
      var t=h.querySelector(':scope>div');if(t)t.classList.add('cpd-h-t','cpd-rg-t');
      h.insertAdjacentHTML('afterbegin','<span class="cpd-h-i" aria-hidden="true">'+cptIco('regle')+'</span>');
      var add=h.querySelector('.acc-rules-add');if(add)add.classList.add('cpd-bt');
    }
  }
  cpdReglesSous(s);
}
(function(){
  var oA=window.renderAccountRules;
  if(typeof oA==='function')window.renderAccountRules=function(){var r=oA.apply(this,arguments);try{if(cptV2())cpdReglesSous(document.querySelector('.acc-rules-section'))}catch(e){}return r};
})();

/* ══ La fenêtre « agrandir la courbe » (Equity · P&L par séance · Répartition), refaite (choix de l'utilisateur :
   « c'est de l'ancien design, il faut upgrade ») : en-tête à logo et phase, le rail des vues, une bande de sept
   chiffres à filets, la courbe du compte de la fiche (mêmes repères, survol, clavier, clic = la séance), les séances
   en barres, la répartition des séances, puis toutes les séances en cartes à page de date. L'ancien thème garde
   la fenêtre d'origine (son contenu est remis tel quel). ══ */
(function(){
  var orig=window.renderChartModal;if(typeof orig!=='function')return;
  var VUES=[['equity','Courbe','courbe'],['bars','Séances','liste'],['dist','Répartition','cible']];
  function boite(){return document.querySelector('#chart-modal-overlay .chart-modal')}
  window.renderChartModal=function(){
    var bx=boite();if(!bx)return orig.apply(this,arguments);
    if(!bx._orig)bx._orig=bx.innerHTML;
    if(!cptV2()){if(bx.classList.contains('cpg')){bx.classList.remove('cpg');bx.innerHTML=bx._orig}return orig.apply(this,arguments)}
    var n=chartModalState.account, data=getUserData();if(!n||!data.accounts[n])return;
    var E=cptEtat(n,data,currentPhase), S=computeAccountStats(E.pd), P=cpdPoints(E), mode=chartModalState.mode||'equity';
    bx.classList.add('cpg');bx.setAttribute('data-casse','non');
    var ph=currentPhase==='challenge'?['Challenge','ch']:(typeof estLive==='function'&&estLive(E.a||data.accounts[n])?['Live','li']:['Financé','fi']);
    var fm=function(v){return (v>0?'+':v<0?'−':'')+'$'+Math.abs(Math.round(v)).toLocaleString('en-US')};
    var cl=function(v){return v>0?'hausse':v<0?'baisse':'nul'};
    var pf=S.profitFactor===Infinity?'∞':S.profitFactor?S.profitFactor.toFixed(2):'—';
    var k=function(lib,val,sous,c){return '<span class="cpg-k"><em>'+lib+'</em><b class="'+(c||'')+'">'+val+'</b>'+(sous?'<small>'+sous+'</small>':'')+'</span>'};
    var ks='<div class="cpg-ks" data-carre>'
      +k('P&amp;L total',fm(S.total),S.tradedDays+' séance'+(S.tradedDays>1?'s':''),cl(S.total))
      +k('Réussite',Math.round(S.winRate)+' %',S.wins+' gagnante'+(S.wins>1?'s':'')+' · '+S.losses+' perdante'+(S.losses>1?'s':''))
      +k('Profit factor',pf,S.losses?'gains ÷ pertes':'aucune perte')
      +k('Meilleure',fm(S.best),'séance',cl(S.best))
      +k('Pire',fm(S.worst),'séance',cl(S.worst))
      +k('Plus gros recul',S.maxDD>0?'−$'+Math.round(S.maxDD).toLocaleString('en-US'):'$0','depuis un sommet',S.maxDD>0?'baisse':'')
      +k('Moyenne',fm(S.avgPerDay),'par séance',cl(S.avgPerDay))
      +'</div>';
    var rail='<div class="cpg-rail" role="tablist" aria-label="Vue">'+VUES.map(function(v){
      return '<button type="button" role="tab" class="chart-tab'+(mode===v[0]?' active':'')+'" data-mode="'+v[0]+'" aria-selected="'+(mode===v[0])+'" onclick="setChartMode(\''+v[0]+'\')">'+cptIco(v[2])+'<span>'+v[1]+'</span></button>'}).join('')+'</div>';
    var sous=[cptE(E.firme||'—'),E.size?'$'+Math.round(E.size/1000)+'K':'',P.length+' séance'+(P.length>1?'s':'')].filter(Boolean).join(' · ');
    var tete='<header class="cpg-h"><span class="cpg-lg">'+cptLogo(E.firme)+'</span><span class="cpg-t"><b>'+cptE(E.nom)+'</b><small><i class="cpg-ph '+ph[1]+'">'+ph[0]+'</i>'+sous+'</small></span>'
      +rail+'<button type="button" class="chart-modal-close cpg-x" onclick="closeChartModal()" aria-label="Fermer">'+cptIco('x')+'</button></header>';
    // la vue
    var vue='';
    if(!P.length)vue='<div class="cpg-vide">La courbe se dessinera dès la première séance.</div>';
    else if(mode==='equity')vue='<div class="cpg-plot cpd-plot" tabindex="0" role="group" aria-label="La courbe du compte : flèches pour passer d’une séance à l’autre, Entrée pour l’ouvrir"></div>';
    else if(mode==='bars')vue=cpgBarres(P,fm);
    else vue=cpgRepart(P,fm);
    // les séances en cartes
    var cartes=E.days.map(function(d,i){
      var f=cptFaite(d), v=parseFloat(d.pl)||0, dt=d.date?new Date(String(d.date).slice(0,10)+'T12:00:00'):null;
      var pl=typeof plagesDe==='function'?plagesDe(d):[];
      return '<div class="cpg-s '+(f?cl(v):'avenir')+'"><span class="cpg-pg" aria-hidden="true"><em>'+(dt?dt.toLocaleDateString('fr-FR',{month:'short'}).replace('.',''):'—')+'</em><b>'+(dt?dt.getDate():'·')+'</b></span>'
        +'<span class="cpg-s-t"><b>Séance '+(i+1)+'</b><small>'+(pl.length&&typeof plageTxt==='function'?cptE(pl.map(plageTxt).join(' · ')):f?'':'à venir')+'</small></span>'
        +'<span class="cpg-s-v '+cl(v)+'">'+(f?fm(v):'—')+'</span></div>';
    }).join('');
    bx.innerHTML=tete+'<div class="cpg-b">'+ks+'<section class="cpg-pl" data-carre>'+vue+'</section>'
      +'<section class="cpg-se"><h3>Toutes les séances <span>'+E.days.length+'</span></h3><div class="cpg-ss">'+cartes+'</div></section></div>';
    if(mode==='equity'&&P.length){
      var plot=bx.querySelector('.cpg-plot');
      requestAnimationFrame(function(){try{cpdDessiner(plot,E,P,cpdLignes(E),cpdSeuils(E,P));cpdBrancherPlot(plot,E,P);plot.addEventListener('click',function(){if(plot._P)closeChartModal()},true)}catch(e){console.warn('courbe',e)}});
    }
  };
  // Les séances en barres : une barre par séance, partie de zéro, la valeur au bout.
  window.cpgBarres=function(P,fm){
    var W=1000,H=300,m=Math.max.apply(null,P.map(function(x){return Math.abs(x.v)}).concat([1]));
    var up=Math.max(0,Math.max.apply(null,P.map(function(x){return x.v}))), dn=Math.max(0,-Math.min.apply(null,P.map(function(x){return x.v}))), tt=(up+dn)||1;
    var y0=24+(H-76)*up/tt, ech=(H-76)/tt, pas=W/P.length, bw=Math.min(54,Math.max(6,pas*.6));
    var b=P.map(function(x,i){var h=Math.max(2,Math.abs(x.v)*ech), cx=i*pas+pas/2, y=x.v>=0?y0-h:y0;
      return '<g class="'+(x.v>0?'p':x.v<0?'n':'z')+'"><rect x="'+(cx-bw/2).toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="4" style="--k:'+i+'"/>'
        +(P.length<=24?'<text x="'+cx.toFixed(1)+'" y="'+(x.v>=0?y-7:y+h+15).toFixed(1)+'">'+fm(x.v)+'</text>':'')
        +'<text class="ax" x="'+cx.toFixed(1)+'" y="'+(H-6)+'">S'+x.k+'</text></g>'}).join('');
    return '<div class="cpg-pt"><span class="cpg-pt-t">Le P&amp;L de chaque séance</span><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" class="cpg-bars"><line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="z0"/>'+b+'</svg></div>';
  };
  // La répartition : combien de séances dans chaque tranche de résultat.
  window.cpgRepart=function(P,fm){
    var v=P.map(function(x){return x.v}), lo=Math.min.apply(null,v), hi=Math.max.apply(null,v), N=Math.min(10,Math.max(4,Math.ceil(Math.sqrt(P.length))+2));
    if(lo===hi){lo-=1;hi+=1}
    var pas=(hi-lo)/N, B=[];for(var i=0;i<N;i++)B.push({a:lo+i*pas,b:lo+(i+1)*pas,n:0});
    v.forEach(function(x){var i=Math.min(N-1,Math.floor((x-lo)/pas));B[i].n++});
    var mx=Math.max.apply(null,B.map(function(x){return x.n}));
    return '<div class="cpg-rp"><span class="cpg-pt-t">Combien de séances dans chaque tranche</span><div class="cpg-rp-g">'+B.map(function(x,i){
      var mil=(x.a+x.b)/2, c=x.b<=0?'n':x.a>=0?'p':(mil>=0?'p':'n');
      return '<div class="cpg-rp-c '+c+'" style="--k:'+i+'"><b>'+(x.n||'')+'</b><i style="height:'+(mx?x.n/mx*100:0).toFixed(1)+'%"></i><small>'+fm(x.a)+'<br>'+fm(x.b)+'</small></div>'}).join('')+'</div></div>';
  };
})();
