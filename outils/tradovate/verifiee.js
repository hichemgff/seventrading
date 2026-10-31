/* ═══ LES SÉANCES VÉRIFIÉES (outils/tradovate/verifiee.js, préfixe tvv) ═══
   Une des idées de la synchro Tradovate choisies par l'utilisateur (18 octobre 2026) : « Une séance arrivée par la
   synchro vient de Tradovate, pas d'une saisie à la main. Elle aurait un badge, comme les payouts certifiés, ce qui
   rend le Classement et Comparer bien plus crédibles. »
   La provenance d'un trade du carnet, posée par outils/tradovate/sync.js : o:'x' = le flux en direct de la synchro,
   o:'h' = l'historique capté par la synchro (le relevé « Performance » que le trader ouvre dans Tradovate). Un relevé
   déposé à la main (un fichier CSV, qu'on peut retoucher), une saisie ou un trade d'autrefois n'en ont pas ; mais un
   trade du relevé que la synchro redit ensuite à l'identique le devient (tvxConfirmer).
   La synchro n'est qu'au compte de Hichem (tvxAutorise, sync.js ; 31 octobre 2026) : pour tout autre membre connecté,
   aucun trade ne compte comme venu de Tradovate — aucune séance vérifiée, rien de vérifié publié (le 12e champ des
   trades partagés, g.v et s.v, stats.jours[jour].sv), et aucun sceau « Vérifiée » nulle part, pas même sur la séance
   d'un autre (tvvVoir, que lisent aussi la Communauté et le Classement). */
function tvvVoir(){return typeof tvxAutorise==='function'&&tvxAutorise()}
function tvvTrade(t){return !!t&&(t.o==='x'||t.o==='h')&&tvvVoir()}
/* Des trades : combien viennent de Tradovate ; v = tous. */
function tvvLot(L){
  L=L||[];var n=0;L.forEach(function(t){if(tvvTrade(t))n++});
  return {n:n,N:L.length,v:L.length>0&&n===L.length};
}
/* Ce qu'il faut pour juger les séances d'un carnet : ses trades par jour et ses deux barèmes (celui d'aujourd'hui, et
   les taux qui ont écrit ses séances, pd.tv.tx : tant que le comparateur n'est pas lu, ils peuvent différer). */
function tvvCtx(acc,pd){
  var J={};((pd&&pd.tv&&pd.tv.trades)||[]).forEach(function(t){if(t&&t.date)(J[t.date]=J[t.date]||[]).push(t)});
  var f1=null,f2=null;
  try{if(typeof tvTauxFn==='function'){f1=tvTauxFn(pd,acc);f2=pd.tv&&pd.tv.tx?tvTauxFn(pd,acc,pd.tv.tx):f1}}catch(e){f1=f2=null}
  return {J:J,f1:f1,f2:f2};
}
/* Une séance vérifiée : ses trades viennent tous de Tradovate, et son P&L est celui de ses trades — pas retouché à la
   main, des frais jamais négatifs. Une séance swing (des positions saisies) ne l'est jamais.
   → null (pas de trade ce jour-là) ou {iso, n, N, v, pq} ; pq dit pourquoi elle ne l'est pas : 'releve' (ses trades
   viennent d'un relevé déposé), 'partiel' (une partie seulement de Tradovate), 'pl' (son P&L retouché), 'frais'. */
function tvvSeance(acc,pd,d,X){
  if(!d||d.sw||!pd)return null;
  var iso=String(d.date||'').slice(0,10);if(!iso)return null;
  X=X||tvvCtx(acc,pd);
  var L=X.J[iso]||[];if(!L.length)return null;
  var R=tvvLot(L);R.iso=iso;R.pq='';
  if(!R.v){R.pq=R.n?'partiel':'releve';return R}
  if(!X.f1||typeof tvNet!=='function')return R;
  var brut=0;L.forEach(function(t){brut+=Number(t.brut)||0});brut=Math.round(brut*100)/100;
  var net=function(f){var s=0;L.forEach(function(t){s+=tvNet(t,f)});return Math.round(s*100)/100};
  var pl=Math.round((Number(d.pl)||0)*100)/100, n1=net(X.f1), n2=X.f2===X.f1?n1:net(X.f2);
  var m=Math.abs(pl-n1)<=.011?n1:Math.abs(pl-n2)<=.011?n2:null;
  if(m==null){R.v=false;R.pq='pl';return R}
  if(m>brut+.005){R.v=false;R.pq='frais';return R}
  return R;
}
/* La séance n°i d'un compte (sa phase) : la fiche, le débrief. */
function tvvDe(k,ph,i){
  var d0=typeof getUserData==='function'?getUserData():null, a=d0&&d0.accounts&&d0.accounts[k], pd=a&&a[ph];
  var d=pd&&pd.days&&pd.days[i];
  return d?tvvSeance(a,pd,d):null;
}
/* Ses séances vérifiées, jour par jour : le nombre de comptes dont la séance l'est (le profil public le publie,
   stats.jours[jour].sv ; le Classement et le profil les comptent). */
function tvvJours(d,lim){
  var out={};
  if(!tvvVoir())return out;
  Object.keys((d&&d.accounts)||{}).forEach(function(k){
    var a=d.accounts[k];
    ['challenge','funded'].forEach(function(ph){
      var pd=a&&a[ph];
      if(!pd||!Array.isArray(pd.days)||!pd.tv||!Array.isArray(pd.tv.trades)||!pd.tv.trades.some(tvvTrade))return;
      var X=tvvCtx(a,pd), vu={};
      pd.days.forEach(function(x){
        var r=tvvSeance(a,pd,x,X);
        if(r&&r.v&&!vu[r.iso]&&(!lim||r.iso>=lim)){vu[r.iso]=1;out[r.iso]=(out[r.iso]||0)+1}
      });
    });
  });
  return out;
}
/* Les mots : la bulle d'une séance, ce qui manque. */
function tvvPl(n,m){return n+' '+m+(n>1?'s':'')}
function tvvTip(R){
  if(!R)return '';
  if(R.v)return 'Séance vérifiée : '+(R.N>1?'ses '+R.N+' trades viennent':'son trade vient')+' de Tradovate, par la synchro de Minotor — pas d’une saisie à la main.';
  if(R.pq==='partiel')return tvvPl(R.n,'trade')+' sur '+R.N+' '+(R.n>1?'viennent':'vient')+' de Tradovate : les autres, d’un relevé déposé. La séance n’est pas vérifiée.';
  if(R.pq==='pl')return 'Ses trades viennent de Tradovate, mais son P&L a été retouché à la main : la séance n’est pas vérifiée.';
  if(R.pq==='frais')return 'Ses trades viennent de Tradovate, mais ses frais font monter le net au-dessus du brut : la séance n’est pas vérifiée.';
  return '';
}
/* Le sceau de « Vérifiée » : celui de « Certifié » d'un payout, le symbole checkmark_seal (façon SF Symbols) ; dans
   l'ancien thème, sans le jeu de symboles, un sceau dessiné (le sceau blanc, la coche sombre). */
var TVV_SCEAU='<svg class="tvv-s" viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z"/><path class="c" d="M8.6 12.2l2.3 2.3 4.6-4.8"/></svg>';
function tvvSceau(cls){
  if(!tvvVoir())return '';
  if(typeof jdSF==='function'&&typeof JD_SF==='object'&&JD_SF&&JD_SF.checkmark_seal)return jdSF('checkmark_seal','tvv-s'+(cls?' '+cls:''));
  return cls?TVV_SCEAU.replace('class="tvv-s"','class="tvv-s '+cls+'"'):TVV_SCEAU;
}
/* La pastille « Vérifiée » : grise, le sceau blanc ; sa bulle dit d'où viennent les trades (un lecteur d'écran l'entend). */
function tvvPastille(R,cls){
  if(!R||!R.v||!tvvVoir())return '';
  var t=tvvTip(R);
  return '<span class="tvv'+(cls?' '+cls:'')+'" role="img" aria-label="'+esc(t)+'" data-tip="'+esc(t)+'">'+tvvSceau()+'<span>Vérifiée</span></span>';
}
