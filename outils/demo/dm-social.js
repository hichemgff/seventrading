
/* ═══ Les comptes démo — dm-social ═══
   Ce qui reste réel, côté Communauté et Empire : la Communauté (aucun moyen de partager une séance démo, ni rien d'autre), l'Empire et le monde.
   Choix de l'utilisateur (18 octobre 2026) : « il ne faut pas donner le moyen de partager ses séances ni rien ». Les filtres sont à la
   source, dans chaque fonction qui lit les comptes pour la Communauté ou l'Empire :
   - index.html : socJours, socStats, socTradesPartages (Comparer, la story, partage/{uid}), sfTradesMoi, sfJoursMoi (« Ta séance »,
     « Ta semaine », le compositeur), spFirmesMoi, spDepuisMoi (le profil), svTrades (« Trader vérifié », Côte à côte), mapxDonnees
     (les édifices, les terres, la chronique : la page de l'Empire, l'ancien monde 3D, le monde), wowSerieVerte et
     wowVerifierSuccesGlobaux (les succès, monuments de l'Empire) ;
   - outils/communaute/publier.js : socJours, socStats (le profil publié), cmGJours, cmGListe (la séance et son graphique), cmChalListe et
     cmChalChoisir (« Challenge validé ») ;
   - outils/swing/sw-commu.js : swmListe et « Ta semaine » (swgFermees du réel : une position des seuls comptes démo ne se propose
     jamais, une position copiée sur un compte réel et un compte démo n'emporte que sa part réelle) ;
   - outils/empire/empire.js : empDonnees ; outils/swing/sw-empire.js : sweDonnees et les Travaux du swing (swePosReelle) ;
   - outils/monde/ : mdFaits (personnages, montures, niveau), mdmContexte (les Travaux).
   Ici, les portes venues d'ailleurs vers la Communauté :
   - le rapport de la semaine des Statistiques (rapPartager, « Partager dans la Communauté ») : en vue « Démo », il ne part pas (une
     fenêtre le dit) ; en vue « Réel », il se calcule sur les seuls comptes réels ;
   - « Publier dans la communauté » d'un certificat (vcCommunaute) : jamais celui d'un challenge démo.
   Préfixe dms. Test : outils/tests/demosocial.mjs. */

// Les données du trader sans ses comptes démo : une vue (les autres champs sont les mêmes objets), seulement pour lire.
function dmsReel(d){
  d=d||{};var A=d.accounts||{}, R={};
  Object.keys(A).forEach(function(k){if(!estDemo(A[k]))R[k]=A[k]});
  return Object.assign({},d,{accounts:R});
}
// f, le temps de sa partie synchrone, avec getUserData qui rend la vue réelle : f ne fait que lire pendant ce temps, et
// getUserData revient à la vraie donnée dès son premier await. Comme sweMapx d'outils/swing/sw-empire.js.
function dmsAvecReel(f,ctx,args){
  var o=window.getUserData, d=typeof o==='function'?o():null;
  if(!d)return f.apply(ctx,args);
  var vue=dmsReel(d);
  window.getUserData=function(){return vue};
  try{return f.apply(ctx,args)}finally{window.getUserData=o}
}
// La page des Statistiques montre-t-elle tes comptes démo ? (le sélecteur « Réel · Démo » d'outils/demo/demo.js)
function dmsStatsDemo(){
  try{return typeof jdADemo==='function'&&jdADemo()&&typeof jdMondeVue==='function'&&jdMondeVue('stats')==='demo'}catch(_){return false}
}

(function(){
  // Le rapport de la semaine (Statistiques → le Fil).
  if(typeof rapPartager==='function'){
    var oR=rapPartager;
    window.rapPartager=function(){
      if(dmsStatsDemo()){
        if(typeof jdAlerte==='function')jdAlerte({titre:'Ta semaine démo reste à toi',type:'info',
          texte:'La Communauté ne voit que tes comptes réels : une semaine de comptes démo ne se partage pas. Passe les Statistiques en « Réel » pour partager ta vraie semaine.'});
        return Promise.resolve();
      }
      return dmsAvecReel(oR,this,arguments);
    };
  }
  // Le certificat d'un challenge validé, vers le compositeur du Fil.
  if(typeof vcCommunaute==='function'){
    var oV=vcCommunaute;
    window.vcCommunaute=function(){
      var C=(typeof VC==='object'&&VC&&VC.C)||{};
      if(C.type==='chal'&&typeof jdDemoK==='function'&&jdDemoK(C.id)){
        if(typeof jdAlerte==='function')jdAlerte({titre:'Un challenge démo ne se partage pas',type:'info',
          texte:'La Communauté ne voit que tes comptes réels : ton challenge démo reste ton entraînement.'});
        return Promise.resolve();
      }
      return oV.apply(this,arguments);
    };
  }
})();
