/* ═══ Les comptes démo — dm-reel ═══
   Ce qui reste réel : la comptabilité, le coffre et ses certificats, le bilan, Cycles et Réinvestir, la bande défilante, Mon profil, l'admin.
   Le plus gros se fait là où les comptes se lisent (les modules eux-mêmes : cpIndexComptes, cpaComptesSansAchat,
   vcChallenges, rvHisto, simParc, jdIndexComptes, bandeau, adminResumeCompte…) ; ici, deux enveloppes de l'admin, pour la
   liste des membres :
   - une ligne de membre (adminLigneCompte) : la colonne « Comptes » compte ses comptes réels (adminResumeCompte.n) ; ses
     comptes démo s'y ajoutent en petit, « +2 », la bulle le dit ; un membre qui n'a que des comptes démo s'entraîne : sa
     ligne n'est pas éteinte comme celle d'un membre sans compte ;
   - le filtre « Sans compte » (adminFiltrer) : les membres qui n'ont aucun compte, ni réel ni démo (ceux à relancer, comme
     « nouveaux inscrits sans compte » de « À traiter » ; un membre qui s'entraîne en démo a commencé).
   Sans compte démo, la ligne et le filtre sont exactement ceux d'avant. */
(function(){
  var esc2=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  if(typeof adminLigneCompte==='function'){
    var oL=adminLigneCompte;
    adminLigneCompte=function(u){
      var h=oL.apply(this,arguments), R;
      try{R=adminResumeCompte(u.data)}catch(_){return h}
      if(!R||!R.demo)return h;
      if(!R.n)h=h.replace(/^(<button type="button" class="adm2-row[^"]*?) vide"/,'$1"');
      var tip=R.demo>1?'Et '+R.demo+' comptes démo (son entraînement), comptés à part':'Et un compte démo (son entraînement), compté à part';
      return h.replace('data-l="Comptes"><b>'+R.n+'</b></span>',
        'data-l="Comptes"><b>'+R.n+'</b><small class="dmr-c" data-tip="'+esc2(tip)+'">+'+R.demo+'<span class="dmr-sr"> démo</span></small></span>');
    };
  }
  if(typeof adminFiltrer==='function'){
    var oF=adminFiltrer;
    adminFiltrer=function(L){
      var r=oF.apply(this,arguments);
      if(typeof adminFiltre==='undefined'||adminFiltre!=='sans')return r;
      return r.filter(function(u){try{return !adminResumeCompte(u.data).demo}catch(_){return true}});
    };
  }
})();
