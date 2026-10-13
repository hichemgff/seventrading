/* ═══ LE STYLE APPLE, CÔTÉ SCRIPT ═══
   Les icônes façon SF Symbols (outils/apple/symboles.js, Framework7 Icons, licence MIT) dans la barre du haut :
   la recherche et le bouton du menu (dessinés en masque par barre.css et v2.css), la cloche, et les icônes du
   menu du compte et des notifications (BARRE_IC). Le menu latéral, la palette (⌘K) et l'aide les prennent
   d'eux-mêmes. */
(function(){
  if(typeof jdSF!=='function'||typeof JD_SF!=='object')return;
  function masque(n){return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><path d="'+JD_SF[n]+'"/></svg>')+'")'}
  var st=document.createElement('style');st.id='jd-sf-css';
  st.textContent='html.v2 .hud-status .hud-act{--ic:'+masque('search')+'!important}'
    +'html.v2 .hud-status .hud-act::before{background:#FFFFFF!important}'
    +'html.v2 .nav-burger{font-size:0!important}'
    +'html.v2 .nav-burger::before{content:"";width:17px;height:17px;background:#FFFFFF!important;'
    +'-webkit-mask:'+masque('sidebar_left')+' center/17px no-repeat!important;mask:'+masque('sidebar_left')+' center/17px no-repeat!important}';
  (document.head||document.documentElement).appendChild(st);
  if(typeof BARRE_IC==='object'){
    var M={cloche:'bell',moi:'person_crop_circle',sortie:'square_arrow_right',chev:'chevron_down',respect:'hand_thumbsup',bulle:'chat_bubble',plus:'person_crop_circle_badge_plus',drapeau:'flag'};
    for(var k in M)if(JD_SF[M[k]])BARRE_IC[k]=jdSF(M[k]);
  }
  function cloche(){var b=document.getElementById('hud-notif'),s=b&&b.querySelector('svg:not(.jd-sf)');if(s)s.outerHTML=jdSF('bell')}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',cloche);else cloche();
})();
