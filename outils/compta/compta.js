/* ══════════════════════════════════════════════════════════════════
   COMPTABILITÉ — la page refaite : trois vues (Vue d'ensemble · Mois par mois · Journal)
   Vue d'ensemble : le bilan net et la rentabilité, quatre tuiles (payouts, dépenses,
   réussite, part des firmes), puis tes prop firms et tes dernières opérations côte à
   côte, puis le graphique des flux. Mois par mois : le rail des mois, le même pupitre,
   les firmes et les opérations du mois, le graphique jour par jour. Journal : toutes
   les opérations façon Wallet (outils/compta/compta.js, « Le journal »), une feuille
   « Modifier » au clic. Les écritures passent par les registres d'index.html
   (rowAppliquer, delRow). Injecté par outils/comparateur/injecte.py.
   ══════════════════════════════════════════════════════════════════ */
var CP={
  vue:'g',   // la vue globale : 'g' (vue d'ensemble) ou 'j' (le journal entier)
  g:{per:'tout',ong:'dep',firme:'',q:'',n:25},
  m:{ong:'dep',firme:'',q:'',n:25},
  fTout:{g:false,m:false}   // toutes les prop firms dépliées
};
(function(){
  try{
    var s=JSON.parse(localStorage.getItem('jd-cpta')||'{}');
    if(s.gper)CP.g.per=String(s.gper);
    if(s.gong==='pay')CP.g.ong='pay';
    if(s.mong==='pay')CP.m.ong='pay';
    if(typeof s.passeN==='number')CP.passeN=s.passeN;
  }catch(_){}
})();
function cpSauver(){
  // Un mois venu de « Mois par mois » ne reste pas la période de la page d'une visite à l'autre.
  try{localStorage.setItem('jd-cpta',JSON.stringify({gper:/^\d{4}-\d{2}$/.test(CP.g.per)?'tout':CP.g.per,gong:CP.g.ong,mong:CP.m.ong,passeN:CP.passeN}))}catch(_){}
}

/* Les montants de la page : sans centimes au-delà de 100 $. */
function cpM(v,signe){
  var n=Number(v)||0, a=Math.abs(n);
  var t='$'+a.toLocaleString('en-US',a>=100?{maximumFractionDigits:0}:{minimumFractionDigits:2,maximumFractionDigits:2});
  return (n<0?'−':(signe&&n>0?'+':''))+t;
}
function cpNb(v,d){return (Number(v)||0).toLocaleString('fr-FR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
/* La nature d'une dépense, lue sur la ligne ou son libellé (« Apex 50K · Reset ») : un achat d'évaluation, une activation
   de financé, un reset, un abonnement qui revient chaque mois, ou un remboursement (`rembourse`, prix négatif : de l'argent
   qui revient, 26 octobre 2026). Seul un achat est un compte acheté : le reste n'entre pas dans le taux de réussite (un
   reset comptait comme un compte de plus, « à préciser »). */
var CP_NATURES={activation:'Activation',reset:'Reset',abonnement:'Abonnement',rembourse:'Remboursement'};
function cpNature(e){
  if(!e)return 'achat';
  if(e.rembourse||Number(e.price)<0)return 'rembourse';
  var c=String(e.comment||'').trim();c=(typeof cpaSansAccent==='function'?cpaSansAccent(c):c).toLowerCase();
  if(/^activation|\bactivation\b/.test(c))return 'activation';
  if(/\breset\b|\breinitialisation\b/.test(c))return 'reset';
  if(/\babonnement\b|\bsubscription\b/.test(c))return 'abonnement';
  return 'achat';
}
function cpAchat(e){return cpNature(e)==='achat'}
/* Un payout demandé à la firme mais pas encore arrivé sur ton compte (`attente`, 26 octobre 2026) : il est sorti du compte
   (il compte ailleurs : le cycle, les objectifs), mais la comptabilité — et l'argent réel des Statistiques — ne l'encaissent
   qu'une fois reçu ; il attend à part (« En attente »). */
function cpAttente(r){return !!(r&&r.attente)}
/* L'argent est réel : un compte démo (estDemo) n'a ni achat, ni payout, ni issue lue par une ligne. Les comptes d'un monde
   (m : le réel par défaut, 'demo', 'tout'), dans un objet de la forme de data.accounts. */
function cpDemo(a){return typeof estDemo==='function'&&estDemo(a)}
function cpComptesDuMonde(data,m){
  var A=(data&&data.accounts)||{};m=m||'reel';
  if(m==='tout')return A;
  var o={};Object.keys(A).forEach(function(k){if(A[k]&&(m==='demo')===cpDemo(A[k]))o[k]=A[k]});
  return o;
}
function cpCle(nom){var k=typeof firmKey==='function'?firmKey(nom):String(nom||'').toUpperCase();return k||'_'}
/* La firme d'une ligne, pour ranger par firme (les cartes « Par prop firm », le filtre et le menu du journal, les lots, le lien
   d'un achat à son compte) : la firme canonique d'index.html (jdFirmeCanon) — « Lucid », « LUCID TRADING » et « Lucid Trading »
   ne font qu'une, sous la clé de la firme du comparateur et son nom officiel ; un nom inconnu, sa clé à plat (cpCle) et son
   orthographe, comme avant. cpCle reste la clé à plat d'un texte (la lecture des captures et des factures, ajout.js). */
function cpFirmeCle(nom){var k=typeof jdFirmeCle==='function'?jdFirmeCle(nom):'';return k||cpCle(nom)}
function cpFirmeNom(nom){var t=String(nom==null?'':nom).trim();if(!t)return '';return (typeof jdFirmeTexte==='function'?jdFirmeTexte(t):'')||t}
function cpPlur(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function cpMoisCourt(k){
  var d=new Date(k+'-01T00:00:00');
  return isNaN(d)?k:d.toLocaleDateString('fr-FR',{month:'short'}).replace('.','');
}

/* Les lignes de la période affichée. */
function cpLignes(kind){
  var a=acctData();
  var garde;
  if(kind==='m'){
    garde=function(r){return monthKey(r.date)===currentMonth};
  }else{
    var per=CP.g.per;
    if(per==='12'){
      var t=todayISO().slice(0,7), y=+t.slice(0,4), m=+t.slice(5,7)-11;
      if(m<1){m+=12;y--}
      var dep=y+'-'+String(m).padStart(2,'0');
      garde=function(r){var k=monthKey(r.date);return k>=dep&&k<=t};
    }else if(/^\d{4}$/.test(per)){
      garde=function(r){return String(r.date||'').slice(0,4)===per};
    }else if(/^\d{4}-\d{2}$/.test(per)){
      garde=function(r){return monthKey(r.date)===per};
    }else garde=function(){return true};
  }
  // Les lignes d'un même lot restent côte à côte.
  var tri=function(x,y){return (y.date||'').localeCompare(x.date||'')||cpGroupeCle(x).localeCompare(cpGroupeCle(y))};
  // pay : les payouts reçus (ce que la page encaisse) ; attP : ceux de la période qui attendent ; att : tous ceux qui
  // attendent, quelle que soit la période (l'argent en route, c'est maintenant).
  var P=a.payouts.filter(garde).sort(tri);
  return {exp:a.expenses.filter(garde).sort(tri), pay:P.filter(function(r){return !cpAttente(r)}), attP:P.filter(cpAttente),
    att:a.payouts.filter(cpAttente).sort(tri)};
}

/* Ce qu'est devenu le compte d'une ligne d'achat : on le lit sur le compte
   lui-même quand la ligne le nomme (validé, cramé, en cours, payé), sinon sur
   les cases « Validé » et « Payout » de la ligne.
   o.monde : les comptes indexés — le réel par défaut (un compte démo n'a ni achat ni payout : une ligne de la
   comptabilité ne lit jamais son issue), 'demo' ou 'tout' sur demande (jdMondeOk). */
function cpIndexComptes(data,o){
  var A=cpComptesDuMonde(data,o&&o.monde), I={}, enfant={}, payes={};
  // Un financé nommé par une ligne du registre des payouts a payé.
  ((data.accounting&&data.accounting.payouts)||[]).forEach(function(r){if(Number(r.amount)>0&&r.account)payes[String(r.account).trim().toLowerCase()]=1});
  var aPaye=function(n,f){
    if(!f)return false;
    if(typeof payoutsTotal==='function'&&payoutsTotal(f.funded)>0)return true;
    return !!(payes[n.toLowerCase()]||(typeof nomCompte==='function'&&payes[String(nomCompte(f)).toLowerCase()]));
  };
  Object.keys(A).forEach(function(n){var a=A[n];if(a&&a.sourceChallengeName)enfant[a.sourceChallengeName]=n});
  Object.keys(A).forEach(function(n){
    var a=A[n];if(!a)return;
    var f=a.phase==='funded'?a:(enfant[n]&&A[enfant[n]]);
    var o={
      val:a.state==='passed'||a.phase==='funded'||!!enfant[n],
      cram:(a.phase||'challenge')!=='funded'&&a.state==='blown'&&!enfant[n],
      paye:aPaye(a.phase==='funded'?n:(enfant[n]||''),f)
    };
    o.cours=!o.val&&!o.cram;
    o.cle=n; o.nom=typeof nomCompte==='function'?nomCompte(a):n;
    // Un compte peut verser plusieurs payouts : on les compte, avec leur total.
    o.nPay=0; o.mPay=0;
    if(f&&typeof payoutsListe==='function'){payoutsListe(f.funded).forEach(function(x){o.nPay++;o.mPay+=Number(x.montant)||0})}
    if(!o.nPay&&f){var nf=String(typeof nomCompte==='function'?nomCompte(f):'').toLowerCase();
      ((data.accounting&&data.accounting.payouts)||[]).forEach(function(r){if(Number(r.amount)>0&&String(r.account||'').trim().toLowerCase()===nf){o.nPay++;o.mPay+=Number(r.brut)||Number(r.amount)||0}})}
    I[n.toLowerCase()]=o;
    var nm=typeof nomCompte==='function'?String(nomCompte(a)).toLowerCase():'';
    if(nm&&!I[nm])I[nm]=o;
  });
  return I;
}
/* Le lien d'une ligne à son compte (27 octobre 2026, bug rapporté par l'utilisateur : deux achats « À préciser » alors que
   leurs comptes étaient validés). La ligne nommait son compte par son seul nom : renommer le compte (le champ du nom de sa
   fiche) cassait le lien, et le statut ne se lisait plus. Maintenant la ligne garde aussi l'identifiant du compte (`cle`,
   jamais à l'écran) et son nom suit celui du compte (cptaRenommer). Rattrapage à chaque rendu de la page (cptaVue ; il
   n'écrit que s'il change quelque chose) :
   1. une ligne qui a sa clé reprend le nom actuel de son compte (pas celle qui le nomme par son identifiant) ;
   2. une ligne qui nomme un compte (son nom, ou son identifiant d'un ancien import) reçoit sa clé — le challenge et son
      financé portent le même nom : l'achat est celui du challenge ;
   3. un achat dont le nom ne correspond plus à aucun compte est relié au compte de la même firme ouvert le même jour (la
      ligne posée par la création du compte), s'il est le seul et n'a pas déjà sa ligne. Les autres se relient à la main
      (« Relier à un compte suivi », le tri des « à préciser »). */
function cpRattraperLiens(data){
  if(!data||!data.accounting||!Array.isArray(data.accounting.expenses))return false;
  var A=cpComptesDuMonde(data,'reel'), E=data.accounting.expenses, ch=false, pris={};
  var nm=function(k){return String(typeof nomCompte==='function'?nomCompte(A[k]):k).trim()};
  var parNom={};Object.keys(A).forEach(function(k){if(!A[k])return;var l=nm(k).toLowerCase();(parNom[l]=parNom[l]||[]).push(k)});
  E.forEach(function(e){
    if(!e||!e.cle||!A[e.cle])return;
    // (une ligne qui nomme son compte par son identifiant, d'un ancien import, le garde : l'écran montre le nom, cpjCompte)
    pris[e.cle]=1;var n=nm(e.cle);if(e.account!==n&&!A[e.account]){e.account=n;ch=true}
  });
  E.forEach(function(e){
    if(!e||(e.cle&&A[e.cle]))return;
    var v=String(e.account||'').trim();if(!v)return;
    var k=A[v]?v:null;
    if(!k){
      var L=parNom[v.toLowerCase()]||[];
      if(L.length>1){var c=L.filter(function(x){return (A[x].phase||'challenge')!=='funded'});if(c.length===1)L=c}
      if(L.length===1)k=L[0];
    }
    if(k){e.cle=k;pris[k]=1;ch=true}
  });
  E.forEach(function(e){
    if(!e||(e.cle&&A[e.cle]))return;
    var v=String(e.account||'').trim();
    if(!v||A[v]||parNom[v.toLowerCase()]||!cpAchat(e)||!(Number(e.price)>0))return;
    var f=cpFirmeCle(e.propfirm), d=String(e.date||'').slice(0,10);
    var C=Object.keys(A).filter(function(k){
      var a=A[k];if(!a||pris[k]||String(a.createdAt||'').slice(0,10)!==d)return false;
      if(a.phase==='funded'&&a.sourceChallengeName&&A[a.sourceChallengeName])return false;   // un financé né d'un challenge ne s'achète pas
      var F=typeof cpaFirmeDe==='function'?cpaFirmeDe(a.propFirm):null;
      return cpFirmeCle(F?F.nom:a.propFirm)===f||cpFirmeCle(a.propFirm)===f;
    });
    if(C.length===1){e.cle=C[0];e.account=nm(C[0]);pris[C[0]]=1;ch=true}
  });
  return ch;
}
/* Un compte renommé (index.html, le champ du nom de sa fiche ; à chaque touche) : ses lignes le suivent. Une dépense par
   sa clé, ou par l'ancien nom quand aucun autre compte ne le porte (elle reçoit alors sa clé) ; un payout quand il est lié
   à ce compte (son retrait, cptaLiensDe), son nom et sa place dans un payout groupé. */
function cptaRenommer(data,cle,avant){
  var A=(data&&data.accounts)||{}, a=A[cle];if(!a||!data.accounting)return;
  var nouveau=String(typeof nomCompte==='function'?nomCompte(a):cle).trim(), v=String(avant||'').trim().toLowerCase();
  if(!v||nouveau===String(avant||'').trim())return;
  var autre=Object.keys(A).some(function(k){return k!==cle&&A[k]&&String(nomCompte(A[k])).trim().toLowerCase()===v});
  (data.accounting.expenses||[]).forEach(function(e){
    if(!e)return;
    if(e.cle===cle||(!e.cle&&!autre&&String(e.account||'').trim().toLowerCase()===v)){if(!A[e.account])e.account=nouveau;e.cle=cle}
  });
  (data.accounting.payouts||[]).forEach(function(r){
    if(!r||typeof cptaLiensDe!=='function'||!cptaLiensDe(data,r.id).some(function(L){return L.a===a}))return;
    if(String(r.account||'').trim().toLowerCase()===v)r.account=nouveau;
    if(Array.isArray(r.comptes))r.comptes=r.comptes.map(function(n){return String(n).trim().toLowerCase()===v?nouveau:n});
  });
}
/* Un compte qu'on supprime (index.html : removeAccount, deleteAccountPermanently, deletePassedChallenge) : ses lignes
   d'achat gardent son issue — validé, cramé ou payé — comme choisie à la main (`statut`) ; sans compte à lire, elles
   retombaient sur « À préciser ». Un statut déjà choisi reste ; un compte en cours ne fige rien. Une ligne qui le nomme
   sans clé, quand un autre compte porte le même nom (le financé d'un challenge), garde ce compte-là. */
function cptaFigerIssue(data,cle){
  if(!data||!data.accounting||!data.accounts||!data.accounts[cle])return;
  var o=cpIndexComptes(data)[String(cle).toLowerCase()];if(!o)return;
  var k=o.paye?'paye':o.val?'valide':o.cram?'crame':'';if(!k)return;
  var nm=String(typeof nomCompte==='function'?nomCompte(data.accounts[cle]):cle).trim().toLowerCase();
  var autre=Object.keys(data.accounts).some(function(n){return n!==cle&&data.accounts[n]&&String(nomCompte(data.accounts[n])).trim().toLowerCase()===nm});
  (data.accounting.expenses||[]).forEach(function(e){
    if(!e||!cpAchat(e)||cpEtatManuel(e))return;
    var v=String(e.account||'').trim().toLowerCase();
    if(!(e.cle===cle||(!e.cle&&!autre&&(v===nm||v===String(cle).toLowerCase()))))return;
    e.statut=k;e.validated=k==='valide'||k==='paye';e.paidOut=k==='paye';
  });
}
/* Le statut d'une ligne d'achat : lu sur le compte qu'elle nomme (« lié »), sinon
   choisi à la main (`statut` : cours, valide, crame, paye ; les anciennes cases
   validated / paidOut en tiennent lieu). Sans rien : « à préciser ». */
function cpEtatManuel(e){
  if(e.statut==='cours'||e.statut==='valide'||e.statut==='crame'||e.statut==='paye')return e.statut;
  return e.paidOut?'paye':e.validated?'valide':'';
}
function cpIssue(I,e){
  var o=(e.cle&&I[String(e.cle).toLowerCase()])||I[String(e.account||'').trim().toLowerCase()], etat, lie=!!o;
  if(o)etat=o.paye?'paye':o.val?'valide':o.cram?'crame':'cours';
  else etat=cpEtatManuel(e);
  var nPay=0,mPay=0;
  if(o){nPay=o.nPay;mPay=o.mPay}
  else if(etat==='paye'&&e.account){var k=String(e.account).trim().toLowerCase();
    ((acctData().payouts)||[]).forEach(function(r){if(Number(r.amount)>0&&String(r.account||'').trim().toLowerCase()===k){nPay++;mPay+=Number(r.amount)||0}})}
  return {etat:etat,lie:lie,cle:o?o.cle:'',nom:o?o.nom:'',nPay:nPay,mPay:mPay,val:etat==='valide'||etat==='paye',paye:etat==='paye',cours:etat==='cours',cram:etat==='crame',sans:!etat};
}
var CP_ETATS={cours:['En cours','<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'],valide:['Validé','<path d="M5 12.5l4.5 4.5L19 7.5"/>'],
  crame:['Cramé','<path d="M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2.5 1.5-3.5 2-5 1 1.5 1.5 2 3 2-1-2-1-4 0-7z"/>'],
  paye:['Payé','<path d="M12 3.5v17M16.5 7.5c-.6-1.4-2.3-2.3-4.5-2.3-2.6 0-4.3 1.3-4.3 3.2 0 4.4 9 2.4 9 6.9 0 2-1.9 3.4-4.7 3.4-2.3 0-4.1-1-4.8-2.6"/>']};
/* Les symboles façon SF Symbols (outils/apple/symboles.js) quand ils sont là, sinon le tracé d'autrefois. */
var CP_SF={cours:'clock',valide:'checkmark',crame:'flame',paye:'money_dollar_circle',lien:'link'};
function cpSf(n,cls){return typeof jdSF==='function'?jdSF(n,cls):''}
function cpEtatIco(k){return cpSf(CP_SF[k])||'<svg viewBox="0 0 24 24" aria-hidden="true">'+((CP_ETATS[k]||[])[1]||'')+'</svg>'}
/* La pastille de la colonne Statut du journal : la capsule grise d'Apple ; seul le texte d'une issue
   qui rapporte (Validé, Payé) est vert, celui d'un compte cramé rouge (choix de l'utilisateur, 13 octobre 2026 :
   « le vert doit être représenté que pour du gain ou positif »). */
function cpStatutHTML(r){
  if(!cpAchat(r))return '<span class="cp-stp act" data-tip="'+esc(CP_NATURES[cpNature(r)])+' : pas un compte acheté">'+esc(CP_NATURES[cpNature(r)])+'</span>';
  var I=window.CP_IDX||(window.CP_IDX=cpIndexComptes(getUserData()||{})), x=cpIssue(I,r);
  var E=CP_ETATS[x.etat];
  if(E&&x.etat==='paye'&&x.nPay>0)E=[E[0]+(x.nPay>1?' ×'+x.nPay:''),E[1]];
  var tot=x.etat==='paye'&&x.nPay>0?' · '+cpPlur(x.nPay,'payout')+' pour '+cpM(x.mPay):'';
  if(x.lie)return '<button type="button" class="cp-stp '+x.etat+' lie" onclick="cpStatutCompte(\''+esc(x.cle)+'\')" data-tip="Lu sur le compte '+esc(x.nom)+tot+' — ouvrir sa fiche">'
    +cpEtatIco(x.etat)+'<span>'+E[0]+'</span>'+(cpSf('link','cp-stp-l')||'<svg class="cp-stp-l" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/></svg>')+'</button>';
  if(!x.etat)return '<button type="button" class="cp-stp vide" onclick="cpStatutMenu(event,\''+r.id+'\')" data-tip="Choisis l\'issue du compte, ou nomme-le dans « Compte » pour qu\'elle se lise seule">À préciser</button>';
  return '<button type="button" class="cp-stp '+x.etat+'" onclick="cpStatutMenu(event,\''+r.id+'\')" data-tip="Choisi à la main'+tot+' — relie-le à un compte suivi pour qu\'il se mette à jour seul">'+cpEtatIco(x.etat)+'<span>'+E[0]+'</span></button>';
}
function cpStatutCompte(cle){if(typeof openAccountPage==='function')openAccountPage(cle)}
function cpStatutMenu(ev,id){
  ev.stopPropagation();
  var vieux=document.getElementById('cp-stm');if(vieux){var meme=vieux.dataset.id===id;if(vieux._fini)vieux._fini(meme);else vieux.remove();if(meme)return}
  var r=acctData().expenses.find(function(e){return e.id===id});if(!r)return;
  var cur=cpEtatManuel(r), m=document.createElement('div');
  m.id='cp-stm';m.className='cp-stm';m.dataset.id=id;m.setAttribute('role','menu');m.setAttribute('data-casse','non');
  m.innerHTML='<div class="cp-stm-t">Issue de ce compte</div>'+['cours','valide','crame','paye'].map(function(k){
    return '<button type="button" role="menuitem" class="'+k+(cur===k?' on':'')+'" onclick="cpStatutChoisir(\''+id+'\',\''+k+'\')">'+cpEtatIco(k)+CP_ETATS[k][0]
      +(cur===k?'<span class="cp-stm-ok" aria-hidden="true">'+(cpSf('checkmark')||'✓')+'</span>':'')+'</button>'}).join('')
    +(cur?'<button type="button" role="menuitem" class="eff" onclick="cpStatutChoisir(\''+id+'\',\'\')">Effacer</button>':'')
    +cpRelierHTML(r);
  document.body.appendChild(m);
  var ouvreur=ev.currentTarget, b=ouvreur.getBoundingClientRect(), w=m.offsetWidth, h=m.offsetHeight;
  var x=Math.min(innerWidth-w-10,Math.max(10,b.left+b.width/2-w/2)), y=b.bottom+8;
  if(y+h>innerHeight-10)y=Math.max(10,b.top-h-8);
  m.style.left=x+'px';m.style.top=y+'px';
  // Le clavier tout de suite (Échap ferme le menu, jamais la feuille qui l'a ouvert ; flèches, Début, Fin) ; le clic à côté
  // après ce clic-ci. Un menu retiré (un choix) emporte ses écouteurs.
  var fini=function(rendre){
    document.removeEventListener('mousedown',fermer,true);document.removeEventListener('keydown',kd,true);
    if(m.isConnected)m.remove();
    if(rendre&&ouvreur&&ouvreur.isConnected)try{ouvreur.focus({preventScroll:true})}catch(_){}
  };
  // un clic sur le bouton qui l'a ouvert le referme (son propre clic) ; ailleurs, le menu part
  var fermer=function(e){if(!m.isConnected){fini();return}if(m.contains(e.target)||(ouvreur&&ouvreur.contains(e.target)))return;fini()};
  var kd=function(e){
    if(!m.isConnected){fini();return}
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fini(true);return}
    if(e.key==='Tab'){fini();return}
    if(/^(ArrowDown|ArrowUp|Home|End)$/.test(e.key)){
      var B=[].slice.call(m.querySelectorAll('button')), i=B.indexOf(document.activeElement);e.preventDefault();e.stopPropagation();
      var n=e.key==='Home'?0:e.key==='End'?B.length-1:Math.max(0,Math.min(B.length-1,i<0?0:i+(e.key==='ArrowDown'?1:-1)));
      if(B[n])B[n].focus();
    }
  };
  m._fini=fini;
  document.addEventListener('keydown',kd,true);
  setTimeout(function(){if(m.isConnected)document.addEventListener('mousedown',fermer,true)},0);
  var p=m.querySelector('button.on')||m.querySelector('button');if(p)try{p.focus({preventScroll:true})}catch(_){}
}
/* Après un choix du menu : le menu part (et ses écouteurs), le focus revient au statut de la feuille redessinée. */
function cpStatutFin(){var m=document.getElementById('cp-stm');if(m){if(m._fini)m._fini();else m.remove()}}
function cpStatutFocus(){var t=document.querySelector('#cpj-ov.on .cp-stp')||document.querySelector('#cpj-cote .cp-stp');if(t)try{t.focus({preventScroll:true})}catch(_){}}
/* Les comptes suivis de la même firme qui n'ont pas encore leur ligne d'achat :
   relier la ligne à l'un d'eux fait suivre le statut tout seul. */
function cpReliables(r){
  var data=getUserData()||{}, A=data.accounts||{}, k=cpFirmeCle(r.propfirm), pris={};
  (data.accounting.expenses||[]).forEach(function(e){if(e.account)pris[String(e.account).trim().toLowerCase()]=1;if(e.cle)pris[String(e.cle).toLowerCase()]=1});
  return Object.keys(A).filter(function(n){
    var a=A[n];if(!a||cpDemo(a))return false;   // un compte démo n'a pas d'achat à relier
    if(a.phase==='funded'&&a.sourceChallengeName&&A[a.sourceChallengeName])return false;
    var nm=typeof nomCompte==='function'?nomCompte(a):n;
    if(pris[String(nm).toLowerCase()]||pris[n.toLowerCase()])return false;
    var F=typeof cpaFirmeDe==='function'?cpaFirmeDe(a.propFirm):null;
    return !k||k==='_'||cpFirmeCle(F?F.nom:a.propFirm)===k||cpFirmeCle(a.propFirm)===k;
  }).slice(0,6);
}
function cpRelierHTML(r){
  var A=(getUserData()||{}).accounts||{}, L=cpReliables(r);
  if(!L.length)return '<p>Ancien compte non suivi dans l\'app : choisis son issue ici. Les comptes créés dans Challenges se mettent à jour tout seuls.</p>';
  return '<div class="cp-stm-t sep">Relier à un compte suivi</div>'+L.map(function(n){
    var a=A[n], nm=typeof nomCompte==='function'?nomCompte(a):n;
    return '<button type="button" role="menuitem" class="lien" onclick="cpRelier(\''+r.id+'\',\''+esc(n)+'\')">'+(cpSf('link')||'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/></svg>')
      +esc(nm)+'<small>'+esc(a.state==='blown'?'cramé':a.state==='passed'||a.phase==='funded'?'validé':'en cours')+'</small></button>';
  }).join('');
}
function cpRelier(id,cle){
  var r=acctData().expenses.find(function(e){return e.id===id}), a=((getUserData()||{}).accounts||{})[cle];
  cpStatutFin();
  if(!r||!a||cpDemo(a))return;
  r.account=typeof nomCompte==='function'?nomCompte(a):cle; r.cle=cle;
  delete r.statut;
  persist(); afterRowChange(); cpStatutFocus();
}
function cpStatutChoisir(id,k){
  var r=acctData().expenses.find(function(e){return e.id===id});
  cpStatutFin();
  if(!r)return;
  if(k)r.statut=k;else delete r.statut;
  // Les anciennes cases restent d'accord (carte de l'Empire, export).
  r.validated=k==='valide'||k==='paye'; r.paidOut=k==='paye';
  persist(); afterRowChange(); cpStatutFocus();
}
/* Les chiffres d'une période. */
function cpStats(exp,pay){
  var data=getUserData()||{}, I=cpIndexComptes(data);
  var S={spent:0,payout:0,achats:0,val:0,paid:0,cours:0,cram:0,sans:0,nPay:pay.length,demande:0,approx:false,firmes:{}};
  var F=function(nom){
    var k=cpFirmeCle(nom);
    return S.firmes[k]||(S.firmes[k]={cle:k,nom:cpFirmeNom(nom),spent:0,payout:0,achats:0,val:0,paid:0,nPay:0});
  };
  exp.forEach(function(e){
    var f=F(e.propfirm), v=Number(e.price)||0;
    S.spent+=v; f.spent+=v;
    if(cpAchat(e)){
      var x=cpIssue(I,e);
      S.achats++;f.achats++;
      if(x.val){S.val++;f.val++}
      if(x.paye){S.paid++;f.paid++}
      if(x.cours){S.cours++;f.cours=(f.cours||0)+1}
      if(x.sans){S.sans++;f.cours=(f.cours||0)+1}
      if(x.cram)S.cram++;
    }
  });
  pay.forEach(function(p){
    var f=F(p.propfirm), v=Number(p.amount)||0;
    S.payout+=v; f.payout+=v; f.nPay++;
    var b=Number(p.brut)||0;
    if(!(b>0)){b=(data.accounting&&typeof cptaBrutEstime==='function'?cptaBrutEstime(data,p):0)||v;S.approx=true}
    S.demande+=b;
  });
  S.net=S.payout-S.spent;
  S.frais=Math.max(0,S.demande-S.payout);
  S.liste=Object.keys(S.firmes).map(function(k){return S.firmes[k]})
    .sort(function(a,b){return (b.payout-b.spent)-(a.payout-a.spent)||b.spent-a.spent});
  return S;
}

/* Le net cumulé, mois par mois (vue globale) ou jour par jour (un mois). */
function cpCumul(kind,exp,pay){
  var pts=[];
  if(kind==='m'){
    var y=+currentMonth.slice(0,4), m=+currentMonth.slice(5,7), nb=new Date(y,m,0).getDate();
    var auj=todayISO(), fin=currentMonth===auj.slice(0,7)?+auj.slice(8,10):(currentMonth>auj.slice(0,7)?0:nb);
    var c=0;
    for(var d=1;d<=fin;d++){
      var k=currentMonth+'-'+String(d).padStart(2,'0');
      pay.forEach(function(r){if(r.date===k)c+=Number(r.amount)||0});
      exp.forEach(function(r){if(r.date===k)c-=Number(r.price)||0});
      pts.push(c);
    }
    return pts;
  }
  var cles=[...new Set(exp.concat(pay).map(function(r){return monthKey(r.date)}).filter(Boolean))].sort();
  if(!cles.length)return pts;
  var k2=cles[0], c2=0;
  while(k2<=cles[cles.length-1]){
    pay.forEach(function(r){if(monthKey(r.date)===k2)c2+=Number(r.amount)||0});
    exp.forEach(function(r){if(monthKey(r.date)===k2)c2-=Number(r.price)||0});
    pts.push(c2); k2=nextMonthKey(k2);
  }
  return pts;
}
function cpCourbe(pts){
  if(pts.length<2)return '';
  var W=320,H=64,lo=Math.min(0,...pts),hi=Math.max(0,...pts),sp=(hi-lo)||1;
  var x=function(i){return 2+(W-4)*i/(pts.length-1)}, y=function(v){return 4+(H-8)*(1-(v-lo)/sp)};
  var P=pts.map(function(v,i){return [x(i),y(v)]});
  var d=typeof chLisse==='function'?chLisse(P):'M'+P.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' L');
  var z=y(0), fin=pts[pts.length-1], col=fin>=0?'var(--cp-in)':'var(--cp-out)';
  return '<svg class="cp-courbe" viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'
    +'<defs><linearGradient id="cp-cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D4AF37" stop-opacity=".32"/><stop offset="1" stop-color="#D4AF37" stop-opacity="0"/></linearGradient></defs>'
    +'<line x1="2" x2="'+(W-2)+'" y1="'+z.toFixed(1)+'" y2="'+z.toFixed(1)+'" class="cp-courbe-z"/>'
    +'<path d="'+d+' L'+x(pts.length-1).toFixed(1)+','+z.toFixed(1)+' L2,'+z.toFixed(1)+' Z" fill="url(#cp-cg)"/>'
    +'<path d="'+d+'" class="cp-courbe-l"/>'
    +'<circle cx="'+x(pts.length-1).toFixed(1)+'" cy="'+y(fin).toFixed(1)+'" r="3.5" style="fill:'+col+'"/>'
    +'</svg>';
}
/* L'anneau d'Activité d'Apple (outils/apple/apple-ui.js) : la réussite en deux parts, les évaluations
   validées en vert, celles qui ont cramé en rouge ; sans le socle, un anneau simple d'autrefois. */
function cpAnneau(p,parts,centre,lib){
  if(typeof apAnneau==='function')return apAnneau(parts&&parts.some(function(x){return x.v>0})?parts:0,{w:64,ep:12,c:centre,lib:lib,cls:'cp-an'});
  var v=Math.max(0,Math.min(100,p||0));
  return '<svg class="cp-anneau" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15.9155" class="f"/>'
    +(v>0?'<circle cx="20" cy="20" r="15.9155" class="v" stroke-dasharray="'+v.toFixed(2)+' '+(100-v).toFixed(2)+'" stroke-dashoffset="25"/>':'')
    +'</svg>'+(centre?'<b>'+centre+'</b>':'');
}
/* La piste de progression d'Apple : une capsule opaque, la part faite pleine. */
function cpPiste(p,t,cls){
  if(typeof apProg==='function')return apProg(p,{t:t,h:8,cls:cls});
  return '<span class="cp-pg '+(cls||'')+'"><i class="'+(t==='neg'?'out':'in')+'" style="width:'+(Math.max(0,Math.min(1,p||0))*100).toFixed(1)+'%"></i></span>';
}
var CP_ICO={
  in:'<path d="M12 4v12M6.5 10.5L12 16l5.5-5.5"/><path d="M5 20h14"/>',
  out:'<path d="M12 16V4M6.5 9.5L12 4l5.5 5.5"/><path d="M5 20h14"/>',
  cible:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>',
  part:'<path d="M12 3v9l7.8 4.5"/><circle cx="12" cy="12" r="9"/>',
  roi:'<path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/>',
  // « loupe » (et plus « q ») : la table commune des symboles lit « q » comme un point d'interrogation.
  loupe:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  doc:'<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  csv:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  g:'<path d="M15 6l-6 6 6 6"/>', d:'<path d="M9 6l6 6-6 6"/>'
};
function cpIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(CP_ICO[k]||'')+'</svg>'}

/* ─── La page ─── */
function cptaVue(kind){
  var host=document.getElementById(kind==='m'?'cp-m':'cp-g');
  if(!host)return;
  // La vue d'ensemble et le journal partagent l'hôte de la vue globale : arrivée par le menu (ou la palette), la page
  // s'ouvre sur la vue d'ensemble ; un choix de la barre (cpVue) garde le journal.
  if(kind==='g'){if(window.cpEntree&&!CP._garder)CP.vue='g';CP._garder=0}
  try{if(cpRattraperLiens(getUserData()))persist()}catch(e){console.error('compta, liens :',e)}
  var vj=kind==='g'&&CP.vue==='j', vk=kind==='m'?'m':vj?'j':'g';
  window.CP_IDX=cpIndexComptes(getUserData()||{});
  var st=CP[kind], L=cpLignes(kind), S=cpStats(L.exp,L.pay);
  var a=acctData(), vide=!a.expenses.length&&!a.payouts.length;
  var cle=kind==='m'?currentMonth:CP.vue+'|'+CP.g.per, avant=(CP._cle||(CP._cle={}))[kind];
  var anime=!!window.cpEntree||avant!==cle, dir=kind==='m'&&avant&&avant!==cle?(cle>avant?1:-1):0; window.cpEntree=0; CP._cle[kind]=cle;

  // ── En-tête : titre, période, ajouts.
  var titre='Comptabilité', sous, choix='';
  if(kind==='m'){
    sous=monthLabel(currentMonth)+' · '+cpPlur(L.exp.length,'dépense')+' · '+cpPlur(L.pay.length,'payout');
    choix='<div class="cp-nav" role="group" aria-label="Mois">'
      +'<button type="button" class="cp-rond" onclick="cpMois(-1)" aria-label="Mois précédent" data-tip="Mois précédent">'+cpIco('g')+'</button>'
      +'<span class="cp-mois-l" aria-live="polite">'+esc(monthLabel(currentMonth))+'</span>'
      +'<button type="button" class="cp-rond" onclick="cpMois(1)" aria-label="Mois suivant" data-tip="Mois suivant">'+cpIco('d')+'</button>'
      +'<button type="button" class="cp-auj'+(currentMonth===todayISO().slice(0,7)?' on':'')+'" onclick="selectMonth(todayISO().slice(0,7))">Ce mois-ci</button></div>';
  }else{
    var ans=[...new Set(a.expenses.concat(a.payouts).map(function(r){return String(r.date||'').slice(0,4)}).filter(function(x){return /^\d{4}$/.test(x)}))].sort().reverse();
    var estMois=/^\d{4}-\d{2}$/.test(st.per);
    if(st.per!=='tout'&&st.per!=='12'&&!estMois&&ans.indexOf(st.per)<0)st.per='tout';
    var opts=[['tout','Tout'],['12','12 mois']].concat(ans.map(function(y){return [y,y]}));
    // Un mois venu de « Mois par mois » (« Tout le mois dans le journal ») : un choix de plus, en tête.
    if(estMois)opts.unshift([st.per,monthLabel(st.per)]);
    sous=st.per==='tout'?'Toutes périodes':st.per==='12'?'Les 12 derniers mois':estMois?monthLabel(st.per):'Année '+st.per;
    choix='<div class="cp-rail" role="group" aria-label="Période">'+opts.map(function(o){
      return '<button type="button" class="'+(st.per===o[0]?'on':'')+'" aria-pressed="'+(st.per===o[0])+'" onclick="cpPeriode(\''+o[0]+'\')">'+o[1]+'</button>'}).join('')+'</div>';
  }
  // La vue : Vue d'ensemble · Mois par mois · Journal (le sélecteur segmenté d'Apple), à côté de la période ou du mois.
  // (au téléphone, « Mois par mois » se dit « Mois » : les trois tiennent sur une ligne)
  var V=[['g','square_grid_2x2','Vue d’ensemble',''],['m','calendar','Mois par mois','Mois'],['j','list_bullet','Journal','']];
  var vue='<div class="cp-vue" role="radiogroup" aria-label="Vue de la comptabilité" onkeydown="cpVueTouche(event,\''+vk+'\')">'
    +V.map(function(v){var on=v[0]===vk;
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-vue="'+v[0]+'" onclick="cpVue(\''+v[0]+'\')"'+(v[3]?' aria-label="'+v[2]+'"':'')+'>'+cpSf(v[1],'cp-vue-i')
        +(v[3]?'<span class="cp-vue-l">'+v[2]+'</span><span class="cp-vue-c" aria-hidden="true">'+v[3]+'</span>':v[2])+'</button>'}).join('')+'</div>';
  var tete='<header class="cp-tete"><div class="cp-tete-t"><div class="cp-sur">Mon argent</div>'
    +'<h1 class="cp-titre">'+esc(titre)+'</h1><p class="cp-sous">'+esc(sous)+'</p></div>'
    +'<div class="cp-tete-a">'
    +'<button type="button" class="cp-btn" onclick="cpbOuvrir()" data-tip="Un document propre, en $ et en €, à donner à ton comptable">'+cpIco('doc')+'Bilan</button>'
    +'<button type="button" class="cp-btn" onclick="cpaOuvrir(\'factures\',\''+kind+'\',CP[\''+kind+'\'].ong===\'pay\'?\'pay\':\'dep\')" data-tip="Une capture de ton historique de commandes, des factures, un relevé de banque ou un tableau">'+cpIco('csv')+'Importer</button>'
    +'<button type="button" class="cp-btn" onclick="cpaOuvrir(\'rapide\',\''+kind+'\',\'dep\')">'+cpIco('plus')+'Dépense</button>'
    +'<button type="button" class="cp-btn cp-or" onclick="cpaOuvrir(\'rapide\',\''+kind+'\',\'pay\')">'+cpIco('plus')+'Payout</button></div></header>'
    +'<div class="cp-barre">'+vue+choix+'</div>';

  // ── Le journal entier : sa vue à lui (la liste et, sur un grand écran, la feuille « Modifier » à côté).
  if(vj){
    host.innerHTML=tete+cpJournalPageHTML();
    cpJournal('g');
    cpAnimer(host,anime,0);
    cpjMaj();
    return;
  }

  // ── Le rail des mois (vue mensuelle) : une colonne par mois, payouts en haut, dépenses en bas.
  var rail='';
  if(kind==='m')rail=cpRailMois();

  // ── Le bilan. Le ton suit le net : un gain en vert, une perte en rouge, l'équilibre (0 $ après des
  //    mouvements) en orange ; une période sans rien reste neutre (ce n'est pas un équilibre).
  var pos=S.net>=0, roi=S.spent>0?S.payout/S.spent:0, rien=!S.spent&&!S.payout;
  var ton=rien?'vide':S.net>0?'pos':S.net<0?'neg':'nul';
  var maxB=Math.max(S.payout,S.spent,1);
  var etat;
  if(rien)etat='<span class="cp-etat">Rien sur cette période</span>';
  else if(S.net>0)etat='<span class="cp-etat ok">'+(S.spent?'Rentable · seuil dépassé de '+cpM(S.net):'Rentable')+'</span>';
  else if(!S.net)etat='<span class="cp-etat eq">À l’équilibre · les payouts couvrent les dépenses</span>';
  else etat='<span class="cp-etat ko">Encore '+cpM(-S.net)+' pour rentrer dans tes frais · '+Math.round(S.payout/S.spent*100)+' %</span>';
  // L'argent en route : les payouts demandés qui ne sont pas encore arrivés (l'orange de ce qui attend) ; un clic les montre.
  var mAtt=L.att.reduce(function(s,r){return s+(Number(r.amount)||0)},0);
  if(L.att.length)etat+='<button type="button" class="cp-etat eq cp-att" onclick="cpAttenteVoir()" data-tip="Demandés à tes prop firms, pas encore arrivés sur ton compte : ils n’entrent pas dans « Encaissé »">'
    +cpSf('clock')+'<span>En attente · '+cpM(mAtt)+' · '+cpPlur(L.att.length,'payout')+'</span></button>';
  var compare='';
  if(kind==='m'){
    var prev=(function(){var y=+currentMonth.slice(0,4),m=+currentMonth.slice(5,7)-1;if(m<1){m=12;y--}return y+'-'+String(m).padStart(2,'0')})();
    var aa=acctData(), np=aa.payouts.filter(function(r){return monthKey(r.date)===prev&&!cpAttente(r)}).reduce(function(s,r){return s+(Number(r.amount)||0)},0)
      -aa.expenses.filter(function(r){return monthKey(r.date)===prev}).reduce(function(s,r){return s+(Number(r.price)||0)},0);
    var dlt=S.net-np;
    if(np||S.net)compare='<span class="cp-cmp '+(dlt>=0?'ok':'ko')+'">'+(dlt>=0?'▲ ':'▼ ')+cpM(Math.abs(dlt))+' <small>vs '+esc(monthLabel(prev).split(' ')[0].toLowerCase())+'</small></span>';
  }
  var B=cpSeries(kind,L.exp,L.pay);
  var moisG=kind==='g'&&/^\d{4}-\d{2}$/.test(st.per)?st.per:'';
  var mot=kind==='m'?monthLabel(currentMonth).split(' ')[0]:moisG?monthLabel(moisG).split(' ')[0]:(st.per==='tout'?'Bilan':st.per==='12'?'12 mois':st.per);
  // Le mot géant reste (un par page, dans le pupitre du haut) ; plus de point « en direct », de sol ni de halo.
  var bilan='<div class="cp-bilan '+(pos?'pos':'neg')+'" data-carre>'
    +'<span class="cp-s-mot" aria-hidden="true">'+esc(mot)+'</span>'
    +'<div class="cp-b-g">'
      +'<div class="cp-lab">Bilan net '+compare+'</div>'
      +'<div class="cp-net" data-cpv="'+S.net+'" data-signe="1">'+cpM(S.net,true)+'</div>'
      +'<div class="cp-roi">'+(S.spent>0?'Pour 1 $ investi, <b>'+cpNb(roi,2)+' $</b> encaissés':'Payouts reçus moins dépenses')+'</div>'
      +'<div class="cp-bal">'
        +'<div class="cp-bal-l'+(S.payout?'':' z')+'"><span>Encaissé</span>'+cpPiste(S.payout/maxB,'pos','cp-bal-t')+'<b>'+cpM(S.payout)+'</b></div>'
        +'<div class="cp-bal-l'+(S.spent?'':' z')+'"><span>Dépensé</span>'+cpPiste(S.spent/maxB,'neg','cp-bal-t')+'<b>'+cpM(S.spent)+'</b></div>'
      +'</div>'+etat
    +'</div>'
    +'<div class="cp-b-d">'+cpCourbeHTML(B,kind==='m'||moisG?'m':kind)+cpCodeHTML(B)+'</div>'
    +'</div>';

  // ── Les instruments.
  var fini=S.achats-S.cours-S.sans, pv=fini>0?Math.round(S.val/fini*100):0, pp=S.val?Math.round(S.paid/S.val*100):0;
  var pf=S.demande>0?Math.round(S.frais/S.demande*100):0;
  // chaque tuile à sa propre échelle (comme les petits graphiques de Santé) : les dépenses, à l'échelle des payouts, n'étaient plus qu'un pointillé
  var der=B.b.slice(-12), mxp=Math.max(1,...der.map(function(x){return x.p})), mxd=Math.max(1,...der.map(function(x){return x.d}));
  var mini=function(c){var mx=c==='in'?mxp:mxd;return '<span class="cp-mb" aria-hidden="true" data-carre>'+der.map(function(x,i){var v=Math.max(0,c==='in'?x.p:x.d);return '<i class="'+(v?c:'z')+'" style="--h:'+(v?Math.max(8,v/mx*100):0).toFixed(0)+'%;--k:'+i+'"></i>'}).join('')+'</span>'};
  var tuile=function(cls,ico,lab,val,num,sub,extra){
    return '<div class="cp-tu '+cls+'" data-carre><div class="cp-tu-h"><span class="cp-tu-i">'+cpIco(ico)+'</span>'+lab+'</div>'
      +'<div class="cp-tu-v"'+(num!=null?' data-cpv="'+num+'"':'')+'>'+val+'</div><div class="cp-tu-s">'+sub+'</div>'+(extra||'')+'</div>';
  };
  var tuiles=tuile('in'+(S.payout?'':' z'),'in','Payouts reçus',cpM(S.payout),S.payout,S.nPay?cpPlur(S.nPay,'versement')+' · moy. '+cpM(S.payout/S.nPay):'Aucun versement',mini('in'))
    +tuile('out'+(S.spent?'':' z'),'out','Dépenses',cpM(S.spent),S.spent,S.achats?cpPlur(S.achats,'compte acheté','comptes achetés')+' · moy. '+cpM(S.spent/Math.max(1,L.exp.length)):(L.exp.length?cpPlur(L.exp.length,'ligne'):'Aucune dépense'),mini('out'))
    // Pour 1 $ investi : la piste dit la part de tes frais que les payouts couvrent (pleine dès que c'est rentabilisé).
    +'<div class="cp-tu roi '+(!S.spent?'z':roi>=1?'ok':'ko')+'" data-carre><div class="cp-tu-h"><span class="cp-tu-i">'+cpIco('roi')+'</span>Pour 1 $ investi</div>'
      +'<div class="cp-tu-v">'+(S.spent>0?cpNb(roi,2)+' <small>$</small>':'—')+'</div>'
      +'<div class="cp-tu-s">'+(S.spent>0?(roi>=1?'rentabilisé ×'+cpNb(roi,1):'encore '+Math.round((1-roi)*100)+' % pour rentrer dans tes frais'):'Aucune dépense')+'</div>'
      +'<span class="cp-jg2" role="img" aria-label="'+(S.spent>0?Math.round(Math.min(1,roi)*100)+' % de tes frais couverts':'Aucune dépense')+'">'+cpPiste(S.spent>0?Math.min(1,roi):0,roi>=1?'pos':'neg')+'</span></div>'
    +'<div class="cp-tu reu" data-carre><div class="cp-tu-h"><span class="cp-tu-i">'+cpIco('cible')+'</span>Réussite</div>'
      +'<div class="cp-reu" data-tip="Évaluations validées sur les comptes terminés (hors comptes en cours et statuts à préciser)"><div class="cp-reu-a">'
        +cpAnneau(pv,[{v:S.val,t:'pos'},{v:Math.max(0,fini-S.val),t:'neg'}],'<b>'+(fini>0?pv+' %':'—')+'</b>',fini>0?S.val+' validées, '+Math.max(0,fini-S.val)+' cramées':'Aucune évaluation terminée')+'</div>'
      +'<div class="cp-reu-t"><span><b>'+S.val+'</b> / '+fini+' éval validées</span>'
      +(S.cours?'<span><b>'+S.cours+'</b> en cours</span>':'')
      +(S.sans?'<button type="button" class="cp-reu-p" onclick="cpqOuvrir(\''+kind+'\')" data-tip="Choisis l’issue de chaque achat, un par un : ton taux de réussite devient exact"><b>'+S.sans+'</b> à préciser'+cpSf('chevron_right')+'</button>':'')
      +'<span><b>'+S.paid+'</b> / '+S.val+' financés payés'+(S.val?' · '+pp+' %':'')+'</span></div></div></div>'
    +'<div class="cp-tu part" data-carre'+(S.approx?' data-tip="Le demandé non saisi est estimé avec le profit split du comparateur"':'')+'><div class="cp-tu-h"><span class="cp-tu-i">'+cpIco('part')+'</span>Part des firmes</div>'
      +'<div class="cp-tu-v">'+(S.approx&&S.frais?'≈ ':'')+cpM(S.frais)+'</div>'
      +'<div class="cp-tu-s">'+(S.nPay?(pf?pf+' % du demandé · ':'')+'demandé '+cpM(S.demande)+', reçu '+cpM(S.payout):'Profit split et frais de retrait')+'</div>'
      +(S.demande>0?'<span class="cp-split2" role="img" aria-label="'+(100-pf)+' % du demandé reçu">'+cpPiste((100-pf)/100,'pos')+'</span>':'')+'</div>';

  // ── Le graphique.
  var gid=kind==='m'?'m-chart':'g-chart';
  var graphe='<section class="chart-card cp-graphe"><div class="cp-st"><h2>'+(kind==='m'||moisG?'Jour par jour':'Mois après mois')+'</h2></div><div id="'+gid+'"></div></section>';

  // ── Les prop firms (à gauche) : quatre, puis les autres d'un clic ; un clic sur une firme ouvre son journal.
  var maxF=Math.max(1,...S.liste.map(function(f){return Math.max(f.payout,f.spent)}));
  // Au téléphone, les firmes défilent en largeur (toutes) ; ailleurs, quatre, puis les autres d'un clic.
  var tel=!!(window.matchMedia&&matchMedia('(max-width:640px)').matches);
  var nF=S.liste.length, tout=tel||!!CP.fTout[kind], vusF=tout?S.liste:S.liste.slice(0,4);
  var firmes=nF?'<div class="cp-firmes">'+vusF.map(function(f,ix){
    var n=f.payout-f.spent, nom=f.nom||'Sans prop firm', fin=f.achats-(f.cours||0);
    // Une carte de verre sans liseré, sans rang en filigrane ni inclinaison : le net dit tout (vert ou rouge).
    return '<button type="button" class="cp-f '+(n>0?'pos':n<0?'neg':'nul')+'" style="--r:'+ix+'" onclick="cpFirme(\''+kind+'\',\''+esc(f.cle)+'\')" data-tip="Ouvrir le journal de '+esc(nom)+'">'
      +'<span class="cp-f-h">'+(fLogo(nom)||'<span class="jd-flogo vide"></span>')+'<span class="cp-f-nm"><b>'+esc(nom)+'</b><small>'
        +[f.achats?cpPlur(f.achats,'compte'):'',f.nPay?cpPlur(f.nPay,'payout'):''].filter(Boolean).join(' · ')+'</small></span>'
        +(f.spent>0&&f.payout>0?'<span class="cp-x">×'+cpNb(f.payout/f.spent,1)+'</span>':'')+'</span>'
      +'<span class="cp-f-n" data-cpv="'+n+'" data-signe="1">'+cpM(n,true)+'</span>'
      +'<span class="cp-f-bal" aria-hidden="true"><span class="g"><i class="out" style="--l:'+(f.spent/maxF*100).toFixed(1)+'%"></i></span><span class="d"><i class="in" style="--l:'+(f.payout/maxF*100).toFixed(1)+'%"></i></span></span>'
      +'<span class="cp-f-m"><span class="out">'+cpM(f.spent)+' dépensés</span><span class="in">'+cpM(f.payout)+' reçus</span></span>'
      +(fin>0?'<span class="cp-f-p"><span>'+Math.round(f.val/fin*100)+' % validés</span>'+(f.val?'<span>'+f.paid+' / '+f.val+' payés</span>':'')+'</span>':'')
      +'</button>';
}).join('')+'</div>'
    +(nF>4&&!tel?'<button type="button" class="cp-btn sm cp-f-tout" aria-expanded="'+tout+'" onclick="cpFirmesTout(\''+kind+'\')">'+(tout?'Réduire':'Voir les '+(nF-4)+' autres')+'</button>':'')
    :'<div class="cp-vide">Tes prop firms apparaîtront ici dès la première dépense ou le premier payout.</div>';
  var secF='<section class="cp-sec cp-duo-f"><div class="cp-st"><h2>Par prop firm</h2>'+(nF?'<span>'+cpPlur(nF,'firme')+'</span>':'')+'</div>'+firmes+'</section>';

  // ── Les dernières opérations (à droite) : dépenses et payouts mêlés, du plus récent ; un clic ouvre la feuille « Modifier ».
  var secO='<section class="cp-sec cp-duo-o cp-ops" id="cp-ops-'+kind+'">'+cpOpsHTML(kind,L)+'</section>';

  var sans=typeof cpaComptesSansAchat==='function'?cpaComptesSansAchat().length:0;
  // Les dépenses d'avant Minotor (retour d'un client, 16 octobre 2026 : il ne savait pas comment les rentrer) : le panneau
  // entier sur une comptabilité vide, en plus court tant que des comptes n'ont pas leur ligne d'achat ou qu'il y a peu de
  // dépenses (« Masquer » le range jusqu'à ce qu'un compte de plus manque).
  var passe='';
  if(vide&&kind==='g')passe=cpPasseHTML(kind,sans,true);
  else if(kind==='g'&&(sans>0||a.expenses.length<5)&&!(CP.passeN!=null&&sans<=CP.passeN))passe=cpPasseHTML(kind,sans,false);
  host.innerHTML=tete+rail+passe+'<section class="cp-hero cp-salle '+ton+'" data-carre>'+bilan+tuiles+'</section>'
    +'<div class="cp-duo">'+secF+secO+'</div>'+graphe;

  if(kind==='m')renderMonthChart(L.exp,L.pay);
  else if(moisG)renderMonthChart(L.exp,L.pay,moisG,'g-chart');
  else renderChart(L.exp.slice().reverse(),L.pay.slice().reverse(),'g-chart');
  if(kind==='m'){var r=host.querySelector('.cp-mo.on');if(r&&r.parentNode)r.parentNode.scrollLeft=r.offsetLeft-r.parentNode.clientWidth/2+r.offsetWidth/2}
  cpLier(host);
  cpAnimer(host,anime,dir);
  cpjMaj();
}

/* La vue de la comptabilité : Vue d'ensemble · Mois par mois · Journal (les flèches du clavier passent de l'une à l'autre).
   Le journal vit dans l'hôte de la vue globale ; un choix ici le garde (CP._garder), le menu ramène à la vue d'ensemble. */
function cpVue(k){
  if(k==='m'){switchView('compta-mensuel');return}
  CP.vue=k==='j'?'j':'g';CP._garder=1;
  if(typeof currentView!=='undefined'&&currentView==='compta-global'){window.cpEntree=1;renderGlobal();window.scrollTo(0,0)}
  else switchView('compta-global');
}
function cpVueTouche(e,k){
  var O=['g','m','j'],i=O.indexOf(k),n;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')n=O[Math.min(2,i+1)];
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=O[Math.max(0,i-1)];
  else if(e.key==='Home')n='g';else if(e.key==='End')n='j';else return;
  e.preventDefault();
  if(n===k)return;
  cpVue(n);
  setTimeout(function(){var b=document.querySelector((n==='m'?'#cp-m':'#cp-g')+' .cp-vue [aria-checked=true]');if(b)try{b.focus({preventScroll:true})}catch(_){}},40);
}
/* « Ajoute tes dépenses passées » : déposer une capture de son historique de commandes (chaque achat devient une ligne,
   outils/compta/ajout.js), ou les trois autres façons — ses comptes Minotor sans ligne d'achat, un tableau collé, une par
   une —, et, sur une comptabilité vide, comment faire en trois temps. */
function cpPasseHTML(kind,sans,complet){
  var tu=function(o,sf,t,d,n){return '<button type="button" class="cp-pa-t" onclick="cpaOuvrir(\''+o+'\',\''+kind+'\',\'dep\')">'
    +'<span class="cp-pa-ti">'+cpSf(sf)+'</span><span class="cp-pa-tt"><b>'+t+'</b><span>'+d+'</span></span>'+(n?'<em>'+n+'</em>':'')+cpIco('d')+'</button>'};
  return '<section class="cp-passe'+(complet?' complet':'')+'" aria-labelledby="cp-pa-t-'+kind+'">'
    +'<div class="cp-pa-h"><span class="cp-pa-i">'+cpSf('tray_arrow_down')+'</span><div class="cp-pa-ht"><h2 id="cp-pa-t-'+kind+'">'+(complet?'Ajoute tes dépenses passées':'Il te manque des dépenses passées ?')+'</h2>'
      +'<p>'+(complet?'Tout ce que tu as déjà payé à tes prop firms, sans tout saisir à la main.':'Une capture de ton historique de commandes suffit : chaque achat devient une ligne.')+'</p></div>'
      +(complet?'':'<button type="button" class="cp-pa-x" onclick="cpPasseMasquer('+sans+')" aria-label="Masquer ce panneau" data-tip="Masquer">'+cpSf('xmark')+'</button>')+'</div>'
    +'<label class="cp-depot"><input type="file" multiple accept="application/pdf,image/*,.txt,.eml" hidden onchange="cpPasseFichiers(\''+kind+'\',this.files);this.value=\'\'"/>'
      +'<span class="cp-depot-i">'+cpSf('photo')+'</span><span class="cp-depot-t"><b>Dépose une capture de ton historique de commandes</b>'
      +'<span>ou une facture, un PDF, un relevé de banque : tu relis les lignes trouvées, puis tu enregistres</span></span><em class="cp-btn sm">Choisir un fichier</em></label>'
    +'<div class="cp-pa-l">'
      +(sans?tu('comptes','creditcard','Depuis tes comptes Minotor',cpPlur(sans,'compte')+' sans ligne d’achat, au prix du comparateur',String(sans)):'')
      +tu('coller','rectangle_grid_1x2','Colle un tableau','Excel, Google Sheets, Notion ou un CSV')
      +tu('rapide','bolt','Une par une','5 × Apex 50K le même jour ? Une seule saisie')
    +'</div>'
    +(complet?'<ol class="cp-pa-c"><li><b>1</b><span>Ouvre ton historique d’achats chez ta prop firm (Orders, Billing, Invoices), ou ton relevé de banque</span></li>'
      +'<li><b>2</b><span>Fais une capture d’écran : dix achats d’un coup, c’est très bien</span></li><li><b>3</b><span>Dépose-la ici : tu relis les lignes, puis tu enregistres</span></li></ol>':'')
    +'</section>';
}
function cpPasseFichiers(kind,files){
  var L=Array.prototype.slice.call(files||[]);if(!L.length)return;
  cpaOuvrir('factures',kind,'dep');
  setTimeout(function(){if(typeof cpaFichiers==='function')cpaFichiers(L)},60);
}
function cpPasseMasquer(n){CP.passeN=n;cpSauver();cpRendre(typeof currentView!=='undefined'&&currentView==='compta-mensuel'?'m':'g')}

/* L'arrivée : le pupitre se pose, la courbe se trace, les barres poussent, les chiffres comptent, les firmes
   et le journal arrivent en cascade ; changer de mois tourne la page. Rien en mouvement réduit. */
function cpCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function cpAnimer(host,anime,dir){
  host.classList.remove('cp-anim','cp-glisse-d','cp-glisse-g');
  if(!anime||cpCalme())return;
  void host.offsetWidth;
  host.classList.add('cp-anim');if(dir)host.classList.add(dir>0?'cp-glisse-d':'cp-glisse-g');
  clearTimeout(host._cpT);host._cpT=setTimeout(function(){host.classList.remove('cp-anim','cp-glisse-d','cp-glisse-g')},2600);
  cpCompter(host);
}
/* Les séries du pupitre : un mois par colonne (vue globale) ou un jour (un mois). */
function cpSeries(kind,exp,pay){
  var b=[], fin=0, idx={};
  var ajoute=function(k,lab){idx[k]=b.length;b.push({k:k,lab:lab,p:0,d:0})};
  var M=kind==='m'?currentMonth:(/^\d{4}-\d{2}$/.test(CP.g.per)?CP.g.per:'');
  if(M){
    var y=+M.slice(0,4), m=+M.slice(5,7), nb=new Date(y,m,0).getDate(), auj=todayISO();
    fin=M===auj.slice(0,7)?+auj.slice(8,10):(M>auj.slice(0,7)?0:nb);
    for(var d=1;d<=nb;d++)ajoute(M+'-'+String(d).padStart(2,'0'),d+' '+monthLabel(M).split(' ')[0].toLowerCase());
    pay.forEach(function(r){var i=idx[r.date];if(i!=null)b[i].p+=Number(r.amount)||0});
    exp.forEach(function(r){var i=idx[r.date];if(i!=null)b[i].d+=Number(r.price)||0});
    b.forEach(function(x,i){if((x.p||x.d)&&i+1>fin)fin=i+1});
  }else{
    var cles=[...new Set(exp.concat(pay).map(function(r){return monthKey(r.date)}).filter(function(k){return /^\d{4}-\d{2}$/.test(k)}))].sort();
    if(cles.length){var k=cles[0];while(k<=cles[cles.length-1]&&b.length<240){ajoute(k,monthLabel(k));k=nextMonthKey(k)}}
    pay.forEach(function(r){var i=idx[monthKey(r.date)];if(i!=null)b[i].p+=Number(r.amount)||0});
    exp.forEach(function(r){var i=idx[monthKey(r.date)];if(i!=null)b[i].d+=Number(r.price)||0});
    fin=b.length;
  }
  var c=0;b.forEach(function(x,i){if(i<fin){c+=x.p-x.d;x.c=c}});
  return {b:b,fin:fin,kind:M?'m':kind};
}
/* La courbe du net cumulé : un point par colonne qui a bougé, viseur et bulle au survol. */
function cpCourbeHTML(B,kind){
  var b=B.b, n=b.length, pts=b.slice(0,B.fin);
  if(!pts.length||!pts.some(function(x){return x.p||x.d}))return '<div class="cp-c vide"><span>'+(kind==='m'?'Rien encore ce mois-ci':'Rien sur cette période')+'</span></div>';
  var vs=pts.map(function(x){return x.c}), lo=Math.min(0,...vs), hi=Math.max(0,...vs), sp=(hi-lo)||1;
  var X=function(i){return (i+.5)/n*600}, Y=function(v){return 8+(hi-v)/sp*124};
  var lig=pts.map(function(x,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(x.c).toFixed(1)}).join(' ');
  var y0=Y(0).toFixed(1);
  var der=pts.length-1, q=0;
  // La courbe façon Bourse : un trait plein, la ligne de zéro en filet ; les points ne servent qu'au viseur.
  return '<div class="cp-c"><svg viewBox="0 0 600 140" preserveAspectRatio="none" aria-hidden="true">'
    +'<line x1="0" x2="600" y1="'+y0+'" y2="'+y0+'" class="z"/>'
    +'<path d="'+lig+'" class="ligne" pathLength="1" vector-effect="non-scaling-stroke"/></svg>'
    +'<i class="cp-c-x" aria-hidden="true"></i><span class="cp-c-tip" aria-hidden="true"></span>'
    +pts.map(function(x,i){if(!(x.p||x.d)&&i!==der)return '';
      return '<i class="cp-c-pt'+(i===der?' fin':'')+'" data-k="'+x.k+'" data-lab="'+esc(x.lab)+'" data-n="'+(x.p-x.d)+'" data-c="'+x.c+'" style="left:'+(X(i)/6).toFixed(2)+'%;top:'+(Y(x.c)/1.4).toFixed(2)+'%;--q:'+(q++)+'"></i>'}).join('')
    +'</div>';
}
/* Le code-barres : payouts au-dessus de zéro, dépenses en dessous, une colonne par mois (ou jour). */
function cpCodeHTML(B){
  // un mois de remboursements plus gros que ses dépenses n'a pas de barre en dessous (pas de barre à l'envers)
  var mx=Math.max(1,...B.b.map(function(x){return Math.max(x.p,x.d)}));
  return '<div class="cp-code" aria-hidden="true" data-carre>'+B.b.map(function(x,i){
    return '<i data-k="'+x.k+'" style="--q:'+i+'"><b class="in" style="--h:'+(x.p?Math.max(5,x.p/mx*100):0).toFixed(0)+'%"></b><b class="out" style="--h:'+(x.d>0?Math.max(5,x.d/mx*100):0).toFixed(0)+'%"></b></i>'}).join('')+'</div>';
}
/* Les liens : survoler la courbe ou une barre allume la colonne (la carte d'une firme ne suit plus la souris). */
function cpLier(host){
  var allume=function(k,on){if(k)host.querySelectorAll('.cp-salle [data-k="'+k+'"]').forEach(function(e){e.classList.toggle('lie',on)})};
  var cour=null, poser=function(k){if(cour===k)return;allume(cour,false);cour=k;allume(k,true)};
  var c=host.querySelector('.cp-c:not(.vide)');
  if(c){
    var pts=[].slice.call(c.querySelectorAll('.cp-c-pt')), x=c.querySelector('.cp-c-x'), tip=c.querySelector('.cp-c-tip');
    var montre=function(b){if(!b)return;var nn=+b.getAttribute('data-n'), cc=+b.getAttribute('data-c');
      c.classList.add('vise');x.style.left=b.style.left;tip.style.left=b.style.left;tip.style.top=b.style.top;
      tip.classList.toggle('g',parseFloat(b.style.left)>68);
      tip.innerHTML='<small>'+esc(b.getAttribute('data-lab'))+'</small><b class="'+(nn>=0?'v':'r')+'">'+cpM(nn,true)+'</b><em>net cumulé '+cpM(cc,true)+'</em>';
      poser(b.getAttribute('data-k'))};
    c.onpointermove=function(e){var q=c.getBoundingClientRect(), r=(e.clientX-q.left)/q.width*100, best=null, bd=1e9;
      pts.forEach(function(p){var d=Math.abs(parseFloat(p.style.left)-r);if(d<bd){bd=d;best=p}});montre(best)};
    c.onpointerleave=function(){c.classList.remove('vise');poser(null)};
    host.querySelectorAll('.cp-code i[data-k]').forEach(function(i){
      i.onpointerenter=function(){var p=pts.find(function(p){return p.getAttribute('data-k')===i.getAttribute('data-k')});if(p)montre(p);else poser(i.getAttribute('data-k'))};
      i.onpointerleave=function(){c.classList.remove('vise');poser(null)};
      if(host.id==='cp-g')i.onclick=function(){currentMonth=i.getAttribute('data-k');switchView('compta-mensuel')};
    });
  }
  // Plus de halo qui suit la souris ni de carte qui s'incline (choix de l'utilisateur : le style d'Apple).
}

/* Les lignes qui se regroupent dans le journal : un lot, ou des achats
   identiques (même jour, même firme, même prix, même note). */
function cpGroupeCle(r){
  if(r.lot)return 'L'+r.lot;
  if(r.price==null)return '';
  return 'A'+(r.date||'')+'|'+cpFirmeCle(r.propfirm)+'|'+(Number(r.price)||0)+'|'+String(r.comment||'').trim().toLowerCase();
}
var CP_LOTS={};

function cpRailMois(){
  var a=acctData(), auj=todayISO().slice(0,7);
  var set=new Set(a.expenses.concat(a.payouts).map(function(r){return monthKey(r.date)}).filter(function(k){return /^\d{4}-\d{2}$/.test(k)}));
  set.add(auj); set.add(currentMonth);
  var cles=[...set].sort();
  // Des mois contigus, du premier au dernier : un trou se voit.
  var tous=[], k=cles[0];
  while(k<=cles[cles.length-1]&&tous.length<240){tous.push(k);k=nextMonthKey(k)}
  var v=tous.map(function(m){
    var p=a.payouts.filter(function(r){return monthKey(r.date)===m&&!cpAttente(r)}).reduce(function(s,r){return s+(Number(r.amount)||0)},0);
    var d=a.expenses.filter(function(r){return monthKey(r.date)===m}).reduce(function(s,r){return s+(Number(r.price)||0)},0);
    return {m:m,p:p,d:Math.max(0,d)};
  });
  var mx=Math.max(1,...v.map(function(x){return Math.max(x.p,x.d)}));
  return '<nav class="cp-mois" aria-label="Choisir un mois"><div class="cp-mois-r">'+v.map(function(x,i){
    var n=x.p-x.d, an=x.m.slice(5)==='01'||i===0;
    return '<button type="button" class="cp-mo'+(x.m===currentMonth?' on':'')+(x.m===auj?' auj':'')+'" onclick="selectMonth(\''+x.m+'\')" '
      +'data-tip="'+esc(monthLabel(x.m))+' · '+(x.p||x.d?esc(cpM(n,true)):'vide')+'" aria-label="'+esc(monthLabel(x.m))+'">'
      +'<span class="cp-mo-g" data-carre><i class="in" style="height:'+(x.p/mx*100).toFixed(1)+'%"></i></span>'
      +'<span class="cp-mo-g bas" data-carre><i class="out" style="height:'+(x.d/mx*100).toFixed(1)+'%"></i></span>'
      +'<span class="cp-mo-l">'+esc(cpMoisCourt(x.m))+'</span>'
      +'<span class="cp-mo-y">'+(an?x.m.slice(0,4):'&nbsp;')+'</span></button>';
  }).join('')+'</div></nav>';
}

function cpEffacerQ(kind){
  CP[kind].q='';CP[kind].n=25;
  var i=document.querySelector('#cp-j-'+kind+' .cp-q input');if(i){i.value='';try{i.focus({preventScroll:true})}catch(_){}}
  cpJournal(kind);
}

/* ─── Les gestes ─── */
function cpRendre(kind){if(kind==='m')renderMonthly();else renderGlobal()}
function cpPeriode(p){CP.g.per=p;CP.g.n=25;cpSauver();renderGlobal()}
function cpMois(d){
  var y=+currentMonth.slice(0,4), m=+currentMonth.slice(5,7)+d;
  if(m<1){m=12;y--}if(m>12){m=1;y++}
  selectMonth(y+'-'+String(m).padStart(2,'0'));
}
function cpOnglet(kind,o){CP[kind].ong=o;CP[kind].n=25;cpSauver();cpJournal(kind)}
/* Une firme : dans le journal, le filtre (un second clic le retire) ; ailleurs, son journal à elle (le mois affiché pour
   « Mois par mois »). */
function cpFirme(kind,cle){
  if(kind==='g'&&CP.vue==='j'){CP.g.firme=CP.g.firme===cle?'':cle;CP.g.n=25;cpJournal('g');return}
  CP.g.firme=cle;CP.g.q='';CP.g.n=25;
  if(kind==='m')CP.g.per=currentMonth;
  cpVue('j');
}
var cpQT=0;
function cpChercher(kind,v){
  CP[kind].q=v; CP[kind].n=25;
  clearTimeout(cpQT); cpQT=setTimeout(function(){cpJournal(kind)},120);
}
function cpPlus(kind,n){CP[kind].n=n?CP[kind].n+n:1e6;cpJournal(kind)}
/* Le journal affiché, en CSV (séparateur « ; », lisible par Excel en français). */
function cpCsv(kind){
  var st=CP[kind], L=cpLignes(kind), q=String(st.q||'').trim().toLowerCase();
  var f=function(r){
    if(st.firme&&cpFirmeCle(r.propfirm)!==st.firme)return false;
    return !q||[r.propfirm,cpFirmeNom(r.propfirm),r.account,cpjCompte(r.account),r.comment,r.date,r.price,r.amount,r.brut].some(function(v){return String(v==null?'':v).toLowerCase().indexOf(q)>=0});
  };
  var c=function(v){v=String(v==null?'':v);return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  var n=function(v){return (Number(v)||0).toFixed(2).replace('.',',')};
  var lignes, I=window.CP_IDX=cpIndexComptes(getUserData()||{});
  if(st.ong==='pay')lignes=[['Date','Prop firm','Compte','Demandé ($)','Reçu ($)','Frais ($)','Statut','Reçu le','Commentaire']].concat(L.attP.concat(L.pay).filter(f).map(function(r){
    var b=Number(r.brut)||0;return [r.date,cpFirmeNom(r.propfirm),cpjCompte(r.account),b?n(b):'',n(r.amount),b?n(b-(Number(r.amount)||0)):'',cpAttente(r)?'En attente':'Reçu',cpAttente(r)?'':r.recuLe||'',r.comment]}));
  else lignes=[['Date','Prop firm','Compte','Prix ($)','Statut','Commentaire']].concat(L.exp.filter(f).map(function(r){
    var x=cpAchat(r)?cpIssue(I,r):{etat:'act'};
    return [r.date,cpFirmeNom(r.propfirm),cpjCompte(r.account),n(r.price),x.etat==='act'?CP_NATURES[cpNature(r)]:x.etat?CP_ETATS[x.etat][0]+(x.lie?' (compte)':''):'',r.comment]}));
  var txt='﻿'+lignes.map(function(l){return l.map(c).join(';')}).join('\r\n');
  var per=kind==='m'?currentMonth:(CP.g.per==='tout'?'tout':CP.g.per==='12'?'12-mois':CP.g.per);
  var lien=document.createElement('a');
  lien.href=URL.createObjectURL(new Blob([txt],{type:'text/csv;charset=utf-8'}));
  lien.download='minotor-'+(st.ong==='pay'?'payouts':'depenses')+'-'+per+'.csv';
  document.body.appendChild(lien); lien.click();
  setTimeout(function(){URL.revokeObjectURL(lien.href);lien.remove()},500);
}

/* Les chiffres montent à leur valeur en arrivant sur la page. */
function cpCompter(host){
  var R=document.documentElement;
  if(R.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
  var els=Array.prototype.slice.call(host.querySelectorAll('[data-cpv]'));
  var t0=performance.now(), D=900;
  els.forEach(function(el){el._cpFin=el.textContent});
  (function pas(t){
    var k=Math.min(1,(t-t0)/D), e=1-Math.pow(1-k,3);
    els.forEach(function(el){
      if(!el.isConnected)return;
      el.textContent=k<1?cpM((+el.dataset.cpv)*e,!!el.dataset.signe):el._cpFin;
    });
    if(k<1)requestAnimationFrame(pas);
  })(t0);
}

/* ─── Le journal, façon Wallet (choix de l'utilisateur, 16 octobre 2026 : « A, J1 et le bilan ») ───
   Une ligne par opération, comme les transactions de l'Apple Card : le logo de la firme, ce que c'est, le compte et la
   date dessous, le statut, le montant à droite ; rangées par mois avec leur total. Un lot d'achats identiques tient en
   une ligne « ×N ». Plus aucun champ encadré : un clic ouvre la feuille « Modifier » (tous les champs, le statut,
   supprimer). Sur un grand écran, la feuille tient la colonne de droite du journal ; ailleurs, elle monte par-dessus
   la page. La vue d'ensemble n'en montre que les dernières opérations ; le journal entier est sa propre vue. */
function cpLotCle(k){var h=5381;for(var i=0;i<k.length;i++)h=((h<<5)+h+k.charCodeAt(i))>>>0;return 'k'+h.toString(36)}
/* Les unités d'une liste : une ligne, ou un lot (les achats d'un même lot, ou identiques, côte à côte). */
function cpjUnites(list,t,grouper){
  var U=[];
  list.forEach(function(r){
    var k=grouper?cpGroupeCle(r):'', der=U[U.length-1];
    if(k&&der&&der.k===k)der.rows.push(r);else U.push({t:t,k:k,rows:[r]});
  });
  U.forEach(function(u){if(u.rows.length>1){u.lk=cpLotCle(u.k);CP_LOTS[u.lk]=u.rows.map(function(r){return r.id})}});
  return U;
}
function cpjDateCourte(iso,annee){
  var d=new Date(String(iso||'')+'T00:00:00');if(isNaN(d))return 'sans date';
  var o={day:'numeric',month:'short'};if(annee&&String(iso).slice(0,4)!==todayISO().slice(0,4))o.year='numeric';
  return d.toLocaleDateString('fr-FR',o);
}
function cpjDateLongue(iso){var d=new Date(String(iso||'')+'T00:00:00');return isNaN(d)?'':d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}
/* Le compte d'une ligne, par son nom : une ligne qui garde l'identifiant d'un compte suivi (« APE-18-C », d'un ancien import)
   montre le nom du compte (jamais d'identifiant interne à l'écran) ; un compte qui n'est pas suivi garde ce qui a été tapé. */
function cpjCompte(v){
  v=String(v==null?'':v).trim();if(!v)return '';
  var I=window.CP_IDX||(window.CP_IDX=cpIndexComptes(getUserData()||{})), o=I[v.toLowerCase()];
  if(o&&o.nom)return String(o.nom);
  // l'identifiant d'un compte démo (hors de l'index : il n'a pas d'issue à lire) se lit aussi par son nom
  var A=(getUserData()||{}).accounts||{}, a=A[v];
  return a&&cpDemo(a)&&typeof nomCompte==='function'?String(nomCompte(a)):v;
}
/* Ce qu'est devenu le compte d'une ligne d'achat (lu sur le compte, choisi à la main, ou à préciser). */
var CP_NAT_SF={activation:'bolt',reset:'arrow_counterclockwise',abonnement:'arrow_2_circlepath',rembourse:'arrow_down_circle'};
function cpjEtat(r){
  var na=cpNature(r);
  if(na!=='achat')return {k:'act',n:na,lib:CP_NATURES[na],ic:cpSf(CP_NAT_SF[na])};
  var I=window.CP_IDX||(window.CP_IDX=cpIndexComptes(getUserData()||{})), x=cpIssue(I,r);
  if(!x.etat)return {k:'vide',lib:'À préciser',x:x,ic:''};
  return {k:x.etat,lib:CP_ETATS[x.etat][0]+(x.etat==='paye'&&x.nPay>1?' ×'+x.nPay:''),x:x,ic:cpEtatIco(x.etat)};
}
var CPJ_PL={paye:['payé','payés'],valide:['validé','validés'],cours:['en cours','en cours'],crame:['cramé','cramés'],vide:['à préciser','à préciser']};
/* Les issues d'un lot : une pastille par issue, le nombre de comptes dedans. */
function cpjPointsHTML(rows){
  var nb={};rows.forEach(function(x){if(!cpAchat(x))return;var k=cpjEtat(x).k;nb[k]=(nb[k]||0)+1});
  var L=['paye','valide','cours','crame','vide'].filter(function(k){return nb[k]});
  if(!L.length)return '';
  return '<span class="cpj-pts" role="img" aria-label="'+esc(L.map(function(k){return nb[k]+' '+CPJ_PL[k][nb[k]>1?1:0]}).join(', '))+'">'
    +L.map(function(k){return '<i class="'+k+'">'+(k!=='vide'?cpEtatIco(k):'')+nb[k]+'</i>'}).join('')+'</span>';
}
/* Le titre, la ligne du dessous et le montant d'une unité. */
function cpjInfos(u,o){
  o=o||{};
  var r=u.rows[0], lot=u.rows.length>1, F=cpFirmeNom(r.propfirm), d=cpjDateCourte(r.date,o.annee), X={sous:[],mtS:'',etat:null,pts:''};
  if(u.t==='pay'){
    var grp=typeof cptaGroupe==='function'&&cptaGroupe(r), v=Number(r.amount)||0, b=Number(r.brut)||0;
    X.titre=grp?(String(r.comment||'').trim().split(' · split')[0]||'Payout groupé'):'Payout · '+(cpjCompte(r.account)||F||'—');
    if(grp)X.sous.push(cpPlur(r.comptes.length,'compte'));else if(r.account&&F)X.sous.push(F);
    X.sous.push(d);
    X.mt=(v>0?'+':'')+money(v); X.cls=v>0?'pos':'';
    if(b>0)X.mtS=(r.brutAuto?'≈ ':'')+'demandé '+money(b);
    // pas encore arrivé : le montant et le statut à l'orange de ce qui attend
    if(cpAttente(r)){X.cls='att';X.etat={k:'att',lib:'En attente',ic:cpSf('clock')}}
  }else{
    var c=String(r.comment||'').trim(), tot=u.rows.reduce(function(s,x){return s+(Number(x.price)||0)},0);
    X.titre=c||F||'Dépense';
    if(lot){var nm=u.rows.filter(function(x){return x.account}).length;X.sous.push(cpPlur(u.rows.length,nm===u.rows.length?'compte':'achat'))}
    else X.sous.push(cpjCompte(r.account)||'aucun compte');
    X.sous.push(d);
    // un remboursement : de l'argent qui revient, en vert
    if(tot<0){X.mt='+'+money(-tot);X.cls='pos'}else X.mt=(o.signe&&tot>0?'−':'')+money(tot);
    if(lot){var pu=Number(r.price)||0;if(u.rows.every(function(x){return (Number(x.price)||0)===pu}))X.mtS=money(pu)+' chacun';X.pts=cpjPointsHTML(u.rows)}
    else X.etat=cpjEtat(r);
  }
  return X;
}
/* Une ligne du journal : un bouton qui ouvre sa feuille. */
function cpjLigneHTML(u,o){
  o=o||{};
  var r=u.rows[0], lot=u.rows.length>1, X=cpjInfos(u,o), F=String(r.propfirm||'').trim();
  var t=lot?'lot':u.t, id=lot?u.lk:r.id, sel=!!(CPJ&&CPJ.col&&CPJ.t===t&&CPJ.id===id);
  var st=X.etat?'<span class="cpj-st '+X.etat.k+'">'+(X.etat.ic||'')+'<span>'+esc(X.etat.lib)+'</span>'+(X.etat.x&&X.etat.x.lie?cpSf('link','cpj-st-l'):'')+'</span>':X.pts;
  var ss=X.etat?'<span class="cpj-ss '+X.etat.k+'"> · '+esc(X.etat.lib)+'</span>':'';
  return '<button type="button" class="cpj-r'+(sel?' sel':'')+' '+u.t+'" data-t="'+t+'" data-id="'+esc(id)+'"'+(sel?' aria-current="true"':'')+' onclick="cpjOuvrir(this.dataset.t,this.dataset.id)">'
    +'<span class="cpj-lg">'+(fLogo(F)||'<span class="jd-flogo vide"></span>')+(lot?'<em class="cpj-n">×'+u.rows.length+'</em>':'')+'</span>'
    +'<span class="cpj-t"><b>'+esc(X.titre)+'</b><small>'+esc(X.sous.join(' · '))+ss+'</small></span>'
    +'<span class="cpj-s">'+st+'</span>'
    +'<span class="cpj-mt"><b class="'+(X.cls||'')+'">'+esc(X.mt)+'</b>'+(X.mtS?'<small>'+esc(X.mtS)+'</small>':'')+'</span>'
    +'<span class="cpj-ch" aria-hidden="true">'+(cpSf('chevron_right')||'›')+'</span></button>';
}
function cpjChev(){return cpSf('chevron_right','cp-lien-c')||'<span class="cp-lien-c" aria-hidden="true">›</span>'}
/* Les dernières opérations (vue d'ensemble) ou celles du mois : dépenses et payouts mêlés, du plus récent. */
function cpOpsHTML(kind,L){
  var U=cpjUnites(L.exp,'exp',true).concat(cpjUnites(L.pay.concat(L.attP),'pay',false));
  U.sort(function(x,y){return String(y.rows[0].date||'').localeCompare(String(x.rows[0].date||''))||(x.t===y.t?0:x.t==='pay'?-1:1)});
  var max=kind==='m'?8:6, vus=U.slice(0,max);
  var lien=kind==='m'?'<button type="button" class="cp-lien" onclick="cpJournalMois()">Tout le mois dans le journal'+cpjChev()+'</button>'
    :'<button type="button" class="cp-lien" onclick="cpVue(\'j\')">Tout le journal'+cpjChev()+'</button>';
  var tete='<div class="cp-st cp-ops-t"><h2>'+(kind==='m'?'Ce mois-ci':'Dernières opérations')+'</h2>'+lien+'</div>';
  if(!vus.length){
    var vb=function(on,t){return '<button type="button" class="cp-btn sm" onclick="'+on+'">'+t+'</button>'};
    return tete+'<div class="cp-j-vide" role="status"><span class="cp-j-vide-i">'+cpSf('tray')+'</span><b>'+(kind==='m'?'Rien ce mois-ci':'Aucune opération sur cette période')+'</b>'
      +'<span>Ajoute une dépense ou un payout, ou dépose une capture de ton historique de commandes.</span><div class="cp-j-vide-a">'
      +vb("cpaOuvrir('rapide','"+kind+"','dep')",cpIco('plus')+'Dépense')+vb("cpaOuvrir('rapide','"+kind+"','pay')",cpIco('plus')+'Payout')+vb("cpaOuvrir('factures','"+kind+"','dep')",cpIco('csv')+'Importer')+'</div></div>';
  }
  return tete+'<div class="cpj-g court">'+vus.map(function(u){return cpjLigneHTML(u,{signe:true,annee:kind!=='m'})}).join('')+'</div>'
    +(U.length>max?'<p class="cpj-plus">et '+cpPlur(U.length-max,'autre opération','autres opérations')+(kind==='m'?' ce mois-ci':' sur cette période')+'</p>':'');
}
function cpFirmesTout(kind){CP.fTout[kind]=!CP.fTout[kind];cpRendre(kind);var b=document.querySelector('#cp-'+kind+' .cp-f-tout');if(b)try{b.focus({preventScroll:true})}catch(_){}}
function cpJournalMois(){CP.g.per=currentMonth;CP.g.firme='';CP.g.q='';CP.g.n=25;cpVue('j')}
/* La capsule « En attente » du pupitre : le journal des payouts, ceux qui attendent en tête. */
function cpAttenteVoir(){CP.g.ong='pay';CP.g.firme='';CP.g.q='';CP.g.n=25;cpSauver();cpVue('j')}

/* La vue Journal : la barre (dépenses ou payouts, recherche, firme, CSV), la liste, et la feuille à côté. */
function cpJournalPageHTML(){
  var st=CP.g;
  return '<div class="cpj-page" id="cpj-page">'
    +'<section class="cpj" id="cp-j-g" aria-label="Journal">'
      +'<div class="cpj-bar">'
        +'<div class="cp-seg" role="tablist" aria-label="Dépenses ou payouts" data-slot="seg"></div>'
        +'<label class="cp-q">'+cpIco('loupe')+'<input type="search" value="'+esc(st.q)+'" placeholder="Rechercher une firme, un compte, une note…" aria-label="Rechercher dans le journal" oninput="cpChercher(\'g\',this.value)"/></label>'
        +'<span class="cpj-fi" data-slot="puce"></span>'
        +'<button type="button" class="cp-btn sm" onclick="cpCsv(\'g\')" data-tip="Télécharger ce journal (CSV)">'+cpIco('csv')+'CSV</button>'
      +'</div>'
      +'<p class="cpj-som" data-slot="som" aria-live="polite" data-lx="non"></p>'
      +'<div class="import-bar" id="import-bar"></div>'
      +'<div data-slot="corps"></div>'
    +'</section>'
    +'<aside class="cpj-cote" id="cpj-cote" aria-label="Modifier une opération"></aside>'
  +'</div>';
}
function cpjPerTxt(){var p=CP.g.per;return p==='tout'?'toutes périodes':p==='12'?'les 12 derniers mois':/^\d{4}-\d{2}$/.test(p)?monthLabel(p).toLowerCase():'en '+p}
/* Le journal seul : la recherche le redessine sans toucher à la barre (le champ garde la main). */
function cpJournal(kind){
  if(kind!=='g')return;
  var host=document.getElementById('cp-j-g');
  if(!host)return;
  window.CP_IDX=cpIndexComptes(getUserData()||{});
  var st=CP.g, L=cpLignes('g');
  var q=String(st.q||'').trim().toLowerCase();
  var filtre=function(r){
    if(st.firme&&cpFirmeCle(r.propfirm)!==st.firme)return false;
    if(!q)return true;
    return [r.propfirm,cpFirmeNom(r.propfirm),r.account,cpjCompte(r.account),r.comment,r.date,r.price,r.amount,r.brut].some(function(v){return String(v==null?'':v).toLowerCase().indexOf(q)>=0});
  };
  // Les payouts qui attendent : toutes périodes (l'argent en route, c'est maintenant), en tête de l'onglet Payouts.
  var exp=L.exp.filter(filtre), pay=L.pay.filter(filtre), att=L.att.filter(filtre), payO=st.ong==='pay';
  var mAtt=att.reduce(function(s,r){return s+(Number(r.amount)||0)},0);
  host.querySelector('[data-slot=seg]').innerHTML=[['dep','Dépenses',exp.length],['pay','Payouts',pay.length+att.length]].map(function(o){
    return '<button type="button" role="tab" class="'+o[0]+(st.ong===o[0]?' on':'')+'" aria-selected="'+(st.ong===o[0])+'" onclick="cpOnglet(\'g\',\''+o[0]+'\')">'+o[1]+'<em>'+o[2]+'</em></button>';
  }).join('');
  // La firme : « Toutes les firmes » ouvre la liste des firmes de la période ; une firme choisie se retire d'un clic.
  var nomF=st.firme?(cpFirmeNom((L.exp.concat(L.pay).find(function(r){return cpFirmeCle(r.propfirm)===st.firme})||{}).propfirm)||'Sans prop firm'):'';
  host.querySelector('[data-slot=puce]').innerHTML='<button type="button" class="cp-btn sm cpj-fb'+(st.firme?' on':'')+'" aria-haspopup="menu" onclick="cpjFirmeMenu(event)">'
      +(st.firme?(fLogo(nomF,'sm')||'')+esc(nomF):cpSf('building_2')+'Toutes les firmes')+(cpSf('chevron_down','cpj-fb-c')||'')+'</button>'
    +(st.firme?'<button type="button" class="cp-puce-x" onclick="cpFirme(\'g\',\'\')" aria-label="Retirer le filtre de la firme" data-tip="Retirer le filtre">'+(cpSf('xmark')||'×')+'</button>':'');
  var liste=payO?pay:exp, total=liste.reduce(function(s,r){return s+(Number(payO?r.amount:r.price)||0)},0);
  var filtreOn=!!(q||st.firme);
  host.querySelector('[data-slot=som]').innerHTML='<b>'+cpPlur(liste.length,payO?'payout':'dépense')+'</b> · '+money(total)+(payO?' reçus':'')+' · '+esc(cpjPerTxt())+(st.firme?' · chez '+esc(nomF):'')
    +(payO&&att.length?' · <span class="cpj-som-att">'+att.length+' en attente · '+money(mAtt)+'</span>':'');
  var corps=host.querySelector('[data-slot=corps]');
  if(!liste.length&&!(payO&&att.length)){
    var vb=function(on,t){return '<button type="button" class="cp-btn sm" onclick="'+on+'">'+t+'</button>'};
    corps.innerHTML='<div class="cp-j-vide" role="status"><span class="cp-j-vide-i">'+cpSf(filtreOn?'search':payO?'arrow_down_circle':'tray')+'</span>'
      +'<b>'+(filtreOn?'Aucune ligne ne correspond':payO?'Aucun payout sur cette période':'Aucune dépense sur cette période')+'</b>'
      +'<span>'+(filtreOn?'Change ta recherche, ou retire le filtre de la firme.':payO?'Note ce que tes prop firms t’ont versé : le reçu, et le demandé si tu le connais.':'Ajoute une dépense à la main, ou dépose une capture de ton historique de commandes.')+'</span>'
      +'<div class="cp-j-vide-a">'+(filtreOn
        ?(q?vb("cpEffacerQ('g')",'Effacer la recherche'):'')+(st.firme?vb("cpFirme('g','')",'Retirer le filtre'):'')
        :payO?vb("cpaOuvrir('rapide','g','pay')",cpIco('plus')+'Payout')+vb("cpaOuvrir('factures','g','pay')",cpIco('csv')+'Importer')
        :vb("cpaOuvrir('rapide','g','dep')",cpIco('plus')+'Dépense')+vb("cpaOuvrir('factures','g','dep')",cpIco('csv')+'Importer une capture'))
      +'</div></div>';
  }else{
    var U=cpjUnites(liste,payO?'pay':'exp',!payO), vus=U.slice(0,st.n), h='', mois=null;
    if(payO&&att.length)h+='<div class="cpj-mb cpj-att"><div class="cpj-m" data-lx="non"><b>En attente</b><span>'+cpPlur(att.length,'payout')+' · '+money(mAtt)+'</span></div><div class="cpj-g">'
      +cpjUnites(att,'pay',false).map(function(u){return cpjLigneHTML(u,{annee:true})}).join('')+'</div></div>';
    vus.forEach(function(u){
      var k=monthKey(u.rows[0].date);
      if(k!==mois){
        if(mois!==null)h+='</div></div>';
        mois=k;
        var du=liste.filter(function(x){return monthKey(x.date)===k}), tot=du.reduce(function(s,x){return s+(Number(payO?x.amount:x.price)||0)},0);
        h+='<div class="cpj-mb"><div class="cpj-m" data-lx="non"><b>'+(k?esc(monthLabel(k)):'Sans date')+'</b><span>'+cpPlur(du.length,payO?'payout':'dépense')+' · '+money(tot)+'</span></div><div class="cpj-g">';
      }
      h+=cpjLigneHTML(u,{});
    });
    if(mois!==null)h+='</div></div>';
    var reste=U.length-st.n;
    corps.innerHTML='<div class="cpj-l">'+h+'</div>'+(reste>0?'<div class="cp-j-pied"><span>'+st.n+' lignes sur '+U.length+'</span>'
      +'<button type="button" class="cp-btn sm" onclick="cpPlus(\'g\',25)">Afficher '+Math.min(25,reste)+' de plus</button>'
      +'<button type="button" class="cp-btn sm" onclick="cpPlus(\'g\',0)">Tout afficher</button></div>':'');
  }
  cpjCoteMaj();
}
/* La liste des firmes de la période, pour le filtre du journal (le menu maison du statut, à la même matière). */
function cpjFirmeMenu(ev){
  ev.stopPropagation();
  var vieux=document.getElementById('cp-stm');if(vieux){var meme=vieux.dataset.id==='firmes';if(vieux._fini)vieux._fini();else vieux.remove();if(meme)return}
  var L=cpLignes('g'), F={};
  L.exp.concat(L.pay).forEach(function(r){var k=cpFirmeCle(r.propfirm);if(!F[k])F[k]={k:k,nom:cpFirmeNom(r.propfirm)||'Sans prop firm',n:0};F[k].n++});
  var liste=Object.keys(F).map(function(k){return F[k]}).sort(function(a,b){return b.n-a.n||a.nom.localeCompare(b.nom)});
  var m=document.createElement('div');
  m.id='cp-stm';m.className='cp-stm cpj-fm';m.dataset.id='firmes';m.setAttribute('role','menu');m.setAttribute('data-casse','non');
  var on=CP.g.firme;
  m.innerHTML='<div class="cp-stm-t">Prop firm</div>'
    +'<button type="button" role="menuitem" class="'+(!on?'on':'')+'" onclick="cpjFirmeChoisir(\'\')">'+cpSf('building_2')+'Toutes les firmes'+(!on?'<span class="cp-stm-ok" aria-hidden="true">'+(cpSf('checkmark')||'✓')+'</span>':'')+'</button>'
    +liste.map(function(f){return '<button type="button" role="menuitem" class="'+(on===f.k?'on':'')+'" onclick="cpjFirmeChoisir(\''+esc(f.k)+'\')">'+(fLogo(f.nom,'sm')||'<span class="jd-flogo vide"></span>')
      +'<span class="cpj-fm-n">'+esc(f.nom)+'</span><small>'+f.n+'</small>'+(on===f.k?'<span class="cp-stm-ok" aria-hidden="true">'+(cpSf('checkmark')||'✓')+'</span>':'')+'</button>'}).join('');
  document.body.appendChild(m);
  var b=ev.currentTarget.getBoundingClientRect(), w=m.offsetWidth, h=m.offsetHeight;
  var x=Math.min(innerWidth-w-10,Math.max(10,b.left)), y=b.bottom+8;
  if(y+h>innerHeight-10)y=Math.max(10,b.top-h-8);
  m.style.left=x+'px';m.style.top=y+'px';
  var p=m.querySelector('button.on')||m.querySelector('button');if(p)try{p.focus({preventScroll:true})}catch(_){}
  // Le clavier tout de suite, le clic à côté après ce clic-ci ; un menu retiré (un choix) emporte ses écouteurs.
  var fini=function(){if(m.isConnected)m.remove();document.removeEventListener('mousedown',fermer,true);document.removeEventListener('keydown',kd,true)};
  var ouvreur=ev.currentTarget;
  var fermer=function(e){if(!m.isConnected){fini();return}if(m.contains(e.target)||(ouvreur&&ouvreur.contains(e.target)))return;fini()};
  var kd=function(e){
    if(!m.isConnected){fini();return}
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fini();var t=document.querySelector('#cp-j-g .cpj-fb');if(t)try{t.focus({preventScroll:true})}catch(_){}return}
    if(e.key==='Tab'){fini();return}
    if(/^(ArrowDown|ArrowUp|Home|End)$/.test(e.key)){var B=[].slice.call(m.querySelectorAll('button')),i=B.indexOf(document.activeElement);e.preventDefault();e.stopPropagation();
      var n=B[e.key==='Home'?0:e.key==='End'?B.length-1:Math.max(0,Math.min(B.length-1,i+(e.key==='ArrowDown'?1:-1)))];if(n)n.focus()}
  };
  m._fini=fini;
  document.addEventListener('keydown',kd,true);
  setTimeout(function(){if(m.isConnected)document.addEventListener('mousedown',fermer,true)},0);
}
function cpjFirmeChoisir(k){
  var m=document.getElementById('cp-stm');if(m){if(m._fini)m._fini();else m.remove()}
  CP.g.firme=k;CP.g.n=25;cpJournal('g');
  var t=document.querySelector('#cp-j-g .cpj-fb');if(t)try{t.focus({preventScroll:true})}catch(_){}
}

/* ─── La feuille « Modifier » ───
   Une copie des champs de la ligne (CPJ.d) qu'on règle, puis « Enregistrer » applique tout d'un coup (rowAppliquer
   d'index.html, les mêmes conséquences qu'autrefois dans le tableau : le demandé estimé, le compte financé qui perd
   le payout…). Fermer avec des changements demande si on les abandonne. Le statut et la suppression agissent tout
   de suite, comme avant. */
var CPJ=null;
var CPJ_CH={exp:['date','propfirm','account','price','comment'],pay:['date','propfirm','account','amount','split','brut','comment','attente','recuLe'],lot:['pu']};
function cpjRow(t,id){var a=acctData();return (t==='pay'?a.payouts:a.expenses).find(function(x){return x.id===id})||null}
function cpjLotRows(ids){var a=acctData();return a.expenses.filter(function(e){return ids.indexOf(e.id)>=0})}
function cpjValeurs(t,id,ids){
  if(t==='lot'){var R=cpjLotRows(ids||[]);if(!R.length)return null;var pu=Number(R[0].price)||0;return {pu:R.every(function(x){return (Number(x.price)||0)===pu})?String(pu):''}}
  var r=cpjRow(t,id);if(!r)return null;
  // Le compte par son nom (jamais l'identifiant d'un compte suivi) : laissé tel quel, rien ne change dans la ligne.
  var o={date:r.date||'',propfirm:r.propfirm||'',account:cpjCompte(r.account),comment:r.comment||''};
  if(t==='pay'){o.amount=String(Number(r.amount)||0);o.brut=Number(r.brut)>0?String(Number(r.brut)):'';o.split=Number(r.split)>0?String(Number(r.split)):'';
    o.attente=cpAttente(r)?'1':'';o.recuLe=r.recuLe||''}
  // un remboursement se règle en positif (ce qui revient) ; la ligne le garde en négatif
  else o.price=String(cpNature(r)==='rembourse'?Math.abs(Number(r.price)||0):Number(r.price)||0);
  return o;
}
function cpjNum(f){return f==='price'||f==='amount'||f==='brut'||f==='split'||f==='pu'}
function cpjEgal(f,a,b){
  if(cpjNum(f)){var x=parseFloat(String(a==null?'':a).replace(',','.'))||0,y=parseFloat(String(b==null?'':b).replace(',','.'))||0;return Math.round(x*100)===Math.round(y*100)}
  return String(a==null?'':a).trim()===String(b==null?'':b).trim();
}
function cpjChanges(){if(!CPJ||!CPJ.o)return [];return CPJ_CH[CPJ.t].filter(function(f){return !cpjEgal(f,CPJ.d[f],CPJ.o[f])})}
/* La colonne de droite du journal est là (un grand écran, la vue Journal) : la feuille s'y pose ; sinon, par-dessus. */
function cpjDansJournal(){return typeof currentView!=='undefined'&&currentView==='compta-global'&&CP.vue==='j'}
function cpjCol(){
  var c=document.getElementById('cpj-cote');
  return !!(c&&cpjDansJournal()&&getComputedStyle(c).display!=='none');
}
function cpjAbandon(){
  return jdConfirmer({titre:'Abandonner les changements ?',texte:'Ce que tu as modifié sur cette ligne ne sera pas enregistré.',ok:'Abandonner',annuler:'Continuer',danger:true});
}
function cpjOuvrir(t,id,o){
  o=o||{};
  if(CPJ&&CPJ.t===t&&CPJ.id===id&&!o.retour){cpjFocus();return}
  var go=function(){
    var ids=t==='lot'?(CP_LOTS[id]||[]).slice():null, v=cpjValeurs(t,id,ids);
    if(!v)return;
    var avant=CPJ;
    CPJ={t:t,id:id,ids:ids,o:v,d:Object.assign({},v),retour:o.retour||null,col:cpjCol()};
    if(CPJ.col){if(avant&&!avant.col)cpjOv(false);cpjCoteMaj();cpjMarquer()}else cpjOv(true);
    cpjFocus();
  };
  if(CPJ&&cpjChanges().length){cpjAbandon().then(function(ok){if(ok)go()});return}
  go();
}
function cpjRetour(){if(CPJ&&CPJ.retour){var r=CPJ.retour;CPJ=null;cpjOuvrir(r.t,r.id)}}
function cpjFermer(force){
  if(!CPJ)return;
  if(!force&&cpjChanges().length){cpjAbandon().then(function(ok){if(ok)cpjFermer(true)});return}
  var J=CPJ;CPJ=null;
  cpjOv(false);cpjCoteMaj();cpjMarquer();
  var b=document.querySelector('.cpj-r[data-t="'+J.t+'"][data-id="'+(window.CSS&&CSS.escape?CSS.escape(J.id):J.id)+'"]');
  if(!b&&J.retour)b=document.querySelector('.cpj-r[data-t="lot"][data-id="'+(window.CSS&&CSS.escape?CSS.escape(J.retour.id):J.retour.id)+'"]');
  if(b)try{b.focus({preventScroll:true})}catch(_){}
}
function cpjFocus(){
  setTimeout(function(){var h=document.getElementById('cpj-f-t');if(h)try{h.focus({preventScroll:true})}catch(_){}},20);
}
/* La ligne choisie s'éclaire dans la liste (la feuille est à côté). */
function cpjMarquer(){
  document.querySelectorAll('#cp-j-g .cpj-r').forEach(function(b){
    var on=!!(CPJ&&CPJ.col&&b.dataset.t===CPJ.t&&b.dataset.id===CPJ.id);
    b.classList.toggle('sel',on);if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
  });
}
/* La colonne de droite : la feuille, ou ce qu'elle attend. */
function cpjCoteMaj(){
  var c=document.getElementById('cpj-cote');if(!c)return;
  if(CPJ&&CPJ.col){c.innerHTML=cpjFeuilleHTML(false);cpjHauteur();return}
  c.innerHTML='<div class="cpj-f cpj-rien"><span class="cpj-rien-i">'+cpSf('square_pencil')+'</span><b>Choisis une opération</b><span>Un clic sur une ligne ouvre sa feuille : date, firme, compte, montant, statut.</span></div>';
}
/* Après un rendu de la page (un enregistrement, une synchro) : la feuille ouverte se redessine, sa copie gardée. */
function cpjMaj(){
  if(!CPJ)return;
  if(CPJ.t==='lot'?!cpjLotRows(CPJ.ids||[]).length:!cpjRow(CPJ.t,CPJ.id)){CPJ=null;cpjOv(false);cpjCoteMaj();return}
  var v=cpjValeurs(CPJ.t,CPJ.id,CPJ.ids);
  if(v){CPJ_CH[CPJ.t].forEach(function(f){if(cpjEgal(f,CPJ.d[f],CPJ.o[f]))CPJ.d[f]=v[f]});CPJ.o=v}
  var col=cpjCol();
  if(CPJ.col&&!col){
    // Toujours dans le journal, l'écran a rétréci : la feuille passe par-dessus la page.
    if(cpjDansJournal()){CPJ.col=false;cpjOv(true);return}
    // On a quitté le journal (la vue d'ensemble, le mois) : la feuille se range ; ses changements l'attendent au retour.
    if(!cpjChanges().length)CPJ=null;
    return;
  }
  if(CPJ.col){cpjCoteMaj();cpjMarquer();return}
  var ov=document.getElementById('cpj-ov');
  if(ov&&ov.classList.contains('on')){var a=document.activeElement,k=a&&a.dataset?a.dataset.k:'';ov.innerHTML=cpjFeuilleHTML(true);
    var n=k&&ov.querySelector('[data-k="'+k+'"]');if(n)try{n.focus({preventScroll:true})}catch(_){}}
}
function cpjOv(on){
  var ov=document.getElementById('cpj-ov');
  if(!on){if(ov){ov.classList.remove('on');ov.innerHTML=''}document.documentElement.classList.remove('cpa-bloque','cpj-bloque');return}
  if(!ov){
    ov=document.createElement('div');ov.id='cpj-ov';ov.className='cpa-ov cpj-ov';ov.setAttribute('data-casse','non');
    ov.addEventListener('mousedown',function(e){if(e.target===ov)cpjFermer()});
    document.body.appendChild(ov);
  }
  ov.innerHTML=cpjFeuilleHTML(true);
  ov.classList.add('on');
  document.documentElement.classList.add('cpa-bloque','cpj-bloque');
}
/* Les pièces de la feuille : une ligne des Réglages d'iOS (tuile grise, libellé, champ à droite). */
function cpjLi(sf,lab,ctl,o){
  o=o||{};
  return '<div class="cpj-li'+(o.cls?' '+o.cls:'')+'"><span class="cpj-tu" aria-hidden="true">'+cpSf(sf)+'</span>'
    +(o.for?'<label class="cpj-li-l" for="'+o.for+'">':'<span class="cpj-li-l">')+lab+(o.sous?'<small>'+o.sous+'</small>':'')+(o.for?'</label>':'</span>')
    +'<span class="cpj-li-v">'+ctl+'</span></div>';
}
function cpjIn(f,type,o){
  o=o||{};
  var v=CPJ.d[f]==null?'':CPJ.d[f], a=' id="cpj-i-'+f+'" class="cell-in cpj-in'+(type==='usd'||type==='pct'?' num':'')+'" data-k="'+f+'" oninput="cpjChamp(this)" onchange="cpjChamp(this)"';
  if(type==='date')return '<input type="date"'+a+' value="'+esc(v)+'"/>';
  if(type==='usd')return '<span class="jd-usd'+(o.auto?' auto':'')+'"'+(o.tip?' data-tip="'+esc(o.tip)+'"':'')+'><input type="number" step="0.01" inputmode="decimal"'+a+' value="'+esc(v)+'" placeholder="'+esc(o.ph||'0')+'"'+(o.lab?' aria-label="'+esc(o.lab)+'"':'')+'/></span>';
  if(type==='pct')return '<span class="jd-pct'+(o.man?' man':'')+'"'+(o.tip?' data-tip="'+esc(o.tip)+'"':'')+'><input type="number" step="0.1" min="1" max="100" inputmode="decimal"'+a+' value="'+esc(v)+'" placeholder="'+esc(o.ph||'—')+'"/></span>';
  var inp='<input type="text"'+a+(o.list?' list="'+o.list+'" autocomplete="off"':'')+' value="'+esc(v)+'" placeholder="'+esc(o.ph||'—')+'"/>';
  return o.logo?'<span class="jd-fin cpj-fin"><span class="cpj-fin-l">'+(fLogo(v,'sm')||'')+'</span>'+inp+'</span>':inp;
}
/* Le statut dans la feuille : lu sur le compte (un clic ouvre sa fiche), choisi à la main ou à préciser (le menu). */
/* Une ligne qui nomme un compte que l'app ne trouve plus (renommé avant le correctif du 27 octobre 2026, supprimé) : son
   nom, pour dire qu'elle est à relier ; '' sinon. */
function cpIntrouvable(e){
  var v=String(e&&e.account||'').trim();if(!v)return '';
  var I=window.CP_IDX||(window.CP_IDX=cpIndexComptes(getUserData()||{}));
  if((e.cle&&I[String(e.cle).toLowerCase()])||I[v.toLowerCase()])return '';
  var A=(getUserData()||{}).accounts||{};
  return A[v]||Object.keys(A).some(function(k){return A[k]&&String(nomCompte(A[k])).trim().toLowerCase()===v.toLowerCase()})?'':v;
}
function cpjStatutLi(r){
  var e=cpjEtat(r), x=e.x||{}, intr=e.k==='vide'?cpIntrouvable(r):'';
  if(x.lie)return cpjLi(CP_SF[x.etat]||'checkmark_circle','Statut','<button type="button" class="cp-stp '+x.etat+' lie" onclick="cpjFiche(\''+esc(x.cle)+'\')" data-tip="'+esc('Lu sur le compte '+x.nom+' : ouvrir sa fiche')+'">'+(e.ic||'')+'<span>'+esc(e.lib)+'</span>'+(cpSf('chevron_right','cp-stp-l')||'')+'</button>',{sous:'Lu sur le compte',cls:'fixe'});
  return cpjLi(e.k==='vide'?'info_circle':(CP_SF[e.k]||'checkmark_circle'),'Statut','<button type="button" class="cp-stp '+e.k+'" onclick="cpStatutMenu(event,\''+r.id+'\')">'+(e.ic||'')+'<span>'+esc(e.lib)+'</span>'+(cpSf('chevron_down','cp-stp-l')||'')+'</button>',
    {sous:intr?esc('« '+intr+' » n’est plus un compte suivi : relie-la'):e.k==='vide'?'Choisis son issue, ou relie-la à son compte':'Choisi à la main',cls:'fixe'});
}
function cpjFiche(cle){
  var go=function(){CPJ=null;cpjOv(false);cpjCoteMaj();cpStatutCompte(cle)};
  if(cpjChanges().length){cpjAbandon().then(function(ok){if(ok)go()});return}
  go();
}
function cpjTete(titre,sous,F,ret,lot){
  return '<header class="cpj-f-h">'+(ret?'<button type="button" class="cp-rond cpj-ret" onclick="cpjRetour()" aria-label="Revenir au lot" data-tip="Revenir au lot">'+cpIco('g')+'</button>':'')
    +'<span class="cpj-f-lg">'+(fLogo(F)||'<span class="jd-flogo vide"></span>')+(lot?'<em class="cpj-n">×'+lot+'</em>':'')+'</span>'
    +'<div class="cpj-f-tt"><h2 id="cpj-f-t" tabindex="-1">'+esc(titre)+'</h2><small>'+esc(sous)+'</small></div>'
    +'<button type="button" class="cp-rond cpj-x" onclick="cpjFermer()" aria-label="Fermer la feuille" data-tip="Fermer">'+(cpSf('xmark')||'×')+'</button></header>';
}
function cpjPied(sup){
  return '<footer class="cpj-f-p"><button type="button" class="cp-btn cpj-sup" onclick="cpjSupprimer()">'+cpSf('trash')+sup+'</button>'
    +'<button type="button" class="cp-btn cp-or cpj-ok" onclick="cpjEnregistrer()"'+(cpjChanges().length?'':' disabled')+'>Enregistrer</button></footer>';
}
function cpjFeuilleHTML(ov){
  var J=CPJ;if(!J)return '';
  var att=' role="'+(ov?'dialog':'region')+'"'+(ov?' aria-modal="true"':'')+' aria-labelledby="cpj-f-t"';
  if(J.t==='lot')return cpjLotHTML(ov,att);
  var r=cpjRow(J.t,J.id);if(!r)return '';
  var d=J.d, pay=J.t==='pay', F=String(d.propfirm||'').trim(), dl=cpjDateLongue(d.date), na=pay?'':cpNature(r), rb=na==='rembourse';
  var grp=pay&&typeof cptaGroupe==='function'&&cptaGroupe(r);
  var Fn=cpFirmeNom(F), titre=pay?(grp?(String(r.comment||'').trim().split(' · split')[0]||'Payout groupé'):'Payout · '+(cpjCompte(d.account)||Fn||'—')):(String(d.comment||'').trim()||Fn||'Dépense');
  var h='<div class="cpj-f'+(ov?' ov':'')+'"'+att+' data-lx="non">'+cpjTete(titre,(pay?'Payout':rb?'Remboursement':'Dépense')+(dl?' du '+dl:''),F,J.retour,0)+'<div class="cpj-f-c">';
  if(!pay){
    h+='<div class="cpj-gr-t">La dépense</div><div class="cpj-gr">'
      +cpjLi('calendar','Date',cpjIn('date','date'),{for:'cpj-i-date'})
      +cpjLi('building_2','Prop firm',cpjIn('propfirm','text',{list:'propfirm-list',logo:true}),{for:'cpj-i-propfirm'})
      +cpjLi('creditcard','Compte',cpjIn('account','text',{list:'account-list'}),{for:'cpj-i-account'})
      +(rb?cpjLi('arrow_down_circle','Remboursé',cpjIn('price','usd'),{for:'cpj-i-price',sous:'Revient sur ton compte'})
        :cpjLi('money_dollar_circle','Prix',cpjIn('price','usd'),{for:'cpj-i-price'}))
      +cpjLi('square_pencil','Libellé',cpjIn('comment','text',{ph:'Apex 50K, reset…'}),{for:'cpj-i-comment'})+'</div>';
    if(cpAchat(r))h+='<div class="cpj-gr-t">Statut</div><div class="cpj-gr">'+cpjStatutLi(r)+'</div>';
    else h+='<p class="cpj-note">'+esc(CPJ_NOTE[na])+'</p>';
    // Ce qu'une firme a rendu (le remboursement d'une évaluation, des frais rendus avec le premier payout) : la ligne
    // d'origine et son remboursement se montrent l'un l'autre.
    var de=rb&&r.de?cpjRow('exp',r.de):null, rmb=rb?[]:acctData().expenses.filter(function(x){return x.de===r.id&&cpNature(x)==='rembourse'});
    if(de)h+='<button type="button" class="cpj-lot-l" onclick="cpjOuvrir(\'exp\',\''+esc(de.id)+'\')">'+cpSf('cart')+'<span>Remboursement de « '+esc(String(de.comment||'').trim()||de.propfirm||'Dépense')+' »</span>'+cpjChev()+'</button>';
    rmb.forEach(function(x){h+='<button type="button" class="cpj-lot-l" onclick="cpjOuvrir(\'exp\',\''+esc(x.id)+'\')">'+cpSf('arrow_down_circle')+'<span>Remboursée : <b class="cpj-pos">+'+esc(money(Math.abs(Number(x.price)||0)))+'</b> le '+esc(cpjDateCourte(x.date,true))+'</span>'+cpjChev()+'</button>'});
    if(!rb&&!rmb.length&&Number(r.price)>0)h+='<button type="button" class="cpj-lot-l cpj-remb" onclick="cpjRembourser()">'+cpSf('arrow_down_circle')+'<span>La firme l’a remboursée</span>'+cpjChev()+'</button>';
    var lk=Object.keys(CP_LOTS).find(function(k){return (CP_LOTS[k]||[]).indexOf(r.id)>=0&&CP_LOTS[k].length>1});
    if(lk&&!J.retour)h+='<button type="button" class="cpj-lot-l" onclick="cpjOuvrir(\'lot\',\''+lk+'\')">'+cpSf('rectangle_stack')+'<span>Fait partie d’un lot de '+CP_LOTS[lk].length+' achats</span>'+cpjChev()+'</button>';
  }else{
    var data=getUserData()||{}, est=Number(r.brut)>0?0:(data.accounting&&typeof cptaBrutEstime==='function'?cptaBrutEstime(data,r):0);
    var lu=Number(r.brut)>0&&Number(r.amount)>0?String(Math.round(Number(r.amount)/Number(r.brut)*1000)/10):'';
    // un payout qui attend : son statut en tête (c'est ce qu'on vient y changer) ; reçu, après les montants
    var attO=!!J.o.attente;
    h+=(attO?cpjAttenteHTML():'')+'<div class="cpj-gr-t">Le payout</div><div class="cpj-gr">'
      +cpjLi('calendar','Date',cpjIn('date','date'),{for:'cpj-i-date'})
      +cpjLi('building_2','Prop firm',cpjIn('propfirm','text',{list:'propfirm-list',logo:true}),{for:'cpj-i-propfirm'})
      +cpjLi('creditcard','Compte',cpjIn('account','text',{list:'account-list'}),{for:'cpj-i-account',sous:grp?'Payout groupé · '+esc(r.comptes.join(' · ')):''})+'</div>'
      +'<div class="cpj-gr-t">Les montants</div><div class="cpj-gr">'
      +cpjLi('arrow_down_circle','Reçu',cpjIn('amount','usd'),{for:'cpj-i-amount',sous:'Ce qui arrive vraiment'})
      +cpjLi('arrow_up_circle','Demandé',cpjIn('brut','usd',{ph:est?'≈ '+est:'—',auto:!!r.brutAuto&&Number(r.brut)>0,tip:r.brutAuto?(Number(r.split)>0?'Calculé avec ton profit split ('+Number(r.split)+' %)':'Calculé avec le profit split du comparateur : modifie-le si le montant réel diffère'):''}),{for:'cpj-i-brut',sous:r.pu?'Le profit : ta part en sort, celle de la firme reste dans le compte':'Ce qui sort du compte'})
      +cpjLi('percent','Profit split',cpjIn('split','pct',{ph:lu||'—',man:Number(r.split)>0,tip:Number(r.split)>0?'Profit split saisi pour ce payout':'Lu dans le demandé et le reçu : tape le tien pour recalculer le demandé'}),{for:'cpj-i-split'})
      +'<div class="cpj-li ro"><span class="cpj-tu" aria-hidden="true">'+cpSf('minus')+'</span><span class="cpj-li-l">'+(r.pu?'Part de la firme<small>Demandé − reçu, restée dans le compte</small>':'Frais<small>Demandé − reçu</small>')+'</span><span class="cpj-li-v"><b id="cpj-frais">'+cpjFrais()+'</b></span></div></div>'
      +(attO?'':cpjAttenteHTML())
      +'<div class="cpj-gr-t">Note</div><div class="cpj-gr">'+cpjLi('square_pencil','Commentaire',cpjIn('comment','text'),{for:'cpj-i-comment'})+'</div>';
  }
  return h+'</div>'+cpjPied('Supprimer')+'</div>';
}
var CPJ_NOTE={activation:'Frais d’activation : ce n’est pas un compte acheté, il n’entre pas dans le taux de réussite.',
  reset:'Un reset : ce n’est pas un compte acheté, il n’entre pas dans le taux de réussite.',
  abonnement:'Un abonnement : ce n’est pas un compte de plus, il n’entre pas dans le taux de réussite.',
  rembourse:'Un remboursement : de l’argent que la firme t’a rendu. Il se déduit de tes dépenses.'};
/* Le statut d'un payout (26 octobre 2026) : reçu sur ton compte, ou en attente (demandé, pas encore arrivé). Il se règle
   dans la copie comme les autres champs ; passer à « Reçu » propose la date du jour comme date de réception. */
function cpjAttenteHTML(){
  var a=!!CPJ.d.attente;
  var seg='<span class="cp-seg cpj-seg" role="radiogroup" aria-label="Statut du payout">'
    +'<button type="button" role="radio" aria-checked="'+!a+'" class="'+(a?'':'on')+'" onclick="cpjAttente(0)">Reçu</button>'
    +'<button type="button" role="radio" aria-checked="'+a+'" class="'+(a?'on':'')+'" onclick="cpjAttente(1)">En attente</button></span>';
  return '<div class="cpj-gr-t">Statut</div><div class="cpj-gr">'
    +cpjLi(a?'clock':'checkmark_circle','Arrivé ?',seg,{cls:'fixe'})
    +(a?'':cpjLi('calendar','Reçu le',cpjIn('recuLe','date'),{for:'cpj-i-recuLe',sous:'Facultatif'}))+'</div>'
    +(a?'<p class="cpj-note cpj-att-n">Il n’entre pas encore dans « Encaissé ». Quand l’argent arrive, passe-le en « Reçu » et corrige le reçu s’il a changé (frais, taux).</p>':'');
}
function cpjAttente(v){
  if(!CPJ||CPJ.t!=='pay')return;
  CPJ.d.attente=v?'1':'';
  if(!v&&CPJ.o.attente&&!CPJ.d.recuLe)CPJ.d.recuLe=todayISO();
  cpjRedessiner();
  setTimeout(function(){var b=document.querySelector('#cpj-ov.on .cpj-seg [aria-checked=true]')||document.querySelector('#cpj-cote .cpj-seg [aria-checked=true]');if(b)try{b.focus({preventScroll:true})}catch(_){}},0);
}
/* La feuille ouverte, redessinée depuis sa copie (rien n'est enregistré). */
function cpjRedessiner(){
  if(!CPJ)return;
  if(CPJ.col){cpjCoteMaj();return}
  var ov=document.getElementById('cpj-ov');if(ov&&ov.classList.contains('on'))ov.innerHTML=cpjFeuilleHTML(true);
}
/* « La firme l'a remboursée » : une ligne de remboursement (le même montant, en négatif, datée du jour, liée par `de`), dont
   la feuille s'ouvre pour régler le montant et la date. */
function cpjRembourser(){
  if(!CPJ||CPJ.t!=='exp')return;
  var go=function(){
    var r=cpjRow('exp',CPJ.id);if(!r)return;
    var lib=String(r.comment||'').trim()||String(r.propfirm||'').trim()||'Dépense';
    var n={id:uid(),date:todayISO(),propfirm:r.propfirm||'',account:r.account||'',price:-Math.abs(Number(r.price)||0),validated:false,paidOut:false,
      comment:'Remboursement · '+lib,rembourse:true,de:r.id};
    if(r.mode)n.mode=r.mode;   // le mode de la dépense (Scalping / Swing) : il se voit au même endroit
    acctData().expenses.push(n);
    persist();
    CPJ=null;
    afterRowChange();
    cpjOuvrir('exp',n.id);
    if(typeof cpaToast==='function')cpaToast('Remboursement ajouté · règle son montant et sa date');
  };
  if(cpjChanges().length){cpjAbandon().then(function(ok){if(ok)go()});return}
  go();
}
/* Les frais du payout, d'après ce qui est tapé : le demandé (ou son estimation) moins le reçu. */
function cpjFrais(){
  if(!CPJ||CPJ.t!=='pay')return '—';
  var r=cpjRow('pay',CPJ.id)||{}, n=parseFloat(String(CPJ.d.amount).replace(',','.'))||0, b=parseFloat(String(CPJ.d.brut).replace(',','.'))||0, approx=false;
  if(!(b>0)){var data=getUserData()||{};b=data.accounting&&typeof cptaBrutEstime==='function'?cptaBrutEstime(data,r):0;approx=true}
  if(!(b>0))return '—';
  var f=b-n;return (approx?'≈ ':'')+(f>0?'−':'')+money(Math.abs(f));
}
/* Le lot : le prix de chaque achat, le total, ses dépenses (une feuille chacune), le supprimer d'un coup. */
function cpjLotHTML(ov,att){
  var J=CPJ, R=cpjLotRows(J.ids||[]);if(!R.length)return '';
  var r=R[0], F=String(r.propfirm||'').trim(), tot=R.reduce(function(s,x){return s+(Number(x.price)||0)},0), dl=cpjDateLongue(r.date);
  var titre=String(r.comment||'').trim()||cpFirmeNom(F)||'Lot';
  var pu=parseFloat(String(J.d.pu).replace(',','.'));
  var h='<div class="cpj-f'+(ov?' ov':'')+'"'+att+' data-lx="non">'+cpjTete(titre,cpPlur(R.length,'dépense')+(dl?' du '+dl:''),F,null,R.length)+'<div class="cpj-f-c">'
    +'<div class="cpj-gr-t">Le lot</div><div class="cpj-gr">'
    +cpjLi('money_dollar_circle','Prix de chaque achat',cpjIn('pu','usd',{ph:'variable',lab:'Prix unitaire du lot'}),{for:'cpj-i-pu'})
    +'<div class="cpj-li ro"><span class="cpj-tu" aria-hidden="true">'+cpSf('cart')+'</span><span class="cpj-li-l">Total</span><span class="cpj-li-v"><b id="cpj-lot-tot">'+money(pu>=0&&String(J.d.pu).trim()!==''?pu*R.length:tot)+'</b></span></div></div>'
    +'<div class="cpj-gr-t">Ses '+R.length+' dépenses</div><div class="cpj-gr">'
    +R.map(function(x){var e=cpjEtat(x);
      return '<button type="button" class="cpj-li cpj-li-b" onclick="cpjOuvrir(\'exp\',\''+x.id+'\',{retour:{t:\'lot\',id:\''+J.id+'\'}})">'
        +'<span class="cpj-tu" aria-hidden="true">'+cpSf('creditcard')+'</span><span class="cpj-li-l">'+esc(cpjCompte(x.account)||'Sans compte')+'<small><span class="cpj-ss '+e.k+'">'+esc(e.lib)+'</span></small></span>'
        +'<span class="cpj-li-v"><b>'+money(Number(x.price)||0)+'</b>'+cpjChev()+'</span></button>'}).join('')+'</div>'
    +'</div>'+cpjPied('Supprimer le lot')+'</div>';
  return h;
}
/* Un champ tapé : la copie change, le bouton « Enregistrer » s'allume ; rien ne se redessine (le champ garde la main). */
function cpjChamp(el){
  if(!CPJ||!el)return;
  var k=el.dataset.k;CPJ.d[k]=el.value;
  var f=el.closest('.cpj-f');if(!f)return;
  var ok=f.querySelector('.cpj-ok');if(ok)ok.disabled=!cpjChanges().length;
  if(k==='propfirm'){var lg=fLogo(el.value)||'<span class="jd-flogo vide"></span>', a=f.querySelector('.cpj-f-lg');
    if(a){var n=a.querySelector('.cpj-n');a.innerHTML=lg+(n?n.outerHTML:'')}
    var p=f.querySelector('.cpj-fin-l');if(p)p.innerHTML=fLogo(el.value,'sm')||''}
  if(CPJ.t==='pay'&&(k==='amount'||k==='brut')){var fr=f.querySelector('#cpj-frais');if(fr)fr.textContent=cpjFrais()}
  if(CPJ.t==='lot'&&k==='pu'){var R=cpjLotRows(CPJ.ids||[]),t=f.querySelector('#cpj-lot-tot'),v=parseFloat(String(el.value).replace(',','.'));
    if(t)t.textContent=money(isNaN(v)?R.reduce(function(s,x){return s+(Number(x.price)||0)},0):v*R.length)}
}
function cpjEnregistrer(){
  if(!CPJ)return;
  var ch=cpjChanges();if(!ch.length)return;
  var J=CPJ;
  if(J.t==='lot'){
    var p=Math.round((parseFloat(String(J.d.pu).replace(',','.'))||0)*100)/100;
    acctData().expenses.forEach(function(e){if(J.ids.indexOf(e.id)>=0)e.price=p});
  }else{
    var row=cpjRow(J.t,J.id), rb=J.t==='exp'&&row&&cpNature(row)==='rembourse';
    CPJ_CH[J.t].forEach(function(f){
      if(ch.indexOf(f)<0)return;
      // le statut d'un payout n'a pas de conséquence sur les comptes : il se pose sur la ligne
      if(f==='attente'){if(!row)return;if(J.d.attente)row.attente=true;else delete row.attente;return}
      if(f==='recuLe'){if(!row)return;var v=String(J.d.recuLe||'').trim();if(/^\d{4}-\d{2}-\d{2}$/.test(v))row.recuLe=v;else delete row.recuLe;return}
      if(f==='price'&&rb){rowAppliquer('exp',J.id,'price',-Math.abs(parseFloat(String(J.d.price).replace(',','.'))||0));return}
      rowAppliquer(J.t,J.id,f,J.d[f]);
    });
  }
  persist();
  // La copie repart des valeurs enregistrées ; un lot dont le prix change garde ses dépenses (sa clé peut changer).
  var v=cpjValeurs(J.t,J.id,J.ids);if(v){J.o=v;J.d=Object.assign({},v)}
  if(J.t==='lot'){var cle=cpLotCle(cpGroupeCle(cpjLotRows(J.ids)[0]||{}));if(J.ids.length){CP_LOTS[cle]=J.ids.slice();J.id=cle}}
  afterRowChange();
  if(typeof cpaToast==='function')cpaToast('Enregistré');
  cpjFocus();
}
function cpjSupprimer(){
  if(!CPJ)return;
  var J=CPJ, lot=J.t==='lot', n=lot?(J.ids||[]).length:1;
  jdConfirmer({titre:lot?'Supprimer ce lot ?':J.t==='pay'?'Supprimer ce payout ?':'Supprimer cette dépense ?',
    texte:lot?'Les '+n+' dépenses du lot seront effacées de ta comptabilité.':J.t==='pay'?'Il sera effacé de ta comptabilité, et du compte qu’il nomme.':'Elle sera effacée de ta comptabilité.',
    ok:'Supprimer',annuler:'Garder',danger:true}).then(function(ok){
    if(!ok)return;
    CPJ=null;cpjOv(false);
    if(lot){var a=acctData();a.expenses=a.expenses.filter(function(e){return J.ids.indexOf(e.id)<0});persist();afterRowChange()}
    else delRow(J.t,J.id);
    if(typeof cpaToast==='function')cpaToast(lot?'Lot supprimé':'Supprimé');
  });
}
/* Le clavier de la feuille : Échap la ferme, ⌘ / Ctrl + Entrée enregistre ; par-dessus la page, Tab reste dedans. */
document.addEventListener('keydown',function(e){
  if(!CPJ||e.defaultPrevented)return;
  var ov=document.getElementById('cpj-ov'), dansOv=!!(ov&&ov.classList.contains('on'));
  var f=document.querySelector(dansOv?'#cpj-ov .cpj-f':'#cpj-cote .cpj-f:not(.cpj-rien)');if(!f)return;
  var dedans=f.contains(document.activeElement);
  if(e.key==='Escape'){if(!dansOv&&!dedans)return;e.preventDefault();cpjFermer();return}
  if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)&&dedans){e.preventDefault();cpjEnregistrer();return}
  if(e.key==='Tab'&&dansOv){
    var B=[].slice.call(f.querySelectorAll('button:not([disabled]),input,[tabindex="0"]')).filter(function(x){return x.offsetParent!==null});
    if(!B.length)return;
    var i=B.indexOf(document.activeElement);
    if(e.shiftKey&&(i<=0)){e.preventDefault();B[B.length-1].focus()}
    else if(!e.shiftKey&&(i<0||i===B.length-1)){e.preventDefault();B[0].focus()}
  }
});
/* La colonne de la feuille tient dans ce qui reste de l'écran sous son haut (le pied « Supprimer · Enregistrer » reste en vue,
   avant même qu'elle ne colle sous la barre). */
function cpjHauteur(){
  var c=document.getElementById('cpj-cote');if(!c||!c.offsetParent)return;
  var top=Math.max(c.getBoundingClientRect().top,parseFloat(getComputedStyle(c).top)||0);
  c.style.maxHeight=Math.max(320,innerHeight-top-14)+'px';
}
window.addEventListener('scroll',function(){if(!CPJ||!CPJ.col||cpjHauteur._r)return;cpjHauteur._r=requestAnimationFrame(function(){cpjHauteur._r=0;cpjHauteur()})},{passive:true});
/* Sur un écran qui change de taille, la feuille passe de la colonne à la fenêtre (ou l'inverse). */
window.addEventListener('resize',function(){clearTimeout(cpjMaj._t);cpjMaj._t=setTimeout(function(){if(CPJ){var c=cpjCol();if(c!==CPJ.col){if(c){CPJ.col=true;cpjOv(false);cpjCoteMaj();cpjMarquer()}else cpjMaj()}}},150)});

/* ─── Préciser les achats (26 octobre 2026) ───
   La tuile Réussite compte les achats dont l'issue manque (« 28 à préciser ») : ils sortent du taux de réussite. Un clic
   ouvre ce tri, un achat à la fois, du plus récent : En cours, Validé, Cramé, Payé (1 à 4 au clavier), ou le relier à un
   compte suivi de la même firme (son issue se lira seule) ; « Passer » le garde pour plus tard (→), « Précédent » revient
   (←). Chaque choix s'enregistre tout de suite, comme le statut de la feuille. État : CPQ. */
var CPQ=null;
function cpqOuvrir(kind){
  var L=cpLignes(kind==='m'?'m':'g'), I=cpIndexComptes(getUserData()||{});
  var ids=L.exp.filter(function(e){return cpAchat(e)&&cpIssue(I,e).sans}).map(function(e){return e.id});
  if(!ids.length)return;
  CPQ={ids:ids,i:0,faits:{},avant:document.activeElement};
  var ov=document.getElementById('cpq');
  if(!ov){
    ov=document.createElement('div');ov.id='cpq';ov.className='cpa-ov cpq-ov';ov.setAttribute('data-casse','non');
    ov.addEventListener('mousedown',function(e){if(e.target===ov)cpqFermer()});
    document.body.appendChild(ov);
  }
  ov.classList.add('on');document.documentElement.classList.add('cpa-bloque','cpj-bloque');
  cpqRendre();
}
function cpqRow(){return CPQ&&acctData().expenses.find(function(e){return e.id===CPQ.ids[CPQ.i]})||null}
function cpqRendre(){
  var ov=document.getElementById('cpq');if(!ov||!CPQ)return;
  // un achat effacé entre-temps (une autre fenêtre, la synchro) est passé
  while(CPQ.i<CPQ.ids.length&&!cpqRow())CPQ.ids.splice(CPQ.i,1);
  var n=CPQ.ids.length, fin=CPQ.i>=n, nf=Object.keys(CPQ.faits).length;
  var tete='<header class="cpj-f-h"><span class="cpq-ic" aria-hidden="true">'+cpSf('checkmark_circle')+'</span>'
    +'<div class="cpj-f-tt"><h2 id="cpq-t" tabindex="-1">Préciser tes achats</h2><small>'+(fin?cpPlur(nf,'achat précisé','achats précisés'):'Achat '+(CPQ.i+1)+' sur '+n)+'</small></div>'
    +'<button type="button" class="cp-rond cpj-x" onclick="cpqFermer()" aria-label="Fermer" data-tip="Fermer">'+(cpSf('xmark')||'×')+'</button></header>'
    +'<div class="cpq-prog" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="'+n+'" aria-valuenow="'+Math.min(CPQ.i,n)+'">'+cpPiste(n?Math.min(CPQ.i,n)/n:1,'neu')+'</div>';
  var h;
  if(fin){
    var reste=n-nf;
    h='<div class="cpj-f-c"><div class="cpq-fin" role="status"><span class="cpq-fin-i">'+cpSf('checkmark')+'</span>'
      +'<b>'+(nf?'C’est noté':'Rien de changé')+'</b><span>'+(nf?cpPlur(nf,'achat précisé','achats précisés')+' : ton taux de réussite en tient compte.':'Tu pourras y revenir depuis la tuile Réussite.')
      +(reste>0?' '+cpPlur(reste,'achat passé','achats passés')+', toujours à préciser.':'')+'</span></div></div>'
      +'<footer class="cpj-f-p">'+(n?'<button type="button" class="cp-btn" onclick="cpqPas(-1)">'+cpIco('g')+'Revenir</button>':'')
      +'<button type="button" class="cp-btn cp-or" onclick="cpqFermer()">Terminé</button></footer>';
  }else{
    var r=cpqRow(), F=cpFirmeNom(r.propfirm), lib=String(r.comment||'').trim()||F||'Achat', cur=CPQ.faits[r.id]||'';
    var sous=[F&&F!==lib?F:'',cpjDateLongue(r.date),cpjCompte(r.account)||'aucun compte'].filter(Boolean).join(' · ');
    var lotN=r.lot?acctData().expenses.filter(function(x){return x.lot===r.lot}).length:0;
    var R=cpReliables(r), A=(getUserData()||{}).accounts||{};
    h='<div class="cpj-f-c">'
      +'<div class="cpq-carte"><span class="cpj-f-lg">'+(fLogo(F)||'<span class="jd-flogo vide"></span>')+'</span>'
        +'<span class="cpq-carte-t"><b>'+esc(lib)+'</b><small>'+esc(sous)+(lotN>1?' · lot de '+lotN:'')+'</small></span>'
        +'<em>'+esc(money(Number(r.price)||0))+'</em></div>'
      +(cpIntrouvable(r)?'<p class="cpj-note cpq-intr">« '+esc(cpIntrouvable(r))+' » n’est plus un compte suivi (renommé ou supprimé) : relie l’achat à son compte ci-dessous, ou choisis son issue.</p>':'')
      +'<div class="cpj-gr-t">Qu’est devenu ce compte ?</div>'
      +'<div class="cpq-choix" role="group" aria-label="Issue du compte">'+['cours','valide','crame','paye'].map(function(k,i){
        return '<button type="button" class="cpq-c '+k+(cur===k?' on':'')+'" aria-pressed="'+(cur===k)+'" onclick="cpqChoisir(\''+k+'\')">'
          +'<span class="cpq-c-i">'+cpEtatIco(k)+'</span><b>'+CP_ETATS[k][0]+'</b><kbd aria-hidden="true">'+(i+1)+'</kbd></button>'}).join('')+'</div>'
      +(R.length?'<div class="cpj-gr-t">Ou relie-le à un compte suivi <small>son issue se lira seule</small></div><div class="cpq-rel">'+R.map(function(c){
          var a=A[c], nm=typeof nomCompte==='function'?nomCompte(a):c;
          return '<button type="button" class="cpq-l" onclick="cpqRelier(\''+esc(c)+'\')">'+cpSf('link')+'<span>'+esc(nm)+'</span><small>'
            +esc(a.state==='blown'?'cramé':a.state==='passed'||a.phase==='funded'?'validé':'en cours')+'</small></button>'}).join('')+'</div>':'')
      +'</div>'
      +'<footer class="cpj-f-p"><button type="button" class="cp-btn" onclick="cpqPas(-1)"'+(CPQ.i?'':' disabled')+'>'+cpIco('g')+'Précédent</button>'
      +'<button type="button" class="cp-btn" onclick="cpqPas(1)">Passer'+cpIco('d')+'</button></footer>';
  }
  ov.innerHTML='<div class="cpj-f ov cpq-f" role="dialog" aria-modal="true" aria-labelledby="cpq-t" data-lx="non">'+tete+h+'</div>';
  setTimeout(function(){var t=document.getElementById('cpq-t');if(t)try{t.focus({preventScroll:true})}catch(_){}},20);
}
function cpqChoisir(k){
  var r=cpqRow();if(!r)return;
  r.statut=k; r.validated=k==='valide'||k==='paye'; r.paidOut=k==='paye';
  CPQ.faits[r.id]=k; CPQ.i++;
  persist(); cpqRendre();
}
function cpqRelier(cle){
  var r=cpqRow(), a=((getUserData()||{}).accounts||{})[cle];if(!r||!a||cpDemo(a))return;
  r.account=typeof nomCompte==='function'?nomCompte(a):cle; r.cle=cle; delete r.statut;
  CPQ.faits[r.id]='lien'; CPQ.i++;
  persist(); cpqRendre();
}
function cpqPas(d){if(!CPQ)return;CPQ.i=Math.max(0,Math.min(CPQ.ids.length,CPQ.i+d));cpqRendre()}
function cpqFermer(){
  var ov=document.getElementById('cpq');if(ov){ov.classList.remove('on');ov.innerHTML=''}
  document.documentElement.classList.remove('cpa-bloque','cpj-bloque');
  var J=CPQ;CPQ=null;if(!J)return;
  if(Object.keys(J.faits).length)afterRowChange();
  var b=document.querySelector('.view.active .cp-reu-p')||document.querySelector('.view.active .cp-tu.reu')||J.avant;if(b&&b.isConnected)try{b.focus({preventScroll:true})}catch(_){}
}
/* Le clavier du tri : 1 à 4 choisissent, → passe, ← revient, Échap ferme ; Tab reste dedans. */
document.addEventListener('keydown',function(e){
  if(!CPQ||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)return;
  var f=document.querySelector('#cpq.on .cpq-f');if(!f)return;
  if(e.key==='Escape'){e.preventDefault();cpqFermer();return}
  var fin=CPQ.i>=CPQ.ids.length;
  if(!fin&&/^[1-4]$/.test(e.key)){e.preventDefault();cpqChoisir(['cours','valide','crame','paye'][+e.key-1]);return}
  if(e.key==='ArrowRight'&&!fin){e.preventDefault();cpqPas(1);return}
  if(e.key==='ArrowLeft'&&CPQ.i>0){e.preventDefault();cpqPas(-1);return}
  if(e.key==='Tab'){
    var B=[].slice.call(f.querySelectorAll('button:not([disabled]),[tabindex="-1"]')).filter(function(x){return x.offsetParent!==null&&x.tagName==='BUTTON'});
    if(!B.length)return;
    var i=B.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();B[B.length-1].focus()}
    else if(!e.shiftKey&&(i<0||i===B.length-1)){e.preventDefault();B[0].focus()}
  }
});
