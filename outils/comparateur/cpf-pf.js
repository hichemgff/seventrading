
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
// Les enseignes qui vendent leurs évaluations au mois.
var CPF_PF_MENSUEL={tpt:1,tradeday:1,topstep:1};

function cpfPfNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'')}
var CPF_PF_ALIAS={takeprofit:'tpt',tpt:'tpt',mff:'mff',myfunded:'mff',ffn:'ffn',fundedfutures:'ffn',fundednext:'fundednext',topstep:'topstep',tradeday:'tradeday',lucid:'lucid',apex:'apex',alpha:'alpha',bulenox:'bulenox',phidias:'phidias',tradeify:'tradeify'};
/* La firme du comparateur derrière un nom saisi à la main (« Top Step », « Lucid »…). */
function cpfPfTrouver(nom){
  var n=cpfPfNorm(nom); if(!n)return null;
  var F=cpfDonnees().firmes||[];
  for(var i=0;i<F.length;i++){var fn=cpfPfNorm(F[i].nom);if(n===fn||n===F[i].id||fn.indexOf(n)===0||n.indexOf(fn)===0)return F[i]}
  for(var k in CPF_PF_ALIAS)if(n.indexOf(k)===0){var id=CPF_PF_ALIAS[k];for(var j=0;j<F.length;j++)if(F[j].id===id)return F[j]}
  return null;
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

/* Recopie les prix du comparateur dans les gammes reliées. Ne touche qu'à la mémoire :
   la prochaine sauvegarde du membre emportera les prix du jour. */
function cpfPfSync(data){
  if(typeof CPF_DEPART==='undefined'||!data||!data.catalogue)return data;
  var pris={};
  ((data.cycles&&data.cycles.liste)||[]).forEach(function(c){(c.lignes||[]).forEach(function(l){pris[l.offre]=1})});
  Object.keys(data.catalogue).forEach(function(k){
    var g=data.catalogue[k];
    if(g.cpf===undefined){var d=CPF_PF_LIENS[k];g.cpf=d?{f:d[0],p:d[1]}:false}
    var r=cpfPfPlan(g.cpf); if(!r)return;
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
    cat[k]={nom:nom,gamme:r.p.nom,recurrent:!!CPF_PF_MENSUEL[l.f],remise:0,tva:0,note:'',offres:[],cpf:{f:l.f,p:l.p}};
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
  simPersist(function(d){d.catalogue[k].cpf={f:l.f,p:l.p};cpfPfSync(d)});
}
/* Délier : les prix du jour restent, et redeviennent modifiables. */
async function cpfPfDelier(k){
  var g=(getUserData().catalogue||{})[k]; if(!g)return;
  if(!await cpfDialogue({titre:'Ne plus suivre le comparateur ?',texte:'Les prix actuels de '+firmeNom(g)+' restent, mais ne se mettront plus à jour : tu les modifieras toi-même.',ok:'Délier'}))return;
  simPersist(function(d){d.catalogue[k].cpf=false;if(!d.catalogue[k].note)d.catalogue[k].note=''});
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

/* ─── Les menus de choix de prop firm : une liste maison, logo devant chaque firme ───
   Le <select> reste dans la page (valeur, événements, code existant inchangés) mais
   caché ; un bouton le remplace à l'écran. Marqués data-jd-firme, ils sont pris en
   charge à leur apparition, même dessinés plus tard par innerHTML. */
function jdChoixFirme(sel){
  if(!sel||sel.tagName!=='SELECT')return;
  var b=sel._jdcf;
  if(!b){
    b=document.createElement('button'); b.type='button'; b.className='jd-cf '+(sel.className||'');
    b.setAttribute('aria-haspopup','listbox');
    b.onclick=function(e){e.preventDefault();e.stopPropagation();jdChoixOuvrir(sel)};
    sel.insertAdjacentElement('afterend',b); sel._jdcf=b; sel.classList.add('jd-cf-cache');
    // Une valeur posée par le code (el.value = …) met aussi le bouton à jour.
    ['value','selectedIndex'].forEach(function(p){
      var d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,p);
      try{Object.defineProperty(sel,p,{configurable:true,get:function(){return d.get.call(this)},set:function(v){d.set.call(this,v);jdChoixMaj(sel)}})}catch(e){}
    });
    new MutationObserver(function(){jdChoixMaj(sel)}).observe(sel,{childList:true,subtree:true,attributes:true});
    sel.addEventListener('change',function(){jdChoixMaj(sel)});
  }
  jdChoixMaj(sel);
}
function jdChoixMaj(sel){
  var b=sel._jdcf; if(!b)return;
  var o=sel.options[sel.selectedIndex], t=o?o.text:'';
  b.innerHTML=(jdLogoHTML(t)||'<span class="jd-flogo vide"></span>')+'<span class="jd-cf-t">'+esc(t||'—')+'</span>'
    +'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  b.disabled=sel.disabled;
}
function jdChoixFermer(){var m=document.getElementById('jd-cf-pop');if(m)m.remove();document.removeEventListener('keydown',jdChoixClavier,true)}
function jdChoixClavier(e){
  var m=document.getElementById('jd-cf-pop'); if(!m)return;
  var L=[].slice.call(m.querySelectorAll('button')), i=L.indexOf(document.activeElement);
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();var s=m._sel;jdChoixFermer();if(s&&s._jdcf)s._jdcf.focus()}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();var n=L[(i+(e.key==='ArrowDown'?1:-1)+L.length)%L.length];if(n)n.focus()}
}
function jdChoixOuvrir(sel){
  jdChoixFermer();
  var b=sel._jdcf, r=b.getBoundingClientRect();
  var m=document.createElement('div'); m.id='jd-cf-pop'; m.className='jd-cf-pop'; m.setAttribute('role','listbox'); m.setAttribute('data-casse','non'); m._sel=sel;
  m.innerHTML=[].map.call(sel.options,function(o,i){
    return '<button type="button" role="option" data-i="'+i+'" aria-selected="'+(i===sel.selectedIndex)+'"'+(i===sel.selectedIndex?' class="on"':'')+'>'
      +(jdLogoHTML(o.text)||'<span class="jd-flogo vide"></span>')+'<span>'+esc(o.text||'—')+'</span></button>';
  }).join('');
  document.body.appendChild(m);
  var h=Math.min(m.scrollHeight,320), bas=innerHeight-r.bottom-8;
  m.style.minWidth=Math.max(200,r.width)+'px';
  m.style.left=Math.max(8,Math.min(innerWidth-m.offsetWidth-8,r.left))+'px';
  m.style.top=(bas>=h||bas>r.top?r.bottom+6:r.top-h-6)+'px';
  m.addEventListener('click',function(e){
    var x=e.target.closest('button[data-i]'); if(!x)return;
    var i=+x.dataset.i; jdChoixFermer();
    if(i!==sel.selectedIndex){sel.selectedIndex=i;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}))}
    b.focus();
  });
  document.addEventListener('keydown',jdChoixClavier,true);
  var on=m.querySelector('.on')||m.querySelector('button'); if(on){on.focus({preventScroll:true});on.scrollIntoView({block:'nearest'})}
}
document.addEventListener('mousedown',function(e){var m=document.getElementById('jd-cf-pop');if(m&&!m.contains(e.target)&&!(m._sel&&m._sel._jdcf&&m._sel._jdcf.contains(e.target)))jdChoixFermer()},true);
window.addEventListener('scroll',function(e){var m=document.getElementById('jd-cf-pop');if(m&&!m.contains(e.target))jdChoixFermer()},true);
window.addEventListener('resize',jdChoixFermer);
(function(){
  function tous(r){(r.querySelectorAll?r:document).querySelectorAll('select[data-jd-firme]').forEach(jdChoixFirme)}
  function go(){tous(document);new MutationObserver(function(M){M.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType!==1)return;if(n.matches&&n.matches('select[data-jd-firme]'))jdChoixFirme(n);else if(n.querySelector&&n.querySelector('select[data-jd-firme]'))tous(n)})})}).observe(document.body,{childList:true,subtree:true})}
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
})();
/* Le nom d'une firme précédé de son logo (texte seul si la firme est inconnue). */
function jdNomFirme(nom,cls){var L=jdLogoHTML(nom,cls||'sm');return L?'<span class="jd-fnom">'+L+'<span>'+esc(nom)+'</span></span>':esc(nom)}
