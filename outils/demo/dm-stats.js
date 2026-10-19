
/* ═══ Les comptes démo — dm-stats ═══
   Les Statistiques : le sélecteur « Réel · Démo » (mode Scalping et mode Swing).
   La page lit un monde (st2Monde / swsMonde : jdMondeVue('stats')) : outils/stats/stats.js calcule tout sur la vue de ce
   monde (st2Vue : ses seuls comptes, ses groupes linkés ; en démo, aucune ligne de la comptabilité), statsCalc et les
   trades des carnets (st2Trades) dans ce monde ; outils/swing/sw-stats.js lit les positions de ce monde (swgFermees). Le
   sélecteur se pose dans la barre (à côté de la période ; au téléphone, dans l'en-tête), la pastille « Démo » dans le
   pupitre. Changer de monde redessine la page comme un changement de période (les tracés rejouent), puis rend le focus au
   choix fait (celui de la page affichée : #st2 en Scalping, #sws en Swing). */
JD_MONDE_RENDU.stats=function(){
  if(typeof currentView!=='undefined'&&currentView!=='stats')return;
  if(typeof st2MoisFermer==='function')st2MoisFermer(true);
  if(typeof swsPopFermer==='function')swsPopFermer(true);
  window.stEntree=2;
  if(typeof renderStats==='function')renderStats();
  // Le focus va au choix de la page affichée (l'autre hôte, caché, garde son ancien rendu).
  var h=document.getElementById(typeof swsActif==='function'&&swsActif()?'sws':'st2');
  var b=h&&h.querySelector('.jd-monde[data-page="stats"] [aria-checked="true"]');
  if(b)try{b.focus({preventScroll:true})}catch(_){}
};
/* « Ta signature » dans le détail d'une séance (sigChecklist d'index.html) se calcule sur les trades des carnets
   (sigCalc → coachTrades), qui ne lisent plus que le réel par défaut : la séance d'un compte démo se compare à tes
   trades démo, celle d'un compte réel à tes trades réels (avant, les deux mondes se mêlaient). */
(function(){
  if(typeof sigChecklist!=='function'||typeof coachTrades!=='function')return;
  var o=sigChecklist;
  window.sigChecklist=function(l){
    var A=((typeof getUserData==='function'?getUserData():null)||{}).accounts||{};
    var a=typeof currentAccount!=='undefined'?A[currentAccount]:null;
    if(!(a&&typeof estDemo==='function'&&estDemo(a)))return o.apply(this,arguments);
    var c=window.coachTrades;
    window.coachTrades=function(d,m){return c(d,m||'demo')};
    try{return o.apply(this,arguments)}finally{window.coachTrades=c}
  };
})();
