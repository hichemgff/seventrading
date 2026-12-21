/* ═══ MINOTOR V2 — ce que la feuille ne peut pas faire seule ═══
   Des icones au trait dans la barre laterale, les titres de groupe sans
   leur fleche, et le choix du design dans les reglages. Chaque changement
   garde l'original a cote de lui : revenir a l'ancien design le rend tel quel. */
var JD_V2_ICONES={
  home:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  challenge:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  funded:'<rect x="2.5" y="6" width="19" height="13" rx="2"/><path d="M2.5 10h19"/><path d="M16 15h2.5"/>',
  live:'<circle cx="12" cy="12" r="2.2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4"/><path d="M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
  demo:'<circle cx="12" cy="12" r="9"/><path d="M10 8.4l5.6 3.6-5.6 3.6z"/>',
  risk:'<path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  calendar:'<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  goals:'<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
  parcours:'<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 000-7H8a3.5 3.5 0 010-7h7.5"/>',
  empire:'<path d="M3 18l1.5-10 5 4.5L12 5l2.5 7.5 5-4.5L21 18z"/><path d="M3 21h18"/>',
  stats:'<path d="M3 21h18"/><rect x="5" y="11" width="3" height="7" rx=".6"/><rect x="10.5" y="6" width="3" height="12" rx=".6"/><rect x="16" y="13.5" width="3" height="4.5" rx=".6"/>',
  sim:'<path d="M3 21h18M5 21V10l7-5 7 5v11"/><path d="M9.5 21v-6h5v6"/>',
  comparateur:'<path d="M4 7.5h14.5M15 4l3.5 3.5L15 11"/><path d="M20 16.5H5.5M9 13l-3.5 3.5L9 20"/>',
  equation:'<path d="M5 8h6M8 5v6M13 8h6M5 16h6M13 15h6M13 18h6"/>',
  trading:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 2 2 4-4"/>',
  macro:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  'compta-global':'<path d="M4 19.5V5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19.5A2 2 0 006 21.5h13"/><path d="M9 8h6M9 12h4"/>',
  'compta-mensuel':'<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18"/><path d="M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 17h2M11 17h2"/>',
  payout:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="3.5"/><path d="M12 8.5V7M12 17v-1.5M15.5 12H17M7 12h1.5"/>',
  dico:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
  learning:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
  commu:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17.5 14.5a5 5 0 014 5"/>',
  ecole:'<path d="M12 4.5L2 9l10 4.5L20 10v5.5"/><path d="M6 11v4.5c0 1.8 2.7 3.5 6 3.5s6-1.7 6-3.5V11"/>',
  admin:'<path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z"/><circle cx="12" cy="11" r="2.5"/><path d="M8.5 17a4 4 0 017 0"/>'
};
/* Le style Apple (choix de l'utilisateur, 13 octobre 2026) : les icônes du menu sont celles du jeu façon
   SF Symbols (outils/apple/symboles.js), à la place des tracés au trait ci-dessus. */
var JD_V2_SF={home:'square_grid_2x2',challenge:'scope',funded:'creditcard',live:'dot_radiowaves_left_right',demo:'play_circle',risk:'checkmark_shield',
  calendar:'calendar',goals:'flag',parcours:'map',empire:'building_columns',stats:'chart_bar',sim:'cart',comparateur:'arrow_right_arrow_left',
  equation:'function',trading:'desktopcomputer',macro:'globe','compta-global':'money_dollar_circle','compta-mensuel':'calendar_today',
  payout:'lock_shield',dico:'book',learning:'book',commu:'person_2',ecole:'graduationcap',admin:'shield_lefthalf_fill'};
function jdV2Svg(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
function jdV2Maj(){
  var v2=document.documentElement.classList.contains('v2');
  document.querySelectorAll('.sidebar .nav-item').forEach(function(n){
    var ic=n.querySelector('.nav-item-icon');if(!ic)return;
    if(ic.dataset.v1==null)ic.dataset.v1=ic.innerHTML;
    var cle=['challenge','funded','live','demo'].indexOf(n.dataset.phase)>=0?n.dataset.phase:n.dataset.view;
    ic.innerHTML=v2&&JD_V2_SF[cle]&&typeof jdSF==='function'&&JD_SF[JD_V2_SF[cle]]?jdSF(JD_V2_SF[cle]):v2&&JD_V2_ICONES[cle]?jdV2Svg(JD_V2_ICONES[cle]):ic.dataset.v1;
  });
  document.querySelectorAll('.sidebar .nav-group').forEach(function(g){
    if(g.dataset.v1==null)g.dataset.v1=g.textContent;
    g.textContent=v2?g.dataset.v1.replace(/^[▾▸\s]+/,''):g.dataset.v1;
  });
  document.querySelectorAll('.jd-design-b').forEach(function(b){b.classList.toggle('on',(b.dataset.d==='v2')===v2)});
}
(function(){
  jdV2Maj();
})();

/* ─── La casse : Vercel ecrit en phrase, l'application criait en capitales.
   Un texte tout en majuscules (sans chiffre colle, sans tiret de code de
   compte) repasse en casse de phrase ; les sigles connus restent entiers.
   L'original est garde a cote : l'ancien design le retrouve intact. ─── */
var JD_SIGLES=/^(P&L|PNL|CPI|NFP|FOMC|PPI|GDP|NQ|MNQ|ES|MES|YM|RTY|CL|GC|USD|EUR|KPI|CSV|PDF|OK|ID|2D|3D|4K|HD|US|EOD|DD|TP|SL|RR|ATH|MLL|PA|SIM|IA|AI|TPT|MFF|FTMO|XP|VIP|KO|FAQ|UTC|CET|NY|API|UX|UI)$/;
var JD_CASSE_EXCLU='.hud-title,.hud-subtitle,.login-title,.boot-title,.boot-version,.brand-rule,.onb2-brand,.acc-name,.jd-word,.brand-name,script,style,textarea,code,pre,kbd,canvas,svg,.mapx-scene,#mapx-scene,.m3,[data-casse="non"]';
var jdCasseOrig=new WeakMap();
function jdPhrase(t){
  var lettres=t.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g,'');
  if(lettres.length<3||lettres!==lettres.toUpperCase())return null;
  var mots=t.split(/(\s+|[—–·\/→←|:,()\[\]+])/),premier=true;
  var out=mots.map(function(m){
    if(!/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(m))return m;
    if(/\d/.test(m)||/[A-Z]-|-[A-Z0-9]/.test(m)||JD_SIGLES.test(m.replace(/[.!?%]+$/,''))){premier=false;return m}
    var b=m.toLowerCase();
    if(premier){b=b.replace(/[a-zà-öø-ÿ]/,function(c){return c.toUpperCase()});premier=false}
    return b;
  }).join('');
  return out===t?null:out;
}
function jdCasseNoeud(n){
  if(n.nodeType!==3||!n.nodeValue||!n.nodeValue.trim())return;
  var p=n.parentElement;if(!p||p.closest(JD_CASSE_EXCLU))return;
  var o=jdCasseOrig.has(n)?jdCasseOrig.get(n):n.nodeValue;
  if(jdCasseOrig.has(n)&&n.nodeValue!==jdCasseOrig.get(n)&&n.nodeValue!==jdPhrase(o))o=n.nodeValue;
  var v=jdPhrase(o);
  if(v!=null){jdCasseOrig.set(n,o);if(n.nodeValue!==v)n.nodeValue=v}
  // Un paragraphe ecrit en police machine repasse en police de texte.
  var t=n.nodeValue;
  if(t.length>38&&(t.match(/ /g)||[]).length>=5&&!p.classList.contains('v2-prose')){
    var ff=getComputedStyle(p).fontFamily;
    if(/Share Tech Mono|Geist Mono|monospace/i.test(ff))p.classList.add('v2-prose');
  }
}
function jdCasseArbre(racine){
  if(racine.nodeType===3){jdCasseNoeud(racine);return}
  if(racine.nodeType!==1)return;
  var w=document.createTreeWalker(racine,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode()))jdCasseNoeud(n);
}
var jdCasseObs=null;
function jdCasse(actif){
  if(actif){
    jdCasseArbre(document.body);
    if(!jdCasseObs){
      jdCasseObs=new MutationObserver(function(ms){
        if(!document.documentElement.classList.contains('v2'))return;
        ms.forEach(function(m){
          if(m.type==='characterData')jdCasseNoeud(m.target);
          else m.addedNodes.forEach(jdCasseArbre);
        });
      });
      jdCasseObs.observe(document.body,{childList:true,subtree:true,characterData:true});
    }
  }else{
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
    while((n=w.nextNode())){if(jdCasseOrig.has(n)){var o=jdCasseOrig.get(n);if(n.nodeValue===jdPhrase(o))n.nodeValue=o}}
  }
}

/* ─── Quelques libelles de la barre haute, dits autrement ─── */
var JD_V2_TEXTES=[
  ['.hud-status button[onclick="logout()"]','Déconnexion']
];
function jdV2Textes(v2){
  JD_V2_TEXTES.forEach(function(x){document.querySelectorAll(x[0]).forEach(function(e){
    if(e.dataset.v1==null)e.dataset.v1=e.innerHTML;
    e.innerHTML=v2?x[1]:e.dataset.v1;
  })});
}
(function(){
  var ancien=jdV2Maj;
  jdV2Maj=function(){ancien();var v2=document.documentElement.classList.contains('v2');jdV2Textes(v2);jdCasse(v2)};
  jdV2Maj();
})();

/* ─── Le menu de gauche se replie sur un grand ecran ───
   Le meme bouton ouvre le tiroir sur telephone et replie la barre fixe sur
   ordinateur ; le choix est garde d'une visite a l'autre. Ctrl+B (⌘B) aussi. */
function jdMenuFixe(){return document.documentElement.classList.contains('v2')&&window.innerWidth>=1200}
function jdMenuReplier(off){
  var r=document.documentElement;
  if(off==null)off=!r.classList.contains('v2-side-off');
  r.classList.toggle('v2-side-off',off);
  try{localStorage.setItem('jdSide',off?'off':'on')}catch(e){}
  syncBurger();
  // Les graphiques et la carte se recalent sur la nouvelle largeur.
  setTimeout(function(){window.dispatchEvent(new Event('resize'))},240);
}
(function(){
  var basculer=toggleSidebar;
  toggleSidebar=function(){if(jdMenuFixe())jdMenuReplier();else basculer()};
  var synchro=syncBurger;
  syncBurger=function(){
    synchro();
    var b=document.querySelector('.nav-burger');
    if(b&&jdMenuFixe())b.title=document.documentElement.classList.contains('v2-side-off')?'Afficher le menu (Ctrl+B)':'Masquer le menu (Ctrl+B)';
  };
  document.addEventListener('keydown',function(e){
    if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey||(e.key||'').toLowerCase()!=='b'||!jdMenuFixe())return;
    var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
    e.preventDefault();jdMenuReplier();
  });
  syncBurger();
})();
