/* ══════════════════════════════════════════════════════════════════
   L'ÉQUATION DU RISQUE — le tableau de bord d'avant séance (#eq)
   L'ancien « Rituel du matin » : les douze paramètres (RISK_PARAMS, leurs
   noms et leurs trois niveaux, du pire au meilleur) en tuiles, réglés d'un
   clic ; la roue des douze, le score sur 24 et le feu (vert, prudence,
   stop) — une lecture des réponses du trader, jamais une prédiction ;
   l'avis global proposé d'après le feu ; le report sur les comptes visés
   (jour.risk de leur séance du jour) ; la règle « Équation du risque
   remplie » de la Discipline cochée quand l'équation est posée ;
   l'historique des équations et le lien feu ↔ P&L du jour, lu sur les
   journées. Un mode « pas à pas » (un paramètre en grand, au clavier).
   L'automatique (chaque valeur montre sa source, reste modifiable d'un
   clic ; une valeur changée par le trader n'est plus écrasée) :
     macro       → api/agenda (Forex Factory), sinon MACRO_CAL (macroDe)
     volatilite  → api/marche?q=cotes (VXN, sinon VIX)
     position    → api/marche?q=niveaux (prix NQ dans le range de la veille)
     amplitude   → api/marche?q=niveaux (range de la nuit NQ)
     jour        → les journées du trader (P&L moyen par jour de semaine)
     heure       → les horaires de la Discipline et la meilleure heure des carnets
     clipsize    → le clip réglé dans la Discipline, le clip habituel des carnets
   Données : data.rituals[iso] = {eq:{id:texte, avis}, accs:[noms],
   n:{id:{niv, val, note, auto, man, src}}, avisAuto, posee, score, feu}.
   eq[id] reste un texte lisible partout (« Franche · 42 pts — ma note »).
   Points d'entrée gardés : ouvrirRituel(jour), fermerRituel().
   ══════════════════════════════════════════════════════════════════ */
var EQ={ouvert:false,k:null,f:null,mode:'tab',pas:0,auto:{},tNote:null,tToast:null,vu:null,
  src:{agenda:{e:'',t:0,evts:null},cotes:{e:'',t:0,c:null},niveaux:{e:'',t:0,n:null}}};
var EQ_FEUX={
  vert:{nom:'Feu vert',taille:'Taille normale',court:'Vert',
    phrase:'Les conditions sont réunies : tu trades ton plan, à ta taille habituelle.'},
  prudence:{nom:'Prudence',taille:'Demi-taille',court:'Prudence',
    phrase:'Des points faibles : divise ta taille par deux et ne prends que tes setups les plus clairs.'},
  stop:{nom:'Stop',taille:'On ne trade pas',court:'Stop',
    phrase:'Trop de voyants au rouge : aujourd’hui, la meilleure position est de ne pas en avoir.'}
};
// Pour chaque paramètre : son icône, sa famille, son pas (valeur chiffrée) et la source de son automatique.
var EQ_META={
  amplitude:{i:'amplitude',pas:5,src:'Niveaux NQ'},dynamique:{i:'eclair',pas:1},matelas:{i:'matelas',pas:5},
  retracement:{i:'retour'},jour:{i:'calendrier',src:'Tes séances'},heure:{i:'horloge',src:'Tes horaires'},
  volatilite:{i:'vague',src:'VIX · VXN'},carnet:{i:'carnet'},clipsize:{i:'pile',pas:1,src:'Ta discipline'},
  position:{i:'cible',src:'Niveaux NQ'},branche:{i:'branche'},macro:{i:'globe',src:'Agenda macro'}
};
var EQ_ICO={
  amplitude:'<path d="M3 12h3l3-7 4 14 3-7h5"/>',eclair:'<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
  matelas:'<path d="M3 16h18M5 16v-4a3 3 0 013-3h8a3 3 0 013 3v4"/><path d="M5 19v-3M19 19v-3"/>',
  retour:'<path d="M4 17c3-9 9-12 16-9"/><path d="M15 4l5 4-4.5 4"/>',
  calendrier:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  horloge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  vague:'<path d="M3 12c2.5-5 4.5-5 7 0s4.5 5 7 0 3-3 4-2"/>',
  carnet:'<path d="M6 4h12v16H6z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  pile:'<path d="M4 8l8-4 8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  branche:'<path d="M12 21V9"/><path d="M12 13l-5-4M12 10l5-4"/><circle cx="7" cy="8" r="1.6"/><circle cx="17" cy="5" r="1.6"/><circle cx="12" cy="7" r="1.6"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>',
  equation:'<path d="M5 8h6M8 5v6M13 8h6M5 16h6M13 15h6M13 18h6"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  auto:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3"/>',
  main:'<path d="M8 13V6.5a1.5 1.5 0 013 0V12M11 11V5a1.5 1.5 0 013 0v6M14 11V6.5a1.5 1.5 0 013 0V14c0 4-2.5 7-6 7-2.5 0-4-1.2-5.3-3.2L4 14.5a1.5 1.5 0 012.5-1.6L8 15"/>',
  retablir:'<path d="M4 12a8 8 0 108-8 8.2 8.2 0 00-5.7 2.3L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  pas:'<path d="M5 6h14M5 12h9M5 18h5"/><path d="M17 15l3 3-3 3"/>',grille:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  plume:'<path d="M20 4c-6 0-11 4.5-12 11l-3 5"/><path d="M8 15c4 0 8-2 10-7"/>',lien:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  bouclier:'<path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  moins:'<path d="M5 12h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',fleche:'<path d="M5 12h14M13 6l6 6-6 6"/>',retourG:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  histo:'<path d="M4 19h16M6 16V10M10 16V7M14 16v-4M18 16V5"/>'
};
function eqIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(EQ_ICO[k]||'')+'</svg>'}
function eqE(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function eqAuj(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
function eqDecale(iso,n){var d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function eqDow(iso){return new Date(iso+'T12:00:00Z').getUTCDay()}
function eqDate(iso,o){return new Date(iso+'T12:00:00Z').toLocaleDateString('fr-FR',Object.assign({timeZone:'UTC'},o||{weekday:'long',day:'numeric',month:'long'}))}
function eqPlur(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function eqNum(v,d){return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
function eqPx(v){return Number(v).toLocaleString('fr-FR',{maximumFractionDigits:Math.abs(v)>=1000?0:2})}
function eqUsd(v){var r=Math.round(v);return (r>0?'+':r<0?'−':'')+'$'+Math.abs(r).toLocaleString('en-US')}
function eqNorm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}
function eqCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
var EQ_FMT={};
function eqParts(ms,tz){
  var f=EQ_FMT[tz]||(EQ_FMT[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',weekday:'short'}));
  var p={};f.formatToParts(new Date(ms)).forEach(function(x){p[x.type]=x.value});
  return {iso:p.year+'-'+p.month+'-'+p.day,h:(+p.hour)%24,mi:+p.minute,wd:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday)};
}
function eqHM(ms){var p=eqParts(ms,'Europe/Paris');return (p.h<10?'0':'')+p.h+':'+(p.mi<10?'0':'')+p.mi}
function eqMn(hm){var p=String(hm).split(':');return (+p[0])*60+(+p[1]||0)}
function eqHm(m){m=((m%1440)+1440)%1440;var h=Math.floor(m/60),mi=m%60;return (h<10?'0':'')+h+':'+(mi<10?'0':'')+mi}
function eqP(id){return RISK_PARAMS.find(function(p){return p.id===id})}
function eqNomCompte(n){return typeof nomDe==='function'?nomDe(n):n}
function eqPhase(a){return (a.phase||'challenge')==='funded'?(typeof estLive==='function'&&estLive(a)?'live':'funded'):'challenge'}

/* ══════════ Les données ══════════ */
function eqData(){var d=ensureAccountingShape(getUserData()||{});if(!d.rituals||typeof d.rituals!=='object')d.rituals={};return d}
function eqActifs(){
  var A=(getUserData()||{}).accounts||{},rang={challenge:0,funded:1,live:2};
  return Object.keys(A).filter(function(n){return A[n]&&(A[n].state||'active')==='active'}).sort(function(x,y){
    return (rang[eqPhase(A[x])]-rang[eqPhase(A[y])])||String(eqNomCompte(x)).localeCompare(String(eqNomCompte(y)),'fr',{numeric:true});
  });
}
// La fiche d'un jour : celle qui est enregistrée, sinon un brouillon (rien n'est écrit tant qu'on ne touche à rien).
// Un brouillon reprend les comptes de la dernière équation, s'ils sont toujours actifs.
function eqFicheDe(k){
  var d=eqData(),f=d.rituals[k];
  if(f){
    if(!f.eq||typeof f.eq!=='object')f.eq={};
    if(!Array.isArray(f.accs))f.accs=[];
    if(!f.n||typeof f.n!=='object')f.n={};
    return f;
  }
  var act=eqActifs(),der=Object.keys(d.rituals).filter(function(x){return x<k&&(d.rituals[x].accs||[]).length}).sort().pop();
  var accs=der?d.rituals[der].accs.filter(function(n){return act.indexOf(n)>=0}):[];
  return {eq:{},accs:accs,n:{},_neuf:true};
}
// Les comptes que l'équation regarde : ceux visés, sinon tous les comptes actifs.
function eqCibles(){var f=EQ.f,act=eqActifs(),s=(f&&f.accs||[]).filter(function(n){return act.indexOf(n)>=0});return s.length?s:act}

/* Un texte d'autrefois (« Franche · 42 pts — ma note », ou un texte libre) relu en niveau, valeur et note. */
function eqLire(p,txt){
  txt=String(txt||'').trim(); if(!txt)return null;
  var o={niv:null,val:null,note:''},reste=txt,i;
  for(i=0;i<p.opts.length;i++){
    var o2=p.opts[i];
    if(eqNorm(txt).indexOf(eqNorm(o2))===0&&(txt.length===o2.length||/^[\s·—\-,:]/.test(txt.slice(o2.length)))){o.niv=i;reste=txt.slice(o2.length);break}
  }
  if(o.niv==null){o.note=txt;return o}
  var m=/^\s*(?:·\s*([^—]*?))?\s*(?:—\s*([\s\S]*))?$/.exec(reste);
  if(m){
    var v=(m[1]||'').trim();
    if(v){
      var u=p.unit?new RegExp('\\s*'+p.unit.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$'):null,num=v.replace(u||/$^/,'').replace(/\s/g,'').replace(',','.');
      o.val=p.unit&&EQ_META[p.id].pas&&/^-?\d+(\.\d+)?$/.test(num)?+num:v;
    }
    o.note=(m[2]||'').trim();
  }else o.note=reste.replace(/^[\s·—\-,:]+/,'');
  return o;
}
function eqValTxt(p,v){
  if(v==null||v==='')return '';
  if(typeof v==='number')return eqNum(v,v%1?1:0)+(p.unit?' '+(p.unit==='contrats'&&Math.abs(v)<=1?'contrat':p.unit):'');
  return String(v);
}
function eqTexte(p,s){
  var t=[];
  if(s.niv!=null)t.push(p.opts[s.niv]);
  var v=eqValTxt(p,s.val); if(v)t.push(v);
  var txt=t.join(' · ');
  if(s.note)txt+=(txt?' — ':'')+s.note;
  return txt;
}
/* L'état d'un paramètre : ce que le trader a réglé ; sinon l'automatique (aujourd'hui, il suit les
   sources ; un autre jour, ce qui a été enregistré reste) ; sinon un texte d'autrefois relu. */
function eqEtat(id,f){
  f=f||EQ.f; var p=eqP(id),n=f.n[id],A=f===EQ.f?EQ.auto[id]:null;
  var note=n&&n.note||'';
  if(n&&n.man)return {niv:n.niv!=null?n.niv:null,val:n.val,note:note,man:true,auto:A};
  // Un texte d'autrefois qui porte un niveau : c'est ce que le trader a écrit, l'automatique ne le remplace pas.
  var L=!n&&eqLire(p,f.eq[id]);
  if(L&&L.niv!=null)return {niv:L.niv,val:L.val,note:L.note,ancien:true,auto:A};
  if(A&&A.niv!=null&&(EQ.k===eqAuj()||!n||n.niv==null))return {niv:A.niv,val:A.val,note:note,estAuto:true,auto:A,src:A.src};
  if(n&&(n.niv!=null||n.val!=null))return {niv:n.niv!=null?n.niv:null,val:n.val,note:note,estAuto:!!n.auto,src:n.src,auto:A};
  if(L)return {niv:L.niv,val:L.val,note:L.note,ancien:true,auto:A};
  return {niv:null,val:A&&A.val!=null?A.val:null,note:note,auto:A,valAuto:!!(A&&A.val!=null)};
}
function eqFeu(s,rouges){if(rouges>=6||s<12)return 'stop';if(s>=18&&rouges<3)return 'vert';return 'prudence'}
function eqScore(f){
  var s=0,nb=0,r=0,a=0,v=0,au=0;
  RISK_PARAMS.forEach(function(p){var e=eqEtat(p.id,f);if(e.niv==null)return;nb++;s+=e.niv;if(e.niv===0)r++;else if(e.niv===1)a++;else v++;if(e.estAuto)au++});
  return {s:s,nb:nb,rouges:r,ambres:a,verts:v,autos:au,complet:nb===RISK_PARAMS.length,feu:nb===RISK_PARAMS.length?eqFeu(s,r):null};
}
// Le score d'une fiche enregistrée (historique) : ses niveaux, ou ses textes d'autrefois relus.
function eqScoreFiche(f){
  var s=0,nb=0,r=0,rouges=[];
  RISK_PARAMS.forEach(function(p){
    var n=f.n&&f.n[p.id],niv=n&&n.niv!=null?n.niv:null;
    if(niv==null){var L=eqLire(p,(f.eq||{})[p.id]);if(L&&L.niv!=null)niv=L.niv}
    if(niv==null)return; nb++; s+=niv; if(niv===0){r++;rouges.push(p.id)}
  });
  return {s:s,nb:nb,rouges:r,ids:rouges,feu:nb===RISK_PARAMS.length?eqFeu(s,r):null};
}
function eqClipBase(){var a=EQ.auto.clipsize;return a&&a.ref||0}
function eqClipNiv(v,ref){return !(ref>0)||!(v>0)?null:v>ref?0:v===ref?1:2}

// L'avis suit la proposition tant que le trader ne l'a pas écrit lui-même (un avis d'autrefois reste le sien).
function eqAvisAuto(f){return f.avisAuto===true||(f.avisAuto!==false&&!String(f.eq.avis||'').trim())}
/* L'avis global proposé d'après le feu : modifiable ; une fois réécrit par le trader, il n'est plus remplacé. */
function eqAvisPropose(){
  var S=eqScore();
  if(!S.complet)return '';
  var F=EQ_FEUX[S.feu],t=F.nom+' ('+S.s+'/24) — '+F.taille.toLowerCase()+'.';
  var cl=EQ.f&&eqEtat('clipsize').val, c=typeof cl==='number'&&cl>0?cl:eqClipBase();
  if(S.feu==='prudence'&&c>1){var h=Math.max(1,Math.floor(c/2));t+=' '+eqPlur(h,'contrat')+' au lieu de '+c+'.'}
  var R=RISK_PARAMS.filter(function(p){return eqEtat(p.id).niv===0}).map(function(p){
    var e=eqEtat(p.id),v=p.id==='macro'&&e.auto&&e.auto.court?' ('+e.auto.court+')':'';return p.name+v});
  t+=R.length?' Au rouge : '+R.join(', ')+'.':' Rien au rouge.';
  if(S.feu==='stop')t+=' Aujourd’hui, je ne trade pas.';
  return t;
}

/* ══════════ L'écriture ══════════
   Chaque geste écrit : la fiche entre dans data.rituals, l'automatique du moment y est gardé
   (auto:true), le texte de chaque paramètre est recomposé, puis reporté sur les comptes visés. */
function eqEcrire(){
  var f=EQ.f,k=EQ.k,d=eqData(); if(!f)return;
  RISK_PARAMS.forEach(function(p){
    var e=eqEtat(p.id); if(e.ancien)return;
    if(e.niv==null&&!e.note&&!(e.man&&e.val!=null))return;
    var n=f.n[p.id]||(f.n[p.id]={});
    if(!n.man){n.niv=e.niv;n.val=e.val;if(e.estAuto){n.auto=true;n.src=e.src}else{delete n.auto}}
    var t=eqTexte(p,{niv:n.niv,val:n.val,note:n.note||''});
    if(t)f.eq[p.id]=t; else delete f.eq[p.id];
  });
  if(eqAvisAuto(f)){var a=eqAvisPropose();if(a){f.eq.avis=a;f.avisAuto=true}else if(f.avisAuto===true)delete f.eq.avis}
  var S=eqScore();
  if(S.complet){f.score=S.s;f.feu=S.feu}else{delete f.score;delete f.feu}
  if(f._neuf){delete f._neuf;d.rituals[k]=f}
  eqReporter(f,k,d);
  Object.keys(d.rituals).forEach(function(x){var r=d.rituals[x];if(r&&r!==f&&!Object.keys(r.eq||{}).length&&!(r.accs||[]).length)delete d.rituals[x]});
  saveUserData(d);
}
/* La séance d'un compte qui porte cette date : celle qui l'a déjà, sinon une nouvelle (comme autrefois). */
function eqJourDuCompte(acc,k){
  var ph=acc.phase||'challenge',pd=acc[ph]; if(!pd)return null;
  if(!Array.isArray(pd.days))pd.days=[];
  var i=pd.days.findIndex(function(x){return (x.date||'')===k});
  if(i>=0)return pd.days[i];
  i=pd.days.findIndex(function(x){return !String(x.date||'').trim()});
  if(i>=0){pd.days[i].date=k;return pd.days[i]}
  pd.days.push(Object.assign(typeof emptyDay==='function'?emptyDay():{pl:0,notes:'',date:''},{date:k}));
  return pd.days[pd.days.length-1];
}
// Une case vide de l'équation n'efface jamais une note saisie à la main sur la séance.
function eqReporter(f,k,d){
  var n=0,ids=RISK_PARAMS.map(function(p){return p.id}).concat(['avis']);
  (f.accs||[]).forEach(function(nom){
    var acc=d.accounts&&d.accounts[nom]; if(!acc)return;
    var j=eqJourDuCompte(acc,k); if(!j)return;
    if(!j.risk)j.risk={};
    ids.forEach(function(id){if(String(f.eq[id]||'').trim())j.risk[id]=f.eq[id]});
    n++;
  });
  return n;
}
/* La Discipline : « Équation du risque remplie » cochée pour ce jour (règle générale, ou celle d'un compte visé). */
function eqCocherDiscipline(k,accs){
  if(k>eqAuj()||typeof riskItems!=='function')return 0;
  var it=riskItems(k).filter(function(x){return eqNorm(x.label).indexOf('equation du risque')>=0&&(!x.compte||accs.indexOf(x.compte)>=0)});
  if(!it.length)return 0;
  var d=riskDay(k); d.checks=d.checks||{};
  it.forEach(function(x){d.checks[x.key]=true});
  var tous=riskItems(k),fait=tous.filter(function(x){return d.checks[x.key]}).length;
  if(tous.length&&typeof dscVerdictAuto==='function'){d.verdict=dscVerdictAuto(Math.round(fait/tous.length*100));d.vAuto=true}
  return it.length;
}

/* ══════════ Les sources (fonctions Vercel) ══════════
   En local et dans les tests, elles n'existent pas : chaque source tombe proprement
   (« indisponible ») et l'équation se règle à la main. Les données du Mode Trading
   (MT) sont reprises quand elles sont fraîches, et partagées dans l'autre sens. */
function eqGet(u){
  var c=typeof AbortController!=='undefined'?new AbortController():null,t=setTimeout(function(){if(c)c.abort()},8000);
  return fetch(u,{cache:'no-store',signal:c?c.signal:undefined}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error('statut '+r.status);return r.json()})
    .catch(function(e){clearTimeout(t);throw e});
}
function eqSources(){
  var S=EQ.src,mt=typeof MT!=='undefined'?MT:null,now=Date.now();
  var suite=function(){if(!EQ.ouvert)return;eqCalculerAutos();eqRendre()};
  if(mt&&mt.agenda&&mt.agenda.evts&&!mt.agenda.err&&now-mt.agenda.t<30*60e3){S.agenda={e:'ok',t:mt.agenda.t,evts:mt.agenda.evts}}
  else if(S.agenda.e!=='ok'||now-S.agenda.t>30*60e3){
    S.agenda.e='attente';
    eqGet('/api/agenda').then(function(j){if(!j||!Array.isArray(j.evts))throw new Error('vide');S.agenda={e:'ok',t:Date.now(),evts:j.evts};
      if(mt&&mt.agenda){mt.agenda.evts=j.evts;mt.agenda.err=false;mt.agenda.t=Date.now()}})
      .catch(function(){S.agenda.e='err'}).then(suite);
  }
  if(mt&&mt.cotes&&mt.cotes.c&&!mt.cotes.err&&now-mt.cotes.t<2*60e3){S.cotes={e:'ok',t:mt.cotes.t,c:mt.cotes.c}}
  else{
    S.cotes.e='attente';
    eqGet('/api/marche?q=cotes').then(function(j){if(!j||!j.cotes)throw new Error('vide');S.cotes={e:'ok',t:Date.now(),c:j.cotes};
      if(mt&&mt.cotes){mt.cotes.c=j.cotes;mt.cotes.err=false;mt.cotes.t=Date.now()}})
      .catch(function(){S.cotes.e='err'}).then(suite);
  }
  if(mt&&mt.niveaux&&mt.niveaux.n&&!mt.niveaux.err&&now-mt.niveaux.t<3*60e3){S.niveaux={e:'ok',t:mt.niveaux.t,n:mt.niveaux.n}}
  else{
    S.niveaux.e='attente';
    eqGet('/api/marche?q=niveaux').then(function(j){if(!j||!j.niveaux)throw new Error('vide');S.niveaux={e:'ok',t:Date.now(),n:j.niveaux};
      if(mt&&mt.niveaux){mt.niveaux.n=j.niveaux;mt.niveaux.err=false;mt.niveaux.t=Date.now()}})
      .catch(function(){S.niveaux.e='err'}).then(suite);
  }
}

/* ══════════ L'automatique ══════════ */
function eqCalculerAutos(){
  var A={},k=EQ.k,auj=k===eqAuj();
  [['macro',eqAMacro],['volatilite',eqAVol],['position',eqAPos],['amplitude',eqAAmp],['jour',eqAJour],['heure',eqAHeure],['clipsize',eqAClip]].forEach(function(x){
    try{var r=x[1](k,auj);if(r)A[x[0]]=r}catch(e){console.warn('Équation : '+x[0],e)}
  });
  EQ.auto=A;
}
var EQ_MACRO_NOMS={CPI:'CPI',PPI:'PPI',NFP:'Emplois non agricoles (NFP)',FOMC:'Décision de la Fed (FOMC)'};
function eqGlose(t){return typeof mtGlose==='function'?mtGlose(t):''}
// L'instant d'une heure de New York un jour donné.
function eqNyMs(iso,min){
  if(typeof mtNyMs==='function')return mtNyMs(iso,min);
  var g=Date.UTC(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10),Math.floor(min/60),min%60);return g+4*3600e3;
}
function eqAMacro(k){
  var S=EQ.src.agenda,L=null,src='',fer=false,couvert=false;
  if(S.e==='ok'&&S.evts&&S.evts.length){
    var us=S.evts.filter(function(e){return e.pays==='USD'||e.pays==='All'});
    var d0=eqParts(S.evts[0].ts,'America/New_York').iso,lun=eqDecale(d0,-eqDow(d0)),dim=eqDecale(lun,6);
    if(k>=lun&&k<=dim){
      couvert=true;src='Forex Factory';
      fer=us.some(function(e){return e.impact==='Holiday'&&e.pays==='USD'&&eqParts(e.ts,'America/New_York').iso===k});
      L=us.filter(function(e){return e.impact!=='Holiday'&&e.pays==='USD'&&eqParts(e.ts,'Europe/Paris').iso===k})
        .map(function(e){return {ts:e.ts,titre:e.titre,fort:e.impact==='High',prevu:e.prevu||''}});
    }
  }
  if(!couvert){
    var M=typeof macroDe==='function'?macroDe(k):null;
    if(M==null)return {niv:null,src:'',det:'<p class="eq-d-p">Hors du calendrier tenu : à toi de juger le contexte.</p>',court:''};
    src='Calendrier Minotor';
    L=M.map(function(t){return {ts:eqNyMs(k,t==='FOMC'?840:510),titre:EQ_MACRO_NOMS[t]||t,fort:true,cal:true}});
  }
  L.sort(function(a,b){return a.ts-b.ts});
  var forts=L.filter(function(e){return e.fort}),niv=forts.length?0:L.length?1:2;
  var vus={},noms=(forts.length?forts:L).filter(function(e){var c=eqHM(e.ts)+e.titre;if(vus[c])return false;vus[c]=1;return true});
  var court=noms.slice(0,2).map(function(e){return eqHM(e.ts)+' '+String(e.titre).replace(/\s+m\/m$/i,'')}).join(', ')+(noms.length>2?' +'+(noms.length-2):'');
  var val=niv===2?(fer?'Jour férié aux États-Unis':src==='Forex Factory'?'Aucune annonce US':'Aucune annonce majeure'):court;
  // La règle news de chaque firme, pour les comptes visés.
  var regles=[];
  if(forts.length&&typeof mtNewsDe==='function'){
    var A=(getUserData()||{}).accounts||{};
    eqCibles().forEach(function(n){
      var nw=A[n]&&mtNewsDe(A[n]); if(!nw)return;
      var t=nw.min?'flat de '+eqHM(forts[0].ts-nw.min*60e3)+' à '+eqHM(forts[0].ts+nw.min*60e3)+' (±'+nw.min+' min)':nw.interdit?nw.txt.replace(/\s*\([^)]*\)\s*/g,' ').trim():'';
      if(t)regles.push('<li><b>'+eqE(eqNomCompte(n))+'</b><span>'+eqE(t)+'</span></li>');
    });
  }
  var det=(L.length?'<ul class="eq-ev">'+L.slice(0,6).map(function(e){
      var g=eqGlose(e.titre);
      return '<li class="'+(e.fort?'fort':'moyen')+'"><time>'+eqHM(e.ts)+'</time><span>'+eqE(e.titre)+(g&&g!==e.titre?'<small>'+eqE(g)+'</small>':'')+'</span></li>'}).join('')
      +(L.length>6?'<li class="suite">+ '+(L.length-6)+' autres</li>':'')+'</ul>'
    :'<p class="eq-d-p">'+(fer?'Jour férié aux États-Unis : marché au ralenti.':src==='Forex Factory'?'Pas d’annonce américaine d’impact moyen ou fort ce jour-là.':'Ni CPI, ni PPI, ni NFP, ni Fed ce jour-là.')+'</p>')
    +(regles.length?'<ul class="eq-regl">'+regles.join('')+'</ul>':'');
  return {niv:niv,val:val,src:src,court:court,det:det,
    tip:src==='Forex Factory'?'Annonces américaines du jour (Forex Factory) : fort impact → News majeure, impact moyen → Calme relatif, rien → Dégagé.'
      :'Agenda indisponible : calendrier macro de Minotor (CPI, PPI, NFP, FOMC seulement).'};
}
// Volatilité : le VXN (Nasdaq) fait foi, sinon le VIX. Trop calme = peu d'amplitude, trop haute = mèches et glissements.
var EQ_VOL={VXN:[16,26,32],VIX:[13,21,28]};
function eqAVol(k,auj){
  var S=EQ.src.cotes; if(!auj||S.e!=='ok'||!S.c)return null;
  var cle=S.c.VXN&&S.c.VXN.p>0?'VXN':S.c.VIX&&S.c.VIX.p>0?'VIX':null; if(!cle)return null;
  var v=S.c[cle].p,T=EQ_VOL[cle],niv,dit;
  if(v>=T[2]){niv=0;dit='Marché nerveux : mèches, glissements, stops balayés.'}
  else if(v>=T[1]){niv=1;dit='Volatilité élevée : élargis tes stops ou réduis ta taille.'}
  else if(v>=T[0]){niv=2;dit='Assez de mouvement, sans excès.'}
  else{niv=1;dit='Marché endormi : peu d’amplitude à prendre.'}
  var autre=cle==='VXN'&&S.c.VIX&&S.c.VIX.p>0?' · VIX '+eqNum(S.c.VIX.p,2):'';
  var mn=T[0]-8,mx=T[2]+10,pos=function(x){return Math.max(0,Math.min(100,(x-mn)/(mx-mn)*100)).toFixed(1)};
  var N=EQ.src.niveaux.n,nq=N&&N.NQ,att='';
  if(cle==='VXN'&&nq){var ref=nq.veille&&nq.veille.c||nq.prix;att=' · NQ attend ±'+eqNum(ref*v/100/Math.sqrt(252))+' pts sur la journée'}
  var det='<div class="eq-jauge" role="img" aria-label="'+cle+' '+eqNum(v,2)+'">'
      +'<i class="z1" style="left:0;width:'+pos(T[0])+'%"></i><i class="z2" style="left:'+pos(T[0])+'%;width:'+(pos(T[1])-pos(T[0])).toFixed(1)+'%"></i>'
      +'<i class="z1" style="left:'+pos(T[1])+'%;width:'+(pos(T[2])-pos(T[1])).toFixed(1)+'%"></i><i class="z0" style="left:'+pos(T[2])+'%;right:0"></i>'
      +'<b style="left:'+pos(v)+'%"></b></div>'
    +'<div class="eq-jauge-e"><span>calme</span><span>'+T[0]+'</span><span>'+T[1]+'</span><span>'+T[2]+'</span><span>nerveux</span></div>'
    +'<p class="eq-d-p">'+dit+autre+att+'.</p>';
  return {niv:niv,val:cle+' '+eqNum(v,2),src:cle==='VXN'?'VXN · Nasdaq':'VIX · S&P 500',det:det,
    tip:'Seuils '+cle+' : sous '+T[0]+' marché endormi (modérée), '+T[0]+' à '+T[1]+' idéale, '+T[1]+' à '+T[2]+' élevée (modérée), au-delà extrême. Cours différé.'};
}
function eqNq(){var N=EQ.src.niveaux.n;if(!N)return null;return N.NQ&&N.NQ.veille?['NQ',N.NQ]:N.ES&&N.ES.veille?['ES',N.ES]:null}
// Où on se situe : le dernier cours dans le range de la veille (bords = extrêmes de zone).
function eqAPos(k,auj){
  var S=EQ.src.niveaux; if(!auj||S.e!=='ok')return null;
  var z=eqNq(); if(!z)return null;
  var n=z[1],v=n.veille,p=n.prix,r=v.h-v.b; if(!(r>0)||!(p>0))return null;
  var x=(p-v.b)/r,niv,dit;
  if(x>1){niv=2;dit='Au-dessus du plus haut de la veille ('+eqPx(v.h)+').'}
  else if(x<0){niv=2;dit='Sous le plus bas de la veille ('+eqPx(v.b)+').'}
  else if(x>=.85||x<=.15){niv=2;dit='Près du '+(x>=.85?'plus haut':'plus bas')+' de la veille : un extrême de zone.'}
  else if(x>=.7||x<=.3){niv=1;dit='Dans le tiers '+(x>=.7?'haut':'bas')+' du range de la veille.'}
  else {niv=0;dit='Au milieu du range de la veille : ni haut, ni bas.'}
  var lo=Math.min(v.b,n.nuit?n.nuit.b:v.b,p),hi=Math.max(v.h,n.nuit?n.nuit.h:v.h,p),pad=(hi-lo)*.06||1,L=lo-pad,H=hi+pad;
  var pos=function(q){return ((q-L)/(H-L)*100).toFixed(1)};
  var det='<div class="eq-range" role="img" aria-label="Prix dans le range de la veille">'
      +'<i class="veille" style="left:'+pos(v.b)+'%;width:'+(pos(v.h)-pos(v.b)).toFixed(1)+'%"></i>'
      +(n.nuit?'<i class="nuit" style="left:'+pos(n.nuit.b)+'%;width:'+Math.max(.8,pos(n.nuit.h)-pos(n.nuit.b)).toFixed(1)+'%"></i>':'')
      +'<b style="left:'+pos(p)+'%"></b></div>'
    +'<div class="eq-range-e"><span>PDL '+eqPx(v.b)+'</span><span>'+z[0]+' '+eqPx(p)+'</span><span>PDH '+eqPx(v.h)+'</span></div>'
    +'<p class="eq-d-p">'+dit+(x>=0&&x<=1?' '+Math.round(x*100)+' % du range.':'')+'</p>';
  return {niv:niv,val:z[0]+' à '+(x<0?'−':'')+Math.round(Math.abs(x)*100)+' % du range',src:'Niveaux '+z[0],det:det,
    tip:'Le dernier cours dans le range de la veille : au milieu (30 à 70 %) = milieu de range, 15 à 30 % ou 70 à 85 % = zone correcte, au bord ou dehors = extrême de zone. Indication à confirmer sur ton graphique.'};
}
// Amplitude : le range de la nuit, rapporté au mouvement attendu de la journée (VXN), sinon en points.
function eqAAmp(k,auj){
  var S=EQ.src.niveaux; if(!auj||S.e!=='ok')return null;
  var z=eqNq(); if(!z||!z[1].nuit)return null;
  var n=z[1],r=n.nuit.h-n.nuit.b; if(!(r>0))return null;
  var C=EQ.src.cotes.c,vx=C&&(z[0]==='NQ'?C.VXN:C.VIX),ref=n.veille&&n.veille.c||n.prix;
  var att=vx&&vx.p>0?ref*vx.p/100/Math.sqrt(252):0,niv,base;
  if(att){var q=r/att;niv=q>=.5?2:q>=.3?1:0;base=Math.round(q*100)+' % du mouvement attendu (±'+eqNum(att)+' pts)'}
  else{var T=z[0]==='NQ'?[80,150]:[15,30];niv=r>=T[1]?2:r>=T[0]?1:0;base='seuils '+T[0]+' / '+T[1]+' pts'}
  return {niv:niv,val:Math.round(r),src:'Nuit '+z[0],
    det:'<p class="eq-d-p">Nuit '+z[0]+' : '+eqPx(n.nuit.b)+' → '+eqPx(n.nuit.h)+', soit <b>'+eqNum(r)+' pts</b> — '+base+'.</p>',
    tip:'Indication : l’amplitude de la nuit. Au moins la moitié du mouvement attendu = franche, 30 à 50 % = limite, moins = insuffisante. Le mouvement avant ton entrée reste à juger sur le graphique.'};
}
// Les journées du trader : P&L de toutes les séances à une date (seuls les comptes demandés).
function eqJournees(cles){
  var A=(getUserData()||{}).accounts||{},J={};
  (cles||Object.keys(A)).forEach(function(n){var a=A[n];if(!a)return;['challenge','funded'].forEach(function(ph){
    ((a[ph]&&a[ph].days)||[]).forEach(function(d){
      if(!d||!/^\d{4}-\d{2}-\d{2}$/.test(String(d.date||'')))return;
      var v=parseFloat(d.pl); if(!isFinite(v)||v===0)return;
      J[d.date]=(J[d.date]||0)+v;
    });
  })});
  return J;
}
var EQ_JN=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function eqAJour(k){
  var J=eqJournees(),dw=eqDow(k),par=[0,1,2,3,4,5,6].map(function(){return {n:0,s:0,g:0}});
  Object.keys(J).forEach(function(iso){if(iso>=k)return;var o=par[eqDow(iso)];o.n++;o.s+=J[iso];if(J[iso]>0)o.g++});
  var o=par[dw],nom=EQ_JN[dw];
  var ouv=[1,2,3,4,5],mx=Math.max.apply(null,ouv.map(function(i){return par[i].n?Math.abs(par[i].s/par[i].n):0}).concat([1]));
  var barres='<div class="eq-sem">'+ouv.map(function(i){
    var q=par[i],m=q.n?q.s/q.n:0,h=Math.round(Math.abs(m)/mx*100);
    return '<span class="'+(i===dw?'on ':'')+(m>0?'pos':m<0?'neg':'')+'" data-tip="'+eqE(EQ_JN[i].charAt(0).toUpperCase()+EQ_JN[i].slice(1)+' : '+(q.n?eqPlur(q.n,'séance')+', en moyenne '+eqUsd(m):'pas de séance'))+'">'
      +'<i style="height:'+Math.max(q.n?6:0,h)+'%"></i><em>'+EQ_JN[i].slice(0,3)+'</em></span>'}).join('')+'</div>';
  if(dw===0||dw===6)return {niv:0,val:nom,src:'Calendrier',det:'<p class="eq-d-p">Le week-end, les futures sont fermés (sauf la reprise du dimanche soir).</p>',tip:'Week-end : marché fermé.'};
  if(o.n<3)return {niv:null,val:nom,src:'Tes séances',det:barres+'<p class="eq-d-p">Pas encore assez de séances le '+nom+' ('+o.n+') pour en tirer une tendance : à toi de juger.</p>',
    tip:'Il faut au moins trois séances un '+nom+' pour lire une tendance.'};
  var m=o.s/o.n,g=Math.round(o.g/o.n*100),niv=m>0&&g>=50?2:m<0&&g<50?0:1;
  return {niv:niv,val:nom,src:'Tes séances',
    det:barres+'<p class="eq-d-p">Le '+nom+' : '+eqPlur(o.n,'séance')+', '+g+' % gagnantes, en moyenne <b class="'+(m>0?'pos':'neg')+'">'+eqUsd(m)+'</b>.</p>',
    tip:'Lu sur tes séances passées du '+nom+' : en gain moyen et gagnantes au moins une fois sur deux = favorable, en perte et perdantes plus d’une fois sur deux = défavorable, sinon neutre.'};
}
/* L'heure : tes fenêtres (Discipline : horaires des comptes visés, règles « Trader uniquement … »),
   ta meilleure heure lue dans les carnets (heure de Paris), et les sessions. */
var EQ_PRIME=[930,1050];   // 15:30 → 17:30 : l'ouverture de Wall Street
function eqFenetres(k){
  var dw=eqDow(k),R=typeof riskData==='function'?riskData():{comptes:{}},W=[],vu={};
  var add=function(de,a){var c=de+'|'+a;if(vu[c]||!de||!a)return;vu[c]=1;W.push({de:eqMn(de),a:eqMn(a),t:de+' → '+a})};
  (EQ.f.accs||[]).forEach(function(n){var C=R.comptes&&R.comptes[n];if(!C||typeof ficheJourEff!=='function')return;
    ficheHoraires(ficheJourEff(C,dw)).forEach(function(h){add(h.de,h.a)})});
  (typeof dscRegles==='function'?dscRegles():[]).forEach(function(r){
    if((r.accounts||[]).length&&!(r.accounts||[]).some(function(n){return (EQ.f.accs||[]).indexOf(n)>=0}))return;
    if(Array.isArray(r.jours)&&r.jours.length&&r.jours.indexOf(dw)<0)return;
    var m=/^Trader uniquement de (\d{2}:\d{2}) à (\d{2}:\d{2})$/.exec(String(r.label).trim())||/^Trader uniquement en .*\((\d{2}:\d{2}) → (\d{2}:\d{2})\)$/.exec(String(r.label).trim());
    if(m)add(m[1],m[2]);
  });
  return W.sort(function(a,b){return a.de-b.de});
}
function eqTradesDe(cles){
  var T=[];
  try{if(typeof st2Trades==='function')T=st2Trades(getUserData()).T||[]}catch(_){T=[]}
  if(cles){var x=T.filter(function(t){return cles.indexOf(t.cle)>=0});if(x.length)return x}
  return T;
}
function eqChevauche(W,de,a){return W.some(function(w){return w.de<a&&w.a>de})}
function eqAHeure(k){
  var W=eqFenetres(k),T=eqTradesDe(EQ.f.accs&&EQ.f.accs.length?EQ.f.accs:null),H={};
  T.forEach(function(t){if(t.pSec==null)return;var h=Math.floor(t.pSec/3600);var o=H[h]||(H[h]={n:0,s:0});o.n++;o.s+=Number(t.net)||0});
  var best=null;Object.keys(H).forEach(function(h){var o=H[h];if(o.n>=5&&o.s>0&&(!best||o.s>best.s))best={h:+h,n:o.n,s:o.s}});
  var auj=k===eqAuj(),now=auj?eqParts(Date.now(),'Europe/Paris'):null,nm=now?now.h*60+now.mi:null;
  var niv=null,val='',dit='';
  if(W.length){
    val=W.map(function(w){return w.t}).join(' · ');
    if(eqChevauche(W,EQ_PRIME[0],EQ_PRIME[1])){niv=2;dit='Tes horaires prennent l’ouverture de Wall Street.'}
    else if(best&&eqChevauche(W,best.h*60,best.h*60+60)){niv=2;dit='Tes horaires prennent ta meilleure heure.'}
    else if(W.every(function(w){return w.de>=540&&w.a<=1320&&w.a>w.de})){niv=1;dit='Dans les sessions européenne ou américaine, hors ouverture US.'}
    else{niv=0;dit='Hors des sessions liquides.'}
  }else if(best){
    val=eqHm(best.h*60)+' → '+eqHm(best.h*60+60);niv=best.h>=9&&best.h<22?2:1;dit='Pas d’horaires réglés dans ta Discipline : ton meilleur créneau.';
  }
  var x=function(m){return (m/1440*100).toFixed(2)};
  var frise='<div class="eq-frise" role="img" aria-label="Sessions, heure de Paris">'
      +'<i class="s-as" style="left:0;width:'+x(540)+'%"></i><i class="s-eu" style="left:'+x(540)+'%;width:'+x(390)+'%"></i><i class="s-us" style="left:'+x(930)+'%;width:'+x(390)+'%"></i>'
      +W.map(function(w){var a=w.a>w.de?w.a:1440;return '<u style="left:'+x(w.de)+'%;width:'+(x(a)-x(w.de))+'%"></u>'}).join('')
      +(best?'<em style="left:'+x(best.h*60+30)+'%" data-tip="Ta meilleure heure : '+eqHm(best.h*60)+' → '+eqHm(best.h*60+60)+'"></em>':'')
      +(nm!=null?'<b style="left:'+x(nm)+'%"></b>':'')+'</div>'
    +'<div class="eq-frise-e"><span>00:00</span><span>09:00</span><span>15:30</span><span>22:00</span></div>';
  var p=[];
  if(dit)p.push(dit);
  if(best)p.push('Ta meilleure heure : <b>'+eqHm(best.h*60)+' → '+eqHm(best.h*60+60)+'</b> ('+eqUsd(best.s)+' sur '+eqPlur(best.n,'trade')+').');
  if(!W.length&&!best)p.push('Règle tes horaires dans la Discipline : ils viendront ici tout seuls.');
  return {niv:niv,val:val||null,src:W.length?'Ta discipline':best?'Tes carnets':'',det:frise+'<p class="eq-d-p">'+p.join(' ')+'</p>',
    tip:'Heure de Paris. Prime time = tes horaires prennent l’ouverture US (15:30 → 17:30) ou ta meilleure heure ; acceptable = dans les sessions européenne ou US ; hors zone = ailleurs.'};
}
// Le clip size : la taille réglée dans la Discipline (comptes visés, sinon la règle « N contrats au maximum »), et le clip habituel.
function eqAClip(k){
  var dw=eqDow(k),R=typeof riskData==='function'?riskData():{comptes:{}},cl=[],src='';
  (EQ.f.accs||[]).forEach(function(n){var C=R.comptes&&R.comptes[n];if(!C||typeof ficheJourEff!=='function')return;var c=Number(ficheJourEff(C,dw).clip)||0;if(c>0)cl.push(c)});
  var ref=cl.length?Math.min.apply(null,cl):0;
  if(ref)src='Ta discipline';
  else{
    var re=/^(\d+) contrats? au maximum$/i;
    (typeof dscRegles==='function'?dscRegles():[]).some(function(r){
      if((r.accounts||[]).length)return false;
      if(Array.isArray(r.jours)&&r.jours.length&&r.jours.indexOf(dw)<0)return false;
      var m=re.exec(String(r.label).trim());if(m){ref=+m[1];src='Ta discipline';return true}return false;
    });
  }
  var T=eqTradesDe(EQ.f.accs&&EQ.f.accs.length?EQ.f.accs:null),Q={},n=0;
  T.forEach(function(t){var q=Math.round(Number(t.qty)||0);if(q>0){Q[q]=(Q[q]||0)+1;n++}});
  var hab=Object.keys(Q).map(Number).sort(function(a,b){return Q[b]-Q[a]||a-b})[0]||0;
  if(!ref&&hab){ref=hab;src='Tes carnets'}
  if(!ref)return {niv:null,val:null,src:'',det:'<p class="eq-d-p">Pas de taille réglée dans ta Discipline ni de trades lus : indique ta taille du jour.</p>',ref:0};
  var p=[];
  if(cl.length||src==='Ta discipline')p.push('Discipline : <b>'+eqPlur(ref,'contrat')+' au maximum</b>'+(cl.length>1?' (le plus petit de tes comptes visés)':'')+'.');
  if(hab)p.push('Ton clip habituel : <b>'+eqPlur(hab,'contrat')+'</b> ('+Math.round(Q[hab]/n*100)+' % de tes trades).');
  return {niv:1,val:ref,ref:ref,src:src,det:'<p class="eq-d-p">'+p.join(' ')+'</p>',
    tip:'Au-dessus de ta taille de référence = trop gros, égal = standard, en dessous = prudent. Change la valeur : le niveau suit.'};
}

/* ══════════ Ouvrir, fermer ══════════ */
function eqOuvrir(jour){
  var k=/^\d{4}-\d{2}-\d{2}$/.test(String(jour||''))?jour:eqAuj();
  var el=document.getElementById('eq');
  if(!el){
    el=document.createElement('div');el.id='eq';el.setAttribute('data-casse','non');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    el.setAttribute('aria-label','Équation du risque');
    document.body.appendChild(el);
  }
  EQ.k=k;EQ.f=eqFicheDe(k);EQ.mode='tab';EQ.pas=0;EQ.ouvert=true;EQ.vu=null;
  document.documentElement.classList.add('eq-actif');
  el.classList.add('on');el.classList.toggle('entree',!eqCalme());
  eqCalculerAutos();eqRendre();el.scrollTop=0;
  eqSources();
  setTimeout(function(){var b=document.querySelector('#eq .eq-x');if(b&&EQ.ouvert)try{b.focus({preventScroll:true})}catch(_){}},60);
}
function eqFermer(){
  if(!EQ.ouvert)return;
  clearTimeout(EQ.tNote);
  if(EQ.f&&EQ.sale){eqEcrire()}
  EQ.ouvert=false;EQ.sale=false;
  var el=document.getElementById('eq');if(el){el.classList.remove('on','entree')}
  document.documentElement.classList.remove('eq-actif');
  try{
    if(typeof currentView!=='undefined'){
      if(currentView==='account'&&typeof renderDays==='function')renderDays();
      if(currentView==='dashboard'&&typeof renderAccounts==='function')renderAccounts();
      if(currentView==='risk'&&typeof dscRendre==='function')dscRendre();
    }
    if(typeof dscMajNav==='function')dscMajNav();
  }catch(_){}
  var b=document.querySelector('.phase-rit');if(b&&b.offsetParent)try{b.focus({preventScroll:true})}catch(_){}
}
window.ouvrirRituel=function(jour){eqOuvrir(jour)};
window.fermerRituel=function(){eqFermer()};
function eqAller(iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(iso||'')))return;
  clearTimeout(EQ.tNote);
  if(EQ.sale&&EQ.f)eqEcrire();
  EQ.sale=false;EQ.k=iso;EQ.f=eqFicheDe(iso);EQ.vu=null;eqCalculerAutos();eqRendre();
  var el=document.getElementById('eq');if(el)el.scrollTop=0;
}
function eqDecaler(n){eqAller(eqDecale(EQ.k,n))}

/* ══════════ Le rendu ══════════ */
function eqRendre(){
  var el=document.getElementById('eq');if(!el||!EQ.ouvert)return;
  // Le focus revient à son équivalent (data-f) après le rendu.
  var a=document.activeElement,fo=a&&el.contains(a)?a.getAttribute('data-f'):null,sel=null;
  if(fo&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'))try{sel=[a.selectionStart,a.selectionEnd]}catch(_){}
  var sc=el.scrollTop;
  el.className='on'+(el.classList.contains('entree')&&EQ.vu===null?' entree':'')+(EQ.mode==='pas'?' pas':'');
  el.innerHTML=eqBarreHTML()+'<main class="eq-main">'+eqHautHTML()+eqParamsHTML()+eqHistHTML()+'</main>'+(EQ.mode==='pas'?eqPasHTML():'')+'<div class="eq-toast" id="eq-toast" role="status"></div>';
  EQ.vu=EQ.k;
  el.scrollTop=sc;
  var rendu=false;
  if(fo){var b=el.querySelector('[data-f="'+fo+'"]');if(b){rendu=true;try{b.focus({preventScroll:true});if(sel&&b.setSelectionRange)b.setSelectionRange(sel[0],sel[1])}catch(_){}}}
  if(EQ.mode==='pas'&&!rendu){var c=el.querySelector('.eq-pas-c');if(c)try{c.focus({preventScroll:true})}catch(_){}}
}
function eqBarreHTML(){
  var k=EQ.k,auj=eqAuj(),now=eqParts(Date.now(),'Europe/Paris');
  var t=k===auj?'Aujourd’hui':k===eqDecale(auj,1)?'Demain':k===eqDecale(auj,-1)?'Hier':'';
  return '<header class="eq-top">'
    +'<div class="eq-marque"><span class="eq-logo">'+eqIco('equation')+'</span><div><b>Équation du risque</b><small>Avant la séance · Paris '+(now.h<10?'0':'')+now.h+':'+(now.mi<10?'0':'')+now.mi+'</small></div></div>'
    +'<div class="eq-jour"><button type="button" class="eq-rond" onclick="eqDecaler(-1)" aria-label="Jour précédent">‹</button>'
      +'<label class="eq-date"><span>'+(t?'<em>'+t+'</em>':'')+eqE(eqDate(k,{weekday:'long',day:'numeric',month:'long'}))+'</span>'
        +'<input type="date" value="'+k+'" onchange="eqAller(this.value)" aria-label="Choisir la journée"/></label>'
      +'<button type="button" class="eq-rond" onclick="eqDecaler(1)" aria-label="Jour suivant">›</button>'
      +(k!==auj?'<button type="button" class="eq-pil" onclick="eqAller(eqAuj())">Aujourd’hui</button>':'')+'</div>'
    +'<div class="eq-act"><div class="eq-rail" role="group" aria-label="Affichage">'
      +'<button type="button" class="'+(EQ.mode==='tab'?'on':'')+'" aria-pressed="'+(EQ.mode==='tab')+'" onclick="eqMode(\'tab\')">'+eqIco('grille')+'<span>Tableau</span></button>'
      +'<button type="button" class="'+(EQ.mode==='pas'?'on':'')+'" aria-pressed="'+(EQ.mode==='pas')+'" onclick="eqMode(\'pas\')">'+eqIco('pas')+'<span>Pas à pas</span></button></div>'
      +'<button type="button" class="eq-rond eq-x" onclick="eqFermer()" aria-label="Fermer l’équation (Échap)" data-tip="Fermer (Échap)">'+eqIco('x')+'</button></div>'
  +'</header>';
}
/* La roue des douze : un segment par paramètre, couleur de son niveau ; autour, le score sur 24. */
function eqRoueHTML(S){
  var c=150,r=112,ep=30,R2=141,html='';
  var pt=function(a,rr){var t=(a-90)*Math.PI/180;return [(c+rr*Math.cos(t)).toFixed(2),(c+rr*Math.sin(t)).toFixed(2)]};
  RISK_PARAMS.forEach(function(p,i){
    var e=eqEtat(p.id),a0=i*30+2.2,a1=i*30+30-2.2,A=pt(a0,r),B=pt(a1,r),M=pt(i*30+15,r);
    var cls=e.niv==null?'vide':'n'+e.niv;
    html+='<g class="eq-seg '+cls+(e.estAuto?' auto':'')+'" style="--i:'+i+'" data-tip="'+eqE(String(i+1).padStart(2,'0')+' · '+p.name+' : '+(e.niv==null?'à régler':p.opts[e.niv]))+'" onclick="eqVers(\''+p.id+'\')">'
      +'<path d="M'+A[0]+' '+A[1]+' A'+r+' '+r+' 0 0 1 '+B[0]+' '+B[1]+'" stroke-width="'+ep+'"/>'
      +'<text x="'+M[0]+'" y="'+M[1]+'" dy="3.6">'+(i+1)+'</text></g>';
  });
  var C=2*Math.PI*R2,v=S.s/24*C,cl=S.feu||'vide';
  return '<div class="eq-roue '+cl+'"><svg viewBox="0 0 300 300" aria-hidden="false" role="img" aria-label="La roue des douze paramètres">'
      +'<circle class="eq-r-fond" cx="150" cy="150" r="'+R2+'" fill="none" stroke-width="5"/>'
      +'<circle class="eq-r-arc" cx="150" cy="150" r="'+R2+'" fill="none" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+v.toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 150 150)"/>'
      +html+'</svg>'
    +'<div class="eq-r-c">'+(S.complet?'<b>'+S.s+'<i>/24</i></b><span>'+EQ_FEUX[S.feu].nom+'</span>'
      :'<b'+(S.nb?'':' class="vide"')+'>'+S.nb+'<i>/12</i></b><span>réglés</span>')+'</div></div>';
}
function eqHautHTML(){
  var S=eqScore(),f=EQ.f,F=S.feu?EQ_FEUX[S.feu]:null,k=EQ.k,auj=eqAuj();
  var reste=12-S.nb;
  var titre=F?F.nom:S.nb?'Encore '+reste+' à régler':'Pose ton équation';
  var sous=F?F.taille:S.nb?'Le feu s’allume quand les douze sont réglés.':'Douze paramètres, réglés d’un clic. Plusieurs se remplissent tout seuls.';
  var phrase=F?F.phrase:(S.autos?eqPlur(S.autos,'paramètre')+' déjà rempli'+(S.autos>1?'s':'')+' pour toi, avec leur source : vérifie-les, règle les autres.':'Règle chaque paramètre sur ses trois niveaux : du rouge (contre toi) au vert (pour toi).');
  var lampe=function(c,n,seuil){return '<div class="eq-lampe '+c+(S.feu===c?' on':'')+'"><i></i><span><b>'+n+'</b><small>'+seuil+'</small></span></div>'};
  var avP=eqAvisPropose(),av=eqAvisAuto(f)?(avP||f.eq.avis||''):(f.eq.avis||'');
  var posee=f.posee?'Posée à '+eqHM(f.posee)+(f.poseeDsc?' · Discipline cochée':''):'';
  return '<section class="eq-haut '+(S.feu||'neutre')+'">'
    +'<div class="eq-h-roue">'+eqRoueHTML(S)+'</div>'
    +'<div class="eq-h-lect">'
      +'<div class="eq-sur">'+eqIco('equation')+(k===auj?'Ton équation du jour':k>auj?'Ton équation de '+(k===eqDecale(auj,1)?'demain':'ce '+eqDate(k,{weekday:'long'})):'L’équation du '+eqDate(k,{weekday:'long',day:'numeric',month:'long'}))+'</div>'
      +'<h1 class="eq-titre">'+eqE(titre)+'</h1><p class="eq-taille">'+eqE(sous)+'</p><p class="eq-phrase">'+eqE(phrase)+'</p>'
      +'<div class="eq-feux" role="group" aria-label="Le feu, d’après ton score">'+lampe('stop','Stop','moins de 12')+lampe('prudence','Prudence','12 à 17')+lampe('vert','Feu vert','18 et plus')+'</div>'
      +'<div class="eq-cpt">'
        +'<span class="r" data-tip="Paramètres contre toi">'+S.rouges+' au rouge</span><span class="a" data-tip="Paramètres moyens">'+S.ambres+' en ambre</span><span class="v" data-tip="Paramètres pour toi">'+S.verts+' au vert</span>'
        +(S.autos?'<span class="au" data-tip="Remplis pour toi depuis leur source">'+eqIco('auto')+eqPlur(S.autos,'automatique')+'</span>':'')+'</div>'
      +eqPeseHTML(S)
      +'<p class="eq-regle">Une lecture de tes réponses, jamais une prédiction : chaque paramètre vaut 0, 1 ou 2. Trois paramètres au rouge empêchent le feu vert.</p>'
    +'</div>'
    +'<div class="eq-h-cote">'
      +'<div class="eq-avis"><div class="eq-avis-h"><b>'+eqIco('plume')+'Avis global</b>'
        +(!eqAvisAuto(f)?(avP?'<button type="button" class="eq-lien" onclick="eqAvisReprendre()">'+eqIco('retablir')+'Reprendre la proposition</button>':'')
          :(avP?'<em class="eq-tag-or">'+eqIco('auto')+'Proposé d’après ton feu</em>':''))+'</div>'
        +'<textarea id="eq-avis" data-f="avis" rows="4" maxlength="1200" placeholder="'+(S.complet?'Ta synthèse des douze : ce que tu retiens, et ce que tu fais aujourd’hui.':'Ta synthèse des douze. Une proposition arrive quand le feu s’allume.')+'" oninput="eqAvis(this.value)">'+eqE(av)+'</textarea></div>'
      +eqReportHTML()
      +'<div class="eq-poser"><button type="button" class="eq-go" onclick="eqPoser()">'+eqIco('ok')+(f.posee?'Poser à nouveau':'Poser l’équation')+'</button>'
        +'<span class="eq-poser-t">'+(posee?'<b>'+eqIco('ok')+eqE(posee)+'</b>':(f.accs.length?'Elle ira sur '+eqPlur(f.accs.length,'compte')+' et dans ta Discipline.':'Choisis tes comptes : elle ira sur leur séance du jour.'))+'</span></div>'
    +'</div>'
  +'</section>';
}
// Ce qui pèse : les paramètres au rouge et en ambre, en pastilles (un clic mène à la tuile) ; ce qui reste à régler.
function eqPeseHTML(S){
  var pas=function(id,c){var p=eqP(id),e=eqEtat(id),v=id==='macro'&&e.auto&&e.auto.court&&e.niv===0?e.auto.court:p.opts[e.niv];
    return '<button type="button" class="eq-pp '+c+'" data-id="'+id+'" onclick="eqVers(this.dataset.id)"><b>'+eqE(p.name)+'</b><span>'+eqE(v)+'</span></button>'};
  var R=RISK_PARAMS.filter(function(p){return eqEtat(p.id).niv===0}).map(function(p){return pas(p.id,'r')});
  var Am=RISK_PARAMS.filter(function(p){return eqEtat(p.id).niv===1}).map(function(p){return pas(p.id,'a')});
  var V=RISK_PARAMS.filter(function(p){return eqEtat(p.id).niv==null});
  var l=[];
  if(R.length)l.push('<div class="eq-pese-l"><em>Contre toi</em><div>'+R.join('')+'</div></div>');
  if(Am.length)l.push('<div class="eq-pese-l"><em>À surveiller</em><div>'+Am.join('')+'</div></div>');
  if(V.length)l.push('<div class="eq-pese-l"><em>À régler</em><div>'+V.slice(0,6).map(function(p){
    return '<button type="button" class="eq-pp v" data-id="'+p.id+'" onclick="eqVers(this.dataset.id)"><b>'+eqE(p.name)+'</b></button>'}).join('')
    +(V.length>6?'<span class="eq-pp-plus">+ '+(V.length-6)+'</span>':'')
    +'<button type="button" class="eq-pp go" onclick="eqMode(\'pas\')">'+eqIco('pas')+'Pas à pas</button></div></div>');
  if(!l.length&&S.complet)l.push('<div class="eq-pese-l"><em>Contre toi</em><div><span class="eq-pp ok">'+eqIco('ok')+'Rien au rouge, rien en ambre</span></div></div>');
  return l.length?'<div class="eq-pese">'+l.join('')+'</div>':'';
}
function eqReportHTML(){
  var f=EQ.f,d=getUserData()||{},A=d.accounts||{},act=eqActifs();
  var tete='<div class="eq-rep-h"><b>'+eqIco('lien')+'Reporter sur</b><em>'+(f.accs.length?eqPlur(f.accs.length,'compte visé','comptes visés'):'aucun compte')+'</em></div>';
  if(!act.length)return '<div class="eq-rep">'+tete+'<p class="eq-rien">Aucun compte actif : l’équation reste gardée pour la journée.</p></div>';
  var pris=function(n){return f.accs.indexOf(n)>=0};
  var G=(typeof lkListe==='function'?lkListe(d):(d.liens||[])).map(function(l){return {id:l.id,nom:l.nom||'Groupe',m:(l.comptes||[]).filter(function(n){return act.indexOf(n)>=0})}}).filter(function(g){return g.m.length>=2});
  var par={};act.forEach(function(n){var ph=eqPhase(A[n]);(par[ph]=par[ph]||[]).push(n)});
  var chip=function(n){var on=pris(n);return '<button type="button" class="eq-chip'+(on?' on':'')+'" aria-pressed="'+on+'" data-n="'+eqE(n)+'" onclick="eqCompte(this.dataset.n)">'
    +(fLogo(A[n].propFirm||'','sm')||'<i class="eq-chip-i">'+eqE(String(eqNomCompte(n)).slice(0,2))+'</i>')+'<span>'+eqE(eqNomCompte(n))+'</span></button>'};
  // Au-delà de huit comptes actifs : les comptes visés seulement, la liste complète sur demande.
  var long=act.length>8,ouvert=!long||!!EQ.repOuvert,vises=f.accs.filter(function(n){return act.indexOf(n)>=0});
  var groupes=G.length?'<div class="eq-chips">'+G.map(function(g){var tous=g.m.every(pris);
      return '<button type="button" class="eq-chip grp'+(tous?' on':'')+'" aria-pressed="'+tous+'" data-g="'+eqE(g.id)+'" onclick="eqGroupe(this.dataset.g)">'+eqIco('lien')+'<span>'+eqE(g.nom)+'</span><small>'+g.m.length+'</small></button>'}).join('')+'</div>':'';
  var liste=['challenge','funded','live'].filter(function(p){return par[p]}).map(function(p){
    var tous=par[p].every(pris);
    return '<div class="eq-rep-ph"><div class="eq-rep-pt"><span class="eq-ph '+p+'">'+({challenge:'Challenges',funded:'Financés',live:'Live'}[p])+'</span>'
      +(par[p].length>1?'<button type="button" class="eq-lien" onclick="eqPhaseTout(\''+p+'\')">'+(tous?'Aucun':'Tous')+'</button>':'')+'</div>'
      +'<div class="eq-chips">'+par[p].map(chip).join('')+'</div></div>'}).join('');
  var bascule=long?'<button type="button" class="eq-rep-plus'+(ouvert?' on':'')+'" aria-expanded="'+ouvert+'" onclick="eqRepBascule()">'+eqIco(ouvert?'moins':'plus')
    +(ouvert?'Replier la liste':vises.length?'Changer de comptes':'Choisir parmi tes '+act.length+' comptes actifs')+'</button>':'';
  return '<div class="eq-rep'+(long?' long':'')+(ouvert?' ouvert':'')+'">'+tete
    +(ouvert?groupes+liste:(vises.length?'<div class="eq-chips">'+vises.map(chip).join('')+'</div>':'')+groupes)
    +bascule+'</div>';
}
function eqRepBascule(){EQ.repOuvert=!EQ.repOuvert;eqRendre()}
function eqSrcHTML(){
  var S=EQ.src,k=EQ.k,auj=k===eqAuj();
  var pil=function(st,nom,ok,tip){
    var c=st==='ok'?'ok':st==='err'?'err':st==='off'?'off':st==='vide'?'off':'att';
    return '<span class="eq-src '+c+'" data-tip="'+eqE(tip)+'"><i></i>'+nom+'<small>'+(c==='ok'?ok:c==='err'?'indisponible':st==='vide'?'aucun trade lu':c==='off'?'aujourd’hui seulement':'…')+'</small></span>'};
  var T=eqTradesDe(null).length;
  return '<div class="eq-srcs">'
    +pil(S.agenda.e==='ok'?'ok':S.agenda.e==='err'?'err':'att','Agenda macro',S.agenda.t?'Forex Factory · '+eqHM(S.agenda.t):'',S.agenda.e==='err'?'Forex Factory ne répond pas : repli sur le calendrier macro de Minotor (CPI, PPI, NFP, FOMC).':'Les annonces américaines de la semaine (Forex Factory).')
    +pil(!auj?'off':S.cotes.e==='ok'?'ok':S.cotes.e==='err'?'err':'att','Volatilité',S.cotes.t?'VIX · VXN · '+eqHM(S.cotes.t):'','VIX et VXN, cours différés. Sans eux, la volatilité se règle à la main.')
    +pil(!auj?'off':S.niveaux.e==='ok'?'ok':S.niveaux.e==='err'?'err':'att','Niveaux',S.niveaux.t?'NQ · '+eqHM(S.niveaux.t):'','Veille, nuit et dernier cours du NQ (environ 10 min de retard).')
    +pil(T?'ok':'vide','Tes carnets',eqPlur(T,'trade')+' lus','Tes trades importés (CSV Tradovate) : meilleure heure et clip habituel.')
    +pil('ok','Ta discipline','horaires · taille','Tes horaires et ta taille maximale, réglés dans la Discipline.')
  +'</div>';
}
function eqParamsHTML(){
  return '<section class="eq-params"><header class="eq-sec-h"><div><h2>Les douze paramètres</h2><p>Un clic sur un niveau le règle. '+eqIco('auto')+' = rempli pour toi : un clic le remplace, ↺ le rend à sa source.</p></div>'+eqSrcHTML()+'</header>'
    +'<div class="eq-grille">'+RISK_PARAMS.map(eqTuileHTML).join('')+'</div></section>';
}
function eqTuileHTML(p,i){
  var e=eqEtat(p.id),M=EQ_META[p.id]||{},A=e.auto,cls='eq-t'+(e.niv==null?' vide':' n'+e.niv)+(e.estAuto?' est-auto':'')+(e.man?' man':'');
  var num=!!(p.unit&&M.pas);
  var badge=e.estAuto?'<em class="eq-badge auto" data-tip="'+eqE((A&&A.tip)||'Rempli depuis sa source')+'">'+eqIco('auto')+eqE(e.src||M.src||'Auto')+'</em>'
    :e.man&&A&&(A.niv!=null||A.val!=null)?'<button type="button" class="eq-badge main" data-id="'+p.id+'" onclick="eqRetour(this.dataset.id)" data-tip="Revenir à la valeur automatique ('+eqE(A.niv!=null?p.opts[A.niv]:eqValTxt(p,A.val))+')">'+eqIco('retablir')+'Ta saisie</button>'
    :e.ancien&&e.niv!=null?'<em class="eq-badge" data-tip="Écrit avant la refonte : le niveau est relu dans ton texte">Relu</em>':'';
  var val='';
  if(num){
    var v=e.val!=null&&e.val!==''?e.val:'';
    val='<div class="eq-val"><button type="button" onclick="eqPasVal(\''+p.id+'\',-1)" aria-label="Moins">'+eqIco('moins')+'</button>'
      +'<input type="number" inputmode="decimal" data-f="v-'+p.id+'" value="'+eqE(v)+'" placeholder="—" onchange="eqVal(\''+p.id+'\',this.value)" aria-label="'+eqE(p.name)+' en '+eqE(p.unit)+'"/>'
      +'<button type="button" onclick="eqPasVal(\''+p.id+'\',1)" aria-label="Plus">'+eqIco('plus')+'</button><span>'+eqE(p.unit)+'</span></div>';
  }else if(e.val!=null&&e.val!==''){
    val='<div class="eq-val-t">'+eqE(eqValTxt(p,e.val))+'</div>';
  }
  var det=A&&A.det?'<div class="eq-det">'+A.det+'</div>':'';
  return '<article class="'+cls+'" id="eq-t-'+p.id+'" style="--i:'+i+'">'
    +'<header><span class="eq-t-i">'+eqIco(M.i||'cible')+'</span><div class="eq-t-n"><span class="eq-t-s"><small>'+String(i+1).padStart(2,'0')+'</small>'+badge+'</span><b>'+eqE(p.name)+'</b></div></header>'
    +'<p class="eq-t-h">'+eqE(p.hint)+'</p>'
    +'<div class="eq-niv" role="radiogroup" aria-label="'+eqE(p.name)+'">'+p.opts.map(function(o,j){
      var on=e.niv===j;
      return '<button type="button" role="radio" aria-checked="'+on+'" class="eq-n n'+j+(on?' on':'')+'" data-f="n-'+p.id+'-'+j+'" onclick="eqNiv(\''+p.id+'\','+j+')"><i></i><span>'+eqE(o)+'</span></button>'}).join('')+'</div>'
    +val+det
    +'<input class="eq-note" data-f="note-'+p.id+'" maxlength="240" value="'+eqE(e.note||'')+'" placeholder="Une note…" oninput="eqNote(\''+p.id+'\',this.value)" aria-label="Note sur '+eqE(p.name)+'"/>'
  +'</article>';
}

/* ══════════ L'historique : les équations passées, leur feu, et ce que ces jours-là ont donné ══════════ */
function eqHisto(){
  var d=eqData(),R=d.rituals,auj=eqAuj(),L=[];
  Object.keys(R).sort().forEach(function(k){
    var f=R[k]; if(!f||!Object.keys(f.eq||{}).length)return;
    var sc=eqScoreFiche(f),J=eqJournees((f.accs||[]).length?f.accs:null),pnl=J[k];
    L.push({k:k,sc:sc,pnl:pnl==null?null:pnl,posee:!!f.posee});
  });
  return L;
}
function eqHistHTML(){
  var L=eqHisto(),auj=eqAuj(),par={};L.forEach(function(x){par[x.k]=x});
  var d0=new Date(auj+'T12:00:00Z'),lundi=eqDecale(auj,-((d0.getUTCDay()+6)%7)-28),cases='';
  for(var i=0;i<35;i++){
    var iso=eqDecale(lundi,i),x=par[iso],cls='eq-j',tip=eqDate(iso,{weekday:'long',day:'numeric',month:'long'});
    if(iso>auj)cls+=' futur';
    if(x){cls+=x.sc.feu?' '+x.sc.feu:' part';tip+=' · '+(x.sc.feu?EQ_FEUX[x.sc.feu].nom+' '+x.sc.s+'/24':x.sc.nb+'/12 réglés')+(x.pnl!=null?' · '+eqUsd(x.pnl):'')}
    else cls+=' vide';
    if(iso===EQ.k)cls+=' sel';
    if(iso===auj)cls+=' auj';
    cases+='<button type="button" class="'+cls+'" data-tip="'+eqE(tip)+'" onclick="eqAller(\''+iso+'\')"><span>'+Number(iso.slice(8))+'</span>'+(x&&x.pnl!=null?'<i class="'+(x.pnl>0?'pos':'neg')+'"></i>':'')+'</button>';
  }
  var lim=eqDecale(auj,-29),L30=L.filter(function(x){return x.k>=lim&&x.k<=auj});
  // Le jour même n'est pas fini : seules les journées passées entrent dans le lien feu ↔ P&L.
  var feux=['vert','prudence','stop'].map(function(c){
    var T=L.filter(function(x){return x.sc.feu===c&&x.k<auj}),J=T.filter(function(x){return x.pnl!=null}),s=J.reduce(function(a,x){return a+x.pnl},0),g=J.filter(function(x){return x.pnl>0}).length;
    return {c:c,n:T.length,j:J.length,m:J.length?s/J.length:null,g:J.length?Math.round(g/J.length*100):null,sans:T.length-J.length};
  });
  var mxm=Math.max.apply(null,feux.map(function(o){return o.m==null?0:Math.abs(o.m)}).concat([1]));
  var phrase='';
  var fv=feux[0],fp=feux[1],fs=feux[2];
  if(fv.j&&(fp.j||fs.j)){
    var autre=fp.j?fp:fs;
    phrase='Les jours au feu vert, tu fais en moyenne <b class="'+(fv.m>0?'pos':'neg')+'">'+eqUsd(fv.m)+'</b> ; les jours '+(autre.c==='prudence'?'en prudence':'au stop')+', <b class="'+(autre.m>0?'pos':'neg')+'">'+eqUsd(autre.m)+'</b>.';
  }else if(fv.j)phrase='Les jours au feu vert, tu fais en moyenne <b class="'+(fv.m>0?'pos':'neg')+'">'+eqUsd(fv.m)+'</b> ('+eqPlur(fv.j,'journée')+').';
  else phrase='Pose ton équation avant chaque séance : jour après jour, tu verras ici ce que chaque feu t’a rapporté.';
  var rouges={};L30.forEach(function(x){x.sc.ids.forEach(function(id){rouges[id]=(rouges[id]||0)+1})});
  var top=Object.keys(rouges).sort(function(a,b){return rouges[b]-rouges[a]}).slice(0,5),mxr=top.length?rouges[top[0]]:1;
  var moy=L30.filter(function(x){return x.sc.feu}),sm=moy.length?moy.reduce(function(a,x){return a+x.sc.s},0)/moy.length:null;
  return '<section class="eq-hist"><header class="eq-sec-h"><div><h2>Tes équations</h2><p>Lu sur tes journées, jamais prédit.</p></div></header>'
    +'<div class="eq-hist-g">'
    +'<div class="eq-bloc"><header><b>'+eqIco('calendrier')+'Tes cinq dernières semaines</b><span class="eq-leg"><i class="stop"></i>Stop<i class="prudence"></i>Prudence<i class="vert"></i>Vert</span></header>'
      +'<div class="eq-cal">'+['L','M','M','J','V','S','D'].map(function(j){return '<em>'+j+'</em>'}).join('')+cases+'</div>'
      +'<p class="eq-bloc-p">'+(L30.length?eqPlur(L30.length,'équation')+' sur 30 jours'+(sm!=null?' · score moyen <b>'+eqNum(sm,1)+' / 24</b>':''):'Aucune équation ces 30 derniers jours.')+' · un point = P&L du jour.</p></div>'
    +'<div class="eq-bloc"><header><b>'+eqIco('histo')+'Ton feu et ton résultat</b></header>'
      +'<p class="eq-hist-ph">'+phrase+'</p>'
      +'<div class="eq-fr">'+feux.map(function(o){
        return '<div class="eq-fr-l '+o.c+'"><span class="eq-fr-n"><i></i>'+EQ_FEUX[o.c].nom+'</span>'
          +'<span class="eq-fr-b"><i class="'+(o.m>0?'pos':o.m<0?'neg':'')+'" style="width:'+(o.m==null?0:Math.max(3,Math.abs(o.m)/mxm*100)).toFixed(1)+'%"></i></span>'
          +'<b class="'+(o.m>0?'pos':o.m<0?'neg':'')+'">'+(o.m==null?'—':eqUsd(o.m))+'</b>'
          +'<small>'+(o.n?eqPlur(o.j,'journée tradée','journées tradées')+(o.g!=null?' · '+o.g+' % gagnantes':'')+(o.sans?' · '+o.sans+' sans trader':''):'aucun jour')+'</small></div>'}).join('')+'</div></div>'
    +'<div class="eq-bloc"><header><b>'+eqIco('cible')+'Le plus souvent au rouge</b><span>30 derniers jours</span></header>'
      +(top.length?'<ul class="eq-rr">'+top.map(function(id){var p=eqP(id);return '<li><span>'+eqE(p.name)+'</span><em>'+eqPlur(rouges[id],'fois','fois')+'</em><i><b style="width:'+(rouges[id]/mxr*100).toFixed(1)+'%"></b></i></li>'}).join('')+'</ul>'
        :'<p class="eq-bloc-p">Rien au rouge ces 30 derniers jours'+(L30.length?' : belles conditions.':'.')+'</p>')
    +'</div>'
    +'</div></section>';
}

/* ══════════ Le pas à pas : un paramètre en grand, au clavier ══════════ */
function eqPasHTML(){
  var i=EQ.pas,N=RISK_PARAMS.length,fin=i>=N;
  var dots='<div class="eq-pas-dots">'+RISK_PARAMS.concat([{id:'avis'}]).map(function(p,j){
    var e=p.id==='avis'?null:eqEtat(p.id);
    return '<button type="button" class="'+(j===i?'now ':'')+(e&&e.niv!=null?'n'+e.niv:j===N&&EQ.f.eq.avis?'fait':'')+'" onclick="eqPasAller('+j+')" aria-label="'+(p.id==='avis'?'Avis global':eqE(p.name))+'"></button>'}).join('')+'</div>';
  var corps;
  if(fin){
    var S=eqScore(),F=S.feu?EQ_FEUX[S.feu]:null,avP=eqAvisPropose(),av=eqAvisAuto(EQ.f)?(avP||EQ.f.eq.avis||''):(EQ.f.eq.avis||'');
    corps='<div class="eq-pas-fin '+(S.feu||'')+'"><div class="eq-pas-feu"><i></i><b>'+(F?F.nom:S.nb+' / 12 réglés')+'</b><span>'+(F?S.s+' / 24 · '+F.taille:'Le feu s’allume quand les douze sont réglés.')+'</span></div>'
      +'<div class="eq-pas-nom">Avis global</div><p class="eq-pas-h">La synthèse des douze : ce que tu retiens, et ce que tu fais aujourd’hui.</p>'
      +'<textarea class="eq-pas-ta" data-f="pn-avis" rows="4" oninput="eqAvis(this.value)" placeholder="Ta synthèse…">'+eqE(av)+'</textarea>'
      +'<button type="button" class="eq-go" onclick="eqPoser();eqMode(\'tab\')">'+eqIco('ok')+'Poser l’équation</button></div>';
  }else{
    var p=RISK_PARAMS[i],e=eqEtat(p.id),M=EQ_META[p.id]||{},A=e.auto,num=!!(p.unit&&M.pas);
    corps='<div class="eq-pas-num">'+String(i+1).padStart(2,'0')+'<small>/ 12</small></div>'
      +'<div class="eq-pas-nom">'+eqE(p.name)+'</div><p class="eq-pas-h">'+eqE(p.hint)+'</p>'
      +(e.estAuto?'<p class="eq-pas-auto">'+eqIco('auto')+'Rempli pour toi · '+eqE(e.src||'')+'</p>':'')
      +'<div class="eq-pas-niv" role="radiogroup" aria-label="'+eqE(p.name)+'">'+p.opts.map(function(o,j){var on=e.niv===j;
        return '<button type="button" role="radio" aria-checked="'+on+'" class="eq-n n'+j+(on?' on':'')+'" data-f="pn-'+p.id+'-'+j+'" onclick="eqNiv(\''+p.id+'\','+j+')"><kbd>'+(j+1)+'</kbd><i></i><span>'+eqE(o)+'</span></button>'}).join('')+'</div>'
      +(num?'<div class="eq-val grand"><button type="button" onclick="eqPasVal(\''+p.id+'\',-1)" aria-label="Moins">'+eqIco('moins')+'</button>'
        +'<input type="number" inputmode="decimal" data-f="pn-v-'+p.id+'" value="'+eqE(e.val!=null?e.val:'')+'" placeholder="—" onchange="eqVal(\''+p.id+'\',this.value)" aria-label="'+eqE(p.name)+' en '+eqE(p.unit)+'"/>'
        +'<button type="button" onclick="eqPasVal(\''+p.id+'\',1)" aria-label="Plus">'+eqIco('plus')+'</button><span>'+eqE(p.unit)+'</span></div>'
        :e.val!=null&&e.val!==''?'<div class="eq-val-t grand">'+eqE(eqValTxt(p,e.val))+'</div>':'')
      +(A&&A.det?'<div class="eq-det">'+A.det+'</div>':'')
      +'<input class="eq-note grand" data-f="pn-note-'+p.id+'" maxlength="240" value="'+eqE(e.note||'')+'" placeholder="Ce que tu observes… (facultatif)" oninput="eqNote(\''+p.id+'\',this.value)" aria-label="Note"/>';
  }
  return '<div class="eq-pas" role="dialog" aria-label="Pas à pas"><div class="eq-pas-c" tabindex="-1">'+dots+corps
    +'<footer class="eq-pas-p"><button type="button" class="eq-pil" onclick="eqPasAller('+(i-1)+')"'+(i<=0?' disabled':'')+'>'+eqIco('retourG')+'Précédent</button>'
      +'<span class="eq-pas-k"><span><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd>niveau</span><span><kbd>←</kbd><kbd>→</kbd>naviguer</span><span><kbd>Échap</kbd>tableau</span></span>'
      +(fin?'<button type="button" class="eq-pil" onclick="eqMode(\'tab\')">'+eqIco('grille')+'Tableau</button>'
        :'<button type="button" class="eq-pil or" onclick="eqPasAller('+(i+1)+')">'+(i===N-1?'Avis global':'Suivant')+eqIco('fleche')+'</button>')+'</footer>'
  +'</div></div>';
}
function eqMode(m){EQ.mode=m==='pas'?'pas':'tab';if(EQ.mode==='pas'){var j=RISK_PARAMS.findIndex(function(p){return eqEtat(p.id).niv==null});EQ.pas=j<0?RISK_PARAMS.length:j}eqRendre()}
function eqPasAller(i){EQ.pas=Math.max(0,Math.min(RISK_PARAMS.length,i));eqRendre()}

/* ══════════ Les gestes ══════════ */
function eqToucher(){EQ.sale=true;eqEcrire();EQ.sale=false}
function eqNiv(id,j){
  var f=EQ.f,e=eqEtat(id),n=f.n[id]||(f.n[id]={});
  if(e.niv===j&&!e.estAuto){n.niv=null;n.man=true}   // un second clic le retire
  else{n.niv=j;n.man=true;n.nivMan=true;if(n.val==null&&e.val!=null)n.val=e.val}
  delete n.auto;
  eqToucher();
  if(EQ.mode==='pas'&&n.niv!=null&&!eqCalme()){eqRendre();setTimeout(function(){if(EQ.mode==='pas'&&EQ.pas<RISK_PARAMS.length&&RISK_PARAMS[EQ.pas].id===id)eqPasAller(EQ.pas+1)},260)}
  else eqRendre();
}
function eqValSet(id,v){
  var p=eqP(id),f=EQ.f,e=eqEtat(id),n=f.n[id]||(f.n[id]={});
  if(n.niv==null&&!n.man&&e.niv!=null)n.niv=e.niv;
  n.val=v;n.man=true;delete n.auto;
  if(id==='clipsize'&&!n.nivMan){var r=eqClipBase(),nv=eqClipNiv(v,r);if(nv!=null)n.niv=nv}
  eqToucher();eqRendre();
}
function eqVal(id,v){
  var s=String(v||'').replace(',','.').trim(),x=s===''?null:parseFloat(s);
  if(x!=null&&!isFinite(x))return;
  if(x!=null)x=Math.max(0,Math.round(x*10)/10);
  eqValSet(id,x);
}
function eqPasVal(id,dir){
  var e=eqEtat(id),M=EQ_META[id]||{},pas=M.pas||1,v=typeof e.val==='number'?e.val:0;
  var x=Math.max(id==='clipsize'?1:0,Math.round((v+dir*pas)/pas)*pas);
  if(id==='clipsize'&&!(v>0)&&dir>0)x=1;
  eqValSet(id,x);
}
function eqNote(id,v){
  var n=EQ.f.n[id]||(EQ.f.n[id]={}),e=eqEtat(id);
  if(n.niv==null&&!n.man&&e.niv!=null&&!e.estAuto){n.niv=e.niv;n.val=e.val}
  n.note=String(v||'').slice(0,240);
  EQ.sale=true;clearTimeout(EQ.tNote);EQ.tNote=setTimeout(function(){if(EQ.ouvert){eqEcrire();EQ.sale=false;eqMajAvis()}},350);
}
// Rendre un paramètre à sa source.
function eqRetour(id){var n=EQ.f.n[id];if(n){if(n.note)EQ.f.n[id]={note:n.note};else delete EQ.f.n[id]}eqToucher();eqRendre()}
function eqAvis(v){
  var f=EQ.f;f.avisAuto=false;f.eq.avis=String(v||'').slice(0,1200);if(!f.eq.avis.trim())delete f.eq.avis;
  EQ.sale=true;clearTimeout(EQ.tNote);EQ.tNote=setTimeout(function(){if(EQ.ouvert){eqEcrire();EQ.sale=false}},350);
}
function eqAvisReprendre(){EQ.f.avisAuto=true;eqToucher();eqRendre()}
// L'avis proposé suit le feu sans redessiner la page (le focus reste dans la note).
function eqMajAvis(){var t=document.getElementById('eq-avis');if(t&&eqAvisAuto(EQ.f)&&document.activeElement!==t){var a=eqAvisPropose();if(a)t.value=a}}
function eqCompte(n){var f=EQ.f,i=f.accs.indexOf(n);if(i>=0)f.accs.splice(i,1);else f.accs.push(n);eqCalculerAutos();eqToucher();eqRendre()}
function eqGroupe(id){
  var d=getUserData()||{},act=eqActifs(),l=(typeof lkListe==='function'?lkListe(d):(d.liens||[])).find(function(x){return x.id===id});if(!l)return;
  var m=(l.comptes||[]).filter(function(n){return act.indexOf(n)>=0}),f=EQ.f;
  if(m.every(function(n){return f.accs.indexOf(n)>=0}))f.accs=f.accs.filter(function(n){return m.indexOf(n)<0});
  else m.forEach(function(n){if(f.accs.indexOf(n)<0)f.accs.push(n)});
  eqCalculerAutos();eqToucher();eqRendre();
}
function eqPhaseTout(ph){
  var A=(getUserData()||{}).accounts||{},f=EQ.f,m=eqActifs().filter(function(n){return eqPhase(A[n])===ph});
  if(m.every(function(n){return f.accs.indexOf(n)>=0}))f.accs=f.accs.filter(function(n){return m.indexOf(n)<0});
  else m.forEach(function(n){if(f.accs.indexOf(n)<0)f.accs.push(n)});
  eqCalculerAutos();eqToucher();eqRendre();
}
function eqVers(id){
  if(EQ.mode==='pas'){eqPasAller(RISK_PARAMS.findIndex(function(p){return p.id===id}));return}
  var t=document.getElementById('eq-t-'+id);if(!t)return;
  t.scrollIntoView({block:'center',behavior:eqCalme()?'auto':'smooth'});
  t.classList.remove('vise');void t.offsetWidth;t.classList.add('vise');
  var b=t.querySelector('.eq-n.on')||t.querySelector('.eq-n');if(b)try{b.focus({preventScroll:true})}catch(_){}
}
/* Poser l'équation : tout est écrit, reporté sur les comptes visés, et la règle « Équation du risque
   remplie » de la Discipline est cochée pour ce jour. */
function eqPoser(){
  var f=EQ.f,k=EQ.k;
  f.posee=Date.now();
  eqEcrire();
  var n=(f.accs||[]).length,c=eqCocherDiscipline(k,f.accs||[]);
  f.poseeDsc=c>0;
  saveUserData(eqData());
  var S=eqScore();
  eqRendre();
  eqToast((S.feu?EQ_FEUX[S.feu].nom+' · ':'')+'Équation posée'+(n?' · reportée sur '+eqPlur(n,'compte'):'')+(c?' · Discipline cochée':''));
}
function eqToast(t){
  var e=document.getElementById('eq-toast');if(!e)return;
  e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');
  clearTimeout(EQ.tToast);EQ.tToast=setTimeout(function(){e.classList.remove('on')},2600);
}

/* ══════════ Le clavier ══════════
   Échap : le pas à pas revient au tableau, le tableau se ferme. Pas à pas : 1 2 3 règlent le
   niveau, ← → (ou Entrée) naviguent. Les raccourcis de l'app (lettres, ⌘K) attendent derrière. */
document.addEventListener('keydown',function(e){
  if(!EQ.ouvert)return;
  if(document.querySelector('.jda-ov,.jd-cf-pop.on,.jd-cal,.cpf-dlg.active'))return;
  var t=e.target,ecrit=t&&(t.tagName==='TEXTAREA'||(t.tagName==='INPUT'&&t.type!=='button'));
  var garde=function(){e.preventDefault();e.stopImmediatePropagation()};
  if(e.key==='Escape'){garde();if(EQ.mode==='pas')eqMode('tab');else eqFermer();return}
  if((e.metaKey||e.ctrlKey)&&(e.key==='k'||e.key==='K')){garde();return}
  if(EQ.mode==='pas'){
    var i=EQ.pas;
    if(ecrit){
      if(e.key==='Enter'&&!e.shiftKey&&t.tagName==='INPUT'){garde();if(t.type==='number')eqVal(RISK_PARAMS[i].id,t.value);eqPasAller(i+1)}
      return;
    }
    if(/^[123]$/.test(e.key)&&i<RISK_PARAMS.length&&!e.metaKey&&!e.ctrlKey&&!e.altKey){garde();eqNiv(RISK_PARAMS[i].id,+e.key-1);return}
    if(e.key==='ArrowRight'||(e.key==='Enter'&&!e.shiftKey&&!(t.closest&&t.closest('button')))){garde();if(i>=RISK_PARAMS.length&&e.key==='Enter'){eqPoser();eqMode('tab')}else eqPasAller(i+1);return}
    if(e.key==='ArrowLeft'){garde();eqPasAller(i-1);return}
  }
  if(!ecrit&&e.key.length===1&&e.key!==' '&&!e.metaKey&&!e.ctrlKey&&!e.altKey)e.stopImmediatePropagation();
},true);
