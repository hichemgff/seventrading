/* ══════════════════════════════════════════════════════════════════════
   LES QUÊTES, LE BOSS DE LA SEMAINE ET LE FIL DE LA SAISON (outils/communaute/pass-quetes.js ; préfixe pqt)
   Les données sont dans pass-mythes.js. Ici : où en est chaque quête (users/{uid}.pass.qt = {quête: {e (l'étape), b (le compte de sa
   source quand l'étape a commencé), ts, f (finie)}}), le boss de la semaine (pass.bo = {lundi: {id, j, e:'v', ts}}), le fil de la
   saison (ses chapitres, ouverts par le niveau), l'onglet « Quêtes », la tuile du jour, ce que voient les autres (public.pass.od) et
   les nouveaux chiffres de la carte de trader. Tout se coche tout seul (pqtAuto, appelé avec les tâches : psTachesAuto).
   ══════════════════════════════════════════════════════════════════════ */
var PQT={};
// Le compte d'une source sur toute l'histoire : ce que Minotor lit dans tes données (comptes réels), sinon ce que tu as fait.
var PQT_DONNEES={dsc:1,dp:1,eq:1,jr:1,chal:1,po:1,lec:1,trd:1,pos:1,mic:1,fa:1,lv:1,tn:1,sv:1,pay:1};
function pqtVie(C,src){
  if(PQT_DONNEES[src]){
    if(C.D._vieSig!==C.D){C.D._vie={};C.D._vieSig=C.D}
    if(C.D._vie[src]==null){var n=0, J=C.D.jours||{};for(var k in J){var v=Number(J[k]&&J[k][src]);if(v)n+=v}C.D._vie[src]=n}
    return C.D._vie[src];
  }
  if(src==='cx')return typeof pcdNb==='function'?pcdNb(C.P):0;
  if(src==='coffres')return Number(C.P.tot.coffres)||0;
  return Number(C.P.tot[src])||0;
}
function pqtEtat(P){P=P||psEtat();if(!P)return null;['qt','bo'].forEach(function(k){if(!P[k]||typeof P[k]!=='object'||Array.isArray(P[k]))P[k]={}});return P}

/* ── Les quêtes ── */
function pqtQuete(id){return PQT_QUETES.find(function(q){return q.id===id})||null}
// Où en est une quête : son étape, la progression de l'étape (depuis qu'elle a commencé), finie ou non.
function pqtQueteDe(C,q){
  var P=pqtEtat(C.P), S=P.qt[q.id];
  if(!S||typeof S!=='object')return {q:q,e:0,v:0,n:q.e.length,neuve:1};
  var e=Math.max(0,Math.min(q.e.length,S.e|0));
  if(e>=q.e.length)return {q:q,e:e,v:0,n:q.e.length,fini:1,f:S.f};
  var E=q.e[e], v=Math.max(0,pqtVie(C,E[2])-(Number(S.b)||0));
  return {q:q,e:e,v:Math.min(v,E[3]),qq:E[3],fait:v>=E[3],n:q.e.length,E:E};
}
// Faire avancer les quêtes (et commencer celles qu'on n'a jamais vues : leur première étape compte à partir de maintenant).
function pqtQuetesAvancer(C,B){
  var P=pqtEtat(C.P), ch=0;
  PQT_QUETES.forEach(function(q){
    var S=P.qt[q.id];
    if(!S||typeof S!=='object'){P.qt[q.id]={e:0,b:pqtVie(C,q.e[0][2]),ts:Date.now()};ch=1;return}
    for(var g=0;g<2;g++){
      var X=pqtQueteDe(C,q);if(X.fini||!X.fait)break;
      var E=q.e[X.e];
      var r=psDonner(P,{g:PQT_PAS.g,dr:PQT_PAS.dr,c:E[4]},'Quête « '+q.nom+' » · '+E[0],'quete',{src:'tk'});
      S.e=X.e+1;ch=1;B.push({t:q.nom+' · '+E[0],r:r,q:q.id});
      if(S.e>=q.e.length){
        S.f=Date.now();
        var rf=psDonner(P,{g:PQT_FIN.g,dr:PQT_FIN.dr,o:q.o,c:q.c},'Quête terminée : '+q.nom,'quete',{src:'tk'});
        if(typeof psInsDonner==='function')psInsDonner(P,q.ins);
        psCompter('qf','qf:'+q.id);
        B.push({t:'Quête terminée : '+q.nom,r:rf,q:q.id,fin:1});
        break;
      }
      S.b=pqtVie(C,q.e[S.e][2]);S.ts=Date.now();
    }
  });
  return ch;
}

/* ── Le boss de la semaine ── */
// L'annonce la plus forte de la semaine (lundi → vendredi) : le calendrier tenu à la main (macroDe), sinon l'agenda (ntfFortes).
function pqtAnnonce(titre){var t=String(titre||'');if(/non.?farm|nfp|emploi|payrolls/i.test(t))return 'NFP';if(/fomc|fed|interest rate|taux/i.test(t))return 'FOMC';if(/\bcpi\b|consumer price/i.test(t))return 'CPI';if(/\bppi\b|producer price/i.test(t))return 'PPI';return ''}
function pqtBossSemaine(lun){
  lun=lun||psLundi(psAuj());var trouve={};
  for(var i=0;i<5;i++){var iso=psDec(lun,i), L=null;try{L=typeof macroDe==='function'?macroDe(iso):null}catch(e){}
    if(L==null){try{var F=typeof ntfFortes==='function'?ntfFortes(iso):null;if(F)L=F.map(function(e){return pqtAnnonce(e.titre)}).filter(Boolean)}catch(e){}}
    (L||[]).forEach(function(k){if(PQT_BOSS[k]&&!trouve[k])trouve[k]=iso});
  }
  var k=PQT_BOSS_ORDRE.find(function(x){return trouve[x]})||'SPHINX';
  return {id:k,B:PQT_BOSS[k],j:trouve[k]||'',lun:lun,fin:psDec(lun,6)};
}
// Où en est le boss : vaincu (la journée parfaite le jour de l'annonce ; le Sphinx : trois dans la semaine), à vaincre, manqué.
function pqtBossDe(C,lun){
  var W=pqtBossSemaine(lun), P=pqtEtat(C.P), x=P.bo[W.lun], auj=C.jour.k;
  if(x&&x.e==='v')return Object.assign(W,{e:'v',ts:x.ts});
  var ok=false, n=0;
  if(W.id==='SPHINX'){for(var i=0;i<7;i++){var J=C.D.jours[psDec(W.lun,i)]||{};if(J.dp)n++}ok=n>=3}
  else{var Jj=C.D.jours[W.j]||{};ok=!!Jj.dp;n=ok?1:0}
  var passe=W.id==='SPHINX'?auj>W.fin:auj>W.fin;
  var e=ok?'pret':passe?'x':W.id==='SPHINX'?'ouvert':auj<W.j?'avant':auj===W.j?'jour':'apres';
  return Object.assign(W,{e:e,n:n,q:W.id==='SPHINX'?3:1});
}
function pqtBossVerifier(C,B){
  var P=pqtEtat(C.P), ch=0;
  [psDec(C.sem.k,-7),C.sem.k].forEach(function(lun){
    var X=pqtBossDe(C,lun);if(X.e!=='pret')return;
    P.bo[lun]={id:X.id,j:X.j,e:'v',ts:Date.now()};ch=1;
    var r=psDonner(P,{g:PQT_BOSS_R.g,dr:PQT_BOSS_R.dr,c:X.B.c},'Boss vaincu : '+X.B.nom,'boss',{src:'tk'});
    psCompter('boss','boss:'+lun);
    var n=Number(P.tot.boss)||0;
    [[1,'o:bo1',''],[5,'o:bo5','t-b-5'],[20,'o:bo20','t-b-20']].forEach(function(z){if(n>=z[0]){if(typeof psInsDonner==='function')psInsDonner(P,z[1]);if(z[2]&&!psPossede(P,z[2]))psDonner(P,{o:z[2]},'Boss de la semaine : '+z[0]+' vaincus','boss')}});
    B.push({t:'Boss vaincu : '+X.B.nom,r:r,boss:1});
  });
  Object.keys(P.bo).sort().slice(0,-60).forEach(function(k){delete P.bo[k]});
  return ch;
}

/* ── Tout ce qui se coche seul, après les tâches (psTachesAuto) ── */
function pqtAuto(){
  if(!psPeut()||PS.finEnCours)return [];
  var C=psCalc();if(!C)return [];
  var B=[], ch=0;
  try{ch|=pqtQuetesAvancer(C,B)}catch(e){console.error('quêtes :',e)}
  try{PS.ver++;PS.memo=null;C=psCalc();ch|=pqtBossVerifier(C,B)}catch(e){console.error('boss :',e)}
  if(ch){PS.ver++;PS.memo=null}
  PQT.chg=ch;
  return B;
}

/* ── Le fil de la saison ── */
function pqtChapitres(C){
  var M=pqtSaison(C.S);if(!M)return null;
  return M.ch.map(function(x,i){var niv=PQT_CH_NIV[i]||100;return {i:i,niv:niv,t:x[0],txt:x[1],ouvert:C.N.n>=niv}});
}
function pqtChapitreDuJour(C){var L=pqtChapitres(C);if(!L)return null;var o=L.filter(function(x){return x.ouvert});return {c:o[o.length-1]||L[0],L:L,suiv:L.find(function(x){return !x.ouvert})||null}}

/* ── L'onglet « Quêtes » ── */
function pqtQuetesHTML(C){
  var X=pqtBossDe(C), B=X.B, lienQ=function(t){return t};
  var dj=X.j?new Date(X.j+'T12:00:00'):null, jtxt=dj?dj.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}):'';
  var etat=X.e==='v'?'Vaincu':X.e==='pret'?'Vaincu, ta récompense arrive':X.e==='x'?'Pas cette fois : le prochain boss arrive lundi':X.e==='avant'?'Le '+jtxt:X.e==='jour'?'C’est aujourd’hui':X.e==='apres'?'Ton bilan du '+jtxt+' peut encore le vaincre, jusqu’à dimanche':'À vaincre';
  var regle=X.id==='SPHINX'?'Tiens toutes tes règles trois jours cette semaine (trois journées parfaites).':'Le '+jtxt+', jour '+(B.an==='FOMC'?'de la Fed':'du '+B.an)+' : fais ton bilan du soir et tiens toutes tes règles (une journée parfaite).';
  var c=pcdCarte(B.c);
  var boss='<div class="pqt-boss e-'+X.e+'"><div class="pqt-boss-v">'+(c?pcdMedHTML(c,'xl'):'')+'</div>'
    +'<div class="pqt-boss-t"><span class="ps-sur">'+psI('relique')+'Le boss de la semaine'+(X.j?'<time datetime="'+X.j+'">'+esc(jtxt)+'</time>':'')+'</span>'
      +'<h4>'+esc(B.nom)+'</h4><p>'+esc(B.txt)+'</p><p class="pqt-boss-r"><b>Pour le vaincre</b> '+esc(regle)+'</p>'
      +'<span class="pqt-boss-rc">'+psRecHTML(PQT_BOSS_R)+(c?'<span class="ps-rch">'+psI('collection')+'La carte '+esc(c.nom)+'</span>':'')+'</span>'
      +'<span class="ps-cs'+(X.e==='v'||X.e==='pret'?' fait':'')+'">'+(X.e==='v'||X.e==='pret'?psI('coche'):psI('temps'))+esc(etat)+(X.id==='SPHINX'&&X.e!=='v'?' · '+X.n+' / 3':'')+'</span></div></div>';
  var Q=PQT_QUETES.map(function(q){return pqtQueteHTML(C,q)}).join('');
  var nf=PQT_QUETES.filter(function(q){return pqtQueteDe(C,q).fini}).length;
  var F=pqtChapitreDuJour(C), M=pqtSaison(C.S);
  var fil=F?'<p class="pqt-my">'+esc(M.mythe)+'</p><ol class="pqt-ch">'+F.L.map(function(x){
      return '<li class="'+(x.ouvert?'ouvert':'')+(F.c===x?' ici':'')+'"><span class="pqt-ch-n">'+(x.i+1)+'</span><span class="pqt-ch-t"><b>'+esc(x.t)+'</b>'
        +(x.ouvert?'<span>'+esc(x.txt)+'</span>':'<em>'+psI('verrou')+'S’ouvre au niveau '+x.niv+'</em>')+'</span></li>'}).join('')+'</ol>':'';
  return psSec('Le boss de la semaine','Chaque semaine, le monstre de la plus forte annonce de l’agenda. On le vainc en tenant ses règles, jamais en tradant plus.',boss,'pqt-sec-b')
    +psSec('Les quêtes',nf+' sur '+PQT_QUETES.length+' terminées · chaque étape, une habitude à tenir et une carte du Codex ; au bout, un titre et un insigne.','<div class="pqt-qs">'+Q+'</div>','pqt-sec-q')
    +(fil?psSec('Le fil de la saison',esc('Saison '+C.S.n+' · '+C.S.nom)+' · un chapitre s’ouvre à chaque ligue.',fil,'pqt-sec-f'):'');
}
function pqtQueteHTML(C,q){
  var X=pqtQueteDe(C,q), o=psObjet(q.o), I=pqtInsInfo(q.ins), fin=pcdCarte(q.c);
  var pas=q.e.map(function(E,i){var c=pcdCarte(E[4]), ok=i<X.e;
    return '<li class="'+(ok?'ok':i===X.e&&!X.fini?'ici':'')+'" data-tip="'+esc(E[0]+(c?' · '+c.nom:''))+'"><span class="pqt-p-o" aria-hidden="true">'+(ok?psI('coche'):(i+1))+'</span><span class="cm-sr">'+esc(E[0]+(ok?', faite':i===X.e?', en cours':''))+'</span></li>'}).join('');
  var cur='';
  if(X.fini)cur='<p class="pqt-q-fin">'+psI('coche')+'Quête terminée'+(X.f?' le '+esc(new Date(X.f).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})):'')+'. Ton titre « '+esc(o?o.nom:'')+' » est dans ton trésor.</p>';
  else{var E=X.E||q.e[0], qq=E[3], v=X.v||0, c=pcdCarte(E[4]);
    cur='<div class="pqt-q-e"><span class="ps-sur">Étape '+(X.e+1)+' sur '+q.e.length+'</span><b>'+esc(E[0])+'</b><p>'+esc(E[1])+'</p>'
      +'<span class="pqt-q-t">'+esc(pqtTache(E[2],qq))+'</span>'
      +'<span class="ps-df-p"><span class="ps-pg'+(v>=qq?' ok':'')+'" role="img" aria-label="'+esc(v+' sur '+qq)+'"><i style="--p:'+(v/qq).toFixed(3)+'"></i></span><em>'+v+' / '+qq+'</em></span>'
      +'<span class="pqt-q-r">'+psRecHTML(PQT_PAS)+(c?'<span class="ps-rch">'+psI('collection')+esc(c.nom)+'</span>':'')+'</span></div>';}
  return '<article class="pqt-q'+(X.fini?' fini':'')+'" aria-labelledby="pqt-'+q.id+'-t"><header><span class="ps-tu g">'+psI(q.ic)+'</span><span><h4 id="pqt-'+q.id+'-t">'+esc(q.nom)+'</h4><em>'+esc(q.sous)+'</em></span>'
      +'<span class="ps-cs'+(X.fini?' fait':'')+'">'+(X.fini?psI('coche')+'Terminée':X.e+' / '+q.e.length)+'</span></header>'
    +(X.e===0&&!X.fini?'<p class="pqt-q-i">'+esc(q.intro)+'</p>':'')
    +'<ol class="pqt-pas" aria-label="Les étapes">'+pas+'</ol>'+cur
    +'<p class="pqt-q-b"><b>Au bout</b> '+esc((o?'le titre « '+o.nom+' »':'')+(I?', l’insigne « '+I.nom+' »':'')+(fin?', la carte '+fin.nom:''))+' · '+psNb(PQT_FIN.g)+' alpha · '+psNb(PQT_FIN.dr)+' Mint’or</p>'
  +'</article>';
}
var PQT_TACHE={dsc:['bilan du soir','bilans du soir'],dp:['journée parfaite','journées parfaites'],eq:['équation du risque posée','équations du risque posées'],
  jr:['séance notée et commentée','séances notées et commentées'],lec:['leçon de Learning lue','leçons de Learning lues'],orc:['bonne réponse à l’Oracle','bonnes réponses à l’Oracle'],
  ord:['jour d’Oracle','jours d’Oracle'],mem:['carte mémoire révisée','cartes mémoire révisées'],qz:['quiz de Learning fini','quiz de Learning finis'],
  pub:['publication','publications'],com:['commentaire','commentaires'],lk:['like donné','likes donnés'],nt:['séance d’un trader notée','séances d’autres traders notées'],
  suiv:['trader suivi','traders suivis'],vis:['jour de visite','jours de visite'],boss:['boss de la semaine vaincu','boss de la semaine vaincus']};
function pqtTache(src,q){var T=PQT_TACHE[src]||[src,src];return q+' '+(q>1?T[1]:T[0])}

/* ── La tuile du jour (la saison) : le boss de la semaine ── */
function pqtTuileHTML(C){
  var X=pqtBossDe(C), B=X.B, c=pcdCarte(B.c);
  var dj=X.j?new Date(X.j+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}):'';
  var e=X.e==='v'||X.e==='pret'?'Vaincu':X.e==='x'?'Pas cette fois':X.id==='SPHINX'?X.n+' journées parfaites sur 3':X.e==='avant'?'Le '+dj:X.e==='jour'?'C’est aujourd’hui : tiens tes règles':'Ton bilan du '+dj+' peut encore le vaincre';
  return '<button type="button" class="ps-hub-t" onclick="psOnglet(\'quetes\')" aria-label="'+esc('Le boss de la semaine : '+B.nom+', '+e)+'">'
    +'<span class="ps-sur">'+psI('relique')+'Le boss de la semaine</span>'
    +'<span class="ps-hub-l">'+(c?pcdMedHTML(c,'s'):'')+'<b>'+esc(B.nom)+'</b></span><span>'+esc(e)+'</span>'
    +'<em class="ps-lien">Les quêtes'+psI('droite')+'</em></button>';
}
// Le chapitre de la saison, sous les tuiles du jour.
function pqtChapitreHTML(C){
  var F=pqtChapitreDuJour(C);if(!F)return '';
  return '<div class="ps-hub-ch"><span class="ps-sur">'+psI('piste')+'Le fil de la saison · chapitre '+(F.c.i+1)+' sur '+F.L.length+'</span><b>'+esc(F.c.t)+'</b><p>'+esc(F.c.txt)+'</p>'
    +(F.suiv?'<em>Le chapitre suivant, « '+esc(F.suiv.t)+' », s’ouvre au niveau '+F.suiv.niv+'.</em>':'')
    +'<button type="button" class="ps-lien" onclick="psOnglet(\'quetes\')">Le fil de la saison'+psI('droite')+'</button></div>';
}

/* ── Ce que voient les autres et les chiffres de la carte ──
   public.pass.od = {cx (cartes du Codex), os (la série de l'Oracle), ob (boss vaincus), q (quêtes terminées)} — des nombres, jamais
   un montant ; relus bornés. La carte de trader peut montrer « Cartes du Codex » et « Série de l'Oracle ». */
function pqtOd(P){
  P=P||psEtat();if(!P)return null;
  var O=typeof porEtat==='function'?porEtat(P):null, S=O&&typeof porSerie==='function'?porSerie(O):{n:0};
  return {cx:typeof pcdNb==='function'?pcdNb(P):0,os:S.n||0,ob:Number(P.tot.boss)||0,q:PQT_QUETES.filter(function(q){var x=P.qt&&P.qt[q.id];return x&&(x.e|0)>=q.e.length}).length};
}
(function(){
  if(typeof PS_CHIFFRES!=='undefined'){PS_CHIFFRES.cx='Cartes du Codex';PS_CHIFFRES.or='Série de l’Oracle'}
  if(typeof psPublic==='function'){var bP=psPublic;psPublic=function(){var o=bP.apply(this,arguments);try{if(o){var d=pqtOd();if(d)o.od=d}}catch(e){}return o}}
  if(typeof psLirePublic==='function'){var bL=psLirePublic;psLirePublic=function(x){var o=bL.apply(this,arguments);
    try{if(o){var d=x&&x.od&&typeof x.od==='object'?x.od:null;o.od=d?{cx:psEntier(d.cx,5000),os:psEntier(d.os,10000),ob:psEntier(d.ob,10000),q:psEntier(d.q,100)}:null}}catch(e){}return o}}
  if(typeof psChiffresVal==='function'){var bV=psChiffresVal;psChiffresVal=function(uid,p){var V=bV.apply(this,arguments);
    try{if(p&&p.moi){var d=pqtOd();V.cx=d.cx;V.or=d.os}else{var od=p&&p.od||{};V.cx=od.cx||0;V.or=od.os||0}}catch(e){}return V}}
  // L'insigne d'un mythe dans la cloche : ce qu'il récompense (et non une place au Classement).
  if(typeof ntfContenu==='function'){var bN=ntfContenu;ntfContenu=function(x){
    if(x&&x.t==='pass'&&x.quoi==='insigne'&&typeof x.ins==='string'&&x.ins.slice(0,2)==='o:'){var I=pqtInsInfo(x.ins);
      return {t:'Insigne',b:'<b>'+esc(I?I.nom:'Un insigne')+'</b>'+(I&&I.pour?' : '+esc(I.pour)+'.':'.')+' Ton insigne t’attend dans le Minotor Pass, avec tes succès.',a:['pass','succes']}}
    return bN.apply(this,arguments)}}
})();
