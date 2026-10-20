/* ═══ MINOTOR — LES COMPTES EN MODE SWING (outils/swing/sw-comptes.js) ═══
   Demande de l'utilisateur (17 octobre 2026) : « chaque détail du dashboard swing doit être adapté au swing : la discipline,
   les comptes, les challenges… même les détails des comptes ; tout doit être changé de A à Z ». Ses choix : chaque compte se
   règle Scalping, Swing ou les deux (« au choix, compte par compte ») ; un compte des deux modes apparaît des deux côtés, et
   son solde compte ses séances et ses positions ; une seule comptabilité, filtrée par mode (plus tard).
   1. Le mode d'un compte (jdCompteMode) : acc.mode = 'scalping' | 'swing' | 'deux'. Absent : 'deux' quand une position swing
      le nomme (il a déjà servi au swing), sinon 'scalping' — un compte d'avant le mode Swing reste où il était. Mes comptes
      ne montre que les comptes du mode affiché (jdCompteDuMode) ; le choix se fait dans la fiche (Le compte → Mode du
      compte), dans le menu ⋯, dans « Tes comptes en swing » (swcChoixOuvrir) et à la création (un compte créé en mode Swing
      est un compte Swing).
   2. Les positions dans le solde (swcSync) : une position clôturée écrit son résultat net — le brut moins les commissions de
      la firme (le barème du comparateur, tvTauxB, aller-retour par contrat) — sur chacun de ses comptes, dans une séance
      swing datée du jour de sa clôture ({…, sw:{v:1, pos:[…]}}, une par jour et par compte, rangée à sa date) : le solde,
      le drawdown, l'objectif, le cycle de payout, les jours de la firme, le calendrier et les statistiques la comptent
      d'eux-mêmes. Rouvrir, modifier ou supprimer la position la retire ou la réécrit ; les séances de scalping ne bougent
      jamais. Lancé après chaque écriture du carnet (swEcrire) et au chargement (enterApp).
   3. Mes comptes en mode Swing : le pupitre (latent, risque au stop, le week-end, les règles de nuit), la carte Swing
      (320 × 599 comme les autres : l'état des positions, le latent, le risque au stop, le drawdown qui reste avec le latent,
      les positions en pastilles), la liste, le menu ⋯ (Ouvrir une position sur ce compte, Mode du compte). La fiche :
      outils/swing/sw-fiche.js.
   Au style d'Apple, comme le reste du site : le vert ne dit qu'un gain, le rouge une perte, l'orange ce qui attend (une
   règle de nuit, une position sans stop) ; l'or pour la seule action principale. Jamais un conseil d'achat ou de vente. */

var SWC={brouillon:null};
var SWC_MODES=[
  {id:'scalping',l:'Scalping',sf:'bolt',dit:'Seulement en mode Scalping : ses séances'},
  {id:'deux',l:'Les deux',sf:'arrow_2_circlepath',dit:'En Scalping et en Swing : son solde compte ses séances et ses positions'},
  {id:'swing',l:'Swing',sf:'moon',dit:'Seulement en mode Swing : ses positions'}
];
function swcE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function swcJs(s){return swcE(String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'"))}
function swcSw(){return typeof jdMode==='function'&&jdMode()==='swing'}
function swcSF(n,c){return typeof jdSF==='function'&&typeof JD_SF!=='undefined'&&JD_SF[n]?jdSF(n,c):''}
function swcR2(v){return Math.round((+v||0)*100)/100}

/* ══════════ 1. Le mode d'un compte ══════════ */
// Les comptes que nomme une position du carnet (ouverte ou clôturée).
function swcPortes(d){
  var o={};
  try{swS(d).positions.forEach(function(p){(p&&p.comptes||[]).forEach(function(k){o[k]=1})})}catch(_){}
  return o;
}
function jdCompteMode(k,d,po){
  d=d||(typeof getUserData==='function'?getUserData():null)||{};
  var a=(d.accounts||{})[k], m=a&&a.mode;
  if(m==='scalping'||m==='swing'||m==='deux')return m;
  return (po||swcPortes(d))[k]?'deux':'scalping';
}
// Le compte se montre-t-il dans ce mode ? (Swing : les comptes Swing et des deux ; Scalping : ceux du scalping et des deux.)
function jdCompteDuMode(k,mode,d,po){
  var m=jdCompteMode(k,d,po);
  return mode==='swing'?m!=='scalping':m!=='swing';
}
function swcModeDe(id){return SWC_MODES.filter(function(x){return x.id===id})[0]||SWC_MODES[0]}
// Régler le mode d'un compte (la fiche, le menu ⋯) : écrit, puis la page suit.
function jdCompteModeChoisir(k,m){
  var d=typeof getUserData==='function'?getUserData():null;if(!d||!d.accounts||!d.accounts[k])return;
  if(['scalping','swing','deux'].indexOf(m)<0)return;
  if(d.accounts[k].mode===m)return;
  d.accounts[k].mode=m;
  try{saveUserData(d)}catch(e){console.error('mode du compte:',e)}
  swcApres();
}

/* ══════════ 2. Les positions clôturées dans le solde des comptes ══════════ */
// Les commissions d'une position, par compte : le taux aller-retour du contrat au barème de la firme (le comparateur),
// fois les contrats. Un autre actif (une action, une crypto…) : rien (la firme ne le cote pas).
function swcFrais(p,a){
  if(!p||typeof SW_CT==='undefined'||!SW_CT[p.sym])return 0;
  try{
    var repli=typeof TV_FRAIS_DEFAUT==='number'?TV_FRAIS_DEFAUT:1.3;
    var B=typeof tvBaremeDe==='function'?tvBaremeDe(a):null;
    var t=typeof tvTauxB==='function'?tvTauxB(B,{sym:p.sym},repli):repli;
    return swcR2((+t||0)*(+p.qty||1));
  }catch(_){return 0}
}
// Le résultat d'une position clôturée pour un compte : brut, commissions, net.
function swcRes(p,a){
  var px=p&&p.ferme?+p.ferme.prix:NaN;
  if(!swNum(px)||!swNum(+p.entree))return null;
  var brut=swcR2(swPL1(p,px)), fr=swcFrais(p,a);
  return {brut:brut,frais:fr,net:swcR2(brut-fr)};
}
// Une forme stable (les clés triées) : Firestore ne garde pas l'ordre des clés d'un objet.
function swcCanon(o){
  if(Array.isArray(o))return '['+o.map(swcCanon).join(',')+']';
  if(o&&typeof o==='object')return '{'+Object.keys(o).sort().map(function(k){return JSON.stringify(k)+':'+swcCanon(o[k])}).join(',')+'}';
  return JSON.stringify(o);
}
function swcJourSw(d){return !!(d&&d.sw&&typeof d.sw==='object')}
function swcStatut(pl){return pl>0?'validated':pl<0?'failed':'zero'}
/* Met les séances swing de chaque compte d'accord avec le carnet. Renvoie vrai si quelque chose a changé (à enregistrer).
   Les séances de scalping ne sont jamais touchées ; une séance swing en trop (une position rouverte, supprimée, déplacée à
   une autre date) s'efface ; une séance qui manque se pose à sa date (après une séance de scalping du même jour). */
function swcSync(d){
  d=d||(typeof getUserData==='function'?getUserData():null);
  if(!d||!d.accounts||typeof d.accounts!=='object')return false;
  var A=d.accounts, V={};
  swS(d).positions.forEach(function(p){
    if(!p||!p.ferme)return;
    var iso=String(p.ferme.date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return;
    (p.comptes||[]).forEach(function(k){
      var a=A[k];if(!a||typeof a!=='object')return;
      var r=swcRes(p,a);if(!r)return;
      var W=V[k]||(V[k]={}), j=W[iso]||(W[iso]={pl:0,pos:[]});
      j.pl+=r.net;
      j.pos.push({id:String(p.id||''),sym:String(p.sym||''),sens:p.sens==='short'?'short':'long',qty:+p.qty||1,e:+p.entree,s:+p.ferme.prix,
        de:String(p.date||''),h:String(p.ferme.heure||''),m:String(p.ferme.motif||''),brut:r.brut,frais:r.frais,net:r.net});
    });
  });
  var ch=false;
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a||typeof a!=='object')return;
    var ph=(a.phase||'challenge')==='funded'?'funded':'challenge', W=V[k]||{}, n=Object.keys(W).length;
    var pd=a[ph];
    if(!pd||typeof pd!=='object'){if(!n)return;pd=a[ph]={days:[]}}
    if(!Array.isArray(pd.days)){if(!n)return;pd.days=[]}
    if(!n&&!pd.days.some(swcJourSw))return;
    var avant=pd.days.slice(), mod=false, vus={};
    for(var i=pd.days.length-1;i>=0;i--){
      var x=pd.days[i];if(!swcJourSw(x))continue;
      var iso=String(x.date||'').slice(0,10), w=W[iso];
      if(!w||vus[iso]){pd.days.splice(i,1);mod=true;continue}
      vus[iso]=1;
      var pl=swcR2(w.pl), st=swcStatut(pl), sw={v:1,pos:w.pos};
      if(swcR2(parseFloat(x.pl)||0)!==pl||x.status!==st||swcCanon(x.sw)!==swcCanon(sw)){x.pl=pl;x.status=st;x.validated=st==='validated';x.sw=sw;mod=true}
    }
    Object.keys(W).sort().forEach(function(iso){
      if(vus[iso])return;
      var w=W[iso], pl=swcR2(w.pl), st=swcStatut(pl);
      var r={pl:pl,notes:'',validated:st==='validated',status:st,date:iso,sessions:[],score:0,plages:[],sw:{v:1,pos:w.pos}};
      var at=-1;
      for(var q=0;q<pd.days.length;q++){var dq=String(pd.days[q]&&pd.days[q].date||'').slice(0,10);if(dq&&dq>iso){at=q;break}}
      if(at<0)pd.days.push(r);else pd.days.splice(at,0,r);
      mod=true;
    });
    if(mod){
      ch=true;
      try{if(typeof jourPlisSuivre==='function')jourPlisSuivre(k+'|'+ph,avant,pd.days)}catch(_){}
    }
  });
  if(ch){try{window._st2T=null}catch(_){}}
  return ch;
}
// Au chargement : les positions clôturées avant ce module (ou ailleurs) rejoignent le solde de leurs comptes.
function swcSyncCharge(){
  var d=typeof getUserData==='function'?getUserData():null;if(!d)return false;
  try{if(swcSync(d)){if(typeof window.jdSauverMuet!=='undefined')window.jdSauverMuet=true;saveUserData(d);setTimeout(function(){window.jdSauverMuet=false},600);return true}}catch(e){console.error('swing, soldes :',e)}
  return false;
}

/* ══════════ 3. Où en est un compte en swing ══════════ */
// Ses positions ouvertes et clôturées, le latent, le risque au stop, les règles de nuit, le drawdown avec le latent.
function swcEtat(k,d,now){
  d=d||getUserData()||{};now=now||Date.now();
  var A=d.accounts||{}, a=A[k];if(!a)return null;
  var S=swS(d), ouv=[], fer=[];
  S.positions.forEach(function(p){if(!p||(p.comptes||[]).indexOf(k)<0)return;(p.ferme?fer:ouv).push(p)});
  fer.sort(function(x,y){return (String(y.ferme.date||'')+String(y.ferme.heure||'')).localeCompare(String(x.ferme.date||'')+String(x.ferme.heure||''))});
  ouv.sort(function(x,y){return (String(x.date||'')+String(x.heure||'')).localeCompare(String(y.date||'')+String(y.heure||''))});
  var lat=0, latN=0, ris=0, sans=0, verr=0, est=false, O=[];
  ouv.forEach(function(p){
    var c=swCours(p), l=c?swPL1(p,c.p):null, r=swRisque1(p);
    if(l!=null){lat+=l;latN++;if(c.est)est=true}
    if(r==null)sans++;else if(r>0)ris+=r;else verr+=-r;
    O.push({p:p,c:c,lat:l,r:r});
  });
  // Les règles de nuit de la firme pour ce compte (swRegle) : une position gardée au-delà du flat = hors règle.
  // La nuit de sa formule (le comparateur : swNuitDe) : gardée avec le week-end (rien à signaler), ou sans (à plat le vendredi).
  var N=swNuitDe(a), F=N.F, flat=N.flat, nuitM=!!S.overnight[k], nuitF=!!(N.sw&&N.sw.weekend), nuitOk=nuitM||nuitF, hors=0, prochain=null;
  ouv.forEach(function(p){swRegle(p,now).forEach(function(x){if(x.k!==k)return;if(x.etat==='hors')hors++;else if(x.etat==='avant'&&x.ms&&(!prochain||x.ms<prochain))prochain=x.ms})});
  var DD=swDD(a), ddLat=DD&&isFinite(DD.room)?DD.room+lat:null;
  // Les positions clôturées : leur net pour ce compte, leur R, leur tenue.
  var R=fer.map(function(p){
    var x=swcRes(p,a)||{brut:0,frais:0,net:0}, rm=swRmult(p,+p.ferme.prix);
    var j=null;if(/^\d{4}-\d{2}-\d{2}/.test(p.date||'')&&/^\d{4}-\d{2}-\d{2}/.test(p.ferme.date||''))j=swEcart(String(p.date).slice(0,10),String(p.ferme.date).slice(0,10));
    return {p:p,brut:x.brut,frais:x.frais,net:x.net,R:rm,j:j};
  });
  var g=R.filter(function(x){return x.net>0}), pe=R.filter(function(x){return x.net<0});
  var Rs=R.map(function(x){return x.R}).filter(swNum), js=R.map(function(x){return x.j}).filter(swNum);
  var tot=R.reduce(function(s,x){return s+x.net},0), fr=R.reduce(function(s,x){return s+x.frais},0);
  var sg=g.reduce(function(s,x){return s+x.net},0), sp=pe.reduce(function(s,x){return s+x.net},0);
  // Les séances de scalping du compte (un compte des deux modes) : elles comptent aussi dans le solde.
  var ph=(a.phase||'challenge')==='funded'?'funded':'challenge', pd=a[ph]||{}, sc=0, scPl=0;
  (Array.isArray(pd.days)?pd.days:[]).forEach(function(x){if(!swcJourSw(x)&&typeof cptFaite==='function'&&cptFaite(x)){sc++;scPl+=parseFloat(x.pl)||0}});
  return {k:k,a:a,ouv:ouv,O:O,fer:fer,R:R,lat:lat,latN:latN,est:est,ris:ris,sans:sans,verr:verr,F:F,flat:flat,nuitOk:nuitOk,nuitM:nuitM,nuitF:nuitF,ven:N.ven,sw:N.sw,formule:N.formule,hors:hors,prochain:prochain,
    DD:DD,ddLat:ddLat,nG:g.length,nP:pe.length,tot:tot,frais:fr,pf:sp?Math.abs(sg/sp):null,
    Rm:Rs.length?Rs.reduce(function(s,v){return s+v},0)/Rs.length:null,jm:js.length?js.reduce(function(s,v){return s+v},0)/js.length:null,
    sc:sc,scPl:scPl,mode:jdCompteMode(k,d)};
}
// Le week-end de la semaine en cours : la fermeture du vendredi (17 h à New York), la réouverture du dimanche (18 h).
function swcWe(now){
  var auj=swNyIso(now), w=swWd(auj), lun=swPlus(auj,-((w+6)%7)), ven=swPlus(lun,4);
  if(SW_FERIES&&SW_FERIES[ven])ven=swOuvrePlus(ven,-1);
  var ferme=swNyMs(ven,17*60), rouvre=swNyMs(swPlus(lun,6),18*60);
  return {ferme:ferme,rouvre:rouvre,dedans:now>=ferme&&now<rouvre,proche:now<ferme&&ferme-now<36*3600e3};
}
function swcR(v){return v==null||!swNum(v)?'—':(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1).replace('.',',')+' R'}

/* ══════════ 4. La carte Swing (320 × 599, comme les autres) ══════════ */
// Le bandeau : le mode boss tel quel ; sinon l'état des positions (une pastille, sa précision), le latent à droite.
function swcBandeHTML(E,X){
  if(E.boss&&typeof cptBossHTML==='function')return cptBossHTML(E);
  if(E.st!=='active'&&typeof cptBandeHTML==='function')return cptBandeHTML(E);
  var b='', dd='', fin='', cls='e-actif', tip='';
  var n=X.ouv.length;
  if(X.hors){cls='e-hors';b=cptBadge('Hors règle','ora');dd=(X.F&&X.F.nom?X.F.nom+' : ':'')+'à plat à '+X.flat;tip='Une position gardée au-delà de '+X.flat+' (heure de Paris) : '+(X.F&&X.F.nom||'la firme')+' demande d’être à plat '+(X.ven?'chaque vendredi':'chaque soir')+', d’après le comparateur.'}
  else if(n){b=cptBadge(n>1?n+' positions':'1 position');dd=X.ouv.slice(0,2).map(function(p){return swInst(p).court+' '+(p.sens==='short'?'short':'long')}).join(' · ')+(n>2?' · +'+(n-2):'')}
  else if(E.cyc&&E.fait){cls='e-pret';b=cptBadge('Payout n°'+E.cyc.n+' disponible');fin='<b class="cpt-bd-m hausse">'+swcE(cptM(E.cyc.libre))+'</b>'}
  else if(!E.cyc&&E.fait){cls='e-pret';b=cptBadge('Objectif atteint','pos');dd='valide le challenge'}
  else if(X.fer.length){b=cptBadge('À plat');dd='dernière clôture '+cptDate(X.fer[0].ferme.date)}
  else{cls='e-neuf';b=cptBadge('Prêt');dd='aucune position encore'}
  if(n&&X.latN)fin='<b class="cpt-bd-m '+(X.lat>0?'hausse':X.lat<0?'baisse':'')+'" data-tip="Latent de tes positions ouvertes sur ce compte'+(X.est?' (cours estimé en direct)':' (cours différé d’environ 10 min)')+'">'+swcE(cptS(X.lat))+'</b>';
  else if(!n&&E.cyc&&E.nPay)fin+=cptBadge('Payé ×'+E.nPay,'pos','cpt-chip');
  return '<div class="cpt-bd swc-bd '+cls+'"'+(tip?' data-tip="'+swcE(tip)+'"':'')+'>'+b+(dd?'<span class="cpt-bd-d">'+swcE(dd)+'</span>':'')+(fin?'<span class="cpt-bd-f">'+fin+'</span>':'')+'</div>';
}
// Les trois instruments : ce qui reste (l'objectif, le payout), le latent, le risque au stop face au drawdown restant.
function swcKs(E,X){
  var k=[];
  if(E.st!=='active'){
    k.push(cptKHTML('Positions',String(X.fer.length),X.fer.length?X.nG+' gagnante'+(X.nG>1?'s':''):'aucune'));
    k.push(cptKHTML('R moyen',swcR(X.Rm),X.R.length?'par position':''));
    k.push(cptKHTML('Durée',cptDuree(E),E.st==='blown'?'avant de tomber':E.st==='passed'?'pour valider':''));
    return '<div class="cpt-ks" data-carre>'+k.join('')+'</div>';
  }
  var C=E.cyc;
  if(C&&C.jour1&&C.etape!=='dispo')k.push(cptKHTML('Reste',C.gain<0?cptM(-C.gain):'—',C.gain<0?'à reprendre':'au prochain gain'));   // un payout chaque jour dès le premier
  else if(C)k.push(cptKHTML('Reste',C.etape==='dispo'?'✓ Dispo':cptM(E.reste),C.etape==='dispo'?'à retirer':(C.etape==='buffer'?'avant le buffer':'avant le payout n°'+C.n)));
  else k.push(cptKHTML('Reste',E.fait?'✓ Atteint':(E.cible>0?cptM(E.reste):'—'),E.fait?'à valider':(E.cible>0?'avant l’objectif':'objectif à fixer')));
  var n=X.ouv.length;
  k.push('<span class="cpt-k swc-lat'+(X.lat>0&&X.latN?' v':X.lat<0&&X.latN?' alerte':'')+'"><em>Latent</em><b>'+(n?(X.latN?cptS(X.lat):'…'):'—')+'</b><small>'+(n?(n>1?n+' positions':'1 position')+(X.est?' · direct':''):'rien d’ouvert')+'</small></span>');
  var room=X.DD&&X.DD.room>0?X.DD.room:null, q=room&&X.ris>0?X.ris/room*100:null;
  if(X.sans)k.push('<span class="cpt-k alerte"><em>Risque au stop</em><b>Sans stop</b><small>'+(X.sans>1?X.sans+' positions':'1 position')+'</small></span>');
  else k.push(cptKHTML('Risque au stop',n?cptM(X.ris):'—',n?(q!=null?Math.round(q)+' % du drawdown':X.verr>0?cptM(X.verr)+' verrouillés':'au stop'):'rien d’exposé',q!=null&&q>=50?'alerte':'',q!=null?Math.max(0,100-q):null));
  return '<div class="cpt-ks" data-carre>'+k.join('')+'</div>';
}
// La ligne du bas : la règle de la firme qui compte le plus (les jours, le cycle) comme en scalping ; sinon la nuit.
function swcLigneHTML(E,X){
  if(E.st==='passed')return '<div class="cpt-ln" data-carre><span>Validé avec '+X.fer.length+' position'+(X.fer.length>1?'s':'')+'</span><span>'+(E.enfant?'→ '+swcE(nomCompte((getUserData().accounts||{})[E.enfant]||{})):'')+'</span></div>';
  if(E.st==='blown')return '<div class="cpt-ln" data-carre><span>Tombé après '+X.fer.length+' position'+(X.fer.length>1?'s':'')+'</span><span>'+(E.a.blownReason?'<span class="cpt-raison">« '+swcE(String(E.a.blownReason).slice(0,60))+' »</span>':'')+'</span></div>';
  var jc=typeof cptJoursCond==='function'?cptJoursCond(E):null;
  if(jc||E.cyc||E.attente)return cptLigneHTML(E);
  // La nuit : la règle de la firme (le comparateur), « Ce compte l'autorise », ou rien à dire.
  var g, d;
  if(X.nuitOk){g='Nuit et week-end';d='<b>autorisés</b>'+(X.nuitF&&X.formule?' · '+swcE(X.formule):'')}
  else if(X.ven){g='La nuit · '+(X.F&&X.F.nom||'la firme');d='gardée · à plat <b>'+swcE(X.flat)+'</b>'}
  else if(X.flat){g='La nuit · '+(X.F&&X.F.nom||'la firme');d='à plat à <b>'+X.flat+'</b>'}
  else{g='La nuit';d='<b>aucune règle connue</b>'}
  return '<div class="cpt-ln'+(X.hors?' l-mi':'')+'" data-carre><span>'+swcE(g)+'</span><span>'+d+'</span></div>';
}
// Le bas : les positions ouvertes en pastilles (le contrat, le sens, le latent), sinon les dernières clôturées en barres.
function swcBasHTML(E,X){
  var n=X.ouv.length;
  if(n){
    var L=X.O.slice(0,n>2?1:2).map(function(o){var I=swInst(o.p);
      return '<span class="cpt-tvc swc-po" data-tip="'+swcE((o.p.sens==='short'?'Short ':'Long ')+I.nom+' · '+(+o.p.qty||1)+' contrat'+((+o.p.qty||1)>1?'s':'')+' · entrée '+swPx(+o.p.entree,o.p.sym))+'">'
        +'<i class="swc-s '+(o.p.sens==='short'?'sh':'lg')+'" aria-hidden="true">'+(o.p.sens==='short'?'▼':'▲')+'</i><em><b>'+swcE(I.court)+'</b>×'+(+o.p.qty||1)+'</em>'
        +(o.lat!=null?'<em class="'+(o.lat>0?'hausse':o.lat<0?'baisse':'')+'">'+swcE(cptS(o.lat))+'</em>':'')+'</span>'}).join('');
    return '<div class="cpt-tv swc-bas" data-casse="non" data-carre>'+L+(n>2?'<span class="cpt-tvc swc-plus">+'+(n-1)+' positions</span>':'')+'</div>';
  }
  var l=X.R.slice(0,36).reverse();
  if(!l.length)return '<div class="cpt-cb vide" data-carre><span>Tes positions clôturées s’afficheront ici</span></div>';
  return '<div class="cpt-cb" data-carre data-tip="'+X.fer.length+' position'+(X.fer.length>1?'s':'')+' clôturée'+(X.fer.length>1?'s':'')+' : '+X.nG+' gagnante'+(X.nG>1?'s':'')+', '+X.nP+' perdante'+(X.nP>1?'s':'')+'">'
    +'<em>'+X.fer.length+' position'+(X.fer.length>1?'s':'')+'</em>'
    +apBarres(l.map(function(x){return Math.round(x.net)}),{w:200,h:28,gap:2,max:7,r:1.5,gauche:true,cls:'cpt-cb-b'})+'</div>';
}
// L'action : valider ou signaler un payout quand c'est le moment ; sinon ouvrir une position sur ce compte.
function swcActionHTML(E,fiche){
  var n=swcJs(E.n);
  if(E.st!=='active'||E.fait)return typeof cptActionHTML==='function'?cptActionHTML(E,fiche):'';
  return '<button type="button" class="cpt-act swc-ouvrir" aria-label="Ouvrir une position sur '+swcE(E.nom)+'" onclick="event.stopPropagation();swcPosition(\''+n+'\')">'+swcSF('plus','cpt-ic')+'<span>Ouvrir une position</span></button>';
}
function swcCarteHTML(name,data){
  var acc=(data.accounts||{})[name];if(!acc)return '';
  var ph=currentPhase, E=cptEtat(name,data,ph), X=swcEtat(name,data), n=cptJs(name);
  E.X=X;
  var cls='account-card cpt-c swc-c clickable cpt-'+E.st+' '+E.ton+(E.st==='passed'?' passed':'')+(E.st==='blown'?' blown':'')+(E.boss?' boss boss-'+E.boss:'')+(E.fait&&E.st==='active'?' fait':'');
  var grip=accGroupe==='aucun'?'<span class="acc-drag-handle cpt-grip" draggable="true" data-tip="Glisser pour ranger" onmousedown="event.stopPropagation()" onclick="event.stopPropagation()">'+CPT_GRIP+'</span>':'';
  var menu='<button type="button" class="cpt-mb" aria-label="Actions du compte" aria-haspopup="menu" aria-expanded="false" onclick="event.stopPropagation();cptMenu(this,\''+n+'\')" onkeydown="event.stopPropagation()">'+CPT_POINTS+'</button>';
  var pv=cptPlCadran(E), plS=cptPctSolde(E), lat=X.ouv.length&&X.latN?X.lat:null;
  return '<div class="'+cls+'" data-name="'+cptE(name)+'" data-pct="'+Math.round(E.pct)+'" draggable="false" onclick="openAccountPage(\''+n+'\')">'
    +'<div class="cpt-haut">'+swcBandeHTML(E,X)+'</div>'
    +'<div class="cpt-h">'+cptLogo(E.firme,'',E.demo)
      +'<div class="cpt-id"><button type="button" class="cpt-nom" aria-label="'+cptE(E.nom)+' : ouvrir la fiche" onclick="event.stopPropagation();openAccountPage(\''+n+'\')">'+cptE(E.nom)+'</button><em>'+cptE(E.firme||(E.demo?'Compte libre':'Prop firm à renseigner'))+(E.size?' · '+cptK(E.size):'')+'</em></div>'
      +grip+menu+'</div>'
    +'<div class="cpt-hr">'+cptMedailleHTML(E,name)
      +'<span class="cpt-tx"><span class="cpt-ce-l">'+(E.cyc?'Gain dans le compte':'P&amp;L du challenge')+'</span><b class="cpt-pl '+(pv>0?'hausse':pv<0?'baisse':'')+(Math.abs(pv)>=99999.5?' long':'')+'" data-v="'+Math.round(pv)+'">'+cptS(pv)+'</b>'
      +'<span class="cpt-solde" data-carre'+(lat!=null?' data-tip="Avec le latent de tes positions ouvertes : '+swcE(cptM(E.solde+lat))+'"':'')+'><span>Solde</span><b>'+cptM(E.solde)+'</b>'
        +'<i class="'+(plS>0?'hausse':plS<0?'baisse':'')+'">'+(plS>0?'+':plS<0?'−':'')+Math.abs(plS).toFixed(2).replace('.',',')+' %</i></span></span></div>'
    +'<div class="cpt-skw" onclick="event.stopPropagation();openChartModal(\''+n+'\')">'+cptCourbeHTML(E,null,null,{lib:'Jour',libs:'jours',lat:lat})+(E.jours.length<2?'':'<span class="cpt-sk-ag">Agrandir ↗</span>')+'</div>'
    +swcKs(E,X)
    +swcLigneHTML(E,X)
    +swcBasHTML(E,X)
    +'<div class="cpt-pied">'+swcActionHTML(E)+'</div>'
    +'</div>';
}

/* ══════════ 5. La liste ══════════ */
var SWC_COLS=[['nom','Compte'],['etat','État'],['solde','Solde','r'],['pl','P&L','r'],['prog','Avancement'],['reste','Latent','r'],['seances','Positions','r'],['der','Risque au stop','r']];
function swcCle(E,col){
  var X=E.X||{};
  return col==='reste'?(X.latN?X.lat:-Infinity):col==='seances'?(X.ouv?X.ouv.length*1000+(X.fer?X.fer.length:0):0):col==='der'?(X.sans?Infinity:X.ris||0):null;
}
function swcLigneTabHTML(E,lk){
  var n=cptJs(E.n), C=E.cyc, X=E.X||swcEtat(E.n,getUserData()), no=X.ouv.length;
  var etat=E.st==='passed'?['Validé','pos']:E.st==='blown'?['Cramé','neg']:X.hors?['Hors règle','ora']:E.boss?['Mode boss','']:E.fait?(C?['Payout prêt','']:['Atteint','pos']):no?[no>1?no+' positions':'1 position','']:['À plat',''];
  var p=E.st==='passed'?100:E.pct;
  var q=X.DD&&X.DD.room>0&&X.ris>0?Math.round(X.ris/X.DD.room*100):null;
  return '<div class="cpt-tr cpt-l swc-l '+E.ton+' cpt-'+E.st+(lk?' lk':'')+'" role="row" tabindex="0" data-name="'+cptE(E.n)+'" onclick="openAccountPage(\''+n+'\')" onkeydown="if(event.key===\'Enter\'&&event.target===this)openAccountPage(\''+n+'\')">'
    +'<span class="c-nom" role="cell">'+cptLogo(E.firme,'',E.demo)+'<span class="cpt-l-id"><b>'+cptE(E.nom)+'</b><em>'+cptE(E.firme||(E.demo?'Libre':'—'))+(E.size?' · '+cptK(E.size):'')+'</em></span></span>'
    +'<span class="c-etat" role="cell">'+cptBadge(etat[0],etat[1],'cpt-pill')+'</span>'
    +'<span class="c-solde r" role="cell">'+cptM(E.solde)+'</span>'
    +'<span class="c-pl r '+(E.total>0?'hausse':E.total<0?'baisse':'')+'" role="cell">'+cptS(E.total)+'</span>'
    +'<span class="c-prog" role="cell">'+apProg(p/100,{t:E.st==='blown'?'neu':'pos',h:6,cls:'cpt-l-pg'})+'<b>'+(E.fait||E.st==='passed'?'✓':Math.round(p)+' %')+'</b></span>'
    +'<span class="c-reste r '+(no&&X.latN?(X.lat>0?'hausse':X.lat<0?'baisse':''):'')+'" role="cell">'+(no?(X.latN?cptS(X.lat):'…'):'—')+'</span>'
    +'<span class="c-seances r" role="cell" data-tip="'+swcE(no+' ouverte'+(no>1?'s':'')+' · '+X.fer.length+' clôturée'+(X.fer.length>1?'s':''))+'">'+no+'<small> · '+X.fer.length+'</small></span>'
    +'<span class="c-der r'+(X.sans?' baisse':'')+'" role="cell">'+(X.sans?'Sans stop':no?cptM(X.ris)+(q!=null?'<small> · '+q+' %</small>':''):'—')+'</span>'
    +'<span class="c-act" role="cell"><button type="button" class="cpt-mb" aria-label="Actions du compte" aria-haspopup="menu" aria-expanded="false" onclick="event.stopPropagation();cptMenu(this,\''+n+'\')" onkeydown="event.stopPropagation()">'+CPT_POINTS+'</button></span>'
  +'</div>';
}

/* ══════════ 6. Le pupitre de la page en mode Swing ══════════ */
function swcSalle(data,tous,E,P){
  var vd=document.getElementById('view-dashboard'), bar=document.getElementById('acc-bar');
  if(!vd||!bar)return;
  var h=document.getElementById('cpt-salle');
  if(!h){h=document.createElement('div');h.id='cpt-salle';h.className='cpt-salle';h.setAttribute('data-casse','non');bar.parentNode.insertBefore(h,bar)}
  var now=Date.now(), act=tous.filter(function(n){return E[n].st==='active'}), pas=tous.filter(function(n){return E[n].st==='passed'}), cr=tous.filter(function(n){return E[n].st==='blown'});
  var X={};tous.forEach(function(n){X[n]=E[n].X||(E[n].X=swcEtat(n,data,now))});
  var lat=0, latN=0, nO=0, ris=0, sans=0, hors=0, cO=0, est=false, pireQ=null;
  act.forEach(function(n){var x=X[n];if(x.ouv.length){cO++;nO+=x.ouv.length}lat+=x.lat;latN+=x.latN;ris+=x.ris;sans+=x.sans;hors+=x.hors;if(x.est)est=true;
    if(x.DD&&x.DD.room>0&&x.ris>0){var q=x.ris/x.DD.room*100;if(pireQ==null||q>pireQ.q)pireQ={q:q,n:n}}});
  var we=swcWe(now), fini=pas.length+cr.length;
  var boutons='<span class="cpt-s-act">'
      +'<button type="button" class="cpt-b1" onclick="swcPosition()">'+cptIco('plus')+'<span>Ouvrir une position</span></button>'
      +'<button type="button" class="cpt-b2" onclick="addAccount()">'+cptIco('plus')+'<span>Ajouter un compte</span></button>'
      +'<button type="button" class="cpt-b2 swc-choix-b" onclick="swcChoixOuvrir()" aria-label="Tes comptes en swing" data-tip="Choisir les comptes que tu trades en swing (et ceux des deux modes)">'+swcSF('slider_horizontal_3','cpt-ic')+'<span class="swc-lg">Tes comptes en swing</span><span class="swc-ct" aria-hidden="true">Comptes swing</span></button>'
    +'</span>';
  var titre=P.k==='challenge'?'Tes challenges en swing':P.k==='demo'?'Tes comptes démo en swing':P.k==='live'?'Tes comptes live en swing':'Tes financés en swing';
  if(!tous.length){
    var nAutres=Object.keys(data.accounts||{}).filter(function(k){var a=data.accounts[k];return a&&dansVue(a)&&a.state!=='passed'&&a.state!=='blown'}).length;
    var hv='<div class="cpt-s-haut vide"><i class="cpt-s-mot" aria-hidden="true">'+cptE(P.mot)+'</i><div class="cpt-s-g">'
      +'<span class="cpt-s-lab">'+cptE(titre)+'</span><b class="cpt-s-titre">'+(nAutres?'Quels comptes trades-tu en swing ?':'Aucun compte en swing pour l’instant')+'</b>'
      +'<span class="cpt-s-sous">'+(nAutres?'Tu as '+nAutres+' compte'+(nAutres>1?'s':'')+' en scalping ici. Choisis ceux que tu trades aussi en swing : leurs positions entreront dans leur solde.'
        :'Ajoute un compte : en mode Swing, il est à toi pour tes positions. Tu pourras aussi le trader en scalping.')+'</span>'
      +'<span class="cpt-s-act">'+(nAutres?'<button type="button" class="cpt-b1" onclick="swcChoixOuvrir()">'+swcSF('slider_horizontal_3','cpt-ic')+'<span>Choisir mes comptes</span></button>':'')
        +'<button type="button" class="'+(nAutres?'cpt-b2':'cpt-b1')+'" onclick="addAccount()">'+cptIco('plus')+'<span>Ajouter un compte</span></button></span>'
      +'</div></div>';
    if(h.dataset.sig!==hv){h.innerHTML=hv;h.dataset.sig=hv}
    h.className='cpt-salle t-vide vide swc-salle';
    return;
  }
  var big, bigLab, ton, ks=[];
  if(P.ch){
    var pl=0;act.forEach(function(n){pl+=E[n].total});
    big=pl;ton=pl>0?'t-pos':pl<0?'t-neg':act.some(function(n){return E[n].nSe})?'t-nul':'t-vide';
    bigLab=act.length?'P&L réalisé de '+(act.length>1?'tes '+act.length+' '+P.des+' en cours':'ton '+P.un+' en cours'):'Aucun '+P.un+' en cours';
  }else{
    var po=0, nPo=0;tous.forEach(function(n){po+=E[n].poP;nPo+=E[n].nPay});
    big=po;ton=po>0?'t-pos':'t-vide';
    bigLab=nPo?nPo+' payout'+(nPo>1?'s':'')+' retiré'+(nPo>1?'s':'')+' sur '+tous.length+' '+(tous.length>1?P.des:P.un):'Aucun payout retiré pour l’instant';
  }
  // Les cinq instruments du swing : ce qui est ouvert, le latent, le risque au stop, le week-end, la nuit.
  ks.push(cptInstrHTML('Positions',String(nO),nO?'sur '+cO+' compte'+(cO>1?'s':''):'rien d’ouvert'));
  ks.push('<div class="cpt-i swc-i-lat"><span class="cpt-i-t"><em>Latent</em><b class="'+(latN?(lat>0?'hausse':lat<0?'baisse':''):'')+'">'+(nO?(latN?cptS(lat):'…'):'—')+'</b><small>'+(nO?(est?'cours estimé en direct':'cours différé ~10 min'):'aucune position')+'</small></span></div>');
  ks.push(sans?'<div class="cpt-i r"><span class="cpt-i-t"><em>Risque au stop</em><b>Sans stop</b><small>'+(sans>1?sans+' positions':'1 position')+'</small></span></div>'
    :cptInstrHTML('Risque au stop',nO?cptM(ris):'—',pireQ?'<span data-tip="'+swcE('Le compte le plus exposé : '+E[pireQ.n].nom+' (le risque de ses stops face à son drawdown restant)')+'">'+Math.round(pireQ.q)+' % du drawdown restant</span>':nO?'si tous tes stops sautaient':'rien d’exposé','',pireQ&&pireQ.q>=50?'r':''));
  ks.push(cptInstrHTML('Le week-end',we.dedans?'Fermé':nO?(nO>1?nO+' exposées':'1 exposée'):'À plat',we.dedans?'rouvre dimanche à '+swHM(we.rouvre):'ferme vendredi à '+swHM(we.ferme)));
  ks.push(hors?'<div class="cpt-i swc-i-h"><span class="cpt-i-t"><em>La nuit</em><b class="t-ora">Hors règle</b><small>'+(hors>1?hors+' positions':'1 position')+' gardée'+(hors>1?'s':'')+' la nuit</small></span></div>'
    :cptInstrHTML(P.ch?'Réussite':'Payés',P.ch?(fini?Math.round(pas.length/fini*100)+' %':'—'):(tous.length?Math.round(tous.filter(function(n){return E[n].nPay}).length/tous.length*100)+' %':'—'),
      P.ch?(fini?pas.length+' sur '+fini+' terminé'+(fini>1?'s':''):'aucun terminé'):'comptes payés',
      P.ch?apAnneau([{v:pas.length,t:'pos'},{v:cr.length,t:'neg'}],{ep:15,cls:'cpt-i-an'}):apAnneau(tous.length?tous.filter(function(n){return E[n].nPay}).length/tous.length:0,{t:'pos',ep:15,cls:'cpt-i-an'})));
  var html='<div class="cpt-s-haut">'
      +'<i class="cpt-s-mot" aria-hidden="true">'+cptE(P.mot)+'</i>'
      +'<div class="cpt-s-g">'
        +'<span class="cpt-s-lab">'+cptE(titre)+'</span>'
        +'<b class="cpt-s-net '+ton+'" data-v="'+Math.round(big)+'" data-s="'+(P.ch?'1':'')+'">'+(P.ch?cptS(big):cptM(big))+'</b>'
        +'<span class="cpt-s-sous">'+cptE(bigLab)+(nO&&latN?' · <span class="'+(lat>0?'hausse':lat<0?'baisse':'')+'">'+cptE(cptS(lat))+'</span> latent':'')+'</span>'
        +boutons
      +'</div>'
      +cptCourseHTML(act,E,P,cptLargPiste(h))
    +'</div>'
    +'<div class="cpt-s-ks" data-carre>'+ks.join('')+'</div>';
  var sig=html.replace(/cs[a-z0-9]{6}/g,'');
  if(h.dataset.sig!==sig){h.innerHTML=html;h.dataset.sig=sig}
  h.className='cpt-salle swc-salle '+ton;
}

/* ══════════ 7. Les gestes ══════════ */
// Ouvrir une position (depuis une carte : le compte est déjà coché).
function swcPosition(k){
  if(typeof swPosOuvrir!=='function')return;
  if(typeof swChargerTout==='function')try{swChargerTout()}catch(_){}
  swPosOuvrir(null,k?{comptes:[k]}:null);
}
// Après une écriture du carnet ou d'un mode : la page des comptes ou la fiche suivent, si on y est.
function swcApres(){
  clearTimeout(SWC.tA);
  SWC.tA=setTimeout(function(){
    if(typeof currentView==='undefined')return;
    try{
      if(currentView==='dashboard'&&typeof renderAccounts==='function')renderAccounts();
      else if(currentView==='account'&&typeof cptFicheSuivre==='function')cptFicheSuivre();
    }catch(e){console.warn('swing, comptes :',e)}
  },0);
}
// Les cours des positions ouvertes : chargés quand la page des comptes ou la fiche se dessine en mode Swing, puis relus
// toutes les 30 s tant qu'on y reste (le cockpit a sa propre minuterie).
function swcCharger(){
  try{
    var P=swOuvertes();
    if(P.length){
      swCharger('cotes');
      if(typeof swDirectUtile==='function'&&swDirectUtile())swCharger('direct');
      var autres=P.map(swInst).filter(function(I){return !I.c&&I.y}).map(function(I){return I.y}).filter(function(x,i,a){return a.indexOf(x)===i}).slice(0,20);
      if(autres.length)swCharger('spark',autres.join(','));
    }
  }catch(_){}
  if(!SWC.iv)SWC.iv=setInterval(function(){
    var ici=typeof currentView!=='undefined'&&(currentView==='dashboard'||currentView==='account')&&swcSw()&&!document.hidden;
    if(!ici){clearInterval(SWC.iv);SWC.iv=null;return}
    try{if(swOuvertes().length){swCharger('cotes');if(typeof swDirectUtile==='function'&&swDirectUtile())swCharger('direct')}}catch(_){}
  },30e3);
}
// Les cours arrivent : chaque carte (ou ligne) dont le latent a changé se redessine à sa place, le pupitre aussi ; rien
// d'autre ne bouge (le menu ⋯ ouvert, le focus, le défilement restent).
function swcCours(){
  if(typeof currentView==='undefined'||!swcSw())return;
  clearTimeout(SWC.tC);
  SWC.tC=setTimeout(function(){
    try{
      if(currentView==='dashboard')swcMajCartes();
      else if(currentView==='account'&&typeof swdCours==='function')swdCours();
    }catch(e){console.warn('swing, cours :',e)}
  },60);
}
function swcMajCartes(){
  var g=document.getElementById('accounts-grid'), d=getUserData();if(!g||!d)return;
  var a=document.activeElement;
  g.querySelectorAll('.swc-c[data-name]').forEach(function(c){
    var n=c.getAttribute('data-name');if(!d.accounts[n])return;
    var h=swcCarteHTML(n,d);
    if(c.dataset.swcSig===h)return;
    if(a&&c.contains(a))return;   // une carte qui a le focus attend le prochain rendu
    var t=document.createElement('div');t.innerHTML=h;var nc=t.firstElementChild;if(!nc)return;
    nc.dataset.swcSig=h;c.replaceWith(nc);
  });
  g.querySelectorAll('.swc-l[data-name]').forEach(function(r){
    var n=r.getAttribute('data-name');if(!d.accounts[n])return;
    var E=cptEtat(n,d,currentPhase);E.X=swcEtat(n,d);
    var h=swcLigneTabHTML(E,r.classList.contains('lk'));
    if(r.dataset.swcSig===h||(a&&r.contains(a)))return;
    var t=document.createElement('div');t.innerHTML=h;var nr=t.firstElementChild;if(!nr)return;
    nr.dataset.swcSig=h;r.replaceWith(nr);
  });
  // le pupitre : la même page, recalculée
  var P=cptPage(), po=swcPortes(d), tous=Object.keys(d.accounts||{}).filter(function(k){return dansVue(d.accounts[k])&&jdCompteDuMode(k,'swing',d,po)}), E={};
  tous.forEach(function(k){E[k]=cptEtat(k,d,currentPhase);E[k].X=swcEtat(k,d)});
  swcSalle(d,tous,E,P);
}

/* ══════════ 8. Tes comptes en swing : le choix, compte par compte ══════════ */
// La feuille de positions.js (#sw-f) en mode « comptes » : chaque compte et son mode, réglé d'un clic ; rien n'est écrit
// avant « Enregistrer ».
function swcChoixOuvrir(k){
  if(typeof swfOuvrirAvec!=='function')return;
  var d=getUserData()||{}, A=d.accounts||{}, po=swcPortes(d), M={};
  Object.keys(A).forEach(function(x){if(A[x]&&typeof A[x]==='object')M[x]=jdCompteMode(x,d,po)});
  var a=k&&A[k], fin=!!(a&&(a.state==='passed'||a.state==='blown'||a.state==='archived'));
  var o={type:'comptes',m:M,m0:Object.assign({},M),fin:fin,perdu:'Tes choix de comptes seront perdus.'};
  swfOuvrirAvec(swcChoixHTML(o),o);
  // Depuis le menu ⋯ d'un compte : sa ligne vient au milieu, son mode a le focus.
  if(a)setTimeout(function(){var b=document.querySelector('#sw-f [data-swf="cmode"][data-k="'+(window.CSS&&CSS.escape?CSS.escape(k):k)+'"].on');
    if(b){b.focus({preventScroll:true});try{b.closest('.swc-ch-l').scrollIntoView({block:'center'})}catch(_){}}},swCalme()?10:90);
}
function swcChoixHTML(o){
  var d=getUserData()||{}, A=d.accounts||{};
  var grp=[['challenge','Challenges'],['funded','Financés'],['live','Live']];
  var de=function(a){return (a.phase||'challenge')==='funded'?(a.live?'live':'funded'):'challenge'};
  var actif=function(a){return a.state!=='passed'&&a.state!=='blown'&&a.state!=='archived'};
  var ligne=function(k){
    var a=A[k], m=o.m[k]||'scalping';
    return '<div class="swc-ch-l" role="group" aria-label="'+swcE(nomCompte(a))+'">'+swLogo(a.propFirm,'sw-lg')
      +'<span class="swc-ch-t"><b>'+swcE(nomCompte(a))+'</b><em>'+swcE((a.propFirm&&a.propFirm!=='—'?a.propFirm:(typeof estDemo==='function'&&estDemo(a)?'Compte libre':'Prop firm à renseigner'))+(a.size?' · '+cptK(a.size):''))+(actif(a)?'':' · '+(a.state==='passed'?'validé':'cramé'))+'</em></span>'
      +'<span class="sw-seg swc-ch-seg" role="radiogroup" aria-label="Mode de '+swcE(nomCompte(a))+'">'+SWC_MODES.map(function(x){var on=x.id===m;
        return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-swf="cmode" data-k="'+swcE(k)+'" data-v="'+x.id+'" data-ff="m-'+swcE(k)+'-'+x.id+'" data-tip="'+swcE(x.dit)+'">'+x.l+'</button>'}).join('')+'</span></div>';
  };
  var corps=grp.map(function(g){
    var L=Object.keys(A).filter(function(k){var a=A[k];return a&&typeof a==='object'&&de(a)===g[0]&&(o.fin||actif(a))}).sort(function(x,y){return nomCompte(A[x]).localeCompare(nomCompte(A[y]),'fr')});
    if(!L.length)return '';
    return '<section class="swf-g"><p class="swf-gt">'+g[1]+' <em>'+L.length+'</em></p><div class="swc-ch-b">'+L.map(ligne).join('')+'</div></section>';
  }).join('');
  var nFin=Object.keys(A).filter(function(k){var a=A[k];return a&&typeof a==='object'&&!actif(a)}).length;
  var nSw=Object.keys(o.m).filter(function(k){return o.m[k]!=='scalping'}).length;
  return '<header class="swf-h"><h2 id="sw-f-t">Tes comptes en swing</h2><button type="button" class="sw-rond" data-swf="x" aria-label="Fermer">'+swSF('xmark')+'</button></header>'
    +'<div class="swf-c-b"><p class="swc-ch-p">Chaque compte se trade en <b>Scalping</b>, en <b>Swing</b> ou dans <b>les deux</b> modes. Un compte des deux modes apparaît des deux côtés : son solde compte ses séances et ses positions.</p>'
      +(corps||'<p class="swf-note">Aucun compte pour l’instant : ajoute-en un depuis Mes comptes.</p>')
      +(nFin?'<button type="button" class="sw-btn swc-ch-fin" data-swf="cfin" aria-expanded="'+(o.fin?'true':'false')+'">'+swSF(o.fin?'chevron_up':'chevron_down')+(o.fin?'Masquer les comptes terminés':'Afficher les '+nFin+' comptes terminés')+'</button>':'')
    +'</div>'
    +'<footer class="swf-p"><p class="swf-msg" id="swf-msg" role="alert"></p><span class="swc-ch-n">'+nSw+' compte'+(nSw>1?'s':'')+' en swing</span><button type="button" class="sw-btn" data-swf="x">Annuler</button><button type="button" class="sw-btn dore" data-swf="ok">Enregistrer</button></footer>';
}
function swcChoixOk(o){
  var d=getUserData();if(!d||!d.accounts)return;
  var ch=false;
  Object.keys(o.m).forEach(function(k){var a=d.accounts[k];if(!a)return;if(o.m[k]!==o.m0[k]){a.mode=o.m[k];ch=true}});
  if(ch)try{saveUserData(d)}catch(e){console.error('mode des comptes:',e)}
  SWF.sale=false;swfFermer(true);
  swcApres();
}

/* ══════════ 9. Les branchements ══════════ */
(function(){
  // Au chargement : les positions clôturées rejoignent le solde de leurs comptes.
  var oE=window.enterApp;
  if(typeof oE==='function')window.enterApp=async function(){
    var r=await oE.apply(this,arguments);
    try{swcSyncCharge()}catch(e){console.error('swing, soldes :',e)}
    return r;
  };
  // Le comparateur lu (cpfCharger) : les commissions des positions clôturées sont celles de sa fiche de la firme — au
  // chargement, swcFrais a pu lire le barème de secours.
  document.addEventListener('jd-cpf-charge',function(){if(swcSyncCharge())swcApres()});
  // Les cours du cockpit : la page des comptes et la fiche relisent le latent.
  var oA=window.swArrive;
  if(typeof oA==='function')window.swArrive=function(k){var r=oA.apply(this,arguments);if(k==='cotes'||k==='direct'||k==='spark')try{swcCours()}catch(_){}return r};
  // Après chaque geste sur une position (ouvrir, déplacer le stop, clôturer, rouvrir, supprimer) : les pages des comptes suivent.
  var oM=window.swMaj;
  if(typeof oM==='function')window.swMaj=function(K){var r=oM.apply(this,arguments);if(K&&K.indexOf('pos')>=0)swcApres();return r};
  // Un compte créé en mode Swing est un compte Swing (l'assistant « + Ajouter compte »).
  var oC=window.createAccountFromWizard;
  if(typeof oC==='function')window.createAccountFromWizard=function(){
    var d=typeof getUserData==='function'?getUserData():null, avant=d&&d.accounts?Object.keys(d.accounts):[];
    var r=oC.apply(this,arguments);
    try{
      var d2=getUserData();
      if(swcSw()&&d2&&d2.accounts){
        var neufs=Object.keys(d2.accounts).filter(function(k){return avant.indexOf(k)<0});
        neufs.forEach(function(k){if(!d2.accounts[k].mode)d2.accounts[k].mode='swing'});
        if(neufs.length){saveUserData(d2);swcApres()}
      }
    }catch(e){console.warn('swing, nouveau compte :',e)}
    return r;
  };
})();
