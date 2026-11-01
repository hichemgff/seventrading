/* ─── L'argent réel, dans les Statistiques ───
   Demande de l'utilisateur (25 octobre 2026) : « ça serait bien d'intégrer sur la partie mes trades une partie sur
   l'argent réel aussi ». Une rubrique de « Mes trades » (#st2, juste après Tes comptes : « Qu'est-ce qui arrive vraiment dans
   ma poche ? ») et de « Mes positions » (#sws, en mode Swing : « Est-ce que le trading me rapporte vraiment ? »). Dans « Mes
   trades » (refonte, étape 2 : staCorpsSt2, staVerdictSt2), quatre chiffres qui se rejoignent — sur tes comptes, payouts
   reçus, dépenses, dans ta poche —, tes payouts, jour après jour (la courbe recalée sur la période), où va ton argent ; « ton
   trading et ta poche » s'y fond et « par prop firm » rejoint Tes comptes. Le Swing garde la forme ci-dessous. L'argent réel,
   c'est la comptabilité : les payouts
   reçus (le reçu, `amount`) moins les dépenses (`price` : comptes, resets, activations, abonnements…), sur la période de
   la page, comparés à sa jumelle (« Depuis le début » : tes 30 derniers jours face aux 30 d'avant).
     - quatre chiffres : dans ta poche, payouts reçus, dépenses, pour $1 dépensé ;
     - ta rentabilité, jour après jour : le net de tout ton argent réel depuis le début (la courbe part de ce qu'il valait
       avant la période ; zéro = tes payouts ont remboursé tes dépenses), le net de chaque jour en barres, le viseur ; le
       jour où tes payouts ont remboursé tes dépenses, ou ce qu'il reste à rembourser ;
     - ton trading et ta poche : le P&L de tes séances (de tes positions en Swing) face à ce qui est vraiment entré et
       sorti ;
     - tes payouts : combien, en moyenne, le plus gros, le rythme, le dernier, la part des firmes (demandé − reçu) ;
     - où va ton argent : les dépenses par nature (cpbNature du bilan) et ce que sont devenus les comptes achetés ;
     - par prop firm : reçu, dépensé, net (cpStats de la comptabilité : les mêmes chiffres qu'elle).
   Jamais en vue Démo (un compte démo n'a pas d'argent) : la rubrique et son entrée du sommaire disparaissent. En mode
   Swing, les lignes du swing (jdFiltreLignes('swing') ; un compte choisi dans le filtre : ses lignes, sa part d'un payout
   groupé) ; en mode Scalping, pour un membre qui a le swing, tout sauf les lignes du seul swing (une ligne d'aucun mode
   reste). Le vert ne dit qu'un gain (un payout, un net positif), le rouge une dépense ou une perte. Rien n'est prédit. */

var STA_ICO={
  argent:'<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  recu:'<path d="M12 4v10M7.5 9.5L12 14l4.5-4.5"/><path d="M4 16v2.5A1.5 1.5 0 005.5 20h13a1.5 1.5 0 001.5-1.5V16"/>',
  depense:'<path d="M3.5 5h2.2l2 10h10.1l1.9-7.2H6.6"/><circle cx="9" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>',
  rythme:'<path d="M3 12h3l2-5 3 10 2-5h8"/>'
};
// Les symboles façon SF Symbols (outils/apple/symboles.js) ; st2Ico les trouve.
(function(){
  if(typeof ST2_ICO==='object')for(var k in STA_ICO)if(!ST2_ICO[k])ST2_ICO[k]=STA_ICO[k];
  if(typeof ST2_SF==='object'){ST2_SF.argent=ST2_SF.argent||'money_dollar';ST2_SF.recu=ST2_SF.recu||'arrow_down_circle';ST2_SF.depense=ST2_SF.depense||'cart';ST2_SF.rythme=ST2_SF.rythme||'waveform_path_ecg'}
})();

/* ─── Les lignes ─── */
function staIso(r){return String(r&&r.date||'').slice(0,10)}
function staOk(i){return /^\d{4}-\d{2}-\d{2}$/.test(i)}
function staSom(L,k){var s=0;for(var i=0;i<L.length;i++)s+=Number(L[i][k])||0;return s}
/* Ce que dit une ligne (jamais l'identifiant interne d'un compte : cpjCompte de la comptabilité dit son nom). */
function staCompte(v){v=String(v==null?'':v).trim();if(!v)return '';try{return typeof cpjCompte==='function'?cpjCompte(v):v}catch(e){return v}}
function staLib(r,signe){
  var c=String(r&&r.comment||'').trim();if(c)return c;
  if(Array.isArray(r&&r.comptes)&&r.comptes.length>1)return 'Payout groupé · '+r.comptes.length+' comptes';
  var a=staCompte(r&&r.account);if(a)return (signe>0?'Payout · ':'')+a;
  var f=String(r&&r.propfirm||'').trim();
  return f?(signe>0?'Payout · ':'')+(typeof a2FirmeTxt==='function'?a2FirmeTxt(f):f):(signe>0?'Payout':'Dépense');
}
function staBloc(P,E){var pay=staSom(P,'amount'),dep=staSom(E,'price');return {pay:pay,dep:dep,net:pay-dep,nP:P.length,nD:E.length,n:P.length+E.length}}
/* Le filtre d'un mode : en Swing, les lignes du swing ; en Scalping, pour un membre qui a le swing, tout sauf les lignes du
   seul swing. Sans le socle du swing, ou sans swing : aucun filtre. */
function staFiltreMode(d,mode){
  if(mode==='swing')return typeof jdFiltreLignes==='function'?jdFiltreLignes('swing',d):null;
  if(typeof jdIndexComptes!=='function'||typeof jdLigneMode!=='function')return null;
  var X=jdIndexComptes(d);
  if(!(X.sw!=null?X.sw:(typeof jdASwing==='function'&&jdASwing(d))))return null;
  return function(r){return jdLigneMode(r,X)!=='swing'};
}
/* Le filtre d'un compte (le filtre des comptes de « Mes positions ») : les lignes qui le nomment ; un payout groupé n'en
   garde que sa part. k = 'hors' : les lignes qui ne nomment aucun compte. Rend {f, part} (part : la copie à compter). */
function staFiltreCompte(d,k,f0){
  if(!k||k==='tous')return {f:f0,part:null};
  var X=typeof jdIndexComptes==='function'?jdIndexComptes(d):null;
  var K=function(r){return X&&typeof jdLigneComptes==='function'?jdLigneComptes(r,X):[]};
  if(k==='hors')return {f:function(r){return (!f0||f0(r))&&!K(r).length},part:null};
  return {f:function(r){return (!f0||f0(r))&&K(r).indexOf(k)>=0},
    part:function(r){var n=K(r).length;if(n<=1)return r;var c={};for(var x in r)c[x]=r[x];c.amount=(Number(r.amount)||0)/n;if(Number(r.brut)>0)c.brut=Number(r.brut)/n;return c}};
}

/* Le filtre des comptes de « Mes trades » (refonte des statistiques, étape 6 — cahier §6.5 ; staFiltreCompte, celui du Swing,
   reste) : une ligne compte si elle nomme un compte retenu, par sa clé ou son nom (un payout groupé n'en garde que la part de
   ses comptes retenus) ; pour une prop firm, aussi les lignes sans compte de cette firme ; pour une phase, les lignes qui
   nomment un compte de cette phase (sa phase d'aujourd'hui, comme kalArgentFiltre du calendrier). Les lignes qui ne nomment
   aucun compte ne comptent que dans « Tous tes comptes » et dans leur firme : sans(r) reconnaît celles que le filtre écarte
   (pour une firme, celles qui n'ont pas de firme non plus). portee : celle de st2Portee ; f0 : le filtre d'un mode. Rend {f,
   part, sans}. */
function staFiltreComptes(d,portee,f0){
  if(!portee||portee==='tout')return {f:f0,part:null,sans:null};
  var A=(d&&d.accounts)||{}, I={};
  Object.keys(A).forEach(function(k){var a=A[k];if(!a||typeof a!=='object')return;I[k.toLowerCase()]=k;
    var n='';try{n=String(typeof nomCompte==='function'?nomCompte(a):(a.displayName||''))}catch(e){n=String(a.displayName||'')}
    n=n.trim().toLowerCase();if(n&&!I[n])I[n]=k});
  var K=function(r){var noms=Array.isArray(r&&r.comptes)&&r.comptes.length?r.comptes:(r&&r.account?[r.account]:[]), out=[];
    noms.forEach(function(n){var k=I[String(n==null?'':n).trim().toLowerCase()];if(k&&out.indexOf(k)<0)out.push(k)});return out};
  var garde=function(k){return typeof st2DansPortee==='function'?st2DansPortee(k,A[k],null,portee):false};
  var g=portee.indexOf('f:')===0?portee.slice(2):null;
  var firmeR=function(r){var f=String(r&&r.propfirm||'').trim();return f&&f!=='—'?(typeof firmGroupOf==='function'?firmGroupOf(f):f):'—'};
  return {
    f:function(r){if(!r||(f0&&!f0(r)))return false;var ks=K(r);if(ks.length)return ks.some(garde);return g!=null&&g!=='—'&&firmeR(r)===g},
    part:function(r){var ks=K(r), n=ks.length;if(n<=1)return r;var m=ks.filter(garde).length;if(m>=n)return r;
      var c={};for(var x in r)c[x]=r[x];c.amount=(Number(r.amount)||0)*m/n;if(Number(r.brut)>0)c.brut=Number(r.brut)*m/n;if(r.price!=null)c.price=(Number(r.price)||0)*m/n;return c},
    sans:function(r){if(!r||(f0&&!f0(r))||K(r).length)return false;return g!=null?firmeR(r)==='—':true}
  };
}

/* ─── Les données ─── o : {f (filtre d'une ligne), part (la copie à compter), trading (le P&L de la période), quoi} */
function staDonnees(d,B,auj,o){
  o=o||{};d=d||{};
  var ac=d.accounting||{}, f=o.f||null, part=o.part||function(r){return r};
  var ok=function(r){var i=staIso(r);return staOk(i)&&i<=auj&&(!f||f(r))};
  // un payout en attente (demandé, pas encore arrivé : `attente`, la comptabilité) n'est pas encore dans ta poche
  var Pall=(Array.isArray(ac.payouts)?ac.payouts:[]).filter(function(r){return ok(r)&&!(r&&r.attente)}).map(part), Eall=(Array.isArray(ac.expenses)?ac.expenses:[]).filter(ok).map(part);
  var entre=function(L,de,a){return L.filter(function(r){var i=staIso(r);return (!de||i>=de)&&(!a||i<=a)})};
  var de=B.de||null, a=B.a||auj;
  var A={B:B,auj:auj,vide:!Pall.length&&!Eall.length,trading:o.trading,quoi:o.quoi||'séances'};
  A.P=entre(Pall,de,a);A.E=entre(Eall,de,a);
  var s=staBloc(A.P,A.E);for(var k in s)A[k]=s[k];
  // La jumelle : la période d'avant ; « Depuis le début », tes 30 derniers jours face aux 30 d'avant.
  if(B.code==='tout'){
    var d30=st2Dec(auj,-29), d60=st2Dec(auj,-59), d31=st2Dec(auj,-30);
    A.c=staBloc(entre(Pall,d30,auj),entre(Eall,d30,auj));A.c0=staBloc(entre(Pall,d60,d31),entre(Eall,d60,d31));
  }else if(B.prec){A.c=s;A.c0=staBloc(entre(Pall,B.prec.de,B.prec.a),entre(Eall,B.prec.de,B.prec.a))}
  else{A.c=s;A.c0=null}
  // Avant la période (le départ de la courbe), et tout jusqu'à sa fin (ta rentabilité depuis le début).
  A.avant=de?staBloc(entre(Pall,null,st2Dec(de,-1)),entre(Eall,null,st2Dec(de,-1))):staBloc([],[]);
  A.tot=staBloc(entre(Pall,null,a),entre(Eall,null,a));
  // Jour par jour, depuis le début : le cumul, et le jour où les payouts ont remboursé les dépenses (le dernier passage
  // de zéro vers le haut ; un cumul encore négatif : ce qu'il reste à rembourser).
  var J={}, jr=function(i){return J[i]||(J[i]={iso:i,pay:0,dep:0,pL:[],dL:[]})};
  entre(Pall,null,a).forEach(function(r){var x=jr(staIso(r));x.pay+=Number(r.amount)||0;x.pL.push(r)});
  entre(Eall,null,a).forEach(function(r){var x=jr(staIso(r));x.dep+=Number(r.price)||0;x.dL.push(r)});
  var cum=0, pm=null, neg=false;
  var jours=Object.keys(J).sort().map(function(i){var x=J[i], av=cum;x.v=x.pay-x.dep;cum+=x.v;x.cum=cum;if(cum<-0.005)neg=true;if(av<-0.005&&cum>=-0.005)pm=x.iso;return x});
  A.jours=jours.filter(function(x){return !de||x.iso>=de});
  A.pm={date:cum>=-0.005?pm:null,jamais:!neg,manque:cum<-0.005?-cum:0,cum:cum};
  // Où va l'argent : les dépenses par nature.
  var N={};A.E.forEach(function(r){var lib=typeof cpbNature==='function'?cpbNature(r):'Achats d’évaluations';lib=String(lib).replace(/'/g,'’');
    var x=N[lib]=N[lib]||{lib:lib,v:0,n:0};x.v+=Number(r.price)||0;x.n++});
  A.natures=Object.keys(N).map(function(k2){return N[k2]}).sort(function(x,y){return y.v-x.v});
  // Les chiffres de la comptabilité (cpStats : par prop firm, comptes achetés et ce qu'ils sont devenus, part des firmes).
  var S=null;try{S=typeof cpStats==='function'?cpStats(A.E,A.P):null}catch(e){S=null}
  A.S=S;
  var F={};
  if(S&&Array.isArray(S.liste))S.liste.forEach(function(x){if(x.spent||x.payout)F[x.cle]={nom:x.nom,pay:x.payout,dep:x.spent,nP:x.nPay,nD:0}});
  else{var fc=function(nm){return typeof jdFirmeCle==='function'?(jdFirmeCle(nm)||'_'):nm.toLowerCase()}, fn=function(nm){return typeof jdFirmeTexte==='function'?jdFirmeTexte(nm):nm};
    A.P.forEach(function(r){var nm=String(r.propfirm||'').trim(), c=fc(nm), x=F[c]=F[c]||{nom:fn(nm),pay:0,dep:0,nP:0,nD:0};x.pay+=Number(r.amount)||0;x.nP++});
    A.E.forEach(function(r){var nm=String(r.propfirm||'').trim(), c=fc(nm), x=F[c]=F[c]||{nom:fn(nm),pay:0,dep:0,nP:0,nD:0};x.dep+=Number(r.price)||0})}
  // (le nombre de dépenses d'une firme : compté ici, cpStats ne le garde pas)
  var cleDe=S&&Array.isArray(S.liste)?(typeof cpFirmeCle==='function'?cpFirmeCle:cpCle)
    :function(n){var t=String(n||'').trim();return typeof jdFirmeCle==='function'?(jdFirmeCle(t)||'_'):t.toLowerCase()};
  A.E.forEach(function(r){var x=F[cleDe(r.propfirm)];if(x)x.nD++});
  A.firmes=Object.keys(F).map(function(k2){var x=F[k2];x.net=x.pay-x.dep;return x}).sort(function(x,y){return y.net-x.net||y.dep-x.dep});
  // Les payouts : la moyenne, le plus gros, le rythme (l'écart médian entre deux dates de payout, sur la période, sinon sur
  // toute l'histoire), le dernier, la part des firmes.
  var mx=null;A.P.forEach(function(r){if(!mx||(Number(r.amount)||0)>(Number(mx.amount)||0))mx=r});
  A.pMax=mx;A.pMoy=A.nP?A.pay/A.nP:0;
  var ecarts=function(L){var m={};L.forEach(function(r){m[staIso(r)]=1});var ds=Object.keys(m).sort(), e=[];for(var i=1;i<ds.length;i++)e.push(st2Num(ds[i])-st2Num(ds[i-1]));return e};
  var e1=ecarts(A.P), Ptous=entre(Pall,null,a), e2=e1.length?e1:ecarts(Ptous);
  A.rythme=e2.length?{j:st2Med(e2),n:e2.length+1,tout:!e1.length}:null;
  A.dernier=Ptous.reduce(function(m,r){return !m||staIso(r)>staIso(m)?r:m},null);
  A.demande=S?S.demande:A.pay;A.frais=S?S.frais:0;A.approx=!!(S&&S.approx);
  A.achats=S?{n:S.achats,val:S.val,paid:S.paid,cram:S.cram,cours:S.cours+S.sans}:null;
  return A;
}

/* ─── La réponse de la rubrique : {ton, rep, court} ─── X : {pre} (la page qui l'accueille) */
function staVerdict(A,X){
  var B=A.B;
  if(A.vide)return {ton:'vide',rep:'Ta comptabilité est vide : tes payouts et tes dépenses diront ici ce que le trading te rapporte vraiment.',court:'comptabilité vide'};
  // (finition, 1er novembre 2026) le Swing reçoit la même réponse que « Mes trades » : ta poche et tes positions réconciliées en
  // peu de mots (ses montants sont dans les chiffres juste dessous) ; « Ton trading et ta poche » ne se dessine plus
  return staVerdictSt2(A);
}

/* La réponse de « Mes trades » (refonte, étape 2) : elle réconcilie ta poche et tes séances, en peu de mots — ses montants
   sont dans les quatre chiffres juste dessous (la phrase entière, avec eux, pour un lecteur d'écran) ; l'écart à la période
   d'avant n'y est plus : c'est celui de « Dans ta poche ». */
function staVerdictSt2(A){
  var B=A.B, t=Number(A.trading)||0, m=st2M(A.net,true), P='<b class="'+st2Sgn(A.net)+'">'+m+'</b>', vu, sr, ton, court;
  var q=A.quoi==='positions'?'tes positions':'tes séances';
  if(!A.n)return {ton:'vide',rep:'Aucun payout ni dépense '+B.sur+'. Depuis le début : <b class="'+st2Sgn(A.tot.net)+'">'+st2M(A.tot.net,true)+'</b> dans ta poche.',court:'rien '+B.sur};
  var mv=' ('+st2M(A.pay)+' de payouts, '+st2M(A.dep)+' de dépenses)', ts=st2M(t,true);
  if(A.net>0.005){ton='pos';court=m+' dans ta poche';
    if(t<-0.005){vu='<b>Oui</b> : '+P+' dans ta poche, même si '+q+' perdent sur tes comptes.';sr='Oui : '+m+' dans ta poche'+mv+', même si '+q+' font '+ts+' sur tes comptes.'}
    else{vu='<b>Oui</b> : '+P+' dans ta poche.';sr='Oui : '+m+' dans ta poche'+mv+'.'}}
  else if(A.net<-0.005){ton='neg';court=m+' de ta poche';
    if(t>0.005){vu='<b>Pas encore</b> : '+P+' de ta poche ; ce que tu gagnes sur tes comptes ne sort qu’au payout.';sr='Pas encore : '+m+' de ta poche'+mv+' ; '+q+' font '+ts+' sur tes comptes, et ce que tu y gagnes ne sort qu’au payout.'}
    else{vu='<b>Non</b> : '+P+' de ta poche.';sr='Non : '+m+' de ta poche'+mv+(t<-0.005?' ; '+q+' font '+ts+' sur tes comptes.':'.')}}
  else{ton='nul';court='à l’équilibre';vu='<b>À l’équilibre</b> : tes payouts couvrent tout juste tes dépenses.';sr='À l’équilibre'+mv+'.'}
  return {ton:ton,rep:'<span aria-hidden="true">'+vu+'</span><span class="st2-sr">'+sr+'</span>',court:court};
}

/* ─── Le corps de la rubrique ───
   X : la page qui l'accueille — {pre ('st2' | 'sws'), tip (l'id de la bulle), bloc (st2BlocHTML / swsBlocHTML), det
   (st2DetHTML / swsDetHTML), cel (st2Cel), ks (st2RubKs)}. */
function staCorps(A,X){
  var B=A.B, mob=st2Mobile(), cel=X.cel||st2Cel;
  if(A.vide)return '<div class="a2-vide st2-vide-r">'+st2Ico('argent')+'<b>Ta comptabilité est vide</b><span>Ajoute tes achats de comptes et tes payouts : ce que le trading te rapporte vraiment se lira ici, jour après jour.</span>'
    +'<div class="st2-vide-b"><button type="button" class="a2-btn st2-or" onclick="switchView(\'compta-global\')">Ouvrir la comptabilité'+a2Ico('fleche')+'</button></div></div>';
  // Les quatre chiffres
  var tout=B.code==='tout', c=A.c, c0=A.c0, s2=X.pre==='st2';
  // L'écart de chaque chiffre (cahier §8) : sur la valeur telle qu'elle s'affiche — une dépense est un coût, écrit en
  // négatif : son écart se calcule sur −dep (une dépense qui grossit donne ▼ rouge ; le Swing la partage, voulu). « Mes
  // trades » écrit « avant : … » et « rien avant » (cahier §4.2) ; le Swing garde ses mots.
  var ligne=function(cle,sens,pl,f){
    var v=function(x){return x?(cle==='dep'?-x.dep:x[cle]):null}, cur=v(c), prev=v(c0), dl=st2Delta(cur==null?null:st2R(cur),prev==null?null:st2R(prev),sens,pl);
    if(!tout){if(s2&&dl.etat==='nouveau')return '<span class="st2-av">rien avant</span>';
      return st2DeltaHTML(dl,ST2_F.usd)+'<span class="st2-av"> · avant'+(s2?'\u00a0:\u00a0':' ')+(c0?f(c0):'—')+'</span>'}
    return '<span class="st2-dl-p">30 derniers jours :</span> '+(c&&c.n?'<b>'+f(c)+'</b> '+(s2&&dl.etat==='nouveau'?'<span class="st2-av">· rien avant</span>':st2DeltaHTML(dl,ST2_F.usd)):'aucun mouvement');
  };
  var avant=tout?'<em>Depuis le début. La ligne du dessous : tes 30 derniers jours, comparés aux 30 d’avant.</em>'
    :'<em>'+(c0&&c0.n?st2Cap(B.prec.lib)+' : '+st2M(c0.pay)+' reçus, '+st2M(c0.dep)+' dépensés.':'Aucun mouvement sur '+(B.prec?B.prec.lib:'la période d’avant')+'.')+'</em>';
  if(X.pre==='st2')return staCorpsSt2(A,X,ligne,avant);
  var net=A.net, r1=A.dep>0?A.pay/A.dep:null;
  // (refonte, étape 10 — cahier §4.4 et §11.2) le Swing garde sa forme ; ses chiffres à bulle portent le ⓘ
  var k1=cel('net','argent',st2PqLab('Dans ta poche'),'<b class="st2-compte '+st2Sgn(net)+'" data-v="'+net.toFixed(2)+'" data-f="usds">'+st2M(net,true)+'</b>',
    ligne('net',1,50,function(x){return st2M(x.net,true)}),'reçus − dépensés','',
    '<div class="a2-tt-h"><b>Dans ta poche · '+st2M(net,true)+'</b></div><div>Tes payouts reçus ('+st2M(A.pay)+') moins tes dépenses ('+st2M(A.dep)+'), '+B.sur+' : l’argent qui est vraiment entré et sorti, d’après ta comptabilité.</div>'+avant);
  var k2=cel('pay','recu','Payouts reçus','<b class="'+(A.pay>0?'st2-up':'')+'">'+st2M(A.pay)+'</b>',
    ligne('pay',1,25,function(x){return st2M(x.pay)}),A.nP?a2Plur(A.nP,'payout')+' · moyenne '+st2M(A.pMoy):'aucun payout','',
    '<div class="a2-tt-h"><b>Payouts reçus</b></div><div>Ce qui est vraiment arrivé (le reçu de chaque payout, après le profit split et les frais de la firme), '+B.sur+'.</div>'+avant);
  var k3=cel('dep','depense',st2PqLab('Dépenses'),'<b class="'+(A.dep>0?'st2-dn':'')+'">'+(A.dep>0?st2M(-A.dep):'$0')+'</b>',
    ligne('dep',1,25,function(x){return x.dep>0?st2M(-x.dep):'$0'}),A.nD?a2Plur(A.nD,'dépense'):'aucune dépense','',
    '<div class="a2-tt-h"><b>Dépenses</b></div><div>Tes achats de comptes, resets, activations et abonnements, '+B.sur+'.</div>'+avant);
  var pist=typeof apProg==='function'?apProg(r1==null?(A.pay?1:0):Math.min(1,r1),{t:r1==null||r1>=1?'pos':'neu',cls:'sta-k-pg'}):'';
  var k4=cel('roi','balance',st2PqLab('Pour $1 dépensé'),r1==null?'<b>—</b>':'<b class="'+(r1>=1?'st2-up':'st2-dn')+'">'+st2M(r1)+'</b><small>reçus</small>','',
    r1==null?(A.pay?'aucune dépense':'rien encore'):r1>=1?'tes dépenses remboursées':'il manque '+st2M(A.dep-A.pay),pist,
    '<div class="a2-tt-h"><b>Pour $1 dépensé</b></div><div>'+(r1==null?'Aucune dépense '+B.sur+'.':'Tes payouts reçus divisés par tes dépenses : '+st2M(A.pay)+' / '+st2M(A.dep)+'. Au-dessus de $1, tes payouts remboursent tes dépenses ; la piste se remplit de la part remboursée.')+'</div>');
  var ks=(X.ks||st2RubKs)([k1,k2,k3,k4]);
  if(!A.n){
    var tN=A.tot.net;
    return ks+'<div class="a2-vide st2-vide-r">'+st2Ico('cal')+'<b>Aucun payout ni aucune dépense '+B.sur+'</b><span>Depuis le début, ta rentabilité est à '+st2M(tN,true)+'.</span>'
      +'<div class="st2-vide-b"><button type="button" class="a2-btn" data-per="tout">Depuis le début</button><button type="button" class="a2-btn" onclick="switchView(\'compta-global\')">Ouvrir la comptabilité</button></div></div>';
  }
  return ks+'<div class="st2-blocs">'+staRentaBloc(A,X)+staPayoutsBloc(A,X)
    +'<div class="st2-duo">'+staNatureBloc(A,X)+staFirmesBloc(A,X)+'</div></div>';
}

/* « Mes trades » (refonte, étape 2) : quatre chiffres qui se rejoignent — sur tes comptes (le P&L de tes séances, celui du
   pupitre : il reste sur les comptes), payouts reçus, dépenses, dans ta poche (payouts − dépenses, son écart à la période
   d'avant, « $X reçus pour $1 dépensé ») —, puis tes payouts, jour après jour (la courbe recalée sur la période) et où va ton
   argent. « Ton trading et ta poche » s'y fond ; « Par prop firm » rejoint Tes comptes (le seul bloc par firme de la page). */
function staCorpsSt2(A,X,ligne,avant){
  var B=A.B, cel=X.cel||st2Cel, t=Number(A.trading)||0, net=A.net, r1=A.dep>0&&A.pay>0?A.pay/A.dep:null;
  // (finition, 1er novembre 2026) « Sur tes comptes · reste sur tes comptes » était faux (les payouts en sortent) et s'additionnait
  // mal aux trois autres : le premier chiffre est le P&L de trading, « pour mémoire », hors de l'égalité écrite dessous.
  var k1=cel('cpt sta-mem','pile','P&amp;L de trading','<b class="'+st2Sgn(t)+'">'+st2M(t,true)+'</b>','','pour mémoire · pas dans ta poche','',
    '<div class="a2-tt-h"><b>P&amp;L de trading · '+st2M(t,true)+'</b></div><div>Le résultat de tes séances '+B.sur+', celui de l’essentiel : il reste sur tes comptes tant qu’un payout ne le retire pas. Il n’entre pas dans le calcul de ta poche.</div>','',false,true,'pnl');
  // (refonte, étape 5 — cahier §4.4) « Payouts reçus » et « Dans ta poche » (et son « pour $1 dépensé ») : leur terme souligné,
  // leur bulle devient celle de la définition, puis la lecture pour ce trader ; la période d'avant, déjà en vue, en sort.
  var k2=cel('pay','recu','Payouts reçus','<b class="'+(A.pay>0?'st2-up':'')+'">'+(A.pay>0?'+':'')+st2M(A.pay)+'</b>','',A.nP?a2Plur(A.nP,'payout'):'aucun payout','',
    '<div class="a2-tt-h"><b>Payouts reçus</b></div><div>Ce qui est vraiment arrivé dans ta poche, '+B.sur+' : le reçu de chaque payout, après le profit split et les frais de la firme.</div>','',false,false,'payout');
  var k3=cel('dep','depense','Dépenses','<b class="'+(A.dep>0?'st2-dn':'')+'">'+(A.dep>0?st2M(-A.dep):'$0')+'</b>','',A.nD?a2Plur(A.nD,'dépense'):'aucune dépense','',
    '<div class="a2-tt-h"><b>Dépenses</b></div><div>'+st2Cap(B.sur)+', d’après ta comptabilité.</div>','',false,false,'depenses');
  var k4=cel('net','argent','Dans ta poche','<b class="st2-compte '+st2Sgn(net)+'" data-v="'+net.toFixed(2)+'" data-f="usds">'+st2M(net,true)+'</b>',
    ligne('net',1,50,function(x){return st2M(x.net,true)}),r1!=null?st2M(r1)+' reçus '+st2Def('roi','pour $1 dépensé',true):A.dep>0?'aucun payout':A.pay>0?'aucune dépense':'aucun mouvement','',
    '<div class="a2-tt-h"><b>Dans ta poche · '+st2M(net,true)+'</b></div><div>'+st2M(A.pay)+' reçus − '+st2M(A.dep)+' dépensés, '+B.sur+', d’après ta comptabilité.</div>'+(B.code==='tout'?avant:''),'',false,true,
    ['poche'].concat(r1!=null?['roi']:[]));
  var ks=(X.ks||st2RubKs)([k1,k2,k3,k4]).replace('<dl class="st2-ks st2-rub-ks">','<dl class="st2-ks st2-rub-ks sta-ks">');
  // (finition) l'égalité, en vue : payouts reçus − dépenses = dans ta poche (le P&L de trading n'y entre pas)
  if(A.n)ks+='<p class="sta-eg" aria-hidden="true"><b class="'+(A.pay>0?'st2-up':'')+'">'+(A.pay>0?'+':'')+st2M(A.pay)+'</b> <i>−</i> <b class="'+(A.dep>0?'st2-dn':'')+'">'+st2M(A.dep)+'</b> <i>=</i> <b class="'+st2Sgn(net)+'">'+st2M(net,true)+'</b> dans ta poche</p>';
  // (refonte, étape 6) Sous un filtre des comptes, les lignes de la période qui ne nomment aucun compte : une ligne grise le dit.
  if(A.horsFiltre)ks+='<p class="sta-hors">'+(A.horsFiltre>1?A.horsFiltre+' lignes de ta comptabilité ne nomment aucun compte : elles restent dans « Tous tes comptes ».'
    :'1 ligne de ta comptabilité ne nomme aucun compte : elle reste dans « Tous tes comptes ».')+'</p>';
  if(!A.n){
    return ks+'<div class="a2-vide st2-vide-r">'+st2Ico('cal')+'<b>Aucun payout ni aucune dépense '+B.sur+'</b><span>Depuis le début, ton argent réel est à '+st2M(A.tot.net,true)+'.</span>'
      +'<div class="st2-vide-b"><button type="button" class="a2-btn" data-per="tout">Depuis le début</button><button type="button" class="a2-btn" onclick="switchView(\'compta-global\')">Ouvrir la comptabilité</button></div></div>';
  }
  // (refonte, étape 3 : « Jour après jour » et « Où va ton argent » en rangs repliés, côte à côte dès 1 100 px ; une lecture
  // sans rien à mesurer ne se dessine pas, la ligne grise la nomme)
  var V=[];
  return ks+'<div class="st2-blocs">'+staPayoutsBloc(A,X)+st2RangsHTML([staRentaBloc(A,X),staNatureBloc(A,X,V)])+st2VidesHTML(V)+'</div>';
}

/* 1. Ta rentabilité, jour après jour : le net de tout ton argent réel (depuis le début), en marches — l'argent arrive et
   part d'un coup —, verte au-dessus de zéro, rouge en dessous ; dessous, le net de chaque jour en barres pleines. */
function staRentaBloc(A,X){
  var B=A.B, pm=A.pm, fin=A.tot.net;
  var lec;
  if(pm.jamais)lec='Tes payouts ont toujours couvert tes dépenses : <b class="'+st2Sgn(fin)+'">'+st2M(fin,true)+'</b> depuis le début.';
  else if(pm.date)lec='Tes payouts ont remboursé toutes tes dépenses le <b>'+st2JourA(pm.date)+'</b> ; depuis le début : <b class="'+st2Sgn(fin)+'">'+st2M(fin,true)+'</b>.';
  else lec=(B.de?'Depuis le début, il':'Il')+' te reste <b class="st2-dn">'+st2M(pm.manque)+'</b> de dépenses à rembourser par tes payouts.';
  // « Mes trades » (refonte, étape 2) : la courbe recalée sur la période — elle part de zéro à son premier jour et suit ce
  // qui entre et sort (l'échelle suit ces montants) ; la réponse garde ta rentabilité depuis le début.
  var st=X.pre==='st2';
  var lecX=[st?'La courbe part de zéro '+(B.de?'au premier jour de la période':'à ton premier mouvement')+', puis suit chaque payout et chaque dépense : où en est ton argent réel '+B.sur+'.'
      :'La courbe part de ce que valait ton argent réel avant la période ('+st2M(A.avant.net,true)+'), puis suit chaque payout et chaque dépense. Zéro : tes payouts ont remboursé tes dépenses.',
    'Dessous, le net de chaque jour : un payout au-dessus de zéro, une dépense en dessous.'];
  return (X.bloc||st2BlocHTML)({id:X.pre+'-b-renta',ico:'courbe',titre:st?'Jour après jour':'Ta rentabilité, jour après jour',lec:lec,lecX:lecX,corps:staCourbeHTML(A,X),cls:'sta-renta',replie:st});
}
function staCourbeHTML(A,X){
  var B=A.B, Jp=A.jours, W=1000, H=240, H2=72;
  var de=B.de||(Jp.length?Jp[0].iso:A.auj), a=B.a||A.auj;
  if(a<de)a=de;
  var x0=st2Num(de)-1, x1=Math.max(st2Num(a),x0+1);
  var X0=function(iso){return (st2Num(iso)-x0)/(x1-x0)*W};
  // (recalée sur la période pour « Mes trades » : la base est ce que valait ton argent réel avant elle)
  var st=X.pre==='st2', base=st?A.avant.net:0, v0=A.avant.net-base, P=[[X0(st2Dec(de,-1)),v0]], cur=v0, vals=[v0,0];
  Jp.forEach(function(j){var x=X0(j.iso), cj=j.cum-base;P.push([x,cur]);P.push([x,cj]);cur=cj;vals.push(cj)});
  P.push([W,cur]);
  var mn=Math.min.apply(null,vals), mx=Math.max.apply(null,vals), pad=(mx-mn||Math.max(1,Math.abs(mx)))*.12;mn-=pad;mx+=pad;
  var Y=function(v){return H-(v-mn)/(mx-mn)*H}, y0=Y(0);
  var line=P.map(function(q,i){return (i?'L':'M')+q[0].toFixed(1)+' '+Y(q[1]).toFixed(1)}).join(' ');
  var dec=typeof jdDecoupeSigne==='function'?jdDecoupeSigne(P,y0,-20,H+20,4):{g:'<rect x="-20" y="-20" width="1040" height="'+(H+40)+'"/>',p:''};
  var U='sta'+(window.STA_UID=(window.STA_UID||0)+1);
  var gr=st2GrilleHTML(st2Grad(mn,mx,st2Mobile()?3:4),Y,H,W);
  var svg='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true" data-carre>'
    +'<defs><clipPath id="'+U+'h">'+dec.g+'</clipPath><clipPath id="'+U+'b">'+dec.p+'</clipPath></defs>'
    +gr.gl+'<line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="st2-co-0" vector-effect="non-scaling-stroke"/>'
    +(dec.g?'<path d="'+line+'" class="st2-co-l hausse" clip-path="url(#'+U+'h)" vector-effect="non-scaling-stroke" pathLength="1"/>':'')
    +(dec.p?'<path d="'+line+'" class="st2-co-l baisse" clip-path="url(#'+U+'b)" vector-effect="non-scaling-stroke" pathLength="1"/>':'')
    +'</svg>';
  // Les barres : le net de chaque jour (un payout vert au-dessus, une dépense rouge en dessous), à la même échelle de temps.
  var mj=Math.max.apply(null,Jp.map(function(j){return Math.abs(j.v)}).concat([1]));
  var bw=Math.max(2,Math.min(16,W/(x1-x0)*.62)), m=H2/2;
  var bars=Jp.map(function(j,i){
    var hh=Math.max(2,Math.abs(j.v)/mj*(m-3)), x=X0(j.iso)-bw/2, y=j.v>=0?m-hh:m;
    return '<rect class="'+(j.v>0.005?'p':j.v<-0.005?'n':'z')+'" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="1.5" style="--q:'+Math.min(40,i)+'"/>';
  }).join('');
  var sb='<svg class="sta-b" viewBox="0 0 '+W+' '+H2+'" preserveAspectRatio="none" aria-hidden="true" data-carre><line x1="0" x2="'+W+'" y1="'+m+'" y2="'+m+'" class="st2-co-0" vector-effect="non-scaling-stroke"/>'+bars+'</svg>';
  // Le viseur : un point par jour qui a bougé.
  var pts=Jp.map(function(j){return {x:X0(j.iso)/W,y:Y(j.cum-base)/H,iso:j.iso,pay:j.pay,dep:j.dep,v:j.v,cum:j.cum-base,pL:j.pL,dL:j.dL}});
  window.STA_LAB=window.STA_LAB||{};window.STA_LAB[X.pre]=st?(B.de?'Depuis le '+st2JourA(B.de):'Depuis le début'):'Ta rentabilité';
  window.STA_VIS=window.STA_VIS||{};window.STA_VIS[X.pre]=pts;
  var aria=(st?'Ton argent réel '+B.sur+' : '+st2M(A.net,true):'Ta rentabilité depuis le début : '+st2M(A.tot.net,true))+' ; '+B.sur+', '+a2Plur(A.nP,'payout')+' reçu'+(A.nP>1?'s':'')+' ('+st2M(A.pay)+') et '+a2Plur(A.nD,'dépense')+' ('+st2M(A.dep)+'). Flèches gauche et droite : un jour après l’autre.';
  var leg='<div class="st2-co-leg" aria-hidden="true"><span class="l '+st2Sens(st?A.net:A.tot.net)+'"><i></i>'+(st?'Ton argent réel '+B.sur:'Ta rentabilité depuis le début')+'</span><span class="sta-lg-p"><i></i>Payout</span><span class="sta-lg-n"><i></i>Dépense</span></div>';
  return '<div class="sta-gr" data-sta="'+X.pre+'" data-carre tabindex="0" role="img" aria-label="'+a2E(aria)+'">'+gr.gy
    +'<div class="st2-co-z">'+svg+'<div class="st2-vis" aria-hidden="true"><i class="l"></i><i class="p"></i></div></div></div>'
    +'<div class="sta-bz">'+sb+'</div>'
    +'<div class="st2-ax">'+st2AxeDates(st2Dec(de,-1),a,de)+'</div>'+leg;
}
/* Le viseur de la courbe : le jour le plus proche, ce qui est entré et sorti, et ta rentabilité à ce jour. */
function staLier(h){
  if(!h)return;
  h.querySelectorAll('.sta-gr').forEach(function(g){
    if(g._sta)return;g._sta=1;
    var pre=g.getAttribute('data-sta'), vis=g.querySelector('.st2-vis'), l=vis&&vis.querySelector('.l'), pt=vis&&vis.querySelector('.p'), cur=-1;
    var zone=g.querySelector('.st2-co-z')||g;
    var P=function(){return (window.STA_VIS&&window.STA_VIS[pre])||[]};
    var tip=function(){return document.getElementById(pre==='sws'?'sws-tt':'st2-tt')};
    var lignes=function(L,cle,signe){return L.slice(0,4).map(function(r){var v=Number(r[cle])||0, f=String(r.propfirm||'').trim();
      return '<div class="sta-tt-r">'+(f?a2Logo(f):'')+'<span>'+a2E(staLib(r,signe))+'</span><b class="'+(signe>0?'st2-up':'st2-dn')+'">'+st2M(signe*v,true)+'</b></div>'}).join('')
      +(L.length>4?'<em>et '+a2Plur(L.length-4,'autre ligne','autres lignes')+'</em>':'')};
    var montre=function(i,cx,cy){
      var L=P();if(i<0||i>=L.length||!vis)return;cur=i;var q=L[i], r=zone.getBoundingClientRect();
      vis.classList.add('on');l.style.left=(q.x*100)+'%';pt.style.left=(q.x*100)+'%';pt.style.top=(q.y*100)+'%';pt.className='p '+st2Sens(q.cum);
      var t=tip();if(!t)return;
      t.innerHTML='<div class="a2-tt-h"><b>'+st2Jour(q.iso)+'</b></div>'
        +(q.pL.length?lignes(q.pL,'amount',1):'')+(q.dL.length?lignes(q.dL,'price',-1):'')
        +'<div class="sta-tt-c">'+((window.STA_LAB&&window.STA_LAB[pre])||'Ta rentabilité')+' : <b class="'+st2Sgn(q.cum)+'">'+st2M(q.cum,true)+'</b></div>';
      t.classList.add('on');
      var tr=t.getBoundingClientRect(), x=(cx!=null?cx:r.left+q.x*r.width)+14, y=(cy!=null?cy:r.top+q.y*r.height)-tr.height-12;
      if(x+tr.width>innerWidth-8)x=x-tr.width-28;if(y<8)y=(cy!=null?cy:r.top+q.y*r.height)+18;
      t.style.transform='translate('+Math.max(8,x)+'px,'+y+'px)';
    };
    var proche=function(cx){var L=P(), r=zone.getBoundingClientRect(), f=(cx-r.left)/r.width, b=0, bd=9;L.forEach(function(q,i){var d=Math.abs(q.x-f);if(d<bd){bd=d;b=i}});return b};
    var cache=function(){if(vis)vis.classList.remove('on');var t=tip();if(t)t.classList.remove('on');cur=-1};
    g.addEventListener('pointermove',function(e){if(P().length)montre(proche(e.clientX),e.clientX,e.clientY)});
    g.addEventListener('pointerdown',function(e){if(P().length)montre(proche(e.clientX),e.clientX,e.clientY)});
    g.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')cache()});
    g.addEventListener('blur',cache);
    g.addEventListener('keydown',function(e){
      var L=P();if(!L.length)return;
      var i=e.key==='ArrowRight'?(cur<0?L.length-1:cur+1):e.key==='ArrowLeft'?(cur<0?L.length-1:cur-1):e.key==='Home'?0:e.key==='End'?L.length-1:null;
      if(i==null)return;e.preventDefault();montre(Math.max(0,Math.min(L.length-1,i)));
    });
    g.addEventListener('focus',function(){var L=P();if(L.length)montre(cur<0?L.length-1:cur)});
  });
}

/* 2. « Ton trading et ta poche » n'est plus (finition, 1er novembre 2026) : la réponse d'Argent réel réconcilie ta poche et tes
   séances (ou tes positions, au Swing) ; ses quatre lignes redisaient les chiffres du dessus. */

/* 3. Tes payouts : combien, en moyenne, le plus gros, le rythme, le dernier, la part des firmes. */
function staPayoutsBloc(A,X){
  var B=A.B;
  if(!A.nP){
    var d0=A.dernier;
    return (X.bloc||st2BlocHTML)({id:X.pre+'-b-payouts',ico:'recu',titre:'Tes payouts',
      lec:'Aucun payout '+B.sur+(d0?' ; le dernier : <b class="st2-up">'+st2M(Number(d0.amount)||0)+'</b> le '+st2JourA(staIso(d0))+'.':'.'),
      corps:'<div class="a2-vide st2-vide-c">'+st2Ico('recu')+'<b>'+(d0?'Pas de payout sur cette période':'Pas encore de payout')+'</b><span>'+(d0?'Il y a '+a2Plur(Math.max(0,Math.round(st2Num(A.auj)-st2Num(staIso(d0)))),'jour')+' depuis ton dernier payout.':'Ton premier payout, signalé sur un compte financé ou dans la comptabilité, se lira ici.')+'</span></div>'});
  }
  var tu=function(dt,dd,sp,tip){return '<div'+(tip?st2Tip(tip)+' tabindex="0"':' data-lx="non"')+'><dt><span>'+dt+'</span></dt><dd>'+dd+'</dd><span>'+sp+'</span></div>'};
  var mx=A.pMax, mxf=mx?String(mx.propfirm||'').trim():'';
  var R=A.rythme, dn=A.dernier, ilya=dn?Math.max(0,Math.round(st2Num(A.auj)-st2Num(staIso(dn)))):null;
  var pf=A.demande>0?A.frais/A.demande*100:null;
  // « Mes trades » (refonte, étape 4 — cahier §4.2 et §4.3) : chaque figure porte une étiquette en mots simples (32 caractères
  // au plus) ; « Rythme : tous les 7 jours », « Le dernier : il y a 4 jours », « Gardé par les firmes ». Le Swing garde ses mots.
  // (refonte, étape 10 — cahier §4.4 : aucune bulle sans signe) « Payouts » et « Moyenne » redisaient leur tuile : plus de bulle ;
  // « Le plus gros » et « Le dernier » portent le ⓘ (la date entière, le montant) ; « Rythme », sa définition soulignée. Le Swing
  // garde ses six bulles, chacune avec son ⓘ.
  var s2=X.pre==='st2', jl=function(n){return s2?a2Plur(n,'jour'):n+' j'};
  var mxL=mx?st2JourA(staIso(mx))+(mxf?' · '+a2FirmeTxt(mxf):''):'';if(s2&&mxL.length>32)mxL=st2JourA(staIso(mx));
  // (finition, 1er novembre 2026 — « Mes trades ») Plus de redites : le nombre de payouts et leur total sont dans « Payouts reçus »,
  // juste au-dessus ; un seul payout tient en une tuile (son montant, sa date, sa firme), sans moyenne ni maximum ; le rythme se
  // dit dans la conclusion, avec sa période, à partir de 3 payouts.
  if(s2){
    var ilyaT=ilya===0?'aujourd’hui':ilya===1?'hier':'il y a '+jl(ilya);
    var rT=R&&R.n>=3?(R.tout?'depuis le début, ':'')+(R.j<1.5?'un payout chaque jour':'un payout tous les '+jl(Math.round(R.j))):'';
    var garde=tu('Gardé par les firmes',pf!=null?'<b class="'+(A.frais>0.005?'st2-dn':'')+'">'+(A.frais>0.005?st2M(-A.frais):'$0')+'</b>':'<b>—</b>',
      pf!=null?(A.approx?'≈ ':'')+st2Pct(pf)+' de ce que tu as demandé':'',
      '<div class="a2-tt-h"><b>Gardé par les firmes</b></div><div>Le demandé ('+st2M(A.demande)+') moins le reçu ('+st2M(A.pay)+') : le profit split et les frais de la firme.'+(A.approx?' Un demandé manquant est estimé d’après le profit split du comparateur.':'')+'</div>');
    var dl2, lec2;
    if(A.nP===1){
      dl2='<dl class="st2-mini sta-mini sta-mini2">'
        +tu(st2PqLab('Ton payout'),'<b class="st2-up">+'+st2M(Number(mx.amount)||0)+'</b>',mxL,'<div class="a2-tt-h">'+(mxf?a2Logo(mxf):'')+'<b>Ton payout · '+st2M(Number(mx.amount)||0)+'</b></div><div>'+st2Jour(staIso(mx))+' · '+a2E(staLib(mx,1))+'.</div>')
        +garde+'</dl>';
      lec2='Un seul payout '+B.sur+', '+ilyaT+(rT?' ; '+rT:'')+'.';
    }else{
      dl2='<dl class="st2-mini sta-mini">'
        +tu('Moyenne','<b class="st2-up">'+st2M(A.pMoy)+'</b>','par payout','')
        +tu(st2PqLab('Le plus gros'),'<b class="st2-up">'+st2M(Number(mx.amount)||0)+'</b>',mxL,'<div class="a2-tt-h">'+(mxf?a2Logo(mxf):'')+'<b>Le plus gros · '+st2M(Number(mx.amount)||0)+'</b></div><div>'+st2Jour(staIso(mx))+' · '+a2E(staLib(mx,1))+'.</div>')
        +garde+'</dl>';
      lec2='Ton dernier payout : '+ilyaT+(dn?' ('+st2JourA(staIso(dn))+')':'')+(rT?' ; '+rT:'')+'.';
    }
    return (X.bloc||st2BlocHTML)({id:X.pre+'-b-payouts',ico:'recu',titre:'Tes payouts',lec:st2Cap(lec2),corps:dl2});
  }
  var dl='<dl class="st2-mini sta-mini">'
    +tu(s2?'Payouts':st2PqLab('Payouts'),'<b>'+A.nP+'</b>',st2M(A.pay)+' reçus',s2?'':'<div class="a2-tt-h"><b>Payouts</b></div><div>'+a2Plur(A.nP,'payout')+' '+B.sur+'.</div>')
    +tu(s2?'Moyenne':st2PqLab('Moyenne'),'<b class="st2-up">'+st2M(A.pMoy)+'</b>','par payout',s2?'':'<div class="a2-tt-h"><b>Moyenne</b></div><div>'+st2M(A.pay)+' / '+A.nP+'.</div>')
    +tu(st2PqLab('Le plus gros'),'<b class="st2-up">'+st2M(Number(mx.amount)||0)+'</b>',mxL,'<div class="a2-tt-h">'+(mxf?a2Logo(mxf):'')+'<b>Le plus gros · '+st2M(Number(mx.amount)||0)+'</b></div><div>'+st2Jour(staIso(mx))+' · '+a2E(staLib(mx,1))+'.</div>')
    +tu(s2?st2Def('rythme','Rythme',true):st2PqLab('Rythme'),R?'<b>'+(R.j<1.5?'chaque jour':'tous les '+jl(Math.round(R.j)))+'</b>':'<b>—</b>',R?(R.tout?'depuis le début':s2?'entre deux payouts':'écart médian'):'un seul payout',(s2?st2DefTip('rythme','<div class="a2-tt-h"><b>Rythme</b></div><div>'+(R?a2Plur(R.n,'payout')+(R.tout?' depuis le début (un seul '+B.sur+')':' '+B.sur)+'.':'Il faut deux payouts pour un rythme.')+'</div>')
      :'<div class="a2-tt-h"><b>Rythme</b></div><div>'+(R?'L’écart médian entre deux dates de payout, sur '+a2Plur(R.n,'payout')+(R.tout?' depuis le début (un seul '+B.sur+')':'')+'.':'Il faut deux payouts pour un rythme.')+'</div>'))
    +tu(st2PqLab('Le dernier'),'<b>'+(ilya===0?'aujourd’hui':ilya===1?'hier':'il y a '+jl(ilya))+'</b>',dn?st2JourA(staIso(dn)):'','<div class="a2-tt-h"><b>Le dernier</b></div><div>'+(dn?st2M(Number(dn.amount)||0)+' le '+st2Jour(staIso(dn))+'.':'—')+'</div>')
    +tu(s2?'Gardé par les firmes':st2PqLab('Part des firmes'),pf!=null?'<b class="'+(A.frais>0.005?'st2-dn':'')+'">'+(A.frais>0.005?st2M(-A.frais):'$0')+'</b>':'<b>—</b>',
      pf!=null?(s2?(A.approx?'≈ ':'')+st2Pct(pf)+' de ce que tu as demandé':st2Pct(pf)+' du demandé'+(A.approx?' · estimé':'')):'',
      '<div class="a2-tt-h"><b>'+(s2?'Gardé par les firmes':'Part des firmes')+'</b></div><div>Le demandé ('+st2M(A.demande)+') moins le reçu ('+st2M(A.pay)+') : le profit split et les frais de la firme.'+(A.approx?' Un demandé manquant est estimé d’après le profit split du comparateur.':'')+'</div>')
    +'</dl>';
  var lec='<b>'+a2Plur(A.nP,'payout')+'</b> '+B.sur+', <b class="st2-up">'+st2M(A.pMoy)+'</b> en moyenne'+(R?', '+(R.j<1.5?'chaque jour':'tous les '+Math.round(R.j)+' jours')+(R.tout?' depuis le début':''):'')+'.';
  return (X.bloc||st2BlocHTML)({id:X.pre+'-b-payouts',ico:'recu',titre:'Tes payouts',lec:lec,corps:dl});
}

/* 4. Où va ton argent : les dépenses par nature (la part de chacune en piste), et ce que sont devenus les comptes achetés. */
function staNatureBloc(A,X,V){
  var B=A.B, L=A.natures, tot=A.dep||1;
  // (« Mes trades », refonte, étape 3 : sans dépense, rien à dessiner — la ligne grise d'Argent réel la nomme)
  if(!L.length&&X.pre==='st2')return st2Vide(V,'où va ton argent','aucune dépense '+B.sur);
  if(!L.length)return (X.bloc||st2BlocHTML)({id:X.pre+'-b-nature',ico:'depense',titre:'Où va ton argent',lec:'Aucune dépense '+B.sur+'.',corps:''});
  var rows=L.map(function(x,i){
    var p=x.v/tot;
    return '<div class="sta-n"'+st2Tip('<div class="a2-tt-h"><b>'+a2E(x.lib)+'</b></div><div>'+a2Plur(x.n,'dépense')+' · '+st2M(x.v)+' · '+st2Pct(p*100)+' de tes dépenses '+B.sur+'.</div>')+' tabindex="0" style="--q:'+i+'">'
      +'<span class="sta-n-l"><span>'+a2E(x.lib)+'</span><em>'+a2Plur(x.n,'dépense')+'</em></span>'
      +(typeof apProg==='function'?apProg(p,{t:'neg',cls:'sta-n-pg'}):'<span class="sta-n-pg"></span>')
      +'<b class="st2-dn">'+st2M(-x.v)+'<small>'+st2Pct(p*100)+'</small></b></div>';
  }).join('');
  var Ac=A.achats, note='';
  if(Ac&&Ac.n)note='<em class="st2-note">'+a2Plur(Ac.n,'compte acheté','comptes achetés')+' '+B.sur+' : '+[Ac.val?a2Plur(Ac.val,'validé'):'',Ac.paid?a2Plur(Ac.paid,'payé'):'',Ac.cram?a2Plur(Ac.cram,'cramé'):'',Ac.cours?Ac.cours+' en cours':''].filter(Boolean).join(', ')+'.</em>';
  var t0=L[0];
  return (X.bloc||st2BlocHTML)({id:X.pre+'-b-nature',ico:'depense',titre:'Où va ton argent',replie:X.pre==='st2',
    lec:'<b>'+a2E(t0.lib)+'</b> : '+st2Pct(t0.v/tot*100)+' de tes dépenses ('+st2M(t0.v)+').',
    lecX:'Chaque dépense est rangée d’après son libellé dans la comptabilité (activation, reset, abonnement, plateforme ; sinon un achat d’évaluation).',
    corps:'<div class="sta-ns">'+rows+'</div>'+note});
}

/* 5. Par prop firm : ce que chacune t'a coûté (à gauche, en rouge) et rapporté (à droite, en vert), et le net. */
function staFirmesBloc(A,X){
  var B=A.B, L=A.firmes;
  if(!L.length)return '';
  var mx=Math.max.apply(null,L.map(function(f){return Math.max(f.pay,f.dep)}).concat([1e-9])), mob=st2Mobile();
  var ligne=function(f,i){
    var nom=f.nom?a2Firme(f.nom):'Sans prop firm', wp=(f.pay/mx*100).toFixed(2), wd=(f.dep/mx*100).toFixed(2);
    var tip='<div class="a2-tt-h">'+(f.nom?a2Logo(f.nom):'')+'<b>'+nom+'</b></div><div>'+st2M(f.pay)+' reçus · '+st2M(f.dep)+' dépensés</div><div>'+[f.nP?a2Plur(f.nP,'payout'):'',f.nD?a2Plur(f.nD,'dépense'):''].filter(Boolean).join(', ')+'</div>'
      +'<div>Net <b class="'+st2Sgn(f.net)+'">'+st2M(f.net,true)+'</b>'+(f.dep>0?' · pour $1 dépensé : '+st2M(f.pay/f.dep)+' reçus':'')+'.</div>';
    return '<div class="st2-dv sta-f"'+st2Tip(tip)+' tabindex="0"><span class="st2-dv-l"><span class="sta-f-n">'+(f.nom&&typeof fLogo==='function'?(fLogo(f.nom,'sta-lg')||''):'')+'<span>'+nom+'</span></span><em class="st2-sr">'+st2M(f.pay)+' reçus · '+st2M(f.dep)+' dépensés</em></span>'
      +'<span class="st2-dv-p" aria-hidden="true"><span class="cg">'+(f.dep>0?'<i class="p" style="width:'+wd+'%;--d:'+(i*50)+'ms"></i>':'')+'</span><span class="cd">'+(f.pay>0?'<i class="g" style="width:'+wp+'%;--d:'+(i*50)+'ms"></i>':'')+'</span></span>'
      +'<b class="'+st2Sgn(f.net)+'">'+(mob?st2Ks(f.net):st2M(f.net,true))+'</b></div>';
  };
  var top=L.slice(0,6).map(ligne).join(''), reste=L.slice(6);
  var best=L[0], lec=best&&best.net>0.005?'Ta meilleure firme en argent réel : <b>'+(best.nom?a2Firme(best.nom):'sans prop firm')+'</b> (<b class="st2-up">'+st2M(best.net,true)+'</b>).'
    :'Aucune firme ne t’a encore rapporté plus qu’elle ne t’a coûté '+B.sur+'.';
  return (X.bloc||st2BlocHTML)({id:X.pre+'-b-firmes-a',ico:'pile',titre:'Par prop firm',lec:lec,
    lecX:'À gauche, ce que la firme t’a coûté ; à droite, ce qu’elle t’a versé ; au bout, le net. Les mêmes chiffres que la comptabilité.',
    corps:'<div class="st2-dvs sta-fs">'+top+'</div>'+(reste.length?(X.det||st2DetHTML)('sta-firmes','Les '+a2Plur(reste.length,'autre prop firm','autres prop firms'),'<div class="st2-dvs sta-fs">'+reste.map(function(f,i){return ligne(f,i+6)}).join('')+'</div>'):'')});
}
