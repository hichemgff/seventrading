
/* ═══ Les comptes démo — dm-kal ═══
   Le Calendrier : le sélecteur « Réel · Démo » (mode Scalping et mode Swing).
   Le calendrier lit un monde (kalMonde / swkMonde : jdMondeVue('kal')) — outils/calendrier/calendrier.js et
   outils/swing/sw-kal.js : les séances (ou les positions) et les jalons des comptes de ce monde, la portée de ce monde ; en
   démo, ni argent réel (la mesure « Argent réel » et la couche Argent se cachent), ni phase. Le mois de l'accueil suit le
   monde du tableau de bord (jdMondeVue('accueil')). Le sélecteur se pose dans la barre, devant la mesure. Changer de monde
   redessine la page (le panneau du jour ouvert suit) ; hors de la page, rien (le choix est gardé pour la prochaine fois). */
JD_MONDE_RENDU.kal=function(){
  if(typeof currentView!=='undefined'&&currentView!=='calendar')return;
  var m=document.getElementById('kal-cpt');if(m)m.remove();
  window.kalEntree=1;
  if(typeof kalRendre==='function')kalRendre();
};
