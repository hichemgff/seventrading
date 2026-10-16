/* ═══ MINOTOR — LES SECTIONS COMMUNES EN MODE SWING (outils/swing/adapte.js) ═══
   Demande de l'utilisateur (16 octobre 2026) : « tout ce qui correspond aux deux, tu laisses ; mais à l'intérieur, tu
   changes ce qui doit être adapté aux personnes qui font du swing ». Le mode Scalping ne voit aucun de ces changements.
   - La Discipline : en mode Swing, la bibliothèque de « Configurer » devient celle du swing (DSC_BIBLIO_SWING : la routine
     de la semaine, les positions, les nuits et les week-ends, la taille, le mental) ; une règle ajoutée en mode Swing porte
     mode:'swing' et n'entre pas dans la checklist du soir du mode Scalping (riskItems) ; les règles d'avant, sans mode,
     restent dans les deux. « Plan de la semaine posé » se coche quand le plan du cockpit est posé (swCocherDiscipline).
   - L'onboarding : un trader qui ne fait que du swing voit les règles de routine et de mental du swing (obBiblio).
   - Le dictionnaire : les termes du swing (gap du week-end, stress test, OPEX, saisonnalité, thèse et invalidation) mènent
     au cockpit (DICO_MINOTOR.swing, outils/apprendre/lexique.js). */

var DSC_BIBLIO_SWING=[
  ['Routine','calendrier',[
    ['Plan de la semaine posé','Ton feu de la semaine, les niveaux et le calendrier, posés avant ta première position.'],
    ['Revue du week-end faite','Tes positions relues, les niveaux de la semaine tracés, le calendrier des annonces lu.'],
    ['Journal de trading rempli','Chaque position notée dans ton carnet : son entrée, son stop, ses cibles, sa thèse.']]],
  ['Positions','cible',[
    ['Stop posé à l’entrée','Chaque position a son stop dans la plateforme dès l’entrée, jamais seulement dans la tête.'],
    ['Plan écrit avant d’entrer','Entrée, stop, cibles et invalidation notés avant de cliquer.'],
    ['Pas de moyenne à la baisse','Je n’ajoute jamais à une position qui perd.'],
    ['Risque par position limité','Le stop ne coûte jamais plus que la part du drawdown que mon plan de la semaine permet.']]],
  ['Les nuits et les week-ends','lune',[
    ['À plat selon les règles de ma firme','Sur un compte qui interdit la nuit, je suis à plat à l’heure de la firme.'],
    ['Positions protégées avant une annonce majeure','Avant la Fed, le CPI ou le NFP, je réduis ou je protège mes positions.'],
    ['Exposition du week-end choisie','Ce que je garde le vendredi soir, je l’ai décidé : le stress test du week-end est passé.']]],
  ['Clip size','pile',null,'c'],
  ['Mental','flamme',[
    ['Pas de micro-gestion','Je ne déplace mon stop que selon mon plan, jamais au gré des humeurs.'],
    ['Laisser courir jusqu’au plan','Je ne coupe pas un gain avant la cible ou l’invalidation sans raison écrite.']]]
];
function swModeSwing(){return typeof jdMode==='function'&&jdMode()==='swing'}

(function(){
  // La bibliothèque de « Configurer » : celle du swing en mode Swing, le temps du rendu et du clic.
  var avec=function(f){return function(){
    if(!swModeSwing())return f.apply(this,arguments);
    var avant=DSC_BIBLIO;DSC_BIBLIO=DSC_BIBLIO_SWING;
    try{return f.apply(this,arguments)}finally{DSC_BIBLIO=avant}
  }};
  if(typeof dscCfgBiblioHTML==='function')dscCfgBiblioHTML=avec(dscCfgBiblioHTML);
  if(typeof dscCfgBiblio==='function')dscCfgBiblio=avec(dscCfgBiblio);
  // Une règle ajoutée en mode Swing est une règle du swing.
  if(typeof dscCfgNouvelle==='function'){
    var nv=dscCfgNouvelle;
    dscCfgNouvelle=function(){
      var C=typeof DSC!=='undefined'&&DSC.cfg,n=C&&C.B&&Array.isArray(C.B.regles)?C.B.regles.length:0;
      var r=nv.apply(this,arguments);
      if(r&&swModeSwing()&&C&&C.B&&C.B.regles.length>n)C.B.regles[C.B.regles.length-1].mode='swing';
      return r;
    };
  }
  // La checklist du soir du mode Scalping ne compte pas les règles du swing.
  if(typeof riskItems==='function'){
    var ri=riskItems;
    riskItems=function(){
      var L=ri.apply(this,arguments);
      if(swModeSwing())return L;
      var R=null;try{R=typeof dscRegles==='function'?dscRegles():null}catch(_){R=null}
      if(!R||!R.some(function(x){return x&&x.mode==='swing'}))return L;
      var sw={};R.forEach(function(x){if(x&&x.mode==='swing')sw[x.id]=1});
      return L.filter(function(x){return !(x.regle&&sw[x.regle])});
    };
  }
  // L'onboarding : un trader qui ne fait que du swing reçoit les règles de routine et de mental du swing.
  if(typeof obBiblio==='function'){
    var ob=obBiblio;
    obBiblio=function(cat){
      var st=typeof OB!=='undefined'&&OB.s&&OB.s.styles;
      if(st&&typeof jdModesDeStyles==='function'&&jdModesDeStyles(st).mode==='swing'){
        var g=DSC_BIBLIO_SWING.filter(function(x){return x[0]===(cat==='routine'?'Routine':'Mental')})[0];
        if(g&&g[2]&&g[2].length>=2)return g[2];
      }
      return ob.apply(this,arguments);
    };
  }
})();
