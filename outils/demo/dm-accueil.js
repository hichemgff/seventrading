
/* ═══ Les comptes démo — dm-accueil ═══
   Le Tableau de bord : le sélecteur « Réel · Démo » (la page « accueil », un seul choix pour les deux modes) — en tête de
   l'accueil du Scalping (#acc2, a2MondeHTML d'outils/accueil/accueil.js) et sous le titre du pupitre « Ta semaine » du
   cockpit Swing (#sw, swSalleHTML d'outils/swing/swing.js). Le bandeau « Bonjour » ne bouge pas.
   - Scalping, vue « Démo » : pas de trésor (l'argent réel) ; tes comptes démo en cours (sans le filtre de phase, chacun
     s'ouvre dans la section Démo), leurs séances, les objectifs démo ; le mois suit la même vue (kalAccueil).
   - Swing, vue « Démo » : les positions qui ont au moins un compte démo ; leur latent, leur risque et leur résultat ne
     comptent que les comptes démo ; les voyants du plan, le stress test, « Où swinguer », le journal suivent.
   Un seul sélecteur à la fois dans la page : en mode Swing, celui de #acc2 (caché) s'efface, le focus va à celui du cockpit. */
function dmoAccueilRendre(){
  var sw=document.documentElement.classList.contains('jd-swing')&&typeof jdMode==='function'&&jdMode()==='swing'&&typeof swBloc==='function';
  if(sw){
    var vieux=document.querySelector('#acc2 .a2-monde');if(vieux)vieux.remove();
    if(typeof SW!=='undefined')SW.sig={};
    if(typeof SW_BLOCS!=='undefined')SW_BLOCS.forEach(function(b){swBloc(b.id)});
  }else if(typeof acc2Rendre==='function')acc2Rendre();
  // (jdMondeChoisir rend ensuite le focus au premier sélecteur « accueil » de la page : celui de la vue affichée.)
}
JD_MONDE_RENDU.accueil=dmoAccueilRendre;
// Passer en mode Swing : le sélecteur de #acc2 (qui reste dans la page, caché) s'efface.
(function(){
  var o=window.renderHome;
  if(typeof o==='function')window.renderHome=function(){
    var r=o.apply(this,arguments);
    try{if(typeof jdMode==='function'&&jdMode()==='swing'){var v=document.querySelector('#acc2 .a2-monde');if(v)v.remove()}}catch(_){}
    return r;
  };
})();
