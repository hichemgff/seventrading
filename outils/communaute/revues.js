/* ═══ LES REVUES ANNOTÉES (1er novembre 2026, demande de l'utilisateur : « Des revues annotées : un trader partage sa séance, un
   autre la commente sur le graphique, trade par trade. ») ═══
   Préfixe cmv, état CMV. Rien de neuf dans Firestore hors d'un champ :
   · une annotation est un commentaire de la publication (posts/{pid}/comments/{cid}) ancré à un trade : `tr` = le numéro du
     trade (1 = le premier du graphique publié, l'ordre des entrées — celui des Replays et du rejeu). Si une règle venait à
     refuser le champ, il part dans l'enveloppe du texte, comme `re` (SF_MARQUE puis {"tr":3} ou {"re":"…","tr":3}) : la
     version d'avant le lit comme un commentaire (elle coupe le texte à la marque et ne lit que `re`) ;
   · une réponse à une annotation est une réponse (`re`) qui porte aussi le trade (la notification de l'auteur le nomme) ;
   · « Revue demandée » : `rv:1` sur la publication quand elle part (la règle de création ne limite pas ses champs ; refusé, il
     part dans l'enveloppe avec le reste), puis le vote de l'auteur sur sa propre publication (`votes.<auteur>.rv` = 1 ou 0,
     écrit par cmVoter : la règle qui laisse chacun écrire sa clé du vote le laisse passer, aucune règle de plus) — le vote de
     l'auteur l'emporte sur la publication.
   À l'écran :
   · sur une séance publiée qui a son graphique et ses trades, « Revoir trade par trade » (sous ses chiffres) ouvre le
     graphique en grand (#cm-gv, cmGOuvrir) en mode revue : les trades y sont des repères numérotés (des boutons posés sur le
     graphique, suivis au zoom et au défilement), la liste des trades devient une liste à choisir, et à droite (dessous au
     téléphone) le trade choisi, ses annotations et le champ pour la sienne ;
   · une annotation se voit en pastille sur son repère (leur nombre) et dans la liste des commentaires (« Trade n°3 · Long ·
     14:32 », un clic ouvre la revue sur ce trade, l'annotation éclairée) ; on y répond, on la like, on la retire comme un
     commentaire (les fonctions de fil.js) ;
   · « Revue demandée » sur la séance dans le Fil ; dans la section Séances, « Toutes · Revue demandée » (#communaute/revues) ;
     la revue ouverte a son adresse (#communaute/revue/<pid>) ; la cloche nomme le trade annoté (barre.js, cmvNtfTrades /
     cmvNtfTexte) et y mène.
   Jamais un conseil rédigé par Minotor : ce sont les traders qui écrivent. Un long ou un short n'est ni un gain ni une perte
   (gris) ; le vert et le rouge pour le net d'un trade seulement. */
var CMV={pid:null,k:0,re:null,lit:null,compo:false,f:'tout',G:null,ro:null,raf:0,ouvre:false};

/* ── Ce qu'une publication permet ── */
// Le graphique d'une séance publiée, avec ses trades (pas un repartage).
function cmvG(p){
  if(!p||typeof cmEnv!=='function')return null;
  var E=cmEnv(p); if(E.rp)return null;
  return E.g&&Array.isArray(E.g.t)&&E.g.t.length?E.g:null;
}
function cmvOk(p){return !!cmvG(p)}
// Revue demandée : le vote de l'auteur sur sa publication l'emporte (il l'a demandée ou retirée après), sinon la publication.
function cmvRv(p){
  if(!cmvOk(p))return false;
  var v=(p.votes||{})[p.uid];
  if(v&&typeof v==='object'&&v.rv!=null)return !!Number(v.rv);
  return !!Number(cmEnv(p).rv);
}
// Le numéro du trade d'un commentaire (1 à 80), sinon null.
function cmvTr(c){var n=Number(c&&c.tr);return n>=1&&n<=200&&n===Math.floor(n)?n:null}
// L'heure de Paris d'une heure du relevé (le fuseau du trader, g.tz).
function cmvHM(g,hms){
  try{
    var tz=(typeof SC_TZ==='object'&&SC_TZ[g.tz])||'Europe/Paris', e=sgUtc(String(g.iso).slice(0,10),hms,tz);
    if(isFinite(e))return new Date(e*1000).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  }catch(_){}
  return String(hms||'').slice(0,5);
}
var CMV_TR=new WeakMap();
// Les trades du graphique publié, numérotés : {k, sens, qty, ent, sor, net, hm (entrée, Paris), hs (sortie)}.
function cmvTrades(p){
  var g=cmvG(p); if(!g)return [];
  var c=CMV_TR.get(g); if(c)return c;
  c=cmGTrades(g).map(function(t,i){return Object.assign(t,{k:i+1,hm:cmvHM(g,t.t0),hs:t.t1?cmvHM(g,t.t1):''})});
  CMV_TR.set(g,c); return c;
}
function cmvTrade(p,k){return cmvTrades(p)[k-1]||null}
function cmvSens(t){return t.sens==='S'?'Short':'Long'}
function cmvNom(t){return 'Trade n°'+t.k+' · '+cmvSens(t)+' · '+t.hm}
function cmvTon(v){return v>0?'hausse':v<0?'baisse':'egal'}
// Les annotations d'une publication (les commentaires du haut du fil ancrés à un trade), d'un trade si k est donné.
function cmvAnnots(pid,k){
  return ((CM.coms||{})[pid]||[]).filter(function(c){return cmvTr(c)&&!c.re&&(k==null||c.tr===k)});
}
function cmvParTrade(pid){var n={};cmvAnnots(pid).forEach(function(c){n[c.tr]=(n[c.tr]||0)+1});return n}
function cmvMoi(){return typeof sfMoi==='function'?sfMoi():(currentUser&&currentUser.uid)}

/* ── Lire un commentaire : le trade, du champ ou de l'enveloppe ── */
(function(){
  var oL=window.cmComLire;
  // La lecture d'avant (fil.js, la version en production avant ce module) : revues.mjs y passe une annotation.
  window.cmvComLireAvant=oL;
  if(typeof oL==='function')window.cmComLire=function(x){
    var t=String(x&&x.texte||''), i=t.indexOf(SF_MARQUE), tr=x&&x.tr;
    if(i>=0&&tr==null){try{var e=JSON.parse(t.slice(i+SF_MARQUE.length));if(e&&e.tr!=null)tr=e.tr}catch(_){}}
    var c=oL(x), n=cmvTr({tr:tr});
    if(n)c.tr=n;else delete c.tr;
    return c;
  };
  // Le vote garde « rv » (la revue demandée par l'auteur) quand il change pour autre chose (un like, une note…).
  var oV=window.cmVote, oO=window.cmVoteObj;
  if(typeof oV==='function')window.cmVote=function(p,u){
    var r=oV.apply(this,arguments), v=(p&&p.votes||{})[u||cmvMoi()];
    if(v&&typeof v==='object'&&v.rv!=null)r.rv=Number(v.rv)?1:0;
    return r;
  };
  if(typeof oO==='function')window.cmVoteObj=function(v){
    var o=oO.apply(this,arguments);
    if(v&&v.rv!=null)o.rv=Number(v.rv)?1:0;
    return o;
  };
  // La publication porte « rv » au premier niveau (ou dans l'enveloppe, que cmEnv relit déjà).
  var oE=window.cmEnv;
  if(typeof oE==='function')window.cmEnv=function(p){
    var E=oE.apply(this,arguments);
    if(p&&typeof p==='object'&&p.rv!=null&&E.rv==null)E.rv=p.rv;
    return E;
  };
})();

/* ── Dans la liste des commentaires : « Trade n°3 · Long · 14:32 » ── */
function cmvChipHTML(pid,c,t){
  return '<button type="button" class="cmv-chip" onclick="event.stopPropagation();cmvOuvrir(\''+esc(pid)+'\','+t.k+',\''+esc(c.id)+'\')" aria-label="'+esc(cmvNom(t))+' : voir l’annotation sur le graphique">'
    +'<span class="cmv-chip-n" aria-hidden="true">'+t.k+'</span><span>'+esc(cmvNom(t))+'</span>'+cmI('droite','cmv-chip-f')+'</button>';
}
(function(){
  var oH=window.cmComHTML;
  if(typeof oH==='function')window.cmComHTML=function(pid,c,o){
    var h=oH.apply(this,arguments); o=o||{};
    var k=cmvTr(c); if(!k||c.re||o.cmv)return h;
    var p=socPost(pid), t=p&&cmvTrade(p,k); if(!t)return h;
    if(o.ap)return h.replace(/<\/p>/,' <span class="cmv-ap">· Trade n°'+k+'</span></p>');
    return h.replace(/(<div class="cm-c-b"[^>]*>)/,'$1'+cmvChipHTML(pid,c,t));
  };
  // Les commentaires redessinés (un ajout, un retrait, la lecture) ou un commentaire liké : la revue ouverte suit, et le nombre
  // d'annotations sous la séance.
  var oR=window.cmComsRendre, oM=window.cmComMaj;
  if(typeof oR==='function')window.cmComsRendre=function(pid){var r=oR.apply(this,arguments);try{cmvMaj(pid)}catch(e){console.error('revues :',e)}return r};
  if(typeof oM==='function')window.cmComMaj=function(pid){var r=oM.apply(this,arguments);try{cmvMaj(pid)}catch(e){console.error('revues :',e)}return r};
})();

/* ── Sous la séance, dans le Fil : « Revue demandée », le nombre d'annotations, « Revoir trade par trade » ── */
function cmvNbHTML(pid){
  var L=(CM.coms||{})[pid]; if(!L)return '';
  var n=cmvAnnots(pid).length; if(!n)return '';
  var nt=Object.keys(cmvParTrade(pid)).length;
  return cmI('bulle')+'<span>'+cmPl(n,'annotation')+(nt>1?' sur '+nt+' trades':'')+'</span>';
}
function cmvCtaHTML(p){
  var P=esc(p.id), rv=cmvRv(p);
  return '<div class="cmv-cta" data-cmv-cta="'+P+'">'
    +(rv?'<span class="cmv-rv" data-tip="'+(p.uid===cmvMoi()?'Tu as demandé une revue : les traders peuvent annoter tes trades':'L’auteur demande une revue : annote ses trades')+'">'+cmI('crayon')+'Revue demandée</span>':'')
    +'<span class="cmv-cn" data-cmv-n="'+P+'">'+cmvNbHTML(p.id)+'</span>'
    +'<button type="button" class="cm-btn cmv-voir" onclick="event.stopPropagation();cmvOuvrir(\''+P+'\')" ondblclick="event.stopPropagation()">'+cmI('loupe')+'Revoir trade par trade</button>'
  +'</div>';
}
(function(){
  var oG=window.cmGrapheHTML;
  if(typeof oG==='function')window.cmGrapheHTML=function(p,o){
    var h=oG.apply(this,arguments); o=o||{};
    if(!h||o.mini||!p||!p.id||p.id==='compo'||!cmvOk(p))return h;
    return h.replace(/<\/div>$/,cmvCtaHTML(p)+'</div>');
  };
  // Le menu ⋯ de sa propre séance : « Demander une revue » / « Ne plus demander de revue ».
  var oP=window.sfPostHTML;
  if(typeof oP==='function')window.sfPostHTML=function(p,i,o){
    var h=oP.apply(this,arguments);
    if(!p||p.uid!==cmvMoi()||!cmvOk(p))return h;
    var it=cmvDemItemHTML(p), k='<button type="button" role="menuitem" class="ko" onclick="socSupprimer(';
    return h.indexOf(k)>=0?h.replace(k,it+k):h;
  };
})();
function cmvDemItemHTML(p){
  var on=cmvRv(p);
  return '<button type="button" role="menuitem" data-cmv-dem="'+esc(p.id)+'" onclick="cmvDemander(\''+esc(p.id)+'\','+!on+')">'+cmI('crayon')+(on?'Ne plus demander de revue':'Demander une revue')+'</button>';
}
// Demander (ou retirer) une revue après avoir publié : le vote de l'auteur (votes.<auteur>.rv).
async function cmvDemander(pid,on){
  if(typeof cmMenusFermer==='function')cmMenusFermer();
  var p=socPost(pid); if(!p||p.uid!==cmvMoi()||!cmvOk(p))return;
  var avant=p.votes&&p.votes[p.uid]?JSON.parse(JSON.stringify(p.votes[p.uid])):null;
  var v=await cmVoter(pid,function(x){x.rv=on?1:0});
  if(!v){
    // refusé (cmVoter l'a dit) : l'état d'avant revient
    var q=socPost(pid); if(q){q.votes=Object.assign({},q.votes);if(avant)q.votes[q.uid]=avant;else delete q.votes[q.uid]}
    cmvMajCta(pid);if(CMV.pid===pid)cmvTeteRendre();return;
  }
  sfToast(on?'Revue demandée : les traders peuvent annoter tes trades':'Revue retirée');
  cmvMajCta(pid);
  if(CMV.pid===pid)cmvTeteRendre();
  if((sf.sec||'tout')==='seances'&&CMV.f==='rv'&&!on&&currentView==='commu'&&soc.onglet==='fil')renderCommu();
}
function cmvMajCta(pid){
  var p=socPost(pid); if(!p)return;
  document.querySelectorAll('[data-cmv-cta="'+CSS.escape(pid)+'"]').forEach(function(x){x.outerHTML=cmvCtaHTML(p)});
  document.querySelectorAll('[data-cmv-dem="'+CSS.escape(pid)+'"]').forEach(function(x){x.outerHTML=cmvDemItemHTML(p)});
}

/* ── Le compositeur : « Demander une revue » quand la séance part avec son graphique ── */
function cmvCompoHTML(){
  return '<label class="cm-sw cmv-sw"><span class="cm-sw-tx"><b>Demander une revue</b><em>Les traders pourront annoter tes trades, un par un, sur le graphique.</em></span>'
    +'<span class="cm-sw-t"><input type="checkbox" role="switch" id="cmv-compo"'+(CMV.compo?' checked':'')+' onchange="CMV.compo=this.checked"/><i aria-hidden="true"></i></span></label>';
}
(function(){
  var oS=window.cmSeancePickHTML;
  if(typeof oS==='function')window.cmSeancePickHTML=function(){
    var h=oS.apply(this,arguments), C=typeof cmSeanceCompo==='function'?cmSeanceCompo():{};
    if(!C||!C.g||!Array.isArray(C.g.t)||!C.g.t.length)return h;
    return h.replace(/<\/div>$/,cmvCompoHTML()+'</div>');
  };
  var oA=window.cmApresPublier;
  if(typeof oA==='function')window.cmApresPublier=function(){var ok=!!sf.pubie;var r=oA.apply(this,arguments);if(ok)CMV.compo=false;return r};
})();
// Appelée par sfPublier (publier.js) : la séance part avec « Revue demandée ».
function cmvPublierPlus(plus,g){if(CMV.compo&&g&&Array.isArray(g.t)&&g.t.length)plus.rv=1}

/* ── Le Fil, section Séances : Toutes · Revue demandée ── */
function cmvNbRv(){try{return (typeof sfFiltrer==='function'?sfFiltrer(soc.posts||[]):(soc.posts||[])).filter(cmvRv).length}catch(_){return 0}}
function cmvFiltre(v){CMV.f=v==='rv'?'rv':'tout';renderCommu()}
(function(){
  var oF=window.sfFiltresHTML, oS=window.cmFiltrerSec, oC=window.cmSecChoisir, oR=window.sfRendre;
  if(typeof oF==='function')window.sfFiltresHTML=function(){
    var h=oF.apply(this,arguments); if((sf.sec||'tout')!=='seances')return h;
    var n=cmvNbRv(), b=function(v,l){var on=(CMV.f==='rv'?'rv':'tout')===v;return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="cmvFiltre(\''+v+'\')">'+l+'</button>'};
    return h.replace(/<\/div>$/,'<div class="cm-ana cmv-f" role="group" aria-label="Les séances">'+b('tout','Toutes')+b('rv','Revue demandée'+(n?' <em class="cmv-f-n">'+n+'</em>':''))+'</div></div>');
  };
  if(typeof oS==='function')window.cmFiltrerSec=function(l){
    var r=oS.apply(this,arguments);
    return (sf.sec||'tout')==='seances'&&CMV.f==='rv'?r.filter(cmvRv):r;
  };
  if(typeof oC==='function')window.cmSecChoisir=function(v){if(v!=='seances')CMV.f='tout';return oC.apply(this,arguments)};
  // Aucune séance n'attend de revue : la liste vide le dit.
  if(typeof oR==='function')window.sfRendre=function(host){
    var r=oR.apply(this,arguments);
    if((sf.sec||'tout')==='seances'&&CMV.f==='rv'&&soc.posts!==null){
      var v=host&&host.querySelector('.cm-liste>.cm-vide');
      if(v){var b=v.querySelector('b'),s=v.querySelector('span');if(b)b.textContent='Aucune séance n’attend de revue';
        if(s)s.textContent='Quand un trader demande une revue de sa séance, elle arrive ici : tu pourras annoter ses trades, un par un, sur le graphique.'}
    }
    return r;
  };
})();

/* ═══ LA REVUE : LE GRAPHIQUE EN GRAND, TRADE PAR TRADE ═══ */
// Ouvrir la revue d'une séance publiée (le trade k choisi, l'annotation cid éclairée).
async function cmvOuvrir(pid,k,cid){
  var p=socPost(pid);
  if(!p){
    try{var F=window.fbFns, x=await F.getDoc(F.doc(window.fbDb,'posts',pid));if(x&&x.exists()){CM.orig=CM.orig||{};CM.orig[pid]=Object.assign({id:pid},x.data());p=socPost(pid)}}catch(_){}
  }
  if(!p||!cmvOk(p)){sfToast(p?'Cette séance n’a pas de trades à revoir':'Cette publication n’est plus disponible');return}
  k=Number(k)||0;
  var ouverte=CMV.pid===pid&&!!document.querySelector('#cm-gv.on .cm-gv-c.cmv');
  if(!ouverte){
    if(typeof cmMenusFermer==='function')cmMenusFermer();
    var av=document.activeElement, r0=CM.gvRetour, dejaGv=!!document.querySelector('#cm-gv.on');
    CMV.ouvre=true;
    try{cmGOuvrir(pid)}finally{CMV.ouvre=false}
    // le retour du focus : le geste qui l'a ouverte (« Revoir », la pastille d'un commentaire) ; depuis le bouton du graphique en
    // grand déjà ouvert (« Agrandir »), celui d'avant
    CM.gvRetour=dejaGv&&av&&av.closest&&av.closest('#cm-gv')?r0:av;
    CMV.pid=pid;CMV.k=0;CMV.re=null;CMV.lit=null;
    cmvMonter();
  }
  if(cid)CMV.lit=cid;
  if(k>=1&&k<=cmvTrades(p).length)cmvChoisir(k,{src:'lien'});
  // relus à chaque ouverture : une annotation arrivée depuis (celle qu'annonce la cloche) est là
  await cmvCharger(pid,true);
  if(CMV.pid!==pid)return;
  cmvMaj(pid);
  if(cid){
    var row=document.querySelector('#cm-gv .cmv-coms [data-cid="'+CSS.escape(cid)+'"]');
    if(row)row.scrollIntoView({block:'nearest',behavior:cmCalme()?'auto':'smooth'});
    setTimeout(function(){if(CMV.lit===cid){CMV.lit=null;document.querySelectorAll('#cm-gv .cmv-lit').forEach(function(x){x.classList.remove('cmv-lit')})}},2400);
  }
}
// Les commentaires de la publication (une lecture, comme sfComs ; gardés dans CM.coms). Relus (force) : la liste de la
// publication, si elle est ouverte, suit aussi.
async function cmvCharger(pid,force){
  if(!force&&CM.coms&&CM.coms[pid])return;
  CMV.err=null;
  try{
    var F=window.fbFns, snap=await F.getDocs(F.query(F.collection(window.fbDb,'posts',pid,'comments'),F.orderBy('cree')));
    var l=[]; snap.forEach(function(x){l.push(cmComLire(Object.assign({id:x.id},x.data())))});
    CM.coms=CM.coms||{};
    var avant=CM.coms[pid]?CM.coms[pid].map(function(c){return c.id}).join(','):null;
    CM.coms[pid]=l;
    if(avant!=null&&avant!==l.map(function(c){return c.id}).join(','))cmComsRendre(pid);
  }catch(e){CMV.err=e.message||'lecture impossible';if(!(CM.coms&&CM.coms[pid]))cmvMaj(pid)}
}
// Le graphique en grand passe en mode revue : le graphique et le panneau côte à côte (l'un sous l'autre au téléphone), la
// liste des trades à choisir à la place du tableau.
function cmvMonter(){
  var el=document.getElementById('cm-gv'), c=el&&el.querySelector('.cm-gv-c'); if(!c)return;
  var p=socPost(CMV.pid); if(!p)return;
  c.classList.add('cmv');
  var t=c.querySelector('#cm-gv-t'); if(t)t.insertAdjacentHTML('afterbegin','<span class="cmv-sr">Revue trade par trade · </span>');
  var sg=c.querySelector('.cm-gv-sg'), corps=document.createElement('div');
  corps.className='cmv-corps';
  sg.parentNode.insertBefore(corps,sg); corps.appendChild(sg);
  corps.insertAdjacentHTML('beforeend','<aside class="cmv-pan" aria-label="La revue du trade choisi"><div class="cmv-tete"></div><div class="cmv-sel" id="cmv-sel"></div></aside>');
  var L=c.querySelector('.cm-gv-l'); if(L)L.outerHTML=cmvListeHTML(p);
  c.insertAdjacentHTML('beforeend','<p class="cmv-sr" role="status" aria-live="polite" id="cmv-dit"></p>');
  cmvTeteRendre(); cmvSelRendre();
  // un graphique déjà monté (une revue rouverte sur place) : ses repères
  var G=CM.g&&CM.g['gv:'+CMV.pid]; if(G&&G.chart)cmvMarques(G);
}
// L'en-tête du panneau : ce qu'est la revue ; pour l'auteur, l'interrupteur de la demande.
function cmvTeteRendre(){
  var h=document.querySelector('#cm-gv .cmv-tete'), p=socPost(CMV.pid); if(!h||!p)return;
  var nom=p.pseudo||sf.noms[p.uid]||'Trader', moi=p.uid===cmvMoi(), rv=cmvRv(p), n=cmvAnnots(CMV.pid).length, nt=Object.keys(cmvParTrade(CMV.pid)).length;
  var sous=rv?(moi?'Tu as demandé une revue de cette séance.':esc(nom)+' demande une revue de cette séance.'):(moi?'Ta séance, trade par trade.':'La séance de '+esc(nom)+', trade par trade.');
  var foc=document.activeElement&&document.activeElement.id==='cmv-dem';
  h.innerHTML='<div class="cmv-tete-t"><b>Revue trade par trade</b>'+(rv?'<span class="cmv-rv">'+cmI('crayon')+'Revue demandée</span>':'')+'</div>'
    +'<p>'+sous+' '+(n?cmPl(n,'annotation')+(nt>1?' sur '+nt+' trades':nt===1?' sur un trade':'')+'.':'Aucune annotation pour l’instant.')+'</p>'
    +(moi?'<label class="cm-sw cmv-sw"><span class="cm-sw-tx"><b>Revue demandée</b><em>Les traders voient que tu attends leur avis.</em></span><span class="cm-sw-t"><input type="checkbox" role="switch" id="cmv-dem"'+(rv?' checked':'')+' onchange="cmvDemander(CMV.pid,this.checked)"/><i aria-hidden="true"></i></span></label>':'');
  if(foc){var d=document.getElementById('cmv-dem');if(d)d.focus({preventScroll:true})}
}
// La liste des trades : chacun une option (↑ ↓ Début Fin, Entrée), son numéro, l'heure, le sens, les prix, le net, ses annotations.
function cmvListeHTML(p){
  var T=cmvTrades(p), S=cmGStats(cmvG(p));
  return '<div class="cmv-l">'
    +'<div class="cmv-lh" aria-hidden="true"><span>N°</span><span>Heure</span><span>Sens</span><span>Entrée → sortie</span><span>Net</span><span>Notes</span></div>'
    +'<div class="cmv-lb" role="listbox" aria-label="Les trades de la séance" aria-orientation="vertical">'+T.map(function(t){
      return '<button type="button" role="option" class="cmv-li" id="cmv-o-'+t.k+'" data-k="'+t.k+'" aria-selected="false" tabindex="'+(t.k===1?0:-1)+'" onclick="cmvChoisir('+t.k+',{src:\'liste\',ev:event})" onkeydown="cmvListeTouche(event,'+t.k+')" aria-label="'+esc(cmvNom(t)+' · '+t.qty+' contrat'+(t.qty>1?'s':'')+' · '+tvSigne(t.net))+'">'
        +'<span class="cmv-n">'+t.k+'</span><span>'+esc(t.hm)+'</span><span><em class="cm-sens">'+cmvSens(t)+' '+t.qty+'</em></span>'
        +'<span class="cmv-px">'+tvPrix(t.ent)+' → '+tvPrix(t.sor)+'</span><span><b class="cmv-net '+cmvTon(t.net)+'">'+tvSigne(t.net)+'</b></span><span class="cmv-nb" data-k="'+t.k+'"></span></button>'}).join('')+'</div>'
    +(S.partiel?'<p class="cmv-l-p">Les '+T.length+' premiers trades sur '+S.n+'.</p>':'')
  +'</div>';
}
function cmvListeTouche(e,k){
  var n=cmvTrades(socPost(CMV.pid)).length, j=null;
  if(e.key==='ArrowDown')j=Math.min(n,k+1);else if(e.key==='ArrowUp')j=Math.max(1,k-1);else if(e.key==='Home')j=1;else if(e.key==='End')j=n;
  if(j==null)return;
  e.preventDefault(); cmvChoisir(j,{src:'clavier'});
  var o=document.getElementById('cmv-o-'+j); if(o)o.focus({preventScroll:false});
}
// Choisir un trade : son repère et sa ligne s'allument, le panneau dit ses annotations et ouvre le champ.
function cmvChoisir(k,o){
  o=o||{};
  var p=socPost(CMV.pid); if(!p)return;
  var t=cmvTrade(p,k); if(!t)return;
  var change=CMV.k!==k;
  CMV.k=k; if(change)CMV.re=null;
  document.querySelectorAll('#cm-gv .cmv-m').forEach(function(m){var on=Number(m.dataset.k)===k;m.classList.toggle('on',on);m.setAttribute('aria-pressed',on);m.tabIndex=on?0:-1});
  document.querySelectorAll('#cm-gv .cmv-li').forEach(function(m){var on=Number(m.dataset.k)===k;m.classList.toggle('on',on);m.setAttribute('aria-selected',on);m.tabIndex=on?0:-1});
  var li=document.getElementById('cmv-o-'+k);
  if(li&&o.src!=='liste'&&o.src!=='clavier'){var l=li.closest('.cmv-l');if(l){var a=li.offsetTop-l.offsetTop, b=a+li.offsetHeight;if(a<l.scrollTop+32||b>l.scrollTop+l.clientHeight)l.scrollTop=Math.max(0,a-l.clientHeight/2)}}
  cmvSelRendre();
  var n=cmvAnnots(CMV.pid,k).length, dit=document.getElementById('cmv-dit');
  if(dit)dit.textContent=cmvNom(t)+' choisi · '+(n?cmPl(n,'annotation'):'aucune annotation')+'.';
  // Un clic ou Entrée ouvre le champ ; au doigt, le trade se choisit sans faire monter le clavier (le panneau se montre).
  var ev=o.ev, doigt=ev&&ev.pointerType==='touch';
  if(o.src==='mk'||o.src==='liste'){
    if(doigt){var sh=document.querySelector('#cm-gv .cmv-sh');if(sh&&typeof sh.scrollIntoView==='function')sh.scrollIntoView({block:'nearest',behavior:cmCalme()?'auto':'smooth'})}
    else{var i=document.getElementById('cmv-in');if(i)i.focus({preventScroll:true})}
  }
}
// Le trade choisi : son en-tête (‹ ›), ses annotations et leurs réponses, le champ.
function cmvSelRendre(){
  var box=document.getElementById('cmv-sel'), p=socPost(CMV.pid); if(!box||!p)return;
  var T=cmvTrades(p), k=CMV.k, t=k?T[k-1]:null;
  if(!t){
    box.innerHTML='<div class="cmv-vide">'+cmI('loupe')+'<b>Choisis un trade</b><span>Un repère numéroté sur le graphique, ou une ligne de la liste : ses annotations s’affichent ici, et tu peux écrire la tienne.</span></div>';
    return;
  }
  var a=document.activeElement, garde=a&&box.contains(a)&&a.id==='cmv-in'&&CMV.kVu===k?{in:1,v:a.value,s:a.selectionStart}:null;
  // le texte commencé reste tant qu'on reste sur le même trade (jamais une annotation posée sur un autre)
  var vIn=garde?garde.v:CMV.kVu===k?(box.querySelector('#cmv-in')||{}).value||'':'';
  CMV.kVu=k;
  var dur=t.sec>0?sfDuree(t.sec):'';
  box.innerHTML='<div class="cmv-sh">'
      +'<button type="button" class="cm-rond mini cmv-pr" onclick="cmvVoisin(-1)" aria-label="Trade précédent"'+(k<=1?' disabled':'')+'>'+cmI('gauche')+'</button>'
      +'<div class="cmv-sh-t" data-lx="non"><b><span class="cmv-n">'+k+'</span>Trade n°'+k+'<em class="cm-sens">'+cmvSens(t)+' '+t.qty+'</em></b>'
        +'<span>'+esc(t.hm)+(t.hs?' → '+esc(t.hs):'')+(dur?' · '+esc(dur):'')+' · '+tvPrix(t.ent)+' → '+tvPrix(t.sor)+'</span></div>'
      +'<b class="cmv-net '+cmvTon(t.net)+'">'+tvSigne(t.net)+'</b>'
      +'<button type="button" class="cm-rond mini cmv-sv" onclick="cmvVoisin(1)" aria-label="Trade suivant"'+(k>=T.length?' disabled':'')+'>'+cmI('droite')+'</button>'
    +'</div>'
    +'<div class="cmv-coms" role="group" aria-label="Les annotations du trade n°'+k+'">'+cmvComsHTML(CMV.pid,k)+'</div>'
    +cmvAjoutHTML(p,t)
    +'<button type="button" class="cm-lien cmv-tous" onclick="cmvVersComs()">Tous les commentaires de la publication</button>';
  var i=box.querySelector('#cmv-in');
  if(i&&vIn){i.value=vIn;i.parentNode.classList.add('plein')}
  if(i&&garde&&garde.in){i.focus({preventScroll:true});try{i.setSelectionRange(garde.s,garde.s)}catch(_){}}
}
function cmvVoisin(d){
  var n=cmvTrades(socPost(CMV.pid)).length, k=Math.max(1,Math.min(n,(CMV.k||0)+d)); if(k===CMV.k)return;
  cmvChoisir(k,{src:'voisin'});
  var b=document.querySelector(d<0?'#cm-gv .cmv-pr':'#cm-gv .cmv-sv'); if(b&&!b.disabled)b.focus({preventScroll:true});else{var i=document.getElementById('cmv-in');if(i)i.focus({preventScroll:true})}
}
function cmvAjoutHTML(p,t){
  var P=socProfil();
  if(!P.pseudo)return '<div class="cmv-pseudo"><span>Choisis ton pseudo pour annoter les trades.</span><button type="button" class="cm-btn" onclick="cmvFermer();openSettings()">Mon profil</button></div>';
  var R=CMV.re, moi=cmvMoi();
  return '<div class="cm-ajout cmv-ajout'+(document.getElementById('cmv-in')&&document.getElementById('cmv-in').value.trim()?' plein':'')+'">'
    +'<div class="cm-ajout-re" id="cmv-re"'+(R?'':' hidden')+'>'+(R?'<span>Réponse à <b>@'+esc(R.pseudo)+'</b></span><button type="button" class="cm-re-x" onclick="cmvReAnnuler()" aria-label="Ne plus répondre à '+esc(R.pseudo)+'">'+cmI('croix')+'</button>':'')+'</div>'
    +cmAv(moi,sf.noms[moi]||P.pseudo,'xs',false)
    +'<input id="cmv-in" maxlength="480" autocomplete="off" placeholder="'+esc(R?'Ta réponse à '+R.pseudo+'…':'Ton annotation sur le trade n°'+t.k+'…')+'" aria-label="'+esc(R?'Ta réponse à '+R.pseudo:'Ton annotation sur le trade n°'+t.k)+'" oninput="this.parentNode.classList.toggle(\'plein\',!!this.value.trim())" onkeydown="cmvTouche(event)"/>'
    +'<button type="button" class="cm-ajout-ok cmv-ok" onclick="cmvAnnoter()">Publier</button></div>';
}
// Les annotations d'un trade, chacune suivie de ses réponses (toujours ouvertes ici) ; les gestes de fil.js (like, retirer),
// « Répondre » dans le champ de la revue.
function cmvComsHTML(pid,k){
  var L=(CM.coms||{})[pid];
  if(!L)return '<p class="cmv-c-vide">'+(CMV.err?'Les annotations ne se lisent pas pour l’instant.':'Lecture des annotations…')+'</p>';
  var roots=cmvAnnots(pid,k), rep={};
  L.forEach(function(c){var r=cmComRacine(pid,c);if(r!==c&&!r.re&&cmvTr(r)===k)(rep[r.id]=rep[r.id]||[]).push(c)});
  if(!roots.length)return '<p class="cmv-c-vide">Aucune annotation sur ce trade pour l’instant.</p>';
  var une=function(c,o){return cmComHTML(pid,c,Object.assign({cmv:true,neuf:CM.comNeuf===c.id},o||{})).replace(/onclick="cmRepondre\(/g,'onclick="cmvRepondre(')};
  return roots.map(function(c){
    var R=rep[c.id]||[];
    return '<div class="cm-cf cmv-cf'+(CMV.lit===c.id?' cmv-lit':'')+'" data-cid="'+esc(c.id)+'">'+une(c)
      +(R.length?'<div class="cm-c-rs"><div class="cm-c-rl" role="group" aria-label="Réponses">'+R.map(function(r){return une(r,{rep:true})}).join('')+'</div></div>':'')+'</div>';
  }).join('');
}
// Tout ce que la revue montre suit les commentaires : les annotations du trade, les pastilles, les nombres de la liste.
function cmvMaj(pid){
  document.querySelectorAll('[data-cmv-n="'+CSS.escape(pid)+'"]').forEach(function(x){x.innerHTML=cmvNbHTML(pid)});
  if(CMV.pid!==pid||!document.querySelector('#cm-gv.on .cmv'))return;
  if(CMV.re&&!cmComDe(pid,CMV.re.cid))CMV.re=null;
  var N=cmvParTrade(pid);
  document.querySelectorAll('#cm-gv .cmv-m').forEach(function(m){
    var k=Number(m.dataset.k), n=N[k]||0, i=m.querySelector('.cmv-m-n'), t=cmvTrade(socPost(pid),k);
    if(i){i.textContent=n||'';i.hidden=!n}
    m.classList.toggle('a-n',!!n);
    if(t)m.setAttribute('aria-label',cmvNom(t)+(n?' · '+cmPl(n,'annotation'):''));
  });
  document.querySelectorAll('#cm-gv .cmv-nb').forEach(function(x){var n=N[Number(x.dataset.k)]||0;x.innerHTML=n?cmI('bulle')+'<span>'+n+'</span>':''});
  var box=document.querySelector('#cm-gv .cmv-coms');
  if(box){
    var a=document.activeElement, f=null;
    if(a&&box.contains(a)){var r=a.closest('[data-cid].cm-c')||a.closest('[data-cid]');if(r)f={cid:r.dataset.cid,k:String(a.className||'').split(' ')[0]}}
    box.innerHTML=cmvComsHTML(pid,CMV.k);
    if(f&&f.k){var x=box.querySelector('.cm-c[data-cid="'+CSS.escape(f.cid)+'"] .'+CSS.escape(f.k))||box.querySelector('.cm-c[data-cid="'+CSS.escape(f.cid)+'"] .cm-c-l');if(x)x.focus({preventScroll:true});else{var i=document.getElementById('cmv-in');if(i)i.focus({preventScroll:true})}}
  }else if(CMV.k)cmvSelRendre();
  cmvTeteRendre();
  var re=document.getElementById('cmv-re');
  if(re&&!CMV.re&&!re.hidden){re.hidden=true;re.innerHTML=''}
}

/* ── Les repères sur le graphique ── */
(function(){
  var oE=window.cmGEnrichir;
  if(typeof oE==='function')window.cmGEnrichir=function(G){
    var r=oE.apply(this,arguments);
    try{if(CMV.pid&&G&&G.cle==='gv:'+CMV.pid&&document.querySelector('#cm-gv.on .cmv'))cmvMarques(G)}catch(e){console.error('revues :',e)}
    return r;
  };
})();
function cmvMarques(G){
  var p=socPost(CMV.pid), z=G.el&&G.el.querySelector('.sg-zone'); if(!p||!z)return;
  var T=cmvTrades(p);
  var L=z.querySelector('.cmv-mk'); if(L)L.remove();
  z.insertAdjacentHTML('beforeend','<div class="cmv-mk" role="group" aria-label="Les trades sur le graphique : choisis-en un pour l’annoter">'
    +T.map(function(t){var on=t.k===CMV.k;
      return '<button type="button" class="cmv-m'+(on?' on':'')+(t.sens==='S'?' s':'')+'" data-k="'+t.k+'" aria-pressed="'+on+'" tabindex="'+(on||(!CMV.k&&t.k===1)?0:-1)+'" aria-label="'+esc(cmvNom(t))+'"'
        +' onclick="cmvChoisir('+t.k+',{src:\'mk\',ev:event})" onkeydown="cmvMkTouche(event,'+t.k+')"><b>'+t.k+'</b><i class="cmv-m-n" aria-hidden="true" hidden></i></button>'}).join('')+'</div>');
  CMV.G=G;
  try{G.chart.timeScale().subscribeVisibleLogicalRangeChange(function(){if(CMV.G===G)cmvPlacer()})}catch(_){}
  if(CMV.ro)CMV.ro.disconnect();
  if('ResizeObserver' in window){CMV.ro=new ResizeObserver(function(){cmvPlacer()});CMV.ro.observe(z)}
  // l'échelle des prix étirée à la souris ou au doigt, la molette : les repères suivent
  if(!z._cmv){z._cmv=1;['wheel','pointermove','pointerup','dblclick'].forEach(function(n){z.addEventListener(n,function(e){if(n!=='pointermove'||e.buttons)cmvPlacer()},{passive:true})})}
  cmvPlacer(); requestAnimationFrame(function(){cmvPlacer();requestAnimationFrame(cmvPlacer)}); setTimeout(cmvPlacer,250);
  cmvMaj(CMV.pid);
}
function cmvMkTouche(e,k){
  var n=cmvTrades(socPost(CMV.pid)).length, j=null;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')j=Math.min(n,k+1);else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=Math.max(1,k-1);else if(e.key==='Home')j=1;else if(e.key==='End')j=n;
  if(j==null)return;
  e.preventDefault(); e.stopPropagation(); cmvChoisir(j,{src:'clavier'});
  var b=document.querySelector('#cm-gv .cmv-m[data-k="'+j+'"]'); if(b)b.focus({preventScroll:true});
}
// L'abscisse d'un instant (secondes UTC) : sa bougie, puis la part écoulée de la bougie (comme la tête de lecture du rejeu).
function cmvX(G,u){
  var k=cmGIdx(G,u); if(k<0)return null;
  var ts=G.chart.timeScale(), x0=ts.logicalToCoordinate(k); if(x0==null)return null;
  var fr=Math.max(0,Math.min(1,(u+G.off-G.barres[k].time)/G.pas));
  return x0+(fr-.5)*ts.options().barSpacing;
}
function cmvPlacer(){
  if(CMV.raf)return;
  CMV.raf=requestAnimationFrame(function(){
    CMV.raf=0;
    var G=CMV.G; if(!G||!G.el||!G.el.isConnected)return;
    var z=G.el.querySelector('.sg-zone'), c=G.el.querySelector('.sg-c'), L=z&&z.querySelector('.cmv-mk'); if(!L||!c)return;
    var zr=z.getBoundingClientRect(), cr=c.getBoundingClientRect(), ox=cr.left-zr.left, oy=cr.top-zr.top;
    var ts=G.chart.timeScale(), w=ts.width(), h=Math.max(0,cr.height-(ts.height?ts.height():28));
    var pris=[];
    [].slice.call(L.children).forEach(function(m){
      var k=Number(m.dataset.k), x=G.T[k-1], X=x?cmvX(G,x.e):null, Y=x?G.serie.priceToCoordinate(x.t.ent):null;
      if(X==null||Y==null||X<4||X>w-4||Y<0||Y>h){m.hidden=true;return}
      // au-dessus de l'entrée (en dessous quand il n'y a pas la place), en étage quand deux repères se chevauchent
      var n=0; while(n<4&&pris.some(function(q){return Math.abs(q.x-X)<26&&q.n===n}))n++;
      pris.push({x:X,n:n});
      var top=Y-34-n*28; if(top<2)top=Math.min(h-26,Y+10+n*28);
      m.hidden=false; m.style.transform='translate('+Math.round(ox+X-13)+'px,'+Math.round(oy+top)+'px)';
    });
  });
}

/* ── Annoter, répondre ── */
function cmvTouche(e){
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();cmvAnnoter();return}
  if(e.key==='Escape'&&CMV.re){e.preventDefault();e.stopPropagation();cmvReAnnuler()}
}
function cmvRepondre(pid,cid){
  var c=cmComDe(pid,cid); if(!c)return;
  var r=cmComRacine(pid,c), nom=c.pseudo||sf.noms[c.uid]||'Trader';
  CMV.re={cid:r.id,uid:c.uid,pseudo:nom};
  var i=document.getElementById('cmv-in'), v=i?i.value:'';
  var p=socPost(pid), t=p&&cmvTrade(p,CMV.k); if(!t)return;
  var aj=document.querySelector('#cm-gv .cmv-ajout'); if(aj){aj.outerHTML=cmvAjoutHTML(p,t)}
  i=document.getElementById('cmv-in'); if(!i)return;
  var pre=c.uid===cmvMoi()?'':'@'+nom.replace(/\s+/g,'')+' ', reste=v.replace(/^@[\wÀ-ÿ.\-]+\s*/,'');
  i.value=pre+reste; i.parentNode.classList.toggle('plein',!!i.value.trim());
  try{i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}catch(_){}
}
function cmvReAnnuler(){
  var R=CMV.re; if(!R)return false;
  CMV.re=null;
  var i=document.getElementById('cmv-in'), v=i?i.value:'', pre='@'+String(R.pseudo).replace(/\s+/g,'')+' ';
  if(v.indexOf(pre)===0)v=v.slice(pre.length);
  var p=socPost(CMV.pid), t=p&&cmvTrade(p,CMV.k), aj=document.querySelector('#cm-gv .cmv-ajout');
  if(aj&&t)aj.outerHTML=cmvAjoutHTML(p,t);
  i=document.getElementById('cmv-in'); if(i){i.value=v;i.parentNode.classList.toggle('plein',!!v.trim());i.focus({preventScroll:true})}
  return true;
}
// L'annotation part comme un commentaire de la publication, son trade dans « tr » (dans l'enveloppe du texte si une règle le
// refuse) ; une réponse garde aussi « re ». L'auteur en est notifié par la cloche (barre.js : le trade nommé).
async function cmvAnnoter(){
  var P=socProfil(); if(!P.pseudo)return;
  var pid=CMV.pid, k=CMV.k, i=document.getElementById('cmv-in'); if(!pid||!k||!i)return;
  var t=String(i.value||'').trim().slice(0,480), R=CMV.re;
  if(!t||(R&&/^@[\wÀ-ÿ.\-]+$/.test(t))){i.classList.remove('cm-secoue');void i.offsetWidth;i.classList.add('cm-secoue');return}
  if(CMV.envoi)return; CMV.envoi=true;
  i.value=''; i.parentNode.classList.remove('plein');
  var F=window.fbFns, col=F.collection(window.fbDb,'posts',pid,'comments'), cree=Date.now();
  var doc={uid:currentUser.uid,pseudo:P.pseudo,texte:t,cree:cree,tr:k}, ref;
  var men=typeof cmnUids==='function'?cmnUids(t):[];
  if(men.length)doc.men=men;
  if(R)doc.re=R.cid;
  try{
    try{ref=await F.addDoc(col,doc)}
    catch(e){
      if(!e||e.code!=='permission-denied')throw e;
      // Une règle refuse « tr » (ou « re ») : le trade et le fil partent dans l'enveloppe du texte.
      var x={}; if(R)x.re=R.cid; x.tr=k;
      var env=SF_MARQUE+JSON.stringify(x);
      doc={uid:currentUser.uid,pseudo:P.pseudo,texte:t.slice(0,500-env.length)+env,cree:cree};
      if(men.length)doc.men=men;
      ref=await F.addDoc(col,doc);
    }
    if(men.length&&typeof cmnNotifier==='function')cmnNotifier(men,{pid:pid,cid:ref&&ref.id,t:'com',ex:t});
    await F.updateDoc(F.doc(window.fbDb,'posts',pid),{nCom:F.increment(1)}).catch(function(){});
    var p=socPost(pid); if(p)p.nCom=(p.nCom||0)+1;
    if(typeof cmComNombre==='function')cmComNombre(pid);
    if(CM.ap)delete CM.ap[pid];
    var c=cmComLire(Object.assign({id:(ref&&ref.id)||('l'+cree)},doc));
    CM.coms=CM.coms||{}; CM.coms[pid]=(CM.coms[pid]||[]).concat([c]);
    CM.comNeuf=c.id; CMV.re=null; CMV.lit=R?null:c.id;
    if(R){CM.reOuv=CM.reOuv||{};CM.reOuv[pid+':'+R.cid]=true}
    var aj=document.querySelector('#cm-gv .cmv-ajout'), tt=p&&cmvTrade(p,k);
    if(aj&&tt&&CMV.pid===pid&&CMV.k===k)aj.outerHTML=cmvAjoutHTML(p,tt);
    cmComsRendre(pid);
    var i2=document.getElementById('cmv-in'); if(i2)i2.focus({preventScroll:true});
    var vu=document.querySelector('#cm-gv .cmv-coms [data-cid="'+CSS.escape(c.id)+'"]'); if(vu)vu.scrollIntoView({block:'nearest',behavior:cmCalme()?'auto':'smooth'});
    var dit=document.getElementById('cmv-dit'); if(dit)dit.textContent=(R?'Réponse publiée':'Annotation publiée')+' sur le trade n°'+k+'.';
    setTimeout(function(){if(CM.comNeuf===c.id)CM.comNeuf=null;if(CMV.lit===c.id){CMV.lit=null;document.querySelectorAll('#cm-gv .cmv-lit').forEach(function(x){x.classList.remove('cmv-lit')})}},1800);
  }catch(e){
    jdAlerte({titre:'Annotation non envoyée',texte:e.message,type:'err'});
    var i3=document.getElementById('cmv-in'); if(i3){i3.value=t;i3.parentNode.classList.add('plein')}
  }finally{CMV.envoi=false}
}
// « Tous les commentaires » : la revue se ferme, la publication montre ses commentaires (dans le Fil, ou en grand).
function cmvVersComs(){
  var pid=CMV.pid; if(!pid)return;
  cmvFermer();
  var dans=document.querySelector('#cm-pv.on [id="sf-com-'+CSS.escape(pid)+'"]')||document.querySelector('#soc-host [id="sf-com-'+CSS.escape(pid)+'"]');
  if(dans){if(!dans.dataset.ok)sfComs(pid,false,dans.closest('.cm-post'));dans.classList.add('on');dans.scrollIntoView({block:'nearest',behavior:cmCalme()?'auto':'smooth'});return}
  if(typeof cmPostOuvrir==='function')cmPostOuvrir(pid);
}
function cmvFermer(){if(document.querySelector('#cm-gv.on'))cmGFermer()}

/* ── Le graphique en grand : « Revoir trade par trade » depuis « Agrandir », le clavier, la fermeture ── */
(function(){
  var oO=window.cmGOuvrir, oF=window.cmGFermer, oT=window.cmGTouche;
  if(typeof oO==='function')window.cmGOuvrir=function(pid){
    if(!CMV.ouvre){CMV.pid=null;CMV.k=0;CMV.re=null}
    var r=oO.apply(this,arguments);
    if(!CMV.ouvre){
      var p=socPost(pid), bar=document.querySelector('#cm-gv .cm-gv-bar');
      if(p&&cmvOk(p)&&bar)bar.insertAdjacentHTML('beforeend','<button type="button" class="cm-btn cmv-gv-b" onclick="cmvOuvrir(\''+esc(pid)+'\')">'+cmI('loupe')+'Revoir trade par trade</button>');
    }
    return r;
  };
  if(typeof oF==='function')window.cmGFermer=function(){
    if(CMV.ro){CMV.ro.disconnect();CMV.ro=null}
    CMV.G=null;CMV.pid=null;CMV.k=0;CMV.re=null;CMV.lit=null;
    return oF.apply(this,arguments);
  };
  // En revue : Échap cesse d'abord de répondre ; Tab tourne dans la fenêtre, champ compris (le piège d'avant ne voyait que les
  // boutons).
  if(typeof oT==='function')window.cmGTouche=function(e){
    var el=document.getElementById('cm-gv');
    if(!el||!el.classList.contains('on')||!el.querySelector('.cmv'))return oT.apply(this,arguments);
    if(e.key==='Escape'&&CMV.re){e.preventDefault();e.stopPropagation();cmvReAnnuler();return}
    if(e.key==='Tab'){
      var f=[].slice.call(el.querySelectorAll('button:not([disabled]),input,[role=link][tabindex="0"]')).filter(function(x){return x.offsetParent&&x.tabIndex>=0&&!x.hidden});
      if(!f.length)return;
      var i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}
      else if(!e.shiftKey&&(i<0||i===f.length-1)){e.preventDefault();f[0].focus()}
      return;
    }
    return oT.apply(this,arguments);
  };
})();

/* ── Les adresses (outils/adresses/adresses.js) : #communaute/revues, #communaute/revue/<pid> ── */
function cmvAdr(){
  if(CMV.pid&&document.querySelector('#cm-gv.on .cmv'))return 'communaute/revue/'+CMV.pid;
  if(typeof soc!=='undefined'&&soc.onglet==='fil'&&(sf.sec||'tout')==='seances'&&CMV.f==='rv')return 'communaute/revues';
  return null;
}
// Rend true quand l'adresse est la sienne (ou qu'elle quitte « Revue demandée » pour le Fil).
function cmvAdrVers(s,v){
  if(s[1]==='revues'){
    soc.onglet='fil';sf.sec='seances';sf.ana='tout';CMV.f='rv';
    if(v==='commu')renderCommu();else switchView('commu');
    return true;
  }
  if(s[1]==='revue'){
    if(v!=='commu'){soc.onglet='fil';switchView('commu')}
    if(s[2])cmvOuvrir(s[2]);
    return true;
  }
  if(!s[1]&&CMV.f==='rv'){CMV.f='tout';if(v==='commu'&&soc.onglet==='fil'){renderCommu();return true}}
  return false;
}
// L'adresse ne demande plus la revue (le retour du navigateur) : elle se ferme.
function cmvAdrFermer(h){
  if(CMV.pid&&document.querySelector('#cm-gv.on .cmv')&&h!=='communaute/revue/'+CMV.pid)cmvFermer();
}

/* ── La cloche (barre.js) et l'Activité (plein.js) : le trade annoté nommé ── */
// Les trades annotés par les autres dans les commentaires neufs (les plus récents, lus par la cloche).
function cmvNtfTrades(L,moi){
  return (L||[]).filter(function(x){return x&&x.uid!==moi}).map(function(x){return cmvTr(cmComLire(x))}).filter(Boolean);
}
function cmvTradesTxt(U){return U.length===1?'le trade n°'+U[0]:'les trades n°'+U.slice(0,-1).join(', n°')+' et n°'+U[U.length-1]}
function cmvNtfTexte(x,ex){
  var T=(x&&Array.isArray(x.tr)?x.tr:[]).map(Number).filter(function(n){return n>=1}); if(!T.length)return null;
  var U=T.filter(function(n,i){return T.indexOf(n)===i}).sort(function(a,b){return a-b}), m=T.length, n=Math.max(Number(x.n)||1,m);
  var tete=m>=n?(m>1?m+' nouvelles annotations sur ':'Une nouvelle annotation sur ')+cmvTradesTxt(U):(n>1?n+' nouveaux commentaires':'Un nouveau commentaire');
  var b=m>=n?tete+' de « '+ex+' ».':tete+' sur « '+ex+' », dont '+(m>1?m+' annotations sur ':'une annotation sur ')+cmvTradesTxt(U)+'.';
  var bh=m>=n?'<b>'+tete+'</b> de ta publication « '+ex+' ».':'<b>'+tete+'</b> sur ta publication « '+ex+' », dont '+(m>1?m+' annotations sur ':'une annotation sur ')+cmvTradesTxt(U)+'.';
  return {b:b,bh:bh,a:['revue',x.pid,String(U[0])],k:U[0]};
}
(function(){
  var oA=window.notifAller;
  if(typeof oA==='function')window.notifAller=function(type,id,x){
    if(type!=='revue')return oA.apply(this,arguments);
    if(typeof notifFermer==='function')notifFermer();
    if(typeof ntfVueAdmin==='function'&&ntfVueAdmin()&&typeof adminQuitterVue==='function')adminQuitterVue();
    if(typeof currentView==='undefined'||currentView!=='commu')switchView('commu');
    setTimeout(function(){cmvOuvrir(id,Number(x)||0)},120);
  };
  var oI=window.cmxActItemHTML;
  if(typeof oI==='function')window.cmxActItemHTML=function(x,vu){
    var h=oI.apply(this,arguments);
    if(!x||x.t!=='com'||!Array.isArray(x.tr)||!x.tr.length)return h;
    var T=cmvNtfTexte(x,esc(typeof cmxActEx==='function'?cmxActEx(x.ex):String(x.ex||''))); if(!T)return h;
    return h.replace(/<b>(?:Un nouveau commentaire|\d+ nouveaux commentaires)<\/b> sur ta publication « [\s\S]*? »\. /,function(){return T.bh+' '})
      .replace("cmxActPublication('"+esc(x.pid)+"')","cmxPanneau('');cmvOuvrir('"+esc(x.pid)+"',"+T.k+")");
  };
})();
