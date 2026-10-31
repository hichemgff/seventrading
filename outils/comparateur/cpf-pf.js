
/* ═══ PROPFIRMS ← COMPARATEUR ═══
   Le catalogue de la page Propfirms (data.catalogue, propre à chaque membre)
   reprend les prix du comparateur : une gamme reliée (f.cpf = {f:firme, p:formule})
   recopie à chaque affichage les tailles de la formule — prix avec code officiel,
   prix public, activation, objectif, perte max. Ce que le comparateur ne connaît
   pas (reset, tarif de pack) reste saisi par le membre et se garde taille par taille.
   f.cpf === undefined : jamais réglé → les gammes d'origine se relient seules ;
   f.cpf === false : le membre l'a déliée, ses prix sont les siens. */
var CPF_PF_LIENS={TAKEPROFITTRADER:['tpt','profit-trader'],LUCID:['lucid','flex-no-dll'],
  FUNDEDNEXTFLEX:['fundednext','flex'],FUNDEDNEXTLEGACY:['fundednext','legacy'],FUNDEDNEXTRAPID:['fundednext','rapid-pro'],
  TRADEIFYGROWTH:['tradeify','growth'],TRADEIFYSELECT:['tradeify','select'],
  TOPSTEPSTANDARD:['topstep','standard'],TOPSTEPSANSACTIV:['topstep','topstep'],
  TRADEDAYQUICK:['tradeday','quickpay-intraday'],TRADEDAYFAST:['tradeday','fastpass-eod'],
  APEXSTANDARD:['apex','intraday'],APEXSANSACTIV:['apex','intraday-sans-activation']};
// Les enseignes qui vendent leurs évaluations au mois (Phidias : sauf les formules « OTP »,
// paiement unique ; Elite Trader Funding : Diamond Hands seulement, Direct to Funded se paie une fois).
// Le membre corrige d'un geste (« Prix mensuel ») dans le catalogue.
// Les abonnements au mois : toutes les formules d'une firme (1), ou seulement celles qui sont nommées (les autres se paient une fois).
var CPF_PF_MENSUEL={tpt:1,tradeday:1,topstep:1,mff:1,ffn:1,alpha:1,phidias:1,earn2trade:1,
  'ftmo-futures':1,'blueberry-futures':1,'top-one-futures':['elite-daily'],'hola-prime-futures':['one-step-prime'],
  'funded-futures-family':['prime','prime-standard','premier-eod','premier-eod-standard','premier-intraday','premier-intraday-standard','velocity']};
function cpfPfMensuel(f,p){
  if(f==='phidias')return !/-otp$/.test(String(p||''));
  if(f==='elite-trader-funding')return String(p||'')==='diamond-hands';
  var m=CPF_PF_MENSUEL[f];return Array.isArray(m)?m.indexOf(String(p||''))>=0:!!m;
}

function cpfPfNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'')}
var CPF_PF_ALIAS={takeprofit:'tpt',tpt:'tpt',mff:'mff',myfunded:'mff',ffn:'ffn',fundedfutures:'ffn',fundednext:'fundednext',topstep:'topstep',tradeday:'tradeday',lucid:'lucid',apex:'apex',alpha:'alpha',bulenox:'bulenox',phidias:'phidias',tradeify:'tradeify',
  daytraders:'daytraders',the5ersfutures:'the5ers-futures',the5ers:['the5ers','the5ers-futures'],fivepercent:['the5ers','the5ers-futures'],elitetrader:'elite-trader-funding',etf:'elite-trader-funding',
  ftmo:'ftmo',fundednextcfd:'fundednext-cfd',fundednextstellar:'fundednext-cfd',stellar:'fundednext-cfd',
  fxify:'fxify',blueguardian:'blue-guardian',maven:'maven-trading',maventrade:'maven-trading',
  fundingpips:'fundingpips',e8markets:'e8-markets',e8funding:'e8-markets',e8:'e8-markets',alphacapital:'alpha-capital-group',acg:'alpha-capital-group',
  breakoutprop:'breakout',cryptofund:'crypto-fund-trader',cft:'crypto-fund-trader',tradeifycrypto:'tradeify-247',
  // les prop firms de PropFirmMatch (24 octobre 2026)
  aquafutures:'aquafunded-futures',aqua:['aquafunded-futures','aquafunded'],blueberry:['blueberry-futures','blueberry-funded'],
  finotive:['finotive-futures','finotive-funding'],fff:'funded-futures-family',goatfunded:['goat-funded-futures','goat-funded-trader'],
  goat:['goat-funded-futures','goat-funded-trader'],gft:'goat-funded-trader',hola:['hola-prime-futures','hola-prime'],
  topone:['top-one-futures','top-one-trader'],tradingpit:['the-trading-pit-futures','the-trading-pit'],ylos:'ylos-trading',e2t:'earn2trade',
  e8perps:'e8-perpetuals',e8perp:'e8-perpetuals',bem:'bem-funding',rzr:'rzr-funded',orion:'orion-funded',lark:'lark-funding',ftp:'funded-trading-plus',
  wsf:'wsfunded',kraken:'kraken-prop',mfp:'my-funded-perps',cti:'city-traders-imperium',citytraders:'city-traders-imperium',audacity:'audacity-capital',
  nordic:'nordic-funder',moneta:'moneta-funded',atmos:'atmos-funded'};
/* La firme du comparateur derrière un nom saisi à la main (« Top Step », « Lucid »…). */
function cpfPfTrouver(nom){
  var n=cpfPfNorm(nom); if(!n)return null;
  var F=cpfDonnees().firmes||[];
  // Le nom exact d'abord (« The5ers » est la firme de forex, « The5ers Futures » celle des futures) ; puis la firme dont le nom
  // ouvre le texte, la plus longue (« The5ers Futures 50K » : The5ers Futures, pas The5ers) ; puis celle dont le nom commence
  // par le texte (« Lucid » : Lucid Trading).
  for(var e=0;e<F.length;e++){if(n===cpfPfNorm(F[e].nom)||n===F[e].id)return F[e]}
  var best=null, bl=0;
  for(var i=0;i<F.length;i++){var fn=cpfPfNorm(F[i].nom);if(fn&&n.indexOf(fn)===0&&fn.length>bl){best=F[i];bl=fn.length}}
  // Les surnoms, le plus long d'abord (« the5ersfutures » avant « the5ers ») ; un surnom peut viser plusieurs firmes, dans l'ordre.
  // Un surnom plus long que le nom trouvé passe devant (« FundedNext CFD » : la firme de CFD, pas Funded Next).
  var K=Object.keys(CPF_PF_ALIAS).sort(function(a,b){return b.length-a.length});
  var surnom=function(min){
    for(var q=0;q<K.length;q++)if(K[q].length>min&&n.indexOf(K[q])===0){
      var ids=[].concat(CPF_PF_ALIAS[K[q]]);
      for(var x=0;x<ids.length;x++)for(var j=0;j<F.length;j++)if(F[j].id===ids[x])return F[j];
    }
    return null;
  };
  if(best)return surnom(bl)||best;
  for(var h=0;h<F.length;h++){if(cpfPfNorm(F[h].nom).indexOf(n)===0)return F[h]}
  return surnom(0);
}
/* La firme canonique d'un nom saisi, celle qui sert à regrouper (jdFirmeCanon d'index.html ; demande de l'utilisateur, 31 octobre
   2026 : « toutes les dépenses Lucid, intègre-les dans Lucid Trading, car c'est la même prop firm, ça fausse les calculs »).
   La lecture de cpfPfTrouver, sans jamais deviner entre deux firmes : un nom regroupé à tort réunirait deux firmes distinctes.
   Le nom exact ou l'identifiant (« LUCID » : lucid ; « THE5ERSFUTURES » : the5ers-futures) ; puis le nom de firme le plus long
   qui ouvre le texte (« Lucid Trading Flex », « FTMO Futures 100K » : FTMO Futures, pas FTMO), sauf un surnom plus long qui passe
   devant (« FundedNext CFD ») ; puis LA firme dont le nom commence par le texte, quatre caractères au moins (« Lucid » : Lucid
   Trading ; « Take Profit » : Take Profit Trader) ; puis les surnoms, le plus long d'abord (« Alpha Capital », « MFFU », « TPT »).
   « Top » (Topstep, Top One Futures, Top One Trader), « Blue », « Funded », « The Trading » : aucune — le nom reste à part, à sa
   clé à plat. « Funded Next » et « FundedNext » (la firme de CFD) ont le même nom à plat : la première, comme partout. */
var CPF_PF_ALIAS_K=null;
function cpfPfCanon(nom){
  var n=cpfPfNorm(nom); if(!n)return null;
  var F=cpfDonnees().firmes||[];
  for(var e=0;e<F.length;e++){if(n===cpfPfNorm(F[e].nom)||n===cpfPfNorm(F[e].id))return F[e]}
  var best=null, bl=0;
  for(var i=0;i<F.length;i++){var fn=cpfPfNorm(F[i].nom);if(fn&&n.indexOf(fn)===0&&fn.length>bl){best=F[i];bl=fn.length}}
  if(!CPF_PF_ALIAS_K||CPF_PF_ALIAS_K.n!==Object.keys(CPF_PF_ALIAS).length){
    CPF_PF_ALIAS_K=Object.keys(CPF_PF_ALIAS).sort(function(a,b){return b.length-a.length});CPF_PF_ALIAS_K.n=CPF_PF_ALIAS_K.length}
  var K=CPF_PF_ALIAS_K;
  var surnom=function(min){
    for(var q=0;q<K.length;q++)if(K[q].length>min&&n.indexOf(K[q])===0){
      var ids=[].concat(CPF_PF_ALIAS[K[q]]);
      for(var x=0;x<ids.length;x++)for(var j=0;j<F.length;j++)if(F[j].id===ids[x])return F[j];
    }
    return null;
  };
  if(best)return surnom(bl)||best;
  if(n.length>=4){
    var seule=null, nb=0;
    for(var h=0;h<F.length;h++){if(cpfPfNorm(F[h].nom).indexOf(n)===0){nb++;seule=F[h]}}
    if(nb===1)return seule;
  }
  return surnom(0);
}
function cpfPfPlan(l){
  if(!l||!l.f)return null;
  var f=(cpfDonnees().firmes||[]).find(function(x){return x.id===l.f}); if(!f)return null;
  var p=(f.evals||[]).find(function(x){return x.id===l.p}); return p?{f:f,p:p}:null;
}
/* La firme d'une carte de la page Propfirms : celle d'une gamme reliée, sinon d'après le nom. */
function cpfPfFirmeDe(nom,gammes){
  for(var i=0;i<(gammes||[]).length;i++){var r=cpfPfPlan(gammes[i].f.cpf);if(r)return r.f}
  return cpfPfTrouver(nom);
}
function cpfPfLogoHTML(nom,gammes,cls){
  var f=cpfPfFirmeDe(nom,gammes);
  return f&&f.logo?'<span class="'+(cls||'pf2-logo')+' img"><img src="'+esc(f.logo)+'" alt="" loading="lazy"></span>':'';
}
function cpfPfSite(nom,gammes){var f=cpfPfFirmeDe(nom,gammes);return f?cpfUrl(f.lien)||cpfUrl(f.site):''}
/* Ce que dit une gamme reliée, à la place de la note saisie. */
function cpfPfNote(g){
  var r=cpfPfPlan(g.cpf); if(!r)return g.note||'';
  var T=(r.p.tailles||[]).filter(cpfPromoActive), t=T.find(function(x){return x.code})||T[0];
  return 'Prix du comparateur : formule '+r.p.nom+' chez '+r.f.nom+(t?(t.code?', code '+t.code:', remise')+(t.remise?' ('+t.remise+')':'')+' déjà déduite'+(t.code?'':' (code à venir)'):', prix public')+'.';
}

/* Toutes les formules d'évaluation du comparateur ont leur gamme au catalogue.
   Celles qui manquent s'y ajoutent, rangées sous la carte de leur firme (la
   firme absente prend une carte à son nom), sauf celles que le membre a
   retirées ou déliées : leur clé « firme/formule » est dans data.catalogueRetires. */
function cpfPfCompleter(data){
  var cat=data.catalogue, ret=Array.isArray(data.catalogueRetires)?data.catalogueRetires:[];
  var pris={}, nomDe={};
  Object.keys(cat).forEach(function(k){
    var g=cat[k], c=g.cpf;
    if(c&&c.f){pris[c.f+'/'+c.p]=1;if(!nomDe[c.f])nomDe[c.f]=g.nom;return}
    // Une gamme d'origine déliée garde sa place : on ne la double pas.
    var d=CPF_PF_LIENS[k]; if(d)pris[d[0]+'/'+d[1]]=1;
  });
  Object.keys(cat).forEach(function(k){
    var g=cat[k]; if(g.cpf&&g.cpf.f)return;
    var f=cpfPfTrouver(g.nom); if(f&&!nomDe[f.id])nomDe[f.id]=g.nom;
  });
  // Seulement ce que Cycles peut montrer au membre (son document reste léger) : en Scalping, les formules du scalping des marchés
  // où il a des comptes (cpfMarchesMembre : les futures toujours) ; s'il a le swing (jdASwing), en plus celles qui gardent la nuit,
  // de tous les marchés (Cycles en Swing les montre toutes).
  var sw=typeof jdASwing==='function'?!!jdASwing(data):false, MM=typeof cpfMarchesMembre==='function'?cpfMarchesMembre(data):{futures:1};
  cpfFirmes().forEach(function(f){
    (f.evals||[]).forEach(function(p){
      var cle=f.id+'/'+p.id;
      if(pris[cle]||ret.indexOf(cle)>=0)return;
      if(!(cpfPourScalping(f,p)&&MM[cpfMarcheDe(f)])&&!(sw&&cpfPourSwing(f,p)))return;
      if(!(p.tailles||[]).some(function(t){return t.t&&cpfPrix(t)!=null}))return;
      var k=('CPF'+f.id+p.id).toUpperCase().replace(/[^A-Z0-9]/g,''); while(cat[k])k+='X';
      if(!nomDe[f.id])nomDe[f.id]=f.nom;
      cat[k]={nom:nomDe[f.id],gamme:p.nom,recurrent:cpfPfMensuel(f.id,p.id),remise:0,tva:0,note:'',offres:[],cpf:{f:f.id,p:p.id}};
      pris[cle]=1;
    });
  });
}
/* Le rang d'une gamme sur la carte de sa firme : l'ordre des formules du comparateur. */
function cpfPfRang(g){
  var r=cpfPfPlan(g&&g.cpf); if(!r)return 999;
  var i=(r.f.evals||[]).indexOf(r.p); return i<0?998:i;
}

/* Recopie les prix du comparateur dans les gammes reliées. Ne touche qu'à la mémoire :
   la prochaine sauvegarde du membre emportera les prix du jour. */
function cpfPfSync(data){
  if(typeof CPF_DEPART==='undefined'||!data||!data.catalogue)return data;
  var pris={};
  ((data.cycles&&data.cycles.liste)||[]).forEach(function(c){(c.lignes||[]).forEach(function(l){pris[l.offre]=1})});
  Object.keys(data.catalogue).forEach(function(k){
    var g=data.catalogue[k];
    if(g.cpf===undefined){var d=CPF_PF_LIENS[k];g.cpf=d?{f:d[0],p:d[1]}:false}
  });
  cpfPfCompleter(data);
  Object.keys(data.catalogue).forEach(function(k){
    var g=data.catalogue[k];
    var r=cpfPfPlan(g.cpf); if(!r)return;
    g.gamme=r.p.nom;   // le nom de la formule au comparateur : le même partout
    var anc=g.offres||[], vus={};
    var nouv=(r.p.tailles||[]).filter(function(t){return t.t&&cpfPrix(t)!=null}).map(function(t){
      var o=anc.find(function(x){return x.taille===Number(t.t)&&!vus[x.id]})||{id:uid(),prix5:0,reset:0};
      vus[o.id]=1;
      var promo=cpfPromoActive(t);
      o.taille=Number(t.t); o.prix=cpfPrix(t); o.plein=promo&&t.prix!=null?Number(t.prix):0;
      o.activation=Number(t.activation)||0; o.objectif=Number(t.objectif)||0; o.perteMax=Number(t.dd)||0;
      ['prix5','reset'].forEach(function(c){if(typeof o[c]!=='number')o[c]=0});
      return o;
    });
    // Une taille retirée du comparateur reste tant qu'elle est dans un panier.
    anc.forEach(function(o){if(!vus[o.id]&&pris[o.id])nouv.push(o)});
    g.offres=nouv; g.remise=0; g.tva=0;   // prix finaux : code déjà déduit, taxes comprises
  });
  return data;
}

/* ─── Choisir une formule du comparateur ─── */
function cpfPfChoisir(titre,sous,firmes){
  return new Promise(function(resoudre){
    var ov=document.createElement('div'); ov.className='modal-overlay cpf-dlg active'; ov.setAttribute('data-casse','non');
    ov.innerHTML='<div class="modal cpf-dlg-m cpf-pf-m" role="dialog" aria-modal="true" aria-label="'+esc(titre)+'">'
      +'<div class="modal-header"><div><div class="modal-title">'+esc(titre)+'</div>'+(sous?'<div class="modal-sub">'+esc(sous)+'</div>':'')+'</div>'
      +'<button type="button" class="modal-close" data-x aria-label="Fermer">×</button></div>'
      +'<div class="modal-body"><div class="cpf-pf-liste">'+firmes.map(function(f){
        return '<div class="cpf-pf-g"><div class="cpf-pf-gh">'+cpfLogo(f,'sm')+'<b>'+esc(f.nom)+'</b></div><div class="cpf-pf-ps">'
          +(f.evals||[]).map(function(p){
            var ps=(p.tailles||[]).map(cpfPrix).filter(function(v){return v!=null});
            return '<button type="button" data-f="'+esc(f.id)+'" data-p="'+esc(p.id)+'"><b>'+esc(p.nom)+'</b><small>'
              +(p.tailles||[]).length+' taille'+((p.tailles||[]).length>1?'s':'')+(ps.length?' · dès '+cpfUSD(Math.min.apply(null,ps),2):'')+'</small></button>';
          }).join('')+'</div></div>';
      }).join('')+'</div></div></div>';
    document.body.appendChild(ov);
    function fin(v){ov.remove();document.removeEventListener('keydown',kd,true);resoudre(v)}
    function kd(e){if(e.key==='Escape'){e.stopPropagation();fin(null)}}
    document.addEventListener('keydown',kd,true);
    ov.addEventListener('click',function(e){var b=e.target.closest('button[data-f]');if(b)fin({f:b.dataset.f,p:b.dataset.p});else if(e.target===ov||e.target.closest('[data-x]'))fin(null)});
    setTimeout(function(){var b=ov.querySelector('button[data-f]');if(b)b.focus()},30);
  });
}
/* + Depuis le comparateur : une nouvelle gamme reliée, rangée sous la carte de sa firme. */
async function cpfPfAjouter(){
  var l=await cpfPfChoisir('Ajouter une formule du comparateur','Ses prix suivront le comparateur ; le reset et le tarif de pack restent à toi.',cpfFirmes());
  if(!l)return;
  var r=cpfPfPlan(l); if(!r)return;
  var deja=false;
  await simPersist(function(d){
    var cat=d.catalogue, k=Object.keys(cat).find(function(x){var c=cat[x].cpf;return c&&c.f===l.f&&c.p===l.p});
    if(k){deja=true;var n0=cat[k].nom;simSel[n0]={k:k,o:null};return}
    // Le nom d'une carte existante de cette firme, pour que la gamme la rejoigne.
    var nom=r.f.nom;
    Object.keys(cat).some(function(x){var c=cat[x].cpf;if((c&&c.f===l.f)||(!c&&(cpfPfTrouver(cat[x].nom)||{}).id===l.f)){nom=cat[x].nom;return true}});
    k=('CPF'+l.f+l.p).toUpperCase().replace(/[^A-Z0-9]/g,''); while(cat[k])k+='X';
    if(Array.isArray(d.catalogueRetires))d.catalogueRetires=d.catalogueRetires.filter(function(x){return x!==l.f+'/'+l.p});
    cat[k]={nom:nom,gamme:r.p.nom,recurrent:cpfPfMensuel(l.f,l.p),remise:0,tva:0,note:'',offres:[],cpf:{f:l.f,p:l.p}};
    cpfPfSync(d);
    simSel[nom]={k:k,o:null};
  });
  if(typeof sfToast==='function')sfToast(deja?r.p.nom+' est déjà dans ton catalogue':r.p.nom+' ajoutée au catalogue');
  var c=document.getElementById('sim-cartes');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});
}
/* Relier une gamme saisie à la main : ses prix deviennent ceux de la formule choisie. */
async function cpfPfRelier(k){
  var g=(getUserData().catalogue||{})[k]; if(!g)return;
  var f=cpfPfTrouver(g.nom), F=f?[f]:cpfFirmes();
  var l=await cpfPfChoisir('Relier '+firmeNom(g)+' au comparateur','Les prix, l’activation et l’objectif viendront de la formule choisie ; tes resets et tarifs de pack sont gardés.',F);
  if(!l)return;
  simPersist(function(d){
    // La même formule, ajoutée d'office et jamais mise au panier, s'efface : pas de doublon.
    Object.keys(d.catalogue).forEach(function(x){
      var c=d.catalogue[x].cpf;
      if(x===k||!c||c.f!==l.f||c.p!==l.p)return;
      var auPanier=d.cycles.liste.some(function(cy){return cy.lignes.some(function(li){return li.firm===x})});
      if(!auPanier)delete d.catalogue[x];
    });
    if(Array.isArray(d.catalogueRetires))d.catalogueRetires=d.catalogueRetires.filter(function(x){return x!==l.f+'/'+l.p});
    d.catalogue[k].cpf={f:l.f,p:l.p};cpfPfSync(d);
  });
}
/* Délier : les prix du jour restent, et redeviennent modifiables. */
async function cpfPfDelier(k){
  var g=(getUserData().catalogue||{})[k]; if(!g)return;
  if(!await cpfDialogue({titre:'Ne plus suivre le comparateur ?',texte:'Les prix actuels de '+firmeNom(g)+' restent, mais ne se mettront plus à jour : tu les modifieras toi-même.',ok:'Délier'}))return;
  simPersist(function(d){
    var c=d.catalogue[k].cpf;
    if(c&&c.f)cpfPfRetirer(d,c.f+'/'+c.p);
    d.catalogue[k].cpf=false;if(!d.catalogue[k].note)d.catalogue[k].note='';
  });
}
/* Une formule que le membre ne veut plus voir : elle ne reviendra pas d'elle-même. */
function cpfPfRetirer(d,cle){
  if(!Array.isArray(d.catalogueRetires))d.catalogueRetires=[];
  if(d.catalogueRetires.indexOf(cle)<0)d.catalogueRetires.push(cle);
}
/* + Gamme personnelle : une firme absente du comparateur, prix saisis à la main. */
async function cpfPfPerso(){
  var r=await cpfDialogue({titre:'Ajouter une gamme personnelle',sous:'Pour une prop firm ou une formule absente du comparateur.',
    champs:[{k:'nom',l:'Prop firm',ph:'Ex. Earn2Trade'},{k:'gamme',l:'Gamme (facultatif)',ph:'Ex. Gauntlet Mini'}],
    verifier:function(v){return v.nom?'':'Donne au moins le nom de la prop firm.'},ok:'Ajouter'});
  if(!r)return;
  simPersist(function(d){
    var k=firmKey(r.nom+r.gamme)||('F'+uid()); while(d.catalogue[k])k+='X';
    d.catalogue[k]={nom:r.nom,gamme:r.gamme,recurrent:false,remise:0,tva:0,note:'',offres:[offreVide()],cpf:false};
  });
}

/* ═══ LES LOGOS DES FIRMES PARTOUT ═══
   jdFirmeLogo(nom) : le logo du comparateur pour un nom saisi n'importe comment
   (« Top Step », « TAKEPROFITTRADER »…), ou '' si la firme est inconnue. */
var cpfPfLogos={};
function jdFirmeLogo(nom){
  var k=cpfPfNorm(nom); if(!k)return '';
  if(k in cpfPfLogos)return cpfPfLogos[k];
  var f=null;try{f=cpfPfTrouver(nom)}catch(e){}
  return cpfPfLogos[k]=(f&&f.logo)||'';
}
// Les logos changent quand l'admin publie : on oublie le cache à chaque chargement.
(function(){var o=window.cpfCharger;if(typeof o!=='function')return;window.cpfCharger=async function(){var r=await o.apply(this,arguments);cpfPfLogos={};return r}})();
function jdLogoHTML(nom,cls){
  var L=jdFirmeLogo(nom);
  return L?'<span class="jd-flogo'+(cls?' '+cls:'')+'"><img src="'+esc(L)+'" alt="" loading="lazy"></span>':'';
}

/* Les menus de choix (et ceux de prop firm, avec logos) : outils/design/v10.js. */
/* Le nom d'une firme précédé de son logo (texte seul si la firme est inconnue). */
function jdNomFirme(nom,cls){var L=jdLogoHTML(nom,cls||'sm');return L?'<span class="jd-fnom">'+L+'<span>'+esc(nom)+'</span></span>':esc(nom)}
