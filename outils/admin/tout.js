/* ═══ MINOTOR — LES DEUX ADMINS ONT ACCÈS À TOUT (outils/admin/tout.js, préfixe adt) ═══
   Demande de l'utilisateur, 8 novembre 2026 : « Fais en sorte que hichemgff@gmail.com & eynissbouzned@gmail.com aient accès à
   tout, comme ça on peut tout tester ; on est les admins, donc débloque-nous tout ce qu'il y a à débloquer. »
   Pour ces deux comptes seulement (l'adresse de currentUser en minuscules, sans espaces ; une adresse Gmail lue sans ses points
   ni sa « +étiquette » : eyniss.bouzned@gmail.com et eynissbouzned@gmail.com sont la même boîte) — tout autre membre ne voit
   aucune différence. ADMIN_EMAILS et les règles Firestore ne changent pas (les outils d'admin restent sur l'adresse exacte).
   Ce module ouvre :
   - l'Empire, fermé pour tous (« Bientôt disponible », EMP_DISPO de outils/empire/bientot.js reste à false) : empDispo() était
     vrai pour eux — le menu, ⌘K, G puis E, l'adresse #empire, la bascule Scalping · Swing, le monde en 3D (m3Ouvrir, mdOuvrir).
     MASQUÉ POUR EUX AUSSI depuis le 9 novembre 2026 (demande de l'utilisateur : « empire masque-le même pour les admins ») :
     ADT_EMPIRE = false ; le repasser à true le leur rouvre, rien n'est effacé ;
   - dans le monde en 3D, ce qui s'ouvre avec le parcours (les personnages MD_SKINS, les montures et les chars MDVH_CAT, les
     décors MDD_CAT et les quartiers MDD_QUARTIERS) : leur prédicat ok(F) est vrai pour eux ;
   - la synchro Tradovate (tvxAutorise de outils/tradovate/sync.js lit adtAdmin) ;
   - le Minotor Pass entier, sans rien écrire dans leur sauvegarde : outils/communaute/pass-admin-tout.js (préfixe pat).
   Restent comme avant, exprès : l'import Notion (NOTION_IMPORT_EMAILS : Hichem importe ses propres données), le passage
   automatique du compte de Hichem en profil privé, la migration de ses comptes Take Profit Trader (migrTptLive) et l'écriture
   champ par champ de son document à cause de Before 30 (B30_DOCS) — des réglages de ses données, pas des fonctions à tester.
   Pour tout refermer : retirer ce fichier (et pass-admin-tout.*) des tuples d'outils/comparateur/injecte.py, ou vider ADT_COMPTES. */
var ADT_COMPTES=['hichemgff@gmail.com','eynissbouzned@gmail.com'];
// L'Empire ouvert pour les deux admins ? (9 novembre 2026 : masqué pour eux aussi — « Bientôt disponible » comme pour tous.)
var ADT_EMPIRE=false;
var ADT_EXACTES=['hichemgff@gmail.com','eyniss.bouzned@gmail.com','eynissbouzned@gmail.com'];
// Une adresse lue comme Google la lit : minuscules, sans espaces ; Gmail ignore les points et la « +étiquette » de la partie locale.
function adtCanon(e){
  e=String(e||'').replace(/\s+/g,'').toLowerCase();
  var m=/^([^@+]+)(?:\+[^@]*)?@(?:gmail|googlemail)\.com$/.exec(e);
  return m?m[1].replace(/\./g,'')+'@gmail.com':e;
}
// Le membre connecté : le « let currentUser » d'index.html (un nom global, pas une propriété de window).
function adtEmail(){try{return (typeof currentUser!=='undefined'&&currentUser&&currentUser.email)||''}catch(_){return ''}}
var ADT={e:null,ok:false};
/* L'un des deux admins ? (sans argument : le membre connecté.) Tout est dans un seul script : la fonction existe dès le début, ses
   variables seulement quand ce fichier a tourné — d'ici là, personne. */
function adtAdmin(email){
  var L=typeof ADT_COMPTES!=='undefined'&&Array.isArray(ADT_COMPTES)?ADT_COMPTES:[];
  var brut=String(email===undefined?adtEmail():(email||'')).replace(/\s+/g,'').toLowerCase();
  if(!brut)return false;
  // Les adresses telles qu'écrites (et en majuscules ou avec des espaces) : toujours.
  if(ADT_EXACTES.indexOf(brut)>=0)return true;
  // Une autre écriture de la même boîte Gmail (des points, une « +étiquette ») : seulement si c'est le membre connecté et que
  // Google a vérifié son adresse (une connexion Google, ou l'e-mail confirmé) — sinon n'importe qui pourrait créer un compte
  // e-mail / mot de passe à « hichem.gff@gmail.com » et recevoir ces déblocages (8 novembre 2026, à la fusion).
  if(L.indexOf(adtCanon(brut))<0)return false;
  var u=null;try{u=typeof currentUser!=='undefined'&&currentUser||null}catch(_){}
  return !!(u&&u.emailVerified===true&&String(u.email||'').replace(/\s+/g,'').toLowerCase()===brut);
}
/* Après la connexion (appliquerAccesAdmin, appelé par enterApp) et à chaque changement de membre : la porte de l'Empire suit
   (la capsule « Bientôt » du menu, l'aide, la palette, la vue ouverte). */
function adtMaj(){
  try{if(typeof ebtMaj==='function')ebtMaj()}catch(e){console.error('admin, empire :',e)}
}
(function(){
  // L'Empire : ouvert pour les deux admins quand ADT_EMPIRE le permet, quel que soit l'interrupteur (et window.JD_EMPIRE des tests).
  if(typeof empDispo==='function'){var bE=empDispo;empDispo=function(){return (ADT_EMPIRE&&adtAdmin())||bE.apply(this,arguments)}}
  if(typeof appliquerAccesAdmin==='function'){var bA=appliquerAccesAdmin;appliquerAccesAdmin=function(){var r=bA.apply(this,arguments);adtMaj();return r}}
  // Le monde en 3D : ce que le parcours débloque (personnages, montures et chars, décors, quartiers). Le prédicat est enveloppé
  // une seule fois ; ce qui se porte ou s'achète avec l'or du monde se garde comme d'habitude, rien d'autre n'est écrit.
  var ouvre=function(o){if(!o||typeof o.ok!=='function'||o.ok._adt)return;var b=o.ok;o.ok=function(){return adtAdmin()||b.apply(this,arguments)};o.ok._adt=1};
  try{if(typeof MD_SKINS!=='undefined'&&Array.isArray(MD_SKINS))MD_SKINS.forEach(ouvre)}catch(_){}
  try{if(typeof MDVH_CAT!=='undefined'&&MDVH_CAT)Object.keys(MDVH_CAT).forEach(function(k){ouvre(MDVH_CAT[k])})}catch(_){}
  try{if(typeof MDD_CAT!=='undefined'&&MDD_CAT)Object.keys(MDD_CAT).forEach(function(k){ouvre(MDD_CAT[k])})}catch(_){}
  try{if(typeof MDD_QUARTIERS!=='undefined'&&Array.isArray(MDD_QUARTIERS))MDD_QUARTIERS.forEach(ouvre)}catch(_){}
})();
