/* ═══ LES ICÔNES DES MODULES, FAÇON SF SYMBOLS ═══
   Chaque module garde son jeu d'icônes au trait (A2_ICO, CPT_IC, EQ_ICO…) ; avec le style Apple, chaque entrée
   reçoit le symbole équivalent du jeu façon SF Symbols (outils/apple/symboles.js, Framework7 Icons, licence MIT),
   posé dans le <svg> du module : un <svg> intérieur à la grille 56 × 56, à 88 % de la case (les symboles d'Apple
   remplissent plus leur case que les tracés au trait), sa classe et sa taille restent celles du module. Une entrée
   sans équivalent garde son tracé. Le Mode Trading, l'équation et les autres modules s'en servent tels quels ;
   l'admin choisit les siens (ADM_SF de pilotage.js) et le monde garde les siens. */
(function(){
  if(typeof JD_SF!=='object')return;
  // les noms qui reviennent d'un module à l'autre
  var C={demo:'play_circle',reel:'arrow_up_right_circle',ok:'checkmark',check:'checkmark',coche:'checkmark',x:'xmark',croix:'xmark',plus:'plus',moins:'minus',crayon:'pencil',poubelle:'trash',poub:'trash',
    calendrier:'calendar',cal:'calendar',agenda:'calendar',horloge:'clock',sablier:'hourglass',chrono:'timer',flamme:'flame',feu:'flame',cible:'scope',
    bouclier:'checkmark_shield',etoile:'star',lune:'moon',soleil:'sun_max',fleche:'arrow_right',gauche:'chevron_left',droite:'chevron_right',haut:'chevron_up',
    bas:'chevron_down',chev:'chevron_down',chevron:'chevron_down',g:'chevron_left',d:'chevron_right',retour:'arrow_left',retourG:'arrow_left',
    reprendre:'arrow_clockwise',retablir:'arrow_counterclockwise',rejouer:'arrow_counterclockwise',retourner:'arrow_2_circlepath',lien:'link',chaine:'link',
    livre:'book',globe:'globe',coffre:'lock_shield',carte:'creditcard',comptes:'creditcard',compte:'creditcard',drapeau:'flag',eclair:'bolt',cadenas:'lock',
    ouvert:'lock_open',plume:'square_pencil',note:'doc_text',reglage:'slider_horizontal_3',pile:'square_stack_3d_up',courbe:'graph_square',loupe:'search',
    cherche:'search',coeur:'heart',bulle:'chat_bubble',partage:'square_arrow_up',copie:'doc_on_doc',copier:'doc_on_doc',copies:'doc_on_doc',usd:'money_dollar',
    grille:'square_grid_2x2',liste:'list_bullet',cartes:'rectangle_stack',trophee:'rosette',medaille:'rosette',couronne:'building_columns',
    comparer:'arrow_right_arrow_left',firme:'building_2',immeuble:'building_2',profil:'person_crop_circle',traders:'person_2',live:'dot_radiowaves_left_right',
    ecran:'desktopcomputer',stats:'chart_bar',barres:'chart_bar',histo:'chart_bar',bougies:'chart_bar_alt_fill',bougie:'chart_bar_alt_fill',
    info:'info_circle',alerte:'exclamationmark_triangle',q:'question_circle',aide:'question_circle',quiz:'question_circle',cloche:'bell',
    pause:'pause_fill',jouer:'play_fill',lire:'play_fill',micro:'mic',photo:'camera',image:'photo',oeil:'eye',oeilx:'eye_slash',
    filtre:'line_horizontal_3_decrease',tri:'arrow_up_arrow_down',vague:'waveform',rythme:'waveform',recu:'doc_text',panier:'cart',code:'tag',remise:'percent',
    boussole:'compass',portefeuille:'briefcase',cube:'cube',piece:'money_dollar_circle',etincelle:'sparkles',auto:'wand_stars',equation:'function',eq:'function',
    amplitude:'arrow_up_arrow_down',hausse:'arrow_up_right',baisse:'arrow_down_right',plat:'arrow_right',roi:'arrow_up_right',
    moy:'sum',addition:'sum',balance:'plusminus',payout:'money_dollar_circle',or:'money_dollar_circle',signet:'bookmark',avion:'paperplane',points:'ellipsis',
    pin:'pin',verifie:'checkmark_seal',suivre:'person_badge_plus',pouls:'waveform_path_ecg',classement:'chart_bar',fil:'rectangle_stack',
    plein:'arrow_up_left_arrow_down_right',vide:'tray',seances:'calendar',seance:'chart_bar',edifice:'building_2',personnage:'person_crop_circle',
    tete:'person_crop_circle',cerveau:'lightbulb',annonce:'speaker_3',compta:'money_dollar_circle',mois:'calendar_today',podium:'chart_bar',story:'play_circle',
    feuille:'doc_text',sac:'bag',porte:'square_arrow_right',sortir:'square_arrow_right',tous:'square_grid_2x2',doc:'doc_text',up:'square_arrow_up',
    csv:'arrow_down_doc',part:'chart_pie',in:'arrow_down_circle',out:'arrow_up_circle',dernier:'clock',cascade:'chart_bar',fuite:'drop',force:'bolt',
    faire:'checkmark_circle',piste:'flag',recul:'arrow_down_right',bilan:'gauge',coach:'lightbulb',maniere:'person_crop_circle',trade:'arrow_right_arrow_left',
    budget:'money_dollar_circle',notes:'star',sanscons:'checkmark_circle',debutant:'lightbulb',matelas:'bed_double',carnet:'book',branche:'arrow_branch',
    pas:'list_number',plan:'map',cycle:'arrow_2_circlepath',tailles:'square_stack_3d_up',reset:'arrow_counterclockwise',rep:'divide',chantier:'hammer',
    ruine:'exclamationmark_triangle',mur:'square_grid_2x2',colonne:'rectangle_stack',banque:'building_columns',lourds:'building_2',niveaux:'line_horizontal_3',
    presentation:'doc_text',evaluations:'rectangle_stack',regles:'checkmark_shield',styles:'person_crop_circle',plateformes:'desktopcomputer',
    commissions:'percent',finance:'creditcard',verdict:'star',savoir:'lightbulb',faq:'question_circle',fiche:'doc_text',err:'exclamationmark_triangle'};
  // les noms propres à un module (ou un sens différent du commun)
  var P={
    DICO_ICO:{eq:'function'},
    CM_IC:{fil:'rectangle_stack',profil:'person_crop_circle',classement:'chart_bar',photo:'camera',repartage:'arrow_2_squarepath',etoile:'star',
      etoilep:'star_fill',etoiled:'star_lefthalf_fill',explorer:'compass',agrandir:'arrow_up_left_arrow_down_right',images:'photo_on_rectangle',
      mur:'square_grid_3x2',tel:'phone',position:'location',contacts:'person_3',certif:'checkmark_seal',coeurp:'heart_fill',signetp:'bookmark_fill',
      direct:'dot_radiowaves_left_right',tag:'tag',nouveau:'square_pencil',envoyer:'arrow_up',bloquer:'xmark_circle',masquer:'eye_slash',
      marche:'graph_square',dollar:'money_dollar',eclair:'bolt',
      sondage:'chart_bar_alt_fill',epingle:'pin',ajour:'checkmark_circle',replay:'play_circle'},
    MT_ICO:{soleil:'sun_max',comptes:'creditcard',bouclier:'checkmark_shield',fil:'list_bullet'},
    TU_IC:{soleil:'function',firme:'cart',retour:'arrow_left'},
    OB_IC:{soleil:'sun_max'},
    EMP_ICO:{couronne:'rosette',carte:'map'},
    JDA_ICO:{ok:'checkmark',err:'exclamationmark_triangle',q:'question',info:'info'}
  };
  // 16 : la grille des icônes des comptes ; 24 : celle de tous les autres
  var L={A2_ICO:24,JDA_ICO:24,DICO_ICO:24,VT_IC2:24,ST2_ICO:24,OBJ_ICO:24,CPT_IC:16,CM_IC:24,CC_IC:24,CPX_IC:24,CPF_SIC:24,EQ_ICO:24,MT_ICO:24,
    VX_IC:24,CY2_IC:24,DSC_ICO:24,CPA_ICO:24,CP_ICO:24,TU_IC:24,KAL_ICO:24,EMP_ICO:24,OB_IC:24};
  function dedans(n,w,h){var k=.88,x=(w*(1-k)/2).toFixed(2),y=(h*(1-k)/2).toFixed(2);
    // la taille aussi en style (en unités du dessin) : une règle d'un module du genre « #hote svg{width:13px} » ou
    // « .eq-roue svg{width:100%} » viserait sinon le symbole intérieur et l'étirerait
    var W=(w*k).toFixed(2),H=(h*k).toFixed(2);
    return '<svg class="jd-sfi" x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" style="width:'+W+'px;height:'+H+'px" viewBox="0 0 56 56"><path class="jd-sfp" d="'+JD_SF[n]+'"/></svg>'}
  Object.keys(L).forEach(function(nom){
    var M=window[nom];if(!M||typeof M!=='object')return;var Q=P[nom]||{};
    Object.keys(M).forEach(function(k){
      var sf=Object.prototype.hasOwnProperty.call(Q,k)?Q[k]:C[k],v=M[k];
      if(!sf||!JD_SF[sf]||typeof v!=='string')return;
      var m=v.match(/^\s*(<svg\b[^>]*>)/);
      if(m){var vb=(m[1].match(/viewBox="([^"]+)"/)||[])[1],t=vb?vb.trim().split(/[\s,]+/).map(Number):[0,0,24,24];M[k]=m[1]+dedans(sf,t[2]||24,t[3]||24)+'</svg>'}
      else M[k]=dedans(sf,L[nom],L[nom]);
    });
  });
})();
