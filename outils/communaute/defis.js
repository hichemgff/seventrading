/* ══════════════════════════════════════════════════════════════════════════
   COMMUNAUTÉ · LES DÉFIS ENTRE AMIS — outils/communaute/defis.js (préfixe df, état DF ; styles : defis.css)
   Demande de l'utilisateur, 1er novembre 2026 : « Des défis entre amis : « 5 jours sans dépasser 3 trades », « Respecter sa
   règle d'arrêt toute la semaine ». »

   · Un catalogue de défis mesurés tout seuls dans les données du trader (DF_CAT) : comptes réels seulement (jamais un compte
     démo), la checklist du scalping (le mode Swing ne compte pas), jamais un montant. Un défi dure une semaine, du lundi au
     dimanche (heure de Paris) : cette semaine ou la suivante.
   · Lancer un défi à un ou plusieurs traders que l'on suit (huit au plus, des profils publics) ; ils l'acceptent ou le
     refusent ; chacun voit la progression de chacun ; à la fin, le résultat.
   · Les données : le défi vit dans le profil public de celui qui le lance (public/{uid}.lg.df) ; chaque participant publie sa
     réponse et sa progression dans le sien (public/{uid}.lg.dr) — personne n'écrit jamais chez un autre. Une invitation se
     découvre en relisant les profils publics que la Communauté lit déjà (et la cloche, toutes les 5 minutes).
   · La cloche : « Défi entre amis » quand on est invité, « Défi terminé » à la fin (t:'defi', quoi:'invite' | 'fin').
   ══════════════════════════════════════════════════════════════════════════ */
var DF={f:null};
var DF_CAT=[
  {k:'trades3',t:'5 jours sans dépasser 3 trades',d:'Cinq jours tradés, jamais plus de 3 trades sur un compte. Un jour à 4 trades, et le défi est perdu.',q:5,strict:true,ic:'trois'},
  {k:'arret',t:'Respecter sa règle d’arrêt toute la semaine',d:'Chaque jour tradé, ta règle d’arrêt de la Discipline (perte max du jour, stop journalier, arrêt après…) tenue. Deux jours tradés au moins.',q:2,strict:true,fin:true,ic:'stop'},
  {k:'bilan5',t:'Bilan du soir rempli 5 soirs',d:'Ta checklist de la Discipline faite cinq soirs de séance.',q:5,ic:'lune'},
  {k:'dll',t:'Perte max du jour jamais touchée',d:'Sur chaque jour tradé, aucun compte ne touche sa perte max du jour. Trois jours tradés au moins.',q:3,strict:true,fin:true,ic:'bouclier'},
  {k:'parfait3',t:'3 journées parfaites',d:'Toutes tes règles tenues, trois jours de séance.',q:3,ic:'etoile'},
  {k:'eq5',t:'Équation du risque posée 5 jours',d:'Ton équation du risque posée cinq jours de la semaine.',q:5,ic:'equation'}];
var DF_IC={
  trois:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 9.5h8M8 12h8M8 14.5h8"/>',
  stop:'<path d="M8.6 3.8h6.8l4.8 4.8v6.8l-4.8 4.8H8.6l-4.8-4.8V8.6z"/><path d="M8.5 12h7"/>',
  lune:'<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>',
  bouclier:'<path d="M12 3.5l7 3v5.2c0 4.3-2.9 7.4-7 8.8-4.1-1.4-7-4.5-7-8.8V6.5z"/>',
  etoile:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  equation:'<path d="M5 9h6M8 6v6M13.5 7.5h5.5M13.5 16h5.5M13.5 19h5.5M5.5 15.5l5 5M10.5 15.5l-5 5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', croix:'<path d="M7.5 7.5l9 9M16.5 7.5l-9 9"/>',
  ok:'<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.3l2.6 2.6 5-5.4"/>', ko:'<circle cx="12" cy="12" r="8.5"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  att:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  defi:'<path d="M5 19l6.2-6.2M19 19l-6.2-6.2M5 5l4 1 8 8 1 4-4-1-8-8zM19 5l-4 1-2.6 2.6M5 19l1.5-1.5"/>'};
function dfI(k,c){return '<svg class="df-i'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(DF_IC[k]||'')+'</svg>'}
var DF_ID_RE=/^[A-Za-z0-9_-]{4,48}$/, DF_ISO_RE=/^\d{4}-\d{2}-\d{2}$/, DF_MAX_ACTIFS=5, DF_MAX_INV=8;
// La règle d'arrêt : ce que son libellé dit (perte max, stop du jour, arrêt après…), sans accents ni casse.
var DF_ARRET=/arret|stop (du |de la )?(jour|journee|seance)|stop journalier|perte max|daily ?loss|max loss|limite (de perte )?journaliere|je coupe|coupe apres|pertes? d.affilee/;
function dfNorm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[’`]/g,"'").replace(/\s+/g,' ').trim()}
function dfCat(k){for(var i=0;i<DF_CAT.length;i++)if(DF_CAT[i].k===k)return DF_CAT[i];return null}

/* ═══ CE QUE MINOTOR MESURE, JOUR PAR JOUR ═══ */
function dfJour(iso){
  var cle='df:'+iso;lgJour(iso);   // le mémo des jours (LG.jm) est remis à zéro par lgJour
  if(LG.jm[cle])return LG.jm[cle];
  var J=lgJour(iso), o={iso:iso,tr:false,mx:null,bilan:false,parfait:false,eq:false,dll:null,arret:null};
  if(J.e==='futur')return LG.jm[cle]=o;
  var C=J.C||null;
  if(J.e==='sans'||J.e==='regles')C=lgCtx(iso);
  o.tr=!!(C&&C.jour);
  if(o.tr){
    var ks=Object.keys(C.T);if(ks.length)o.mx=Math.max.apply(null,ks.map(function(k){return C.pos(k).length}));
    var dl=[], vus={};
    ks.concat(Object.keys(C.S)).forEach(function(k){if(vus[k])return;vus[k]=1;var a=C.A[k];if(!a||!(Number(a.dailyLoss)>0)||typeof dsvCompte!=='function')return;
      var r=null;try{r=dsvCompte(C,k,{t:'dll'})}catch(e){r=null}if(r&&(r.e==='ok'||r.e==='ko'))dl.push(r.e)});
    o.dll=dl.indexOf('ko')>=0?'ko':dl.length?'ok':null;
  }
  o.bilan=(J.e==='ok'||J.e==='soir')&&!!J.b;
  o.parfait=J.e==='ok'&&J.pct===100;
  var d=getUserData()||{}, rt=(d.rituals||{})[iso], A=d.accounts||{};
  if(rt&&Number(rt.posee)>0){var ac=Array.isArray(rt.accs)?rt.accs:[];o.eq=!ac.length||ac.some(function(k){return lgReel(A[k])})}
  if(J.e==='ok'){var st=J.det.filter(function(x){return DF_ARRET.test(dfNorm(x.l))});if(st.length)o.arret=st.every(function(x){return x.ok})?'ok':'ko'}
  return LG.jm[cle]=o;
}
function dfSansRegleArret(){return !lgRegles().some(function(r){return DF_ARRET.test(dfNorm(r.label))})}
/* La progression d'un défi : {n, q, st:'avenir'|'cours'|'ok'|'ko', ko (le jour perdu), kv}. Un défi à compter se gagne dès
   l'objectif atteint ; un défi sans écart (strict) se perd au premier écart ; celui « toute la semaine » se juge à la fin. */
function dfMesure(k,deb,fin){
  var c=dfCat(k);if(!c)return null;
  var auj=todayISO(), n=0, ko=null, a=fin<auj?fin:auj;
  for(var iso=deb,g=0;iso<=a&&g<15;iso=lgDec(iso,1),g++){
    if(!c.fin&&n>=c.q)break;
    var o=dfJour(iso);
    if(k==='trades3'){if(o.tr&&o.mx!=null){if(o.mx>3){if(!ko)ko={iso:iso,v:o.mx}}else n++}}
    else if(k==='arret'){if(o.arret==='ko'){if(!ko)ko={iso:iso}}else if(o.arret==='ok')n++}
    else if(k==='dll'){if(o.dll==='ko'){if(!ko)ko={iso:iso}}else if(o.dll==='ok')n++}
    else if(k==='bilan5'){if(o.bilan)n++}
    else if(k==='parfait3'){if(o.parfait)n++}
    else if(k==='eq5'){if(o.eq)n++}
  }
  var fini=auj>fin, st='cours';
  if(deb>auj)st='avenir';
  else if(ko&&c.strict)st='ko';
  else if(c.fin)st=fini?(n>=c.q?'ok':'ko'):'cours';
  else if(n>=c.q)st='ok';
  else if(fini)st='ko';
  return {n:Math.min(n,c.fin?7:c.q),q:c.q,st:st,ko:ko?ko.iso:'',kv:ko&&ko.v||0};
}
function dfMesureTxt(k,m){
  if(!m)return '';var c=dfCat(k);
  if(m.st==='avenir')return 'Commence lundi';
  if(m.st==='ko'&&m.ko)return k==='trades3'?'Dépassé '+lgJourTxt(m.ko)+(m.kv?' : '+m.kv+' trades':''):'Écart '+lgJourTxt(m.ko);
  if(k==='arret'&&!m.n&&dfSansRegleArret())return 'Pose ta règle d’arrêt dans la Discipline';
  if(c&&c.fin)return lgPl(m.n,'jour tenu','jours tenus')+(m.st==='cours'?' · aucun écart':'')+(m.n<c.q&&m.st!=='ok'?' · '+c.q+' au moins':'');
  return m.n+' sur '+m.q;
}

/* ═══ LES DÉFIS : les miens et ceux où je suis invité ═══ */
function dfLire(id,f,de,ps){
  if(!DF_ID_RE.test(id)||!f||typeof f!=='object'||!dfCat(f.k))return null;
  if(!DF_ISO_RE.test(f.deb)||!DF_ISO_RE.test(f.fin)||f.fin<f.deb||lgDec(f.deb,13)<f.fin)return null;
  var a=(Array.isArray(f.a)?f.a:[]).filter(function(u){return typeof u==='string'&&u&&u.length<=128}).slice(0,DF_MAX_INV);
  return {id:id,k:f.k,de:de,ps:String(ps||f.ps||'Trader').slice(0,40),a:a,deb:f.deb,fin:f.fin,cree:Number(f.cree)||0};
}
function dfTous(){
  var L=lgEtat();if(!L)return [];
  var moi=lgMoi(), out={}, Sp=typeof socProfil==='function'?socProfil():{};
  Object.keys(L.df).forEach(function(id){var f=dfLire(id,L.df[id],moi,Sp.pseudo);if(f)out[id]=f});
  (lgPubs()||[]).forEach(function(u){
    if(!u||u.uid===moi||u.prive)return;var D=u.lg&&u.lg.df;if(!D||typeof D!=='object')return;
    Object.keys(D).forEach(function(id){if(out[id])return;var f=dfLire(id,D[id],u.uid,u.pseudo);if(f&&f.a.indexOf(moi)>=0)out[id]=f});
  });
  // Un défi accepté dont le profil de son auteur n'est plus lu (devenu privé, effacé) : ma copie le garde.
  Object.keys(L.dr).forEach(function(id){if(out[id])return;var r=L.dr[id];if(!r||r.e!=='ok'||!r.de||r.de===moi)return;
    var f=dfLire(id,{k:r.k,a:[moi],deb:r.deb,fin:r.fin,cree:r.ts},r.de,r.ps);if(f)out[id]=f});
  return Object.keys(out).map(function(k){return out[k]}).sort(function(a,b){return b.fin<a.fin?-1:b.fin>a.fin?1:(b.cree-a.cree)});
}
function dfMaReponse(D){var L=lgEtat();if(D.de===lgMoi())return 'ok';var r=L&&L.dr[D.id];return r&&(r.e==='ok'||r.e==='non')?r.e:''}
function dfFini(D){return todayISO()>D.fin}
function dfInvitations(){return dfTous().filter(function(D){return D.de!==lgMoi()&&!dfMaReponse(D)&&!dfFini(D)})}
// Chaque participant : l'auteur, puis les invités ; sa réponse et sa progression (la mienne d'ici, les autres d'après leur profil).
function dfParts(D){
  var moi=lgMoi(), pubs=lgPubs()||[], Sp=typeof socProfil==='function'?socProfil():{};
  var uids=[D.de].concat(D.a.filter(function(u){return u!==D.de}));
  return uids.map(function(u){
    var me=u===moi, pu=null;for(var i=0;i<pubs.length;i++)if(pubs[i]&&pubs[i].uid===u){pu=pubs[i];break}
    var ps=me?(Sp.pseudo||'Toi'):u===D.de?D.ps:(pu&&!pu.prive&&pu.pseudo)||(typeof sf!=='undefined'&&sf.noms&&sf.noms[u])||'Un trader';
    var rep='', prog=null;
    if(me){rep=dfMaReponse(D);if(rep==='ok')prog=dfMesure(D.k,D.deb,D.fin)}
    else if(pu&&pu.prive)rep='prive';
    else{
      var r=pu&&pu.lg&&pu.lg.dr&&typeof pu.lg.dr==='object'?pu.lg.dr[D.id]:null;
      rep=u===D.de?'ok':(r&&(r.e==='ok'||r.e==='non')?r.e:'');
      if(rep==='ok'&&r){var q=lgEntier(r.q,1,7), n=lgEntier(r.n,0,7);if(q!=null&&n!=null&&/^(avenir|cours|ok|ko)$/.test(r.st))prog={n:n,q:q,st:r.st}}
    }
    return {uid:u,ps:String(ps).slice(0,40),moi:me,auteur:u===D.de,rep:rep,prog:prog};
  });
}
/* Ma progression de chaque défi où je suis (l'auteur, ou invité qui a accepté) : gardée et publiée quand elle change. */
function dfMaj(){
  var L=lgEtat();if(!L||!lgPeut())return false;
  var moi=lgMoi(), lim=lgDec(todayISO(),-30), change=false;
  dfTous().forEach(function(D){
    if(dfMaReponse(D)!=='ok')return;
    var m=dfMesure(D.k,D.deb,D.fin);if(!m)return;
    var r=L.dr[D.id]||{}, neuf={e:'ok',de:D.de,ps:D.ps,k:D.k,deb:D.deb,fin:D.fin,n:m.n,q:m.q,st:m.st,ts:r.ts||Date.now()};
    if(r.n!==neuf.n||r.q!==neuf.q||r.st!==neuf.st||r.e!=='ok'||r.k!==neuf.k){L.dr[D.id]=neuf;change=true}
  });
  // Les défis finis depuis plus d'un mois s'en vont.
  Object.keys(L.df).forEach(function(id){var f=L.df[id];if(!f||!(f.fin>=lim)){delete L.df[id];change=true}});
  Object.keys(L.dr).forEach(function(id){var r=L.dr[id];if(!r||!(String(r.fin||'')>=lim)){delete L.dr[id];change=true}});
  if(change){lgSauver();lgPublierBientot()}
  return change;
}
// Ce que voient les autres : mes défis lancés et mes réponses (trois semaines après leur fin au plus).
function dfPublic(L){
  var lim=lgDec(todayISO(),-21), df={}, dr={};
  Object.keys(L.df).forEach(function(id){var f=L.df[id];if(f&&f.fin>=lim&&DF_ID_RE.test(id))df[id]={k:f.k,a:(f.a||[]).slice(0,DF_MAX_INV),deb:f.deb,fin:f.fin,cree:f.cree||0}});
  Object.keys(L.dr).forEach(function(id){var r=L.dr[id];if(r&&String(r.fin||'')>=lim&&DF_ID_RE.test(id))dr[id]=r.e==='ok'?{e:'ok',n:r.n|0,q:r.q|0,st:r.st||'cours'}:{e:'non'}});
  return {df:df,dr:dr};
}

/* ═══ LES GESTES ═══ */
function dfAnnoncer(t){var e=document.getElementById('lg-vif');if(e){e.textContent='';setTimeout(function(){e.textContent=t},30)}}
function dfRedessiner(focusSel){
  if(typeof currentView!=='undefined'&&currentView==='commu'&&typeof soc!=='undefined'&&soc.onglet==='classement'&&soc.clBoard==='disc'&&typeof renderCommu==='function'){
    renderCommu();
    if(focusSel)setTimeout(function(){var e=document.querySelector(focusSel);if(e)try{e.focus({preventScroll:true})}catch(_){}},30);
  }
}
function dfPublicOk(){var S=typeof socProfil==='function'?socProfil():{};return !!(S.pseudo&&!S.prive)}
function dfRepondre(id,oui){
  if(!lgPeut())return;
  if(oui&&!dfPublicOk()){if(typeof jdAlerte==='function')jdAlerte({titre:'Ton profil est privé',texte:'Passe ton profil en public pour relever un défi : tes amis doivent voir ta progression. Rien d’autre ne change.',type:'info'});return}
  var D=dfTous().find(function(x){return x.id===id});if(!D||dfFini(D))return;
  var L=lgEtat();L.dr[id]={e:oui?'ok':'non',de:D.de,ps:D.ps,k:D.k,deb:D.deb,fin:D.fin,ts:Date.now()};
  if(oui){var m=dfMesure(D.k,D.deb,D.fin);if(m){L.dr[id].n=m.n;L.dr[id].q=m.q;L.dr[id].st=m.st}}
  lgSauver();lgPublierBientot(true);
  dfRedessiner('#df-c-'+id+' .df-t');
  dfAnnoncer(oui?'Défi accepté : « '+dfCat(D.k).t+' ». Ta progression se mesure toute seule.':'Invitation refusée.');
}
// Mes amis : les traders que je suis, au profil public.
function dfAmis(){
  var Sp=typeof socProfil==='function'?socProfil():{}, s=Array.isArray(Sp.suivis)?Sp.suivis:[], pubs=lgPubs()||[], moi=lgMoi();
  return s.map(function(u){var p=null;for(var i=0;i<pubs.length;i++)if(pubs[i]&&pubs[i].uid===u){p=pubs[i];break}
    return p&&!p.prive&&p.pseudo&&u!==moi?{uid:u,ps:String(p.pseudo)}:null}).filter(Boolean)
    .sort(function(a,b){return a.ps.localeCompare(b.ps,'fr',{sensitivity:'base'})});
}
function dfActifs(){var L=lgEtat(), auj=todayISO();return L?Object.keys(L.df).filter(function(id){var f=L.df[id];return f&&f.fin>=auj}).length:0}
// Depuis un profil : seulement un trader que l'on suit (un défi se lance entre amis).
function dfLancerProfil(uid){
  var e=typeof sfEtatSuivi==='function'?sfEtatSuivi(uid):{on:true};
  var nom=(typeof sf!=='undefined'&&sf.noms&&sf.noms[uid])||'ce trader';
  if(!e.on){if(typeof jdAlerte==='function')jdAlerte({titre:'Suis d’abord '+nom,texte:'Un défi se lance entre amis : aux traders que tu suis. Suis '+nom+', puis lance-lui ton défi.',type:'info'});return}
  dfLancer(uid);
}
function dfLancer(uid,k){
  if(!lgPeut())return;
  if(!dfPublicOk()){if(typeof jdAlerte==='function')jdAlerte({titre:'Ton profil est privé',texte:'Passe ton profil en public pour lancer un défi : tes amis doivent voir ta progression.',type:'info'});return}
  if(lgPubs()==null&&typeof socChargerPublic==='function'&&typeof soc!=='undefined'&&!soc.erreur){socChargerPublic().then(function(){dfLancer(uid,k)});return}
  DF.f={k:dfCat(k)?k:'trades3',per:'sem',a:uid?[uid]:[]};
  if(typeof cmCalqueOuvrir!=='function')return;
  cmCalqueOuvrir(dfFeuilleHTML(),'Lancer un défi');
  setTimeout(function(){var b=document.querySelector('#sf-prof .df-cat [aria-checked="true"]');if(b)try{b.focus({preventScroll:true})}catch(_){}},60);
}
function dfFeuilleHTML(){
  var F=DF.f, lun=lgLundi(), proch=lgDec(lun,7), amis=dfAmis();
  var amisH=amis.length?'<div class="df-amis" role="group" aria-label="Avec qui">'+amis.map(function(x){var on=F.a.indexOf(x.uid)>=0;
      return '<button type="button" class="df-ami'+(on?' on':'')+'" role="checkbox" aria-checked="'+on+'" data-uid="'+lgEsc(x.uid)+'" onclick="dfAmiBascule(this)">'
        +(typeof cmAv==='function'?cmAv(x.uid,x.ps,'s',false):'')+'<span>'+lgEsc(x.ps)+'</span>'+dfI('ok','df-ami-ok')+'</button>'}).join('')+'</div>'
    :'<p class="df-vide-a">Tu ne suis encore aucun trader au profil public. Trouve tes amis dans Explorer, puis lance-leur un défi.</p>'
      +'<button type="button" class="cm-btn" onclick="spFermer(true);socOnglet(\'explorer\')">Ouvrir Explorer</button>';
  return '<div class="cm-ov-fond" onclick="spFermer()"></div>'
    +'<div class="cm-sheet cm-sheet-l df-sheet" role="dialog" aria-modal="true" aria-labelledby="cm-sh-t" tabindex="-1" onkeydown="dfFeuilleTouche(event)">'
      +'<header class="cm-sheet-h"><h3 id="cm-sh-t">Lancer un défi</h3><button type="button" class="cm-rond" onclick="spFermer()" aria-label="Fermer" data-focus>'+(typeof cmI==='function'?cmI('croix'):dfI('croix'))+'</button></header>'
      +'<div class="cm-sheet-b">'
        +'<h4 class="cm-sheet-st" id="df-h-cat">Le défi</h4>'
        +'<div class="df-cat" role="radiogroup" aria-labelledby="df-h-cat" onkeydown="dfRadioTouche(event)">'+DF_CAT.map(function(c){var on=c.k===F.k;
          return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="df-co'+(on?' on':'')+'" data-k="'+c.k+'" onclick="dfChoisir(this,\'k\')">'
            +'<span class="df-co-i">'+dfI(c.ic)+'</span><span class="df-co-t"><b>'+lgEsc(c.t)+'</b><em>'+lgEsc(c.d)+'</em></span><span class="df-co-r" aria-hidden="true"></span></button>'}).join('')+'</div>'
        +'<h4 class="cm-sheet-st" id="df-h-per">Quand</h4>'
        +'<div class="df-seg" role="radiogroup" aria-labelledby="df-h-per" onkeydown="dfRadioTouche(event)">'
          +[['sem','Cette semaine',lun],['proch','La semaine prochaine',proch]].map(function(x){var on=F.per===x[0];
            return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-per="'+x[0]+'" onclick="dfChoisir(this,\'per\')"><b>'+x[1]+'</b><em>'+lgEsc(lgSemTxt(x[2]))+'</em></button>'}).join('')+'</div>'
        +'<h4 class="cm-sheet-st" id="df-h-a">Avec qui <em class="df-nb" id="df-nb">'+F.a.length+' sur '+DF_MAX_INV+' au plus</em></h4>'+amisH
        +'<p class="df-note">Minotor mesure le défi tout seul, dans les données de chacun : les comptes réels, la Discipline, jamais un montant. Chacun voit la progression des autres.</p>'
        +'<p class="df-msg" id="df-msg" role="alert"></p>'
      +'</div>'
      +'<footer class="df-pied"><button type="button" class="cm-btn cm-dore" id="df-go" onclick="dfCreer()">'+dfI('defi')+'Lancer le défi</button></footer>'
    +'</div>';
}
function dfChoisir(b,quoi){
  var g=b.parentNode;if(!DF.f)return;
  [].forEach.call(g.querySelectorAll('[role=radio]'),function(x){var on=x===b;x.setAttribute('aria-checked',on);x.tabIndex=on?0:-1;x.classList.toggle('on',on)});
  if(quoi==='k')DF.f.k=b.dataset.k;else DF.f.per=b.dataset.per;
}
function dfRadioTouche(e){
  var k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].indexOf(k)<0)return;
  var l=[].slice.call(e.currentTarget.querySelectorAll('[role=radio]'));if(!l.length)return;
  var i=l.indexOf(document.activeElement);if(i<0)i=l.findIndex(function(b){return b.getAttribute('aria-checked')==='true'});
  e.preventDefault();
  var j=k==='Home'?0:k==='End'?l.length-1:(i+((k==='ArrowRight'||k==='ArrowDown')?1:-1)+l.length)%l.length;
  l[j].click();l[j].focus({preventScroll:true});
}
function dfAmiBascule(b){
  if(!DF.f)return;var u=b.dataset.uid, i=DF.f.a.indexOf(u), m=document.getElementById('df-msg');
  if(i<0&&DF.f.a.length>=DF_MAX_INV){if(m)m.textContent='Huit traders au plus par défi.';return}
  if(i<0)DF.f.a.push(u);else DF.f.a.splice(i,1);
  var on=i<0;b.setAttribute('aria-checked',on);b.classList.toggle('on',on);
  var n=document.getElementById('df-nb');if(n)n.textContent=DF.f.a.length+' sur '+DF_MAX_INV+' au plus';
  if(m)m.textContent='';
}
// La fenêtre garde le focus (Tab, Maj + Tab) ; Échap la ferme (spEchap).
function dfFeuilleTouche(e){
  if(e.key!=='Tab')return;
  var s=e.currentTarget, f=[].filter.call(s.querySelectorAll('button,[href],input,[tabindex]:not([tabindex="-1"])'),function(x){return !x.disabled&&x.offsetParent!==null&&x.tabIndex>=0});
  if(!f.length)return;var a=f[0], z=f[f.length-1];
  if(e.shiftKey&&(document.activeElement===a||document.activeElement===s)){e.preventDefault();z.focus()}
  else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
}
function dfCreer(){
  var F=DF.f, m=document.getElementById('df-msg');if(!F||!lgPeut())return;
  var dire=function(t){if(m){m.textContent='';setTimeout(function(){m.textContent=t},20)}};
  if(!dfCat(F.k))return dire('Choisis un défi.');
  var amis=dfAmis().map(function(x){return x.uid}), a=F.a.filter(function(u){return amis.indexOf(u)>=0}).slice(0,DF_MAX_INV);
  if(!a.length)return dire('Choisis au moins un trader que tu suis.');
  if(dfActifs()>=DF_MAX_ACTIFS)return dire('Cinq défis lancés en cours au plus : attends la fin de l’un d’eux.');
  var L=lgEtat(), moi=lgMoi(), deb=F.per==='proch'?lgDec(lgLundi(),7):lgLundi(), fin=lgDec(deb,6), now=Date.now();
  var id=String(moi).replace(/[^A-Za-z0-9]/g,'').slice(0,10)+'-'+now.toString(36);
  var Sp=socProfil();
  L.df[id]={k:F.k,a:a,deb:deb,fin:fin,cree:now,ps:String(Sp.pseudo||'').slice(0,40)};
  var me=dfMesure(F.k,deb,fin);
  L.dr[id]={e:'ok',de:moi,ps:String(Sp.pseudo||''),k:F.k,deb:deb,fin:fin,n:me.n,q:me.q,st:me.st,ts:now};
  lgSauver();lgPublierBientot(true);
  DF.f=null;
  if(typeof spFermer==='function')spFermer(true);
  lgVoir('defis',id);
  setTimeout(function(){var e=document.querySelector('#df-c-'+id+' .df-t');if(e)try{e.focus({preventScroll:false})}catch(_){}
    dfAnnoncer('Défi lancé : « '+dfCat(F.k).t+' » avec '+a.length+' trader'+(a.length>1?'s':'')+'. Ils le verront en ouvrant la Communauté.')},80);
}

/* ═══ À L'ÉCRAN : Classement → Discipline → Défis entre amis ═══ */
var DF_ST={avenir:'À venir',cours:'En cours',ok:'Réussi',ko:'Pas réussi'};
function dfSectionHTML(){
  var tous=dfTous(), moi=lgMoi(), inv=[], cours=[], finis=[];
  tous.forEach(function(D){var r=dfMaReponse(D);if(r==='non')return;
    if(dfFini(D)){if(r==='ok')finis.push(D)}else if(!r)inv.push(D);else cours.push(D)});
  var prive=!dfPublicOk();
  var vide=!inv.length&&!cours.length&&!finis.length;
  return '<section class="lg-df" aria-label="Défis entre amis">'
    +'<div class="df-tete"><div><h3>Tes défis</h3><p>'+lgEsc(vide?'Lance un défi à tes amis : Minotor le mesure tout seul.':lgPl(cours.length,'défi')+' en cours'+(inv.length?' · '+lgPl(inv.length,'invitation'):''))+'</p></div>'
      +(prive?'':'<button type="button" class="cm-btn cm-dore df-lancer" onclick="dfLancer()">'+dfI('plus')+'Lancer un défi</button>')+'</div>'
    +(prive?'<div class="df-prive">'+dfI('att')+'<span><b>Ton profil est privé</b> Les défis se jouent entre profils publics : passe en public pour en lancer ou en relever.</span></div>':'')
    +(inv.length?'<h4 class="df-h">Invitations<span>'+inv.length+'</span></h4><div class="df-l">'+inv.map(dfCarteHTML).join('')+'</div>':'')
    +(cours.length?'<h4 class="df-h">En cours<span>'+cours.length+'</span></h4><div class="df-l">'+cours.map(dfCarteHTML).join('')+'</div>':'')
    +(finis.length?'<h4 class="df-h">Terminés<span>'+finis.length+'</span></h4><div class="df-l">'+finis.slice(0,6).map(dfCarteHTML).join('')+'</div>':'')
    +(vide&&typeof ccVideHTML==='function'?ccVideHTML(dfI('defi'),'Aucun défi pour l’instant','Choisis un défi, invite un ou plusieurs traders que tu suis : chacun voit la progression des autres, jour après jour.',''):'')
    +dfCatalogueHTML(prive)
    +'<p class="df-leg">Un défi dure une semaine, du lundi au dimanche (heure de Paris). Minotor le mesure dans les données de chacun : les comptes réels (jamais un compte démo), la checklist de la Discipline et les trades du scalping (le mode Swing ne compte pas). Aucun montant n’est montré ni compté.</p>'
  +'</section>';
}
function dfCatalogueHTML(prive){
  return '<h4 class="df-h">Les défis<span>'+DF_CAT.length+'</span></h4><ul class="df-cat-g">'+DF_CAT.map(function(c){
    return '<li class="df-cg"><span class="df-co-i">'+dfI(c.ic)+'</span><b>'+lgEsc(c.t)+'</b><em>'+lgEsc(c.d)+'</em>'
      +(prive?'':'<button type="button" class="cm-btn mini" onclick="dfLancer(\'\',\''+c.k+'\')" aria-label="Lancer « '+lgEsc(c.t)+' »">Lancer ce défi</button>')+'</li>'}).join('')+'</ul>';
}
function dfCarteHTML(D){
  var c=dfCat(D.k), moi=lgMoi(), rep=dfMaReponse(D), fini=dfFini(D), P=dfParts(D), inv=!rep&&!fini&&D.de!==moi;
  var mien=P.find(function(x){return x.moi}), stM=mien&&mien.prog?mien.prog.st:'', avenir=D.deb>todayISO();
  var etat=inv?'Invitation':fini?'Terminé':avenir?'À venir':'En cours';
  var qui=D.de===moi?'lancé par toi':'lancé par '+D.ps;
  var lignes=P.map(function(x){
    var g=x.prog, st=x.rep==='non'?'A refusé':x.rep==='prive'?'Profil privé':x.rep===''?'Pas encore répondu':g?(x.moi?dfMesureTxt(D.k,g):(c.fin?lgPl(g.n,'jour tenu','jours tenus'):g.n+' sur '+g.q)):'En attente de sa progression';
    var ic=x.rep==='ok'&&g?(g.st==='ok'?'ok':g.st==='ko'?'ko':'att'):'att';
    var res=x.rep==='ok'&&g&&(g.st==='ok'||g.st==='ko')?DF_ST[g.st]:x.rep==='ok'?(avenir?'À venir':'En cours'):'';
    var pc=g?Math.max(0,Math.min(1,g.n/(g.q||1))):0;
    return '<li class="df-p'+(x.moi?' moi':'')+(x.rep==='ok'?'':' att')+'">'
      +(typeof sfAvatar==='function'?sfAvatar(x.uid,x.ps,'cc-av',false):'')
      +'<span class="df-p-t"><span class="df-p-n"><b>'+lgEsc(x.ps)+'</b>'+(x.moi?'<em class="cc-toi">Toi</em>':'')+'</span>'
        +'<span class="df-p-s">'+lgEsc((x.auteur?'a lancé le défi · ':'')+st)+'</span></span>'
      +(x.rep==='ok'&&g?'<span class="df-bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+g.q+'" aria-valuenow="'+Math.min(g.n,g.q)+'" aria-label="'+lgEsc(x.ps+' : '+g.n+' sur '+g.q)+'"><i style="--p:'+pc.toFixed(3)+'"></i></span>':'<span class="df-bar vide" aria-hidden="true"></span>')
      +'<span class="df-p-r'+(ic==='ok'?' ok':ic==='ko'?' ko':'')+'">'+dfI(ic)+'<span>'+lgEsc(res||'—')+'</span></span>'
    +'</li>'}).join('');
  var gagnants=P.filter(function(x){return x.prog&&x.prog.st==='ok'}).map(function(x){return x.moi?'toi':x.ps});
  var resultat=fini?'<p class="df-res">'+dfI(stM==='ok'?'ok':'ko')+'<span>'+lgEsc(gagnants.length?'Réussi par '+dfEt(gagnants)+(stM==='ok'?'':' · pas cette fois pour toi'):'Personne ne l’a réussi cette fois')+'</span></p>':'';
  return '<article class="df-c'+(inv?' inv':'')+(fini?' fini':'')+'" id="df-c-'+lgEsc(D.id)+'" data-df="'+lgEsc(D.id)+'" aria-labelledby="df-t-'+lgEsc(D.id)+'">'
    +'<header class="df-c-h"><span class="df-co-i">'+dfI(c.ic)+'</span>'
      +'<span class="df-c-ti"><b class="df-t" id="df-t-'+lgEsc(D.id)+'" tabindex="-1">'+lgEsc(c.t)+'</b><em>'+lgEsc('Semaine '+lgSemTxt(D.deb)+' · '+qui)+'</em></span>'
      +'<span class="df-etat">'+lgEsc(etat)+'</span></header>'
    +(inv?'<div class="df-inv"><p>'+lgEsc(D.ps+' te lance ce défi : '+c.d)+'</p><span class="df-inv-b">'
        +'<button type="button" class="cm-btn c" onclick="dfRepondre(\''+lgEsc(D.id)+'\',true)">Accepter</button>'
        +'<button type="button" class="cm-btn" onclick="dfRepondre(\''+lgEsc(D.id)+'\',false)">Refuser</button></span></div>':'')
    +'<ol class="df-ps" aria-label="Les participants">'+lignes+'</ol>'
    +resultat
  +'</article>';
}
function dfEt(l){return l.length<2?(l[0]||''):l.slice(0,-1).join(', ')+' et '+l[l.length-1]}

/* ═══ LA CLOCHE : invité, puis le défi terminé ═══ */
function dfNotifier(L){
  if(!L.length||typeof notifEtat!=='function')return;
  var d=getUserData(), N=notifEtat(d);
  L=L.filter(function(x){return !N.liste.some(function(y){return y&&y.id===x.id})});if(!L.length)return;
  N.liste=L.concat(N.liste).slice(0,40);
  if(typeof notifSauver==='function')notifSauver(d);
  if(typeof notifBadge==='function')notifBadge();
  if(typeof notif!=='undefined'&&notif.ouvert&&typeof notifRendre==='function')notifRendre();
  if(typeof notifBulles==='function')notifBulles(L);
}
function dfRelever(){
  if(!lgPeut()||!lgPubs()||typeof notifEtat!=='function')return;
  dfMaj();
  var d=getUserData(), N=notifEtat(d), nv=N.nv&&typeof N.nv==='object'?N.nv:(N.nv={}), moi=lgMoi(), neuf=[], now=Date.now();
  dfTous().forEach(function(D){
    var rep=dfMaReponse(D);
    if(D.de!==moi&&!rep&&!dfFini(D)&&!nv['dfi:'+D.id]){nv['dfi:'+D.id]=now;
      neuf.push({id:'df-i-'+D.id,t:'defi',quoi:'invite',uid:D.de,ps:D.ps,k:D.k,df:D.id,deb:D.deb,fin:D.fin,ts:Math.min(now,D.cree||now)})}
    if(rep==='ok'&&dfFini(D)&&!nv['dff:'+D.id]){nv['dff:'+D.id]=now;
      var P=dfParts(D), m=P.find(function(x){return x.moi}), st=m&&m.prog?m.prog.st:'ko';
      var g=P.filter(function(x){return !x.moi&&x.prog&&x.prog.st==='ok'}).map(function(x){return x.ps});
      neuf.push({id:'df-f-'+D.id,t:'defi',quoi:'fin',uid:D.de===moi?'':D.de,k:D.k,df:D.id,st:st,g:g.slice(0,3),ng:g.length,ts:now})}
  });
  if(neuf.length)dfNotifier(neuf);
}
(function(){
  if(typeof ntfContenu==='function'){var bC=ntfContenu;ntfContenu=function(x){
    if(!x||x.t!=='defi')return bC.apply(this,arguments);
    var c=dfCat(x.k)||{t:'un défi'};
    if(x.quoi==='invite')return {t:'Défi entre amis',b:'<b>'+lgEsc(x.ps||'Un trader')+'</b> te lance un défi : « '+lgEsc(c.t)+' », semaine '+lgEsc(lgSemTxt(x.deb||lgLundi()))+'. Accepte-le dans le Classement.',a:['defi',x.df]};
    var autres=(x.g||[]).length?' '+lgEsc(dfEt(x.g))+(x.ng>x.g.length?' et d’autres':'')+(x.ng>1?' l’ont réussi aussi.':' l’a réussi aussi.'):'';
    return {t:'Défi terminé',b:'« '+lgEsc(c.t)+' » est terminé : '+(x.st==='ok'?'<b>tu l’as réussi</b>.':'pas réussi cette fois.')+(x.st==='ok'?autres:autres.replace(' aussi','')),a:['defi',x.df]};
  }}
  if(typeof ntfIcone==='function'){var bI=ntfIcone;ntfIcone=function(x){if(x&&x.t==='defi'){return x.uid?bI({t:'abonne',uid:x.uid}):bI({t:'defi-app'})}return bI.apply(this,arguments)}}
  if(typeof notifAller==='function'){var bA=notifAller;notifAller=function(type,id){
    if(type!=='defi')return bA.apply(this,arguments);
    if(typeof notifFermer==='function')notifFermer();
    if(typeof ntfVueAdmin==='function'&&ntfVueAdmin()&&typeof adminQuitterVue==='function')adminQuitterVue();
    lgVoir('defis',id);
    setTimeout(function(){var e=document.querySelector('#df-c-'+(window.CSS&&CSS.escape?CSS.escape(id):id)+' .df-t');if(e){e.scrollIntoView({block:'center'});try{e.focus({preventScroll:true})}catch(_){}}},260);
  }}
  if(typeof notifRafraichir==='function'){var bN=notifRafraichir;notifRafraichir=async function(){var r=await bN.apply(this,arguments);try{dfRelever()}catch(e){}return r}}
  if(typeof enterApp==='function'){var bE=enterApp;enterApp=async function(){var r=await bE.apply(this,arguments);setTimeout(function(){try{dfRelever()}catch(e){}},3600);return r}}
  // Le profil d'un autre trader : « Lancer un défi », à côté de Message.
  if(typeof spPageHTML==='function'){var bS=spPageHTML;spPageHTML=function(){
    var h=bS.apply(this,arguments);
    try{
      var uid=typeof sf!=='undefined'&&sf.profil, moi=lgMoi();
      if(!uid||uid===moi||(typeof sfPrive==='function'&&sfPrive(uid)))return h;
      var m='<button type="button" class="cm-rond" onclick="spPartager(';
      var i=h.indexOf(m);if(i<0)return h;
      var nom=(typeof sf!=='undefined'&&sf.noms&&sf.noms[uid])||'ce trader';
      var b='<button type="button" class="cm-btn cm-pf-defi" onclick="dfLancerProfil(\''+lgEsc(uid)+'\')" aria-label="Lancer un défi à '+lgEsc(nom)+'">'+dfI('defi')+'<span>Lancer un défi</span></button>';
      return h.slice(0,i)+b+h.slice(i);
    }catch(e){return h}
  }}
  // Les défis à l'écran se relisent toutes les 45 s (la progression des autres arrive dans leurs profils publics).
  setInterval(dfVeiller,45000);
})();
async function dfVeiller(){
  if(document.hidden||!lgPeut())return;
  if(!document.querySelector('#soc-host .lg[data-lg="defis"]'))return;
  var F=window.fbFns;if(!F||!F.getDocs||typeof soc==='undefined')return;
  try{
    var s=await F.getDocs(F.collection(window.fbDb,'public'));if(s&&s.metadata&&s.metadata.fromCache)return;
    var l=[];s.forEach(function(x){l.push(Object.assign({uid:x.id},x.data()))});
    var sg=function(L){return JSON.stringify((L||[]).map(function(u){return [u.uid,u.lg&&u.lg.df,u.lg&&u.lg.dr,u.lg&&u.lg.sc,u.prive]}))};
    if(sg(l)===sg(soc.public))return;
    soc.public=l;
    var a=document.activeElement, sel=a&&a.id?'#'+a.id:(a&&a.closest&&a.closest('[data-df]')?'#df-c-'+a.closest('[data-df]').dataset.df+' .df-t':'');
    dfRedessiner(sel);
  }catch(e){}
}
