/* ═══ MINOTOR — LA FICHE D'UN COMPTE EN MODE SWING (outils/swing/sw-fiche.js) ═══
   La fiche de outils/comptes/ (fiche.js, detail.js), en mode Swing : le pupitre (le solde, le latent, le risque au stop, la
   règle de la firme et sa nuit ; l'action principale : « Ouvrir une position » sur ce compte), puis, à la place des
   séances :
   - Tes positions (#swd-pos) : les positions ouvertes du compte, chacune comme dans le cockpit (son échelle de prix, son
     latent, son risque, ce qui l'attend, « Déplacer le stop », « Clôturer », ⋯) ;
   - Ton journal (#swd-jr) : les positions clôturées, la plus récente en haut — la date, l'actif et le sens, l'entrée et la
     sortie, la tenue, le R, le net du compte (brut, frais de la firme) ; dix puis « Voir les N plus anciennes » ;
   - les Payouts d'un financé (detail.js, inchangés) ;
   - l'Analyse en trois onglets : la courbe du compte, le calendrier (un jour = ce qui y a été clôturé) et « Positions »
     (#swd-st : réussite, R moyen, espérance, profit factor, tenue, meilleure et pire, frais, long / short, par actif) ;
   - Le compte, replié : la nuit et le week-end (la règle de la firme, d'après le comparateur ; « Ce compte les autorise »),
     le mode du compte (Scalping · Les deux · Swing), puis les réglages, les dates, le drawdown et les règles d'avant.
   Les séances de scalping d'un compte des deux modes restent dans le solde : la fiche le dit, elles se lisent en mode
   Scalping. En mode Scalping, la fiche ne change pas ; une séance swing s'y lit en lecture seule (le résultat des
   positions clôturées ce jour-là, swdSeanceSwing). */

var SWD={jrTout:{},iv:null};
if(typeof CPD_SF==='object'){CPD_SF.positions='layers';CPD_SF.lune='moon';CPD_SF.journal='book';CPD_SF.mode='arrow_2_circlepath';CPD_SF.stats='chart_bar_square'}
function swdOn(){return typeof cptSwing==='function'&&cptSwing()}
function swdE(s){return typeof swcE==='function'?swcE(s):String(s==null?'':s)}
function swdR(v){return typeof swcR==='function'?swcR(v):'—'}
function swdJours(n){return n==null?'—':n<1?'le jour même':n===1?'1 nuit':n+' nuits'}

/* ══════════ 1. Le pupitre ══════════ */
function swdHeroHTML(E){
  var n=cptJs(E.n), X=E.X, C=E.cyc;
  var phase=E.ph==='funded'?(E.live?'Live':'Financé'):'Challenge';
  var plS=cptPctSolde(E), pv=cptPlCadran(E), lat=X.ouv.length&&X.latN?X.lat:null;
  var ouvrir=function(cls){return '<button type="button" class="sj-cta swd-cta'+cls+'" aria-haspopup="dialog" onclick="event.stopPropagation();swcPosition(\''+n+'\')">'+cptIco('plus')+'<span>Ouvrir une position</span></button>'};
  var ks=swcKs(E,X).replace(/^<div class="cpt-ks" data-carre>/,'').replace(/<\/div>$/,'');
  return '<span class="cpt-fh-dec" aria-hidden="true"><i class="mot">'+cptE(E.size?cptK(E.size).replace('$',''):phase)+'</i></span>'
    +'<div class="cpt-fh-tete">'
      +'<div class="cpt-fh-id">'+cptLogo(E.firme,'xl',E.demo)+'<span><b>'+cptE(E.nom)+'</b><em>'+cptE(E.firme||(E.demo?'Compte libre':'Prop firm à renseigner'))+(E.size?' · '+cptK(E.size):'')+' · '+phase+' · Swing</em></span></div>'
      +'<div class="cpt-fh-bd">'+swcBandeHTML(E,X)+'</div>'
      +'<div class="cpt-fh-act">'+ouvrir('')+(E.st!=='active'||E.fait?cptActionHTML(E,true):'')
        +'<button type="button" class="cpt-mb" aria-label="Actions du compte" aria-haspopup="menu" aria-expanded="false" onclick="event.stopPropagation();cptMenu(this,\''+n+'\',\'fiche\')">'+CPT_POINTS+'</button></div>'
    +'</div>'
    +ouvrir(' sj-cta-m')
    +'<div class="cpt-fh-corps">'
      +'<div class="cpt-fh-g">'+cptMedailleHTML(E,E.n,'xl')+'</div>'
      +'<div class="cpt-fh-c">'
        +'<span class="cpt-fh-lab">Solde du compte</span>'
        +'<b class="cpt-fh-solde" data-v="'+Math.round(E.solde)+'">'+cptM(E.solde)+'</b>'
        +'<span class="cpt-fh-pl"><b class="cpt-pl '+(pv>0?'hausse':pv<0?'baisse':'')+'" data-v="'+Math.round(pv)+'" data-tip="'+(C?'Gain encore dans le compte':'P&amp;L du challenge')+'">'+cptS(pv)+'</b><i>'+(plS>0?'+':plS<0?'−':'')+Math.abs(plS).toFixed(2).replace('.',',')+' %</i>'
          +(lat!=null?'<i class="swd-lat '+(lat>0?'hausse':lat<0?'baisse':'')+'" data-tip="Le latent de tes positions ouvertes sur ce compte'+(X.est?' (cours estimé en direct)':' (cours différé d’environ 10 min)')+'">'+cptS(lat)+' latent</i><i>avec le latent '+cptM(E.solde+lat)+'</i>':'')
          +'<i>départ '+cptM(E.size)+'</i>'+(E.poP>0?'<i>'+cptM(E.poP)+' retirés</i>':'')+'</span>'
        +'<div class="cpt-fh-ks" data-carre>'+ks+'</div>'
      +'</div>'
      +'<div class="cpt-fh-d">'
        +'<span class="cpt-fh-lab">Le parcours</span>'
        +cptParcoursHTML(E)
        +cptRegleChHTML(E)
        +swdNuitPucesHTML(E,X)
      +'</div>'
    +'</div>';
}
// La nuit et le week-end en pastilles d'Apple (sous le parcours) : la règle de la firme, le drawdown qui reste avec le
// latent, ce que le week-end expose.
function swdNuitPucesHTML(E,X){
  if(E.st!=='active')return '';
  var chip=function(cls,txt,tip){return '<span class="ap-badge cpt-rg-c'+(cls?' '+cls:'')+'"'+(tip?' data-tip="'+swdE(tip)+'"':'')+'>'+swdE(txt)+'</span>'};
  var L=[], we=swcWe(Date.now());
  if(X.nuitF)L.push(chip('ok','✓ Nuit et week-end autorisés',(X.formule||'Sa formule')+' garde la nuit et le week-end, d’après le comparateur.'));
  else if(X.nuitOk)L.push(chip('ok','✓ Nuit et week-end autorisés','Tu l’as dit pour ce compte (Le compte → La nuit et le week-end).'));
  else if(X.ven)L.push(chip(X.hors?'swd-ora':'','Nuit gardée · à plat '+X.flat+(X.hors?' · hors règle':''),(X.formule||'Sa formule')+' garde la nuit, pas le week-end : à plat '+X.flat+' (heure de Paris), d’après le comparateur.'+(X.hors?' Une position a passé le week-end.':'')));
  else if(X.flat)L.push(chip(X.hors?'swd-ora':'','À plat à '+X.flat+(X.hors?' · hors règle':''),(X.F&&X.F.nom||'La firme')+' demande d’être à plat à '+X.flat+' (heure de Paris), d’après le comparateur.'+(X.hors?' Une position est gardée au-delà.':'')));
  else L.push(chip('','Nuit : aucune règle connue','Le comparateur ne donne pas d’heure de flat pour '+(X.F&&X.F.nom||'cette firme')+'.'));
  if(X.ouv.length)L.push(chip(we.dedans?'swd-ora':'',we.dedans?'Week-end : '+(X.ouv.length>1?X.ouv.length+' positions exposées':'1 position exposée'):'Ferme vendredi à '+swHM(we.ferme),
    we.dedans?'Le marché rouvre dimanche à '+swHM(we.rouvre)+' (heure de Paris) : un gap peut sauter tes stops.':'Le marché ferme vendredi à '+swHM(we.ferme)+' (heure de Paris).'));
  if(X.ddLat!=null&&X.ouv.length&&X.latN)L.push(chip(X.ddLat<0?'swd-rouge':'','Drawdown avec le latent '+cptM(X.ddLat),'Le drawdown restant (le réalisé) : '+cptM(X.DD.room)+' ; avec le latent de tes positions : '+cptM(X.ddLat)+'.'));
  return '<div class="cpt-fh-rg swd-rg"><span class="cpt-fh-lab">La nuit, le week-end</span><div class="cpt-rg-l">'+L.join('')+'</div></div>';
}

/* ══════════ 2. Tes positions (ouvertes) ══════════ */
function swdSection(b,id,cls,avant){
  var s=document.getElementById(id);
  if(!s){s=document.createElement('section');s.id=id;s.className='cpd swd '+cls;s.setAttribute('data-casse','non');s.setAttribute('data-carre','');
    if(typeof swLier==='function')swLier(s);b.appendChild(s)}
  return s;
}
function swdPosHTML(E){
  var X=E.X, now=Date.now(), n=cptJs(E.n);
  var sous=X.ouv.length?(X.ouv.length>1?X.ouv.length+' positions ouvertes':'1 position ouverte')+(X.latN?' · latent '+cptS(X.lat):''):'Rien d’ouvert sur ce compte';
  var droite='<button type="button" class="cpd-bt" onclick="swcPosition(\''+n+'\')">'+cpdIco('plus')+'<span>Ouvrir une position</span></button>';
  var h=cpdTete('positions','Tes positions',swdE(sous),droite);
  if(X.ouv.length)h+='<div class="sw-ps swd-ps">'+X.ouv.map(function(p){return swPosCarteHTML(p,now,E.n)}).join('')+'</div>';
  else h+='<div class="cpd-vide swd-vide">Note ici les positions de ce compte : l’entrée, le stop, les cibles. Minotor suit leur risque face au drawdown, la règle de nuit de '+swdE(X.F&&X.F.nom||'la firme')+' et le week-end qui les attend ; une fois clôturées, leur résultat net entre dans le solde.</div>';
  if(X.sc)h+='<p class="swd-sc">'+swdE('Ce compte se trade aussi en scalping : '+X.sc+' séance'+(X.sc>1?'s':'')+' ('+cptS(X.scPl)+') compte'+(X.sc>1?'nt':'')+' dans son solde. Elles se lisent en mode Scalping.')+'</p>';
  return h;
}

/* ══════════ 3. Ton journal (les positions clôturées) ══════════ */
var SWD_MOTIF={cible:'Cible',stop:'Stop',invalid:'Thèse invalidée',main:'À la main'};
function swdJrHTML(E){
  var X=E.X, cle=E.n, tout=!!SWD.jrTout[cle], L=X.R, nb=L.length;
  var sous=nb?nb+' position'+(nb>1?'s':'')+' clôturée'+(nb>1?'s':'')+' · net '+cptS(X.tot)+(X.frais?' · frais '+cptM(X.frais):''):'Aucune position clôturée';
  var h=cpdTete('journal','Ton journal',swdE(sous));
  if(!nb)return h+'<div class="cpd-vide swd-vide">Tes positions clôturées s’y rangeront, la plus récente en haut : leur sortie, leur R, leur net dans le compte.</div>';
  var lig=function(x,k){
    var p=x.p, I=swInst(p), f=p.ferme, R=x.R;
    var tip=(p.sens==='short'?'Short ':'Long ')+I.nom+' · '+(+p.qty||1)+' contrat'+((+p.qty||1)>1?'s':'')+' · entrée '+swPx(+p.entree,p.sym)+(p.date?' le '+swDateC(String(p.date).slice(0,10)):'')+' · sortie '+swPx(+f.prix,p.sym)+(f.date?' le '+swDateC(String(f.date).slice(0,10)):'')
      +' · brut '+cptS(x.brut)+(x.frais?' · frais '+cptM(x.frais):'')+' · net '+cptS(x.net);
    return '<div class="swd-jl'+(k>=10&&!tout?' cache':'')+'" role="listitem" data-pos="'+swdE(p.id)+'" data-date="'+swdE(String(f.date||'').slice(0,10))+'">'
      +cpdPage(f.date,'swd-jl-cal')
      +'<span class="swd-jl-i"><span class="swd-jl-t"><b>'+swdE(I.court)+'</b><em class="swd-sens" data-lx="non">'+(p.sens==='short'?'Short':'Long')+'</em><span>×'+(+p.qty||1)+'</span>'
        +(f.motif?'<span class="ap-badge swd-mo">'+swdE(SWD_MOTIF[f.motif]||f.motif)+'</span>':'')+'</span>'
        +'<span class="swd-jl-m" data-tip="'+swdE(tip)+'">'+swdE(swPx(+p.entree,p.sym)+' → '+swPx(+f.prix,p.sym))+' · '+swdE(swdJours(x.j))+'</span></span>'
      +'<span class="swd-jl-r"><b class="'+(R==null?'':R>0?'hausse':R<0?'baisse':'nul')+'">'+swdR(R)+'</b><small>R</small></span>'
      +'<span class="swd-jl-n"><b class="'+(x.net>0?'hausse':x.net<0?'baisse':'nul')+'">'+cptS(x.net)+'</b><small>'+(x.frais?'frais '+cptM(x.frais):'net')+'</small></span>'
      +'<button type="button" class="sw-rond swd-jl-b" data-sw="jr-menu" data-id="'+swdE(p.id)+'" data-f="jm-'+swdE(p.id)+'" aria-label="Plus d’actions sur cette position" aria-haspopup="menu">'+swSF('ellipsis')+'</button>'
    +'</div>';
  };
  h+='<div class="swd-jr-l" role="list">'+L.map(lig).join('')+'</div>';
  if(nb>10)h+='<button type="button" class="cpd-bt swd-jr-v" aria-expanded="'+(tout?'true':'false')+'" onclick="swdJrBascule()">'+cpdIco(tout?'chev-g':'liste')+'<span>'+(tout?'Afficher seulement les 10 dernières':'Voir les '+(nb-10)+' position'+(nb-10>1?'s':'')+' plus ancienne'+(nb-10>1?'s':''))+'</span></button>';
  return h;
}
function swdJrBascule(){var k=currentAccount;SWD.jrTout[k]=!SWD.jrTout[k];swdMaj()}

/* ══════════ 4. L'analyse « Positions » ══════════ */
function swdStHTML(E){
  var X=E.X, R=X.R, n=R.length;
  var h=cpdTete('stats','Tes positions en chiffres',n?n+' position'+(n>1?'s':'')+' clôturée'+(n>1?'s':'')+' sur ce compte':'Aucune position clôturée');
  if(!n)return h+'<div class="cpd-vide">Les chiffres viendront avec tes premières positions clôturées : la réussite, le R moyen, la tenue, ce que coûtent les frais.</div>';
  var g=R.filter(function(x){return x.net>0}), p=R.filter(function(x){return x.net<0});
  var tx=Math.round(g.length/n*100), moy=X.tot/n;
  var meil=R.reduce(function(m,x){return !m||x.net>m.net?x:m},null), pire=R.reduce(function(m,x){return !m||x.net<m.net?x:m},null);
  var L=R.filter(function(x){return x.p.sens!=='short'}), S=R.filter(function(x){return x.p.sens==='short'});
  var som=function(l){return l.reduce(function(s,x){return s+x.net},0)};
  var k=function(lab,val,sub,cls){return '<span class="cpd-k'+(cls?' '+cls:'')+'"><em>'+lab+'</em><b>'+val+'</b><small>'+sub+'</small></span>'};
  var an=typeof apAnneau==='function'?apAnneau([{v:g.length,t:'pos'},{v:p.length,t:'neg'}],{ep:12,w:64,c:'<b>'+tx+'</b><em>%</em>',lib:tx+' % de positions gagnantes',cls:'swd-an'}):'';
  // par actif : le net et le nombre, du plus gros au plus petit
  var par={};R.forEach(function(x){var c=swInst(x.p).court;var o=par[c]||(par[c]={n:0,net:0,g:0});o.n++;o.net+=x.net;if(x.net>0)o.g++});
  var act=Object.keys(par).sort(function(a,b){return Math.abs(par[b].net)-Math.abs(par[a].net)}).slice(0,6);
  var mx=Math.max.apply(null,act.map(function(c){return Math.abs(par[c].net)}).concat([1]));
  return h+'<div class="swd-st">'
    +'<div class="swd-st-h">'+an+'<span><b>'+g.length+' gagnante'+(g.length>1?'s':'')+' · '+p.length+' perdante'+(p.length>1?'s':'')+'</b><em>'+(n-g.length-p.length?(n-g.length-p.length)+' à l’équilibre · ':'')+'net '+cptS(X.tot)+'</em></span></div>'
    +'<div class="cpd-ks swd-ks">'
      +k('R moyen',swdR(X.Rm),'par position (du stop de départ)',X.Rm>0?'v':X.Rm<0?'r':'')
      +k('Par position',cptS(moy),'net, en moyenne',moy>0?'v':moy<0?'r':'')
      +k('Profit factor',X.pf==null?(g.length?'∞':'—'):X.pf.toFixed(2).replace('.',','),'gains ÷ pertes')
      +k('Tenue moyenne',X.jm==null?'—':(X.jm<1?'< 1 nuit':X.jm.toFixed(1).replace('.',',')+' nuits'),'de l’entrée à la sortie')
      +k('Meilleure',meil?cptS(meil.net):'—',meil?swInst(meil.p).court+' · '+swDateC(String(meil.p.ferme.date).slice(0,10)):'',meil&&meil.net>0?'v':'')
      +k('Pire',pire?cptS(pire.net):'—',pire?swInst(pire.p).court+' · '+swDateC(String(pire.p.ferme.date).slice(0,10)):'',pire&&pire.net<0?'r':'')
      +k('Frais payés',cptM(X.frais),'au barème de '+swdE(E.firme||'la firme'))
      +k('Long · Short',L.length+' · '+S.length,'net '+cptS(som(L))+' · '+cptS(som(S)))
    +'</div>'
    +'<div class="swd-par"><span class="cpt-fh-lab">Par actif</span>'+act.map(function(c){var o=par[c], w=Math.max(2,Math.abs(o.net)/mx*100);
      return '<div class="swd-par-l"><b>'+swdE(c)+'</b><span class="swd-par-p"><i class="'+(o.net<0?'neg':'pos')+'" style="width:'+w.toFixed(1)+'%"></i></span><em class="'+(o.net>0?'hausse':o.net<0?'baisse':'')+'">'+cptS(o.net)+'</em><small>'+o.n+' · '+Math.round(o.g/o.n*100)+' %</small></div>'}).join('')+'</div>'
    +'</div>';
}

/* ══════════ 5. La nuit, le week-end et le mode (dans « Le compte ») ══════════ */
function swdNuitHTML(E){
  var X=E.X||swcEtat(E.n,getUserData()), k=E.n, m=jdCompteMode(k);
  var regle=X.nuitF?(X.formule||'Sa formule')+' garde la nuit et le week-end, d’après le comparateur : rien à régler.'
    :X.ven?(X.formule||'Sa formule')+' garde la nuit, pas le week-end : à plat '+X.flat+' (heure de Paris), d’après le comparateur.'
    :X.flat?(X.F&&X.F.nom||'La firme')+' demande d’être à plat à '+X.flat+' (heure de Paris), d’après le comparateur : une position gardée la nuit y est signalée.'
    :'Le comparateur ne donne pas d’heure de flat pour '+(X.F&&X.F.nom||'cette firme')+'.';
  // Sa formule les garde (le comparateur) : pas d'interrupteur, la pastille le dit ; sinon « Ce compte l'autorise ».
  var nm=X.nuitM!=null?X.nuitM:X.nuitOk;
  var sw=X.nuitF?'<span class="ap-badge">D’après sa formule</span>'
    :'<button type="button" class="sw-sw'+(nm?' on':'')+'" role="switch" aria-checked="'+(nm?'true':'false')+'" data-sw="nuit" data-k="'+swdE(k)+'" data-f="nuit-'+swdE(k)+'" aria-label="Ce compte autorise la nuit et le week-end"><i></i></button>';
  var seg='<span class="sw-seg swd-mode" role="radiogroup" aria-label="Mode du compte">'+SWC_MODES.map(function(x){var on=x.id===m;
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-swd-mode="'+x.id+'" data-tip="'+swdE(x.dit)+'">'+x.l+'</button>'}).join('')+'</span>';
  return cpdTete('lune','La nuit, le week-end et le mode','Ce que ta firme demande, et dans quel mode ce compte se trade')
    +'<div class="ap-gr-b swd-li-b">'
      +'<div class="ap-li swd-li"><span class="ap-tu" aria-hidden="true">'+swSF('moon')+'</span><span class="ap-li-t"><b>Ce compte autorise la nuit et le week-end</b><em>'+swdE(regle)+'</em></span>'+sw+'</div>'
      +'<div class="ap-li swd-li"><span class="ap-tu" aria-hidden="true">'+swSF('arrow_2_circlepath')+'</span><span class="ap-li-t"><b>Mode du compte</b><em>'+swdE(swcModeDe(m).dit)+'</em></span>'+seg+'</div>'
    +'</div>';
}

/* ══════════ 6. Poser la fiche ══════════ */
var CPD_ANA_SW=[['courbe','Courbe','cpd-courbe','courbe'],['cal','Calendrier','cpt-fcal','cal'],['pos','Positions','swd-st','positions']];
function swdPoser(b,E){
  b.classList.add('swd-on');
  var pos=swdSection(b,'swd-pos','swd-pos'), jr=swdSection(b,'swd-jr','swd-jr'), st=swdSection(b,'swd-st','swd-stp cpd-anx'), nu=swdSection(b,'swd-nuit','swd-nuit');
  var met=function(el,h){if(el.dataset.sig!==h){var a=document.activeElement,f=a&&el.contains(a)&&a.getAttribute('data-f');el.innerHTML=h;el.dataset.sig=h;if(f){var x=el.querySelector('[data-f="'+f+'"]');if(x)x.focus({preventScroll:true})}}};
  met(pos,swdPosHTML(E));met(jr,swdJrHTML(E));met(st,swdStHTML(E));met(nu,swdNuitHTML(E));
  // L'ordre : le pupitre, le sommaire, les positions, le journal, (les payouts), l'analyse, puis « Le compte » et la nuit.
  var nav=document.getElementById('cpd-nav'), ana=document.getElementById('cpd-ana'), cpt=document.getElementById('cpd-compte'), vie=document.getElementById('cpd-vie'), tv=document.getElementById('tv-sec');
  var apres=function(x,ref){if(x&&ref&&ref.parentNode===b&&ref.nextSibling!==x)b.insertBefore(x,ref.nextSibling)};
  apres(pos,nav);apres(jr,pos);
  var dd=E.ph==='funded'?document.getElementById('acc-dd'):null;
  if(dd&&dd.parentNode===b)apres(dd,jr);
  apres(st,tv||document.getElementById('cpt-fcal'));
  if(cpt&&cpt.parentNode===b){apres(nu,cpt);nu.classList.add('cpd-cmx')}
  if(tv)tv.classList.remove('on');
  // l'onglet choisi de l'analyse (le swing a le sien : Positions à la place de Trades)
  try{if(typeof cpdAnaMontrer==='function')cpdAnaMontrer()}catch(_){}
  swdMinuterie(true);
}
function swdRetirer(b){
  if(!b)return;
  b.classList.remove('swd-on');
  ['swd-pos','swd-jr','swd-st','swd-nuit'].forEach(function(id){var e=document.getElementById(id);if(e)e.remove()});
  swdMinuterie(false);
}
// Après le rendu de la fiche (cptFicheRendre) : le swing pose ses plaques, le scalping les retire.
function swdApres(E){
  var b=typeof cpdCorps==='function'?cpdCorps():null;if(!b)return;
  if(swdOn()&&E&&E.X)swdPoser(b,E);else swdRetirer(b);
  try{swdModeScalping(b,E)}catch(_){}
}
// Redessiner les plaques du swing (un geste dans le journal, le cours qui arrive).
function swdMaj(){
  if(!swdOn()||typeof currentAccount==='undefined')return;
  var d=getUserData(), b=typeof cpdCorps==='function'?cpdCorps():null;if(!d||!b||!d.accounts[currentAccount])return;
  var E=cptEtat(currentAccount,d,currentPhase);E.X=swcEtat(currentAccount,d);
  swdPoser(b,E);
}
// Les cours arrivent : le pupitre et les positions se relisent (le reste ne bouge pas).
function swdCours(){
  if(!swdOn()||typeof currentAccount==='undefined')return;
  var d=getUserData(), h=document.getElementById('modal-hero');if(!d||!h||!d.accounts[currentAccount])return;
  var E=cptEtat(currentAccount,d,currentPhase);E.X=swcEtat(currentAccount,d);
  var a=document.activeElement;
  if(!(a&&h.contains(a))){var html=swdHeroHTML(E);if(h.dataset.swdSig!==html){h.innerHTML=html;h.dataset.swdSig=html;if(typeof cptPcSuivre==='function')cptPcSuivre(h)}}
  var b=cpdCorps();if(b)swdPoser(b,E);
}
// Les comptes à rebours (le flat d'une firme) des positions de la fiche, chaque seconde.
function swdMinuterie(on){
  clearInterval(SWD.iv);SWD.iv=null;
  if(!on)return;
  SWD.iv=setInterval(function(){
    if(typeof currentView==='undefined'||currentView!=='account'||!swdOn()){clearInterval(SWD.iv);SWD.iv=null;return}
    var now=Date.now();
    document.querySelectorAll('.swd [data-cd]').forEach(function(x){var t=+x.getAttribute('data-cd'),r=t-now;x.textContent=r>0?swDuree(r):'maintenant'});
  },1000);
}
/* En mode Scalping, pour qui trade aussi en swing : le mode du compte se règle dans « Le compte » (le reste de la fiche
   ne change pas). Rien pour qui n'a jamais ouvert le mode Swing. */
function swdModeScalping(b,E){
  var el=document.getElementById('swd-mode-sc');
  var d=getUserData()||{}, utile=!swdOn()&&E&&typeof cptV2==='function'&&cptV2()&&(Array.isArray(d.modes)&&d.modes.indexOf('swing')>=0||swS(d).positions.length>0);
  if(!utile){if(el)el.remove();return}
  if(!el){el=document.createElement('section');el.id='swd-mode-sc';el.className='cpd swd swd-nuit cpd-cmx';el.setAttribute('data-casse','non');el.setAttribute('data-carre','');b.appendChild(el)}
  var m=jdCompteMode(E.n);
  var html=cpdTete('mode','Mode du compte','Scalping, Swing ou les deux : où ce compte apparaît')
    +'<div class="ap-gr-b swd-li-b"><div class="ap-li swd-li"><span class="ap-tu" aria-hidden="true">'+swSF('arrow_2_circlepath')+'</span><span class="ap-li-t"><b>Ce compte se trade en</b><em>'+swdE(swcModeDe(m).dit)+'</em></span>'
    +'<span class="sw-seg swd-mode" role="radiogroup" aria-label="Mode du compte">'+SWC_MODES.map(function(x){var on=x.id===m;
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-swd-mode="'+x.id+'" data-tip="'+swdE(x.dit)+'">'+x.l+'</button>'}).join('')+'</span></div></div>';
  if(el.dataset.sig!==html){el.innerHTML=html;el.dataset.sig=html}
  var cpt=document.getElementById('cpd-compte');if(cpt&&cpt.parentNode===b&&cpt.nextSibling!==el)b.insertBefore(el,cpt.nextSibling);
}
// Le mode du compte (la fiche) : un clic, ou ← → dans le sélecteur.
document.addEventListener('click',function(e){
  var x=e.target.closest&&e.target.closest('[data-swd-mode]');if(!x||typeof currentAccount==='undefined')return;
  var m=x.getAttribute('data-swd-mode'), k=currentAccount;
  jdCompteModeChoisir(k,m);
  setTimeout(function(){var y=document.querySelector('[data-swd-mode="'+m+'"]');if(y)y.focus({preventScroll:true})},30);
});
document.addEventListener('keydown',function(e){
  var t=e.target;if(!t||!t.getAttribute||!t.hasAttribute('data-swd-mode'))return;
  if(!/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key))return;
  var L=[].slice.call(t.parentNode.querySelectorAll('[data-swd-mode]')),i=L.indexOf(t),j=e.key==='Home'?0:e.key==='End'?L.length-1:e.key==='ArrowRight'?Math.min(L.length-1,i+1):Math.max(0,i-1);
  e.preventDefault();if(j!==i)L[j].click();
});

/* ══════════ 7. Une séance swing en mode Scalping (lecture seule) ══════════ */
// La ligne du journal : « Positions swing », ce qui a été clôturé ce jour-là, le résultat.
function swdResumeSw(d,i){
  var pd=getUserData().accounts[currentAccount][currentPhase], pl=parseFloat(d.pl)||0, cum=0;
  (pd.days||[]).forEach(function(j,k){if(k<=i)cum+=parseFloat(j.pl)||0});
  var P=(d.sw&&d.sw.pos)||[], dt=d.date?new Date(d.date+'T00:00:00'):null;
  var et=pl>0?['ok','Positive']:pl<0?['ko','Négative']:['eq','Breakeven'];
  return '<div class="dc-sum cpd-ds swd-ds t-'+(pl>0?'g':pl<0?'p':'z')+'" onclick="jourBascule('+i+')">'
    +cpdPage(d.date,'cpd-ds-cal')
    +'<span class="cpd-ds-i"><span class="cpd-ds-t"><span class="dc-n">S'+(i+1)+'</span><b>'+(dt?'<span class="lg">'+swdE(cpdMaj(dt.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})))+'</span><span class="ct">'+swdE(cpdMaj(dt.toLocaleDateString('fr-FR',{weekday:'long'})))+'</span>':'')+'</b><span class="cpd-ds-st '+et[0]+'">'+et[1]+'</span></span>'
      +'<span class="cpd-ds-m"><span class="swd-ds-sw">'+swSF('moon')+'Positions swing · '+swdE(P.map(function(x){return x.sym+' '+(x.sens==='short'?'short':'long')}).slice(0,3).join(' · ')+(P.length>3?' · +'+(P.length-3):''))+'</span></span></span>'
    +'<span class="cpd-ds-c"></span><span class="dc-sc cpd-sc vide"></span>'
    +'<span class="cpd-ds-r"><b class="dc-pl '+(pl>0?'up':pl<0?'down':'')+'">'+cptS(pl)+'</b><small>cumul '+cptS(cum)+'</small></span>'
    +'<span class="dc-ch" aria-hidden="true"></span></div>';
}
// La séance dépliée : ses positions, en lecture seule (elles se modifient depuis le carnet, en mode Swing).
function swdSeanceSwing(c,d){
  var body=c.querySelector('.dc-body');if(!body||body.dataset.swd)return;body.dataset.swd='1';body.dataset.cpd='1';
  var P=(d.sw&&d.sw.pos)||[];
  body.innerHTML='<div class="swd-sws" data-casse="non">'
    +'<p class="swd-sws-p">'+swSF('moon')+'<span>Le résultat net de tes positions swing clôturées ce jour-là. Il se modifie depuis la position, dans le carnet du mode Swing.</span></p>'
    +'<div class="swd-sws-l">'+P.map(function(x){var C=SW_CT[x.sym];
      return '<div class="swd-sws-r"><b>'+swdE(x.sym)+'</b><em class="swd-sens">'+(x.sens==='short'?'Short':'Long')+'</em><span>×'+(+x.qty||1)+' · '+swdE(swPx(+x.e,x.sym)+' → '+swPx(+x.s,x.sym))+'</span>'
        +'<span class="swd-sws-n"><b class="'+(x.net>0?'hausse':x.net<0?'baisse':'')+'">'+cptS(x.net)+'</b><small>brut '+cptS(x.brut)+(x.frais?' · frais '+cptM(x.frais):'')+'</small></span></div>'}).join('')+'</div>'
    +'<button type="button" class="cpd-bt" onclick="if(typeof jdModeChoisir===\'function\')jdModeChoisir(\'swing\',{focus:false,aller:true})">'+cpdIco('lune')+'<span>Passer en mode Swing</span></button>'
    +'</div>';
}

/* ══════════ 8. Les branchements ══════════ */
(function(){
  // Le sommaire : Positions à la place de Séances ; « + Position » une fois le pupitre passé.
  var oN=window.cpdNavItems;
  if(typeof oN==='function')window.cpdNavItems=function(E){
    if(!swdOn())return oN.apply(this,arguments);
    var X=E.X||swcEtat(E.n,getUserData());
    var l=[{c:'swd-pos',t:'Positions',ic:'positions',n:X.ouv.length?String(X.ouv.length):''},{c:'swd-jr',t:'Journal',ic:'journal',n:X.fer.length?String(X.fer.length):''}];
    if(E.ph==='funded')l.push({c:'acc-dd',t:'Payouts',ic:'usd',n:E.nPay?'×'+E.nPay:''});
    l.push({c:'cpd-ana',t:'Analyse',ic:'courbe'},{c:'cpd-compte',t:'Le compte',ic:'reglages'});
    return l;
  };
  // La journée d'un compte des deux modes, en Scalping : une séance swing se lit en lecture seule.
  var oJ=window.jourResume;
  if(typeof oJ==='function')window.jourResume=function(d,i){if(d&&d.sw&&typeof cptV2==='function'&&cptV2())try{return swdResumeSw(d,i)}catch(e){console.warn('séance swing',e)}return oJ.apply(this,arguments)};
  var oH=window.cpdSeancesHabiller;
  if(typeof oH==='function')window.cpdSeancesHabiller=function(){
    try{var data=getUserData(), pd=data&&currentAccount&&data.accounts[currentAccount]&&data.accounts[currentAccount][currentPhase];
      document.querySelectorAll('#modal-days .day-card').forEach(function(c){var i=+String(c.id).replace('dc-',''), d=pd&&pd.days&&pd.days[i];if(d&&d.sw){c.classList.add('swd-dc');swdSeanceSwing(c,d)}})}catch(e){console.warn('séance swing',e)}
    return oH.apply(this,arguments);
  };
  // La courbe et le calendrier de la fiche : un jour de clôtures mène à son journal (en mode Swing), sinon à la séance.
  var oA=window.cptAllerSeance;
  if(typeof oA==='function')window.cptAllerSeance=function(i){
    if(swdOn()){
      var d=getUserData(), pd=d&&d.accounts[currentAccount]&&d.accounts[currentAccount][currentPhase], j=pd&&pd.days&&pd.days[i];
      var iso=j?String(j.date||'').slice(0,10):'', l=iso&&document.querySelector('#swd-jr .swd-jl[data-date="'+iso+'"]');
      if(l){if(l.classList.contains('cache')){SWD.jrTout[currentAccount]=true;swdMaj();l=document.querySelector('#swd-jr .swd-jl[data-date="'+iso+'"]')}
        if(l){l.scrollIntoView({block:'center',behavior:typeof cptCalme==='function'&&cptCalme()?'auto':'smooth'});l.classList.remove('allume');void l.offsetWidth;l.classList.add('allume');setTimeout(function(){l.classList.remove('allume')},1800)}
        return}
      // une séance de scalping (un compte des deux modes) se lit en mode Scalping : rien à ouvrir ici
      if(j&&!j.sw)return;
    }
    return oA.apply(this,arguments);
  };
  // La bulle d'un point de la courbe : un jour de clôtures dit ses positions.
  var oT=window.cpdTipHTML;
  if(typeof oT==='function')window.cpdTipHTML=function(E,x){
    var h=oT.apply(this,arguments);
    if(x&&x.d&&x.d.sw&&Array.isArray(x.d.sw.pos))h=h.replace(/<small>Clic : ouvrir la séance<\/small>$/,'')
      +x.d.sw.pos.slice(0,4).map(function(p){return '<span><em>'+swdE(p.sym+' '+(p.sens==='short'?'short':'long'))+'</em><b class="'+(p.net>0?'hausse':p.net<0?'baisse':'')+'">'+cptS(p.net)+'</b></span>'}).join('')
      +'<small>'+(swdOn()?'Clic : la voir dans ton journal':'Positions swing clôturées ce jour-là')+'</small>';
    else if(x&&x.d&&!x.d.sw&&swdOn())h+='<small>Une séance de scalping : elle se lit en mode Scalping</small>';
    return h;
  };
})();
