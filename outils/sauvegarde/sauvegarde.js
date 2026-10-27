/* ══════════ La sauvegarde : rien ne se perd (outils/sauvegarde/, 23 octobre 2026) ══════════
   Bug rapporté par l'utilisateur le 23 octobre 2026 : « tout ce que j'ai enregistré depuis 3 jours s'est effacé » (le compte
   de Hichem). Firestore refuse d'écrire un document de plus de 1 Mio, et le document users/{uid} porte tout : les carnets de
   trades (la synchro Tradovate les remplit chaque jour, l'historique importé à la liaison, une copie par compte d'un groupe
   linké) en prennent la plus grande part. La limite atteinte, chaque écriture du document entier était refusée : l'app gardait
   les changements en mémoire seulement (une fenêtre une fois par visite, puis la pastille « Échec »), et recharger la page
   ramenait la version du serveur. Les parades :
   1. Les carnets compressés (sauEmballer / sauDeballer) : au-delà de 450 Ko, chaque carnet d'au moins 20 trades part en une
      seule chaîne (tv.tz = « z1: » + le JSON de ses trades compressé par DEFLATE — fflate —, en base64 ; tv.tn = leur nombre).
      En mémoire rien ne change (tv.trades) : la transformation ne vit qu'au bord. Chaque lecture du document (le chargement,
      la transaction, l'écoute, l'admin) déballe ; chaque écriture emballe (sauPourEcrire). Une chaîne n'est jamais écrite
      sans avoir été relue à l'identique ; un carnet qu'on ne sait pas lire garde sa chaîne et n'est jamais réécrit.
   2. Ce qui part est propre (sauPropre) : une copie JSON — ni « undefined » (Firestore refuserait tout le document), ni
      fonction ; before30 passe tel quel.
   3. La copie de secours (sauGarder, sauGarderVite, sauRestaurer) : une écriture refusée laisse une copie des données et de
      la base des fusions dans IndexedDB (minotor-secours) ; la page qui se cache ou se ferme pendant qu'une écriture attend,
      est en route (sauDebut) ou a échoué en laisse une dans localStorage (jd-secours:…, compressée) — IndexedDB n'a pas le
      temps de finir quand la page se ferme, localStorage écrit tout de suite. Au chargement suivant, chaque copie est
      fusionnée à trois voies avec ce que le serveur a (jdFusion) et repart ; une fenêtre le dit.
   4. Le bandeau (#sau-b) : tant qu'une écriture échoue, il reste en bas de l'écran, dit pourquoi et propose « Réessayer » ; à
      85 % de la limite, il prévient. Et « Récupérer depuis une copie » (Mon profil → Mes données) : un fichier « Télécharger »
      d'avant, dont Minotor n'ajoute que ce qui manque, sans rien retirer ni remplacer. */
var SAU={seuil:450*1024, min:20, limite:1048576, alerte:.85, emb:{}, deb:{}, illisibles:{}, zch:{}, zIll:{}, zMin:8*1024, b30:0, taille:0, fermeKo:'',
  echec:null, garde:false, gardeAt:0, aEffacer:[], file:null, idb:null, tab:Math.random().toString(36).slice(2,10), vol:0, dernierVite:null,
  tailles:(typeof WeakMap==='function')?new WeakMap():null, ferme:false};

/* ── 1. La taille d'un document, comme Firestore la compte (un peu par excès) : une chaîne = ses octets UTF-8 + 1, un
   nombre 8, un booléen ou null 1, chaque clé ses octets + 1 ; 32 octets et le nom pour le document. ── */
function sauOctets(s){
  var n=s.length;
  for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if(c<0x80)continue;n+=(c<0x800||(c>=0xD800&&c<=0xDFFF))?1:2}
  return n;
}
function sauTaille(v){
  if(v===null||v===undefined)return 1;
  var t=typeof v;
  if(t==='string')return sauOctets(v)+1;
  if(t==='number')return 8;
  if(t==='boolean')return 1;
  if(Array.isArray(v)){var a=0;for(var i=0;i<v.length;i++)a+=sauTaille(v[i]);return a}
  if(t==='object'){var o=0;for(var k in v){if(Object.prototype.hasOwnProperty.call(v,k)&&v[k]!==undefined)o+=sauOctets(k)+1+sauTaille(v[k])}return o}
  return 0;
}
// Le document entier tel qu'il serait stocké : before30 compte (il vit dans le même document) même quand on ne l'écrit pas.
function sauTailleDoc(doc){return 64+sauTaille(doc)+(doc&&doc.before30===undefined?SAU.b30:0)}

/* ── 2. Les carnets compressés ── */
function sauDispo(){return typeof fflate!=='undefined'&&!!fflate&&typeof fflate.deflateSync==='function'&&typeof fflate.inflateSync==='function'}
function sauB64(u){var s='',P=0x8000;for(var i=0;i<u.length;i+=P)s+=String.fromCharCode.apply(null,u.subarray(i,i+P));return btoa(s)}
function sauDeB64(b){var s=atob(b),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
// La chaîne JSON des trades d'un carnet compressé.
function sauLireZ(z){
  if(typeof z!=='string'||z.slice(0,3)!=='z1:')throw new Error('carnet : format inconnu');
  return fflate.strFromU8(fflate.inflateSync(sauDeB64(z.slice(3))));
}
// La chaîne d'un carnet, gardée tant que ses trades ne changent pas (une écriture par seconde ne recompresse rien).
function sauZ(cle,trades){
  var s=JSON.stringify(trades), m=SAU.emb[cle];
  if(m&&m.s===s)return m.z;
  var z='z1:'+sauB64(fflate.deflateSync(fflate.strToU8(s),{level:6}));
  if(sauLireZ(z)!==s)throw new Error('carnet : la relecture ne redonne pas les mêmes trades');
  SAU.emb[cle]={s:s,z:z};
  return z;
}
// Chaque carnet d'un document : accounts[compte][phase].tv.
function sauCarnets(doc,fn){
  var A=doc&&doc.accounts;if(!A||typeof A!=='object')return;
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a||typeof a!=='object'||Array.isArray(a))return;
    Object.keys(a).forEach(function(ph){
      var pd=a[ph];if(!pd||typeof pd!=='object'||Array.isArray(pd))return;
      var tv=pd.tv;if(!tv||typeof tv!=='object'||Array.isArray(tv))return;
      fn(tv,k+'|'+ph);
    });
  });
}
/* Emballe une copie (déjà propre) avant l'écriture : rien sous 450 Ko ; au-delà, chaque carnet d'au moins 20 trades. Un
   carnet qui porte encore sa chaîne (on n'a pas su la lire ici) n'est jamais touché. */
function sauEmballer(doc){
  if(!doc||typeof doc!=='object'||!sauDispo())return doc;
  if(doc.accounts&&typeof doc.accounts==='object'&&sauTailleDoc(doc)>=SAU.seuil){
    sauCarnets(doc,function(tv,cle){
      if(typeof tv.tz==='string')return;
      if(!Array.isArray(tv.trades)||tv.trades.length<SAU.min)return;
      try{tv.tz=sauZ(cle,tv.trades);tv.tn=tv.trades.length;delete tv.trades}
      catch(e){console.error('carnet non compressé ('+cle+') :',e)}
    });
  }
  return sauEmballerChamps(doc);
}
/* Les gros champs (bug du 27 octobre 2026 : « Ton espace dépasse la taille maximale d'un document », alors que les carnets
   étaient déjà compressés — le catalogue de Cycles, recopié du comparateur, pèse à lui seul ~300 Ko pour un trader qui a le
   swing, et les équations, la Discipline, les positions grossissent chaque jour). Les carnets compressés, le document dépasse
   encore 450 Ko : ses plus gros champs de premier niveau partent compressés, un à un, du plus gros au plus petit, jusqu'à
   repasser sous le seuil — chacun en une chaîne de doc._z (`_z.catalogue` = « z1: » + son JSON compressé). Jamais : accounts
   (l'admin y retire un compte, les carnets y sont déjà compressés), notifs et pass (écrits seuls, jdSauverChamps), before30,
   ni la comptabilité du document de Hichem (le site Before 30 la lit). En mémoire, rien ne change. */
var SAU_Z_NON={accounts:1,notifs:1,pass:1,before30:1,_v:1,_z:1,__email:1};
function sauB30Doc(doc){
  if(doc&&doc.before30!==undefined)return true;
  if(SAU.b30>0)return true;
  try{var e=String((typeof currentUser!=='undefined'&&currentUser&&currentUser.email)||'').trim().toLowerCase();return typeof B30_DOCS!=='undefined'&&B30_DOCS.indexOf(e)>=0}catch(_){return false}
}
// La chaîne d'un champ, gardée tant que son contenu ne change pas (une écriture par seconde ne recompresse rien).
function sauZChamp(k,v){
  var s=JSON.stringify(v), m=SAU.zch[k];
  if(m&&m.s===s)return m.z;
  var z='z1:'+sauB64(fflate.deflateSync(fflate.strToU8(s),{level:6}));
  if(sauLireZ(z)!==s)throw new Error('champ '+k+' : la relecture ne redonne pas le même contenu');
  SAU.zch[k]={s:s,z:z};
  return z;
}
function sauEmballerChamps(doc){
  if(!doc||typeof doc!=='object'||!sauDispo())return doc;
  var t=sauTailleDoc(doc);
  if(t<SAU.seuil)return doc;
  var Z=(doc._z&&typeof doc._z==='object'&&!Array.isArray(doc._z))?doc._z:{}, b30=sauB30Doc(doc);
  var L=Object.keys(doc).filter(function(k){
    if(SAU_Z_NON[k]||(k==='accounting'&&b30)||typeof Z[k]==='string')return false;
    var v=doc[k];return v!==null&&typeof v==='object';
  }).map(function(k){return [k,sauTaille(doc[k])]}).filter(function(x){return x[1]>=SAU.zMin})
    .sort(function(a,b){return b[1]-a[1]||(a[0]<b[0]?-1:1)});
  for(var i=0;i<L.length&&t>=SAU.seuil;i++){
    var k=L[i][0];
    try{var z=sauZChamp(k,doc[k]);Z[k]=z;delete doc[k];t+=sauOctets(z)+1-L[i][1]}
    catch(e){console.error('champ non compressé ('+k+') :',e)}
  }
  if(Object.keys(Z).length)doc._z=Z;else delete doc._z;
  return doc;
}
/* Un champ compressé et le même champ écrit en clair à côté (une version d'avant, pas rechargée) : le clair passe devant,
   la chaîne apporte ce qui lui manque — objet par objet, une liste reste celle du clair. */
function sauFusionZ(z,c){
  if(!c||typeof c!=='object'||Array.isArray(c)||!z||typeof z!=='object'||Array.isArray(z))return c;
  var o={};
  Object.keys(z).forEach(function(k){o[k]=z[k]});
  Object.keys(c).forEach(function(k){o[k]=(k in z)?sauFusionZ(z[k],c[k]):c[k]});
  return o;
}
function sauDeballerChamps(doc){
  var Z=doc._z;
  if(!Z||typeof Z!=='object'||Array.isArray(Z)){if(Z!==undefined)delete doc._z;return}
  Object.keys(Z).forEach(function(k){
    var z=Z[k];
    if(typeof z!=='string'){delete Z[k];return}
    if(!sauDispo()){SAU.zIll[k]=1;return}
    var s,v;
    try{
      var m=SAU.zch[k];
      s=(m&&m.z===z)?m.s:sauLireZ(z);v=JSON.parse(s);
    }catch(e){console.error('champ illisible ('+k+') :',e);SAU.zIll[k]=1;return}
    if(doc[k]!==undefined&&doc[k]!==null)doc[k]=sauFusionZ(v,doc[k]);
    else{doc[k]=v;SAU.zch[k]={s:s,z:z}}                   // la même chaîne repartira telle quelle
    delete Z[k];delete SAU.zIll[k];
  });
  if(!Object.keys(Z).length)delete doc._z;
}
/* Déballe un document lu (snap.data() : un objet neuf à chaque lecture), en place. Une version d'avant qui a écrit des
   trades à côté de la chaîne : ils s'ajoutent (par identifiant). Une chaîne illisible reste telle quelle. */
function sauDeballer(doc){
  if(!doc||typeof doc!=='object')return doc;
  if(doc.before30!==undefined){try{SAU.b30=sauTaille(doc.before30)+9}catch(_){}}
  sauDeballerChamps(doc);
  sauCarnets(doc,function(tv,cle){
    if(typeof tv.tz!=='string')return;
    if(!sauDispo()){SAU.illisibles[cle]=1;return}
    var L,s;
    try{
      var m=SAU.deb[cle];
      s=(m&&m.z===tv.tz)?m.s:sauLireZ(tv.tz);
      L=JSON.parse(s);
      if(!Array.isArray(L))throw new Error('carnet : pas une liste');
      SAU.deb[cle]={z:tv.tz,s:s};
    }catch(e){console.error('carnet illisible ('+cle+') :',e);SAU.illisibles[cle]=1;return}
    var plus=Array.isArray(tv.trades)?tv.trades:[];
    if(plus.length){
      var vus={};L.forEach(function(t){if(t&&t.id!=null)vus[String(t.id)]=1});
      plus=plus.filter(function(t){return t&&(t.id==null||!vus[String(t.id)])});
      if(plus.length){L=L.concat(plus);if(typeof tvTrier==='function')L=tvTrier(L)}
    }
    if(!plus.length)SAU.emb[cle]={s:s,z:tv.tz};          // la même chaîne repartira telle quelle
    tv.trades=L;delete tv.tz;delete tv.tn;
    delete SAU.illisibles[cle];
  });
  return doc;
}
// Pour l'admin : la taille stockée d'un document lu (avant d'être déballé), et la part de ses carnets.
function sauLireStocke(doc){
  if(!doc||typeof doc!=='object')return doc;
  var t=null;
  try{
    var tv=0;sauCarnets(doc,function(x){if(typeof x.tz==='string'||Array.isArray(x.trades))tv+=sauOctets(JSON.stringify(x))});
    t={tot:sauOctets(JSON.stringify(doc)),tv:tv};
  }catch(_){t=null}
  sauDeballer(doc);
  if(t&&SAU.tailles)SAU.tailles.set(doc,t);
  return doc;
}
function sauTailleDe(doc){return (SAU.tailles&&doc&&SAU.tailles.get(doc))||null}

/* ── 3. Ce qui part : une copie JSON propre (ni undefined, ni fonction), before30 tel quel, puis emballée ── */
function sauPropre(d){
  if(!d||typeof d!=='object')return d;
  var o={},b30;
  Object.keys(d).forEach(function(k){if(k==='before30')b30=d[k];else o[k]=d[k]});
  var c=JSON.parse(JSON.stringify(o));
  if(b30!==undefined)c.before30=b30;
  return c;
}
function sauPourEcrire(d){
  var c=sauEmballer(sauPropre(d));
  try{SAU.taille=sauTailleDoc(c)}catch(_){}
  return c;
}

/* ── 4. La copie de secours (IndexedDB « minotor-secours », une copie par onglet) ── */
function sauIdb(){
  if(SAU.idb)return SAU.idb;
  SAU.idb=new Promise(function(ok,ko){
    try{
      if(typeof indexedDB==='undefined'){ko(new Error('IndexedDB absent'));return}
      var r=indexedDB.open('minotor-secours',1);
      r.onupgradeneeded=function(){var db=r.result;if(!db.objectStoreNames.contains('copies'))db.createObjectStore('copies',{keyPath:'id'})};
      r.onsuccess=function(){ok(r.result)};
      r.onerror=function(){ko(r.error)};
      r.onblocked=function(){ko(new Error('IndexedDB bloqué'))};
    }catch(e){ko(e)}
  });
  SAU.idb.catch(function(){SAU.idb=null});
  return SAU.idb;
}
// Les opérations passent l'une après l'autre : une copie posée puis effacée l'est dans cet ordre.
function sauFile(fn){
  var p=(SAU.file||Promise.resolve()).then(fn,fn);
  SAU.file=p.catch(function(){});
  return p;
}
function sauTx(mode,fn){
  return sauIdb().then(function(db){return new Promise(function(ok,ko){
    var t=db.transaction('copies',mode), st=t.objectStore('copies'), r;
    try{r=fn(st)}catch(e){ko(e);return}
    t.oncomplete=function(){ok(r&&typeof r==='object'&&'result' in r?r.result:r)};
    t.onerror=function(){ko(t.error)};t.onabort=function(){ko(t.error)};
  })});
}
function sauEnVue(){return !(typeof adminVueActive==='function'&&adminVueActive())}
// Une copie de ce que cet onglet n'a pas pu écrire (elle remplace sa précédente et celles qu'il a reprises au chargement).
function sauGarder(raison){
  if(typeof currentUser==='undefined'||!currentUser||!userDataCache||!sauEnVue())return Promise.resolve(false);
  var rec;
  try{
    rec={id:currentUser.uid+'|'+SAU.tab,uid:currentUser.uid,email:String(currentUser.email||''),at:Date.now(),raison:String(raison||''),
      v:JD_SYNC.v,base:JD_SYNC.base?JSON.stringify(JD_SYNC.base):null,data:JSON.stringify(userDataCache)};
  }catch(e){console.warn('copie de secours :',e);return Promise.resolve(false)}
  SAU.garde=true;
  var vieux=SAU.aEffacer.slice();SAU.aEffacer=[];
  return sauFile(function(){return sauTx('readwrite',function(st){vieux.forEach(function(id){if(id!==rec.id)st.delete(id)});return st.put(rec)})})
    .then(function(){sauRetirerLs(vieux.filter(function(id){return id!==rec.id}));SAU.gardeAt=rec.at;sauBandeau();return true},
      function(e){SAU.aEffacer=SAU.aEffacer.concat(vieux);console.warn('copie de secours :',e);sauGarderVite(raison);sauBandeau();return false});
}
/* La copie rapide, quand la page se cache ou se ferme : localStorage écrit tout de suite (une copie posée dans IndexedDB à
   ce moment-là n'a pas le temps de finir : la page rechargée ne la trouvait pas). Les données et la base, compressées
   (fflate), une par onglet ; la même copie n'est pas réécrite (visibilitychange puis pagehide). */
var SAU_LS='jd-secours:';
function sauLsCle(id){return SAU_LS+id}
function sauRetirerLs(ids){(ids||[]).forEach(function(id){try{localStorage.removeItem(sauLsCle(id))}catch(_){}})}
function sauGarderVite(raison){
  if(typeof currentUser==='undefined'||!currentUser||!userDataCache||!sauEnVue())return false;
  try{
    var s=JSON.stringify({v:JD_SYNC.v,base:JD_SYNC.base||null,data:userDataCache});
    if(s===SAU.dernierVite)return true;
    var rec={id:currentUser.uid+'|'+SAU.tab,uid:currentUser.uid,email:String(currentUser.email||''),at:Date.now(),raison:String(raison||''),
      z:sauDispo()?'z1:'+sauB64(fflate.deflateSync(fflate.strToU8(s),{level:4})):s};
    localStorage.setItem(sauLsCle(rec.id),JSON.stringify(rec));
    SAU.dernierVite=s;SAU.garde=true;if(!SAU.gardeAt)SAU.gardeAt=rec.at;
    return true;
  }catch(e){console.warn('copie de secours (rapide) :',e);return false}
}
// Les copies de ce compte dans localStorage.
function sauLsCopies(uid){
  var L=[];
  try{
    for(var i=0;i<localStorage.length;i++){
      var k=localStorage.key(i);if(!k||k.indexOf(SAU_LS+uid+'|')!==0)continue;
      try{var o=JSON.parse(localStorage.getItem(k));if(o&&o.uid===uid&&typeof o.z==='string')L.push(o)}catch(_){}
    }
  }catch(_){}
  return L;
}
// Les données et la base d'une copie (IndexedDB : deux chaînes JSON ; localStorage : une chaîne compressée).
function sauRecLire(r){
  if(typeof r.z==='string'){var o=JSON.parse(r.z.slice(0,3)==='z1:'?sauLireZ(r.z):r.z);return {D:o.data,B:o.base||null}}
  return {D:JSON.parse(r.data),B:r.base?JSON.parse(r.base):null};
}
// Une écriture réussie : la copie de cet onglet (et celles reprises au chargement) ne sert plus.
function sauEffacer(){
  if(!SAU.garde&&!SAU.aEffacer.length)return;
  var ids=SAU.aEffacer.slice();SAU.aEffacer=[];
  if(SAU.garde&&typeof currentUser!=='undefined'&&currentUser)ids.push(currentUser.uid+'|'+SAU.tab);
  SAU.garde=false;SAU.gardeAt=0;SAU.dernierVite=null;
  sauSupprimer(ids);
}
function sauSupprimer(ids){
  if(!ids||!ids.length)return;
  sauRetirerLs(ids);
  sauFile(function(){return sauTx('readwrite',function(st){ids.forEach(function(id){st.delete(id)})})}).catch(function(){});
}
/* Au chargement : les copies de ce compte (de cet appareil) se fusionnent avec ce que le serveur a — à trois voies avec la
   base qu'elles gardent (ce qui a changé ici l'emporte, ce qui a changé ailleurs reste), sinon en n'ajoutant que ce qui
   manque. Rend les données fusionnées, ou null. */
async function sauRestaurer(uid,brut){
  var L=[];
  try{L=await sauFile(function(){return sauTx('readonly',function(st){return st.getAll()})})}catch(e){L=[]}
  L=(L||[]).filter(function(r){return r&&r.uid===uid&&typeof r.data==='string'}).concat(sauLsCopies(uid)).sort(function(a,b){return a.at-b.at});
  if(!L.length)return null;
  var cur=brut, n=0, der=0, ids=[];
  L.forEach(function(r){
    var D,B=null;
    // Une copie illisible (fflate absent, chaîne abîmée) reste là : elle n'est ni reprise ni effacée.
    try{var X=sauRecLire(r);D=X.D;B=X.B;if(!D||typeof D!=='object')throw new Error('copie vide')}catch(e){console.warn('copie de secours illisible :',e);return}
    if(ids.indexOf(r.id)<0)ids.push(r.id);
    sauDeballer(D);if(B)sauDeballer(B);
    if(jdCanon(D)===jdCanon(cur))return;
    var b30=cur.before30, T;
    if(B)T=jdFusion(D,cur,B).T;
    else{T=jdCopie(cur);sauUnion(T,D)}
    if(b30!==undefined)T.before30=b30;else delete T.before30;
    if(jdCanon(T)===jdCanon(cur))return;
    cur=T;n++;der=Math.max(der,r.at||0);
  });
  // Rien à reprendre (le serveur a déjà tout) : les copies s'effacent tout de suite ; sinon, après la première écriture réussie.
  if(!n){sauSupprimer(ids);return null}
  SAU.aEffacer=SAU.aEffacer.concat(ids);
  SAU.restaure={n:n,at:der};
  setTimeout(sauDireRestaure,2600);
  return cur;
}
function sauQuand(ms){
  try{
    var d=new Date(ms), j=d.toLocaleDateString('fr-FR',{timeZone:'Europe/Paris',weekday:'long',day:'numeric',month:'long'}),
      h=d.toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'});
    return 'le '+j+' à '+h;
  }catch(_){return ''}
}
function sauDireRestaure(){
  var R=SAU.restaure;if(!R||typeof jdAlerte!=='function')return;
  SAU.restaure=null;
  jdAlerte({titre:'Tes changements sont revenus',type:'ok',
    texte:'Des changements faits sur cet appareil'+(R.at?' (jusqu’au '+sauQuand(R.at).replace(/^le /,'')+')':'')+' n’étaient pas arrivés jusqu’au serveur. Minotor les avait gardés : ils sont de nouveau là, et partent maintenant.'});
}

/* ── 5. Ce que l'écriture dit : réussie, refusée (le bandeau, la copie) ── */
function sauRaison(e){
  var code=String((e&&e.code)||''), msg=String((e&&e.message)||e||'');
  if(/maximum|exceeds|too (?:large|big)/i.test(msg))return 'gros';
  if(/unavailable|deadline|network|offline|failed to get|timeout/i.test(code+' '+msg))return 'reseau';
  if(/resource-exhausted|quota/i.test(code+' '+msg))return 'quota';
  if(/permission/i.test(code+' '+msg))return 'droits';
  if(/invalid|unsupported|nested arrays/i.test(code+' '+msg))return 'donnee';
  return 'autre';
}
// Une écriture part (saveUserData) : tant qu'elle est en route, la page qui se ferme garde une copie (sauQuitte).
function sauDebut(){SAU.vol=(SAU.vol||0)+1}
function sauFin(){SAU.vol=Math.max(0,(SAU.vol||0)-1)}
function sauReussi(){
  sauFin();
  var avant=!!SAU.echec;SAU.echec=null;
  // Une autre écriture encore en route (plus récente) : la copie reste jusqu'à elle.
  if(!SAU.vol)sauEffacer();
  if(avant||document.getElementById('sau-b'))sauBandeau();
}
function sauEchoue(e){
  sauFin();
  var code=String((e&&e.code)||''), msg=String((e&&e.message)||e||'');
  SAU.echec={code:code,msg:msg.slice(0,400),r:sauRaison(e),at:SAU.echec?SAU.echec.at:Date.now(),n:(SAU.echec?SAU.echec.n:0)+1};
  sauGarder(SAU.echec.r);
  // Hors ligne, l'écriture repart seule (jdEchec) : le bandeau attend la deuxième fois.
  if(SAU.echec.r!=='reseau'||SAU.echec.n>1)sauBandeau();
}
// La page se cache ou se ferme pendant qu'une écriture attend, est en route ou a échoué : une copie, au cas où elle
// n'irait pas au bout (une page fermée emporte l'écriture en route ; l'écriture qui aboutit ensuite efface la copie).
function sauQuitte(){
  if(SAU.echec||SAU.vol>0||(typeof saveEnAttente!=='undefined'&&saveEnAttente)){if(!sauGarderVite('page cachée'))sauGarder('page cachée')}
}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')sauQuitte()});
window.addEventListener('pagehide',sauQuitte);

var SAU_TXT={
  gros:'Ton espace dépasse la taille maximale d’un document (1 Mo).',
  reseau:'Le serveur ne répond pas pour l’instant : ils partiront dès que la connexion revient.',
  quota:'Le serveur est saturé pour l’instant : Minotor réessaie toutes les minutes.',
  droits:'Le serveur a refusé l’écriture (droits).',
  donnee:'Le serveur a refusé une donnée de ton espace.',
  autre:'Le serveur a refusé l’écriture.'
};
/* La croix (demande de l'utilisateur, 27 octobre 2026 : « j'ai compris ce message, il faut que je puisse l'enlever ») : le
   bandeau se range pour cet épisode — un échec masqué ne revient qu'avec une autre raison, ou un nouvel échec après une
   écriture réussie ; « presque plein », pour la visite. Les écritures continuent de repartir, la copie de secours reste. */
function sauCleEchec(E){return E?String(E.at)+'|'+E.r:''}
function sauMasquer(){
  if(SAU.echec)SAU.fermeKo=sauCleEchec(SAU.echec);else SAU.ferme=true;
  sauBandeau();
}
function sauBandeau(){
  var b=document.getElementById('sau-b'), E=SAU.echec, P=!E&&SAU.taille>SAU.limite*SAU.alerte&&!SAU.ferme;
  if(E&&SAU.fermeKo&&SAU.fermeKo===sauCleEchec(E))E=null;
  if(!E&&!P){if(b)b.hidden=true;return}
  if(!b){
    b=document.createElement('div');b.id='sau-b';b.className='sau-b';b.setAttribute('role','status');b.setAttribute('aria-live','polite');
    b.setAttribute('data-casse','non');b.setAttribute('data-lx','non');document.body.appendChild(b);
  }
  var ic='<span class="sau-i" aria-hidden="true">!</span>', h;
  if(E){
    var garde=SAU.gardeAt?'Ils sont gardés sur cet appareil depuis '+sauHeure(SAU.gardeAt)+' : garde cette page ouverte ou reviens plus tard, rien ne se perd.'
      :'Garde cette page ouverte : Minotor les garde en mémoire.';
    h=ic+'<div class="sau-t"><b>Tes changements ne sont pas encore enregistrés</b><span data-tip="'+esc(E.msg||E.code)+'">'+esc(SAU_TXT[E.r]||SAU_TXT.autre)+' '+esc(garde)+'</span></div>'
      +'<button type="button" class="sau-btn" onclick="sauReessayer()">Réessayer</button>'
      +'<button type="button" class="sau-x" aria-label="Masquer ce message" onclick="sauMasquer()">×</button>';
    b.className='sau-b ko';
  }else{
    h=ic+'<div class="sau-t"><b>Ton espace est presque plein</b><span>'+esc(Math.round(SAU.taille/1024))+' Ko sur 1 024 Ko : les carnets de trades en prennent la plus grande part. Préviens-nous, on t’aide à faire de la place.</span></div>'
      +'<button type="button" class="sau-x" aria-label="Masquer ce message" onclick="sauMasquer()">×</button>';
    b.className='sau-b att';
  }
  if(b.innerHTML!==h)b.innerHTML=h;
  b.hidden=false;
}
function sauHeure(ms){try{return new Date(ms).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'})}catch(_){return ''}}
function sauReessayer(){
  var b=document.querySelector('#sau-b .sau-btn');if(b){b.disabled=true;b.textContent='Envoi…'}
  try{JD_SYNC.essais=0;JD_SYNC.alerte=''}catch(_){}
  if(userDataCache&&typeof saveUserData==='function'){saveUserData(userDataCache);if(typeof saveVider==='function')saveVider()}
  setTimeout(function(){var x=document.querySelector('#sau-b .sau-btn');if(x){x.disabled=false;x.textContent='Réessayer'}},2500);
}

/* ── 6. Récupérer depuis une copie : n'ajoute que ce qui manque (jamais rien de retiré ni de remplacé) ── */
// La clé des éléments d'une liste : 'id' (lignes, trades, règles…), 'date' (les séances), sinon rien (la liste reste telle quelle).
function sauCleListe(L){
  if(!L.length||!L.every(function(x){return x&&typeof x==='object'&&!Array.isArray(x)}))return null;
  if(L.every(function(x){return x.id!=null&&x.id!==''}))return 'id';
  if(L.every(function(x){return typeof x.date==='string'}))return 'date';
  return null;
}
function sauCleDe(x,cle){return cle==='date'?String(x.date)+(x.sw?'|sw':''):String(x.id)}
function sauVide(v){return v===undefined||v===null||v===''}
function sauCompter(st,ch,n){
  var c=ch.join('.');
  if(/^accounts\.[^.]+$/.test(c))st.comptes+=n;
  else if(/^accounts\.[^.]+\.[^.]+\.days$/.test(c))st.seances+=n;
  else if(/\.tv\.trades$/.test(c))st.trades+=n;
  else if(/^accounting\.(expenses|payouts)$/.test(c))st.lignes+=n;
  else if(/^rituals\.[^.]+$/.test(c))st.equations+=n;
  else if(/^risk\.days\.[^.]+$/.test(c))st.bilans+=n;
  else st.autres+=n;
  st.n+=n;
}
function sauUnion(c,p,st,ch){
  st=st||{n:0,comptes:0,seances:0,trades:0,lignes:0,equations:0,bilans:0,autres:0};ch=ch||[];
  if(Array.isArray(c)&&Array.isArray(p)){
    if(!p.length)return st;
    if(!c.length){p.forEach(function(x){c.push(jdCopie(x))});sauCompter(st,ch,p.length);return st}
    var cle=sauCleListe(c);if(!cle||sauCleListe(p)!==cle)return st;
    var idx={};c.forEach(function(x){var k=sauCleDe(x,cle);if(!(k in idx))idx[k]=x});
    var n=0;
    p.forEach(function(x){
      var k=sauCleDe(x,cle);
      if(k in idx){if(typeof idx[k]==='object'&&typeof x==='object')sauUnion(idx[k],x,st,ch.concat([k]));return}
      var cp=jdCopie(x);idx[k]=cp;n++;
      if(cle==='date'){var at=c.findIndex(function(y){return y&&typeof y.date==='string'&&y.date>x.date});if(at<0)c.push(cp);else c.splice(at,0,cp)}
      else c.push(cp);
    });
    if(n){
      sauCompter(st,ch,n);
      if(ch[ch.length-1]==='trades'&&typeof tvTrier==='function'){var s=tvTrier(c);c.length=0;s.forEach(function(x){c.push(x)})}
    }
    return st;
  }
  if(c&&p&&typeof c==='object'&&typeof p==='object'&&!Array.isArray(c)&&!Array.isArray(p)){
    Object.keys(p).forEach(function(k){
      if(!ch.length&&(k==='before30'||k==='_v'||k==='__email'))return;
      var v=p[k];if(sauVide(v))return;
      if(!(k in c)||sauVide(c[k])){c[k]=jdCopie(v);sauCompter(st,ch.concat([k]),1);return}
      if(typeof c[k]==='object'&&typeof v==='object')sauUnion(c[k],v,st,ch.concat([k]));
    });
  }
  return st;
}
function sauProfilHTML(){
  return '<div class="pf-pref sau-pf"><div><b>Récupérer depuis une copie</b><span>Un fichier téléchargé ici avant : Minotor n’y prend que ce qui manque à ton espace (séances, trades, comptabilité…), sans rien retirer ni remplacer.</span></div>'
    +'<label class="settings-btn sau-imp">'+(typeof pfIco==='function'?pfIco('dl'):'')+'Choisir le fichier<input type="file" accept="application/json,.json" onchange="sauImporter(this)"></label></div>';
}
function sauResume(st){
  var L=[];
  if(st.comptes)L.push(st.comptes+' compte'+(st.comptes>1?'s':''));
  if(st.seances)L.push(st.seances+' séance'+(st.seances>1?'s':''));
  if(st.trades)L.push(st.trades+' trade'+(st.trades>1?'s':''));
  if(st.lignes)L.push(st.lignes+' ligne'+(st.lignes>1?'s':'')+' de comptabilité');
  if(st.equations)L.push(st.equations+' équation'+(st.equations>1?'s':'')+' du risque');
  if(st.bilans)L.push(st.bilans+' bilan'+(st.bilans>1?'s':'')+' de Discipline');
  if(st.autres)L.push(st.autres+' autre'+(st.autres>1?'s':'')+' élément'+(st.autres>1?'s':''));
  return L;
}
async function sauImporter(inp){
  var f=inp&&inp.files&&inp.files[0];if(inp)inp.value='';
  if(!f)return;
  var P;
  try{P=JSON.parse(await f.text())}catch(e){jdAlerte({titre:'Ce fichier ne se lit pas',type:'err',texte:'Choisis le fichier JSON téléchargé dans Mon profil → Mes données (« minotor-mes-donnees-… »).'});return}
  if(!P||typeof P!=='object'||Array.isArray(P)||!(P.accounts||P.accounting)){jdAlerte({titre:'Ce n’est pas une copie de Minotor',type:'err',texte:'Choisis le fichier téléchargé dans Mon profil → Mes données (« minotor-mes-donnees-… »).'});return}
  sauDeballer(P);
  var d=getUserData();if(!d)return;
  var moi=String((typeof currentUser!=='undefined'&&currentUser&&currentUser.email)||'').toLowerCase(), sien=String(P.__email||'').toLowerCase();
  if(sien&&moi&&sien!==moi){
    var go=await jdConfirmer({titre:'Cette copie vient d’un autre compte',texte:'Elle a été téléchargée sur le compte '+sien+'. L’ajouter quand même à ton espace ?',ok:'L’ajouter',annuler:'Annuler'});
    if(!go)return;
  }
  var T=jdCopie(d), st=sauUnion(T,P);
  if(!st.n){jdAlerte({titre:'Rien ne manque',type:'ok',texte:'Tout ce que contient cette copie est déjà dans ton espace.'});return}
  var ok=await jdConfirmer({titre:'Ajouter ce qui manque ?',texte:'La copie apporte '+sauResume(st).join(', ')+'. Rien de ce qui est déjà là n’est retiré ni remplacé.',ok:'Ajouter',annuler:'Annuler'});
  if(!ok)return;
  sauUnion(d,P);
  try{if(typeof ensureAccountingShape==='function')ensureAccountingShape(d)}catch(_){}
  saveUserData(d);if(typeof saveVider==='function')saveVider();
  try{if(typeof jdSyncVue==='function')jdSyncVue()}catch(_){}
  jdAlerte({titre:'C’est fait',type:'ok',texte:sauResume(st).join(', ')+' ajouté'+(st.n>1?'s':'')+' à ton espace.'});
}
