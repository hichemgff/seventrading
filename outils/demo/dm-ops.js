
/* ═══ Les comptes démo — dm-ops ═══
   Ce qui sert à s'entraîner : l'équation du risque, la Discipline, le Mode Trading, les positions swing, la synchro Tradovate, la palette.
   Un compte démo y est un compte comme un autre — on le vise dans l'équation, on coche ses règles, on le suit en séance, on y
   pose une position, on le relie à Tradovate —, mais il se reconnaît partout (la pastille grise « Démo », jdDemoPil) et ne se
   mêle jamais à un groupe réel : dans chaque liste rangée par phase, les comptes démo forment leur propre groupe « Démo », après
   les comptes réels ; un groupe linké qui mêlerait les deux (une donnée d'autrefois) se scinde ; le groupe d'une prop firm du
   Mode Trading n'en reçoit jamais. Les modules appellent ces aides derrière un typeof (préfixe dmop). */

// Un compte démo ? (a : le compte)
function dmopDemo(a){return typeof estDemo==='function'&&estDemo(a)}
function dmopD(d){return d||(typeof getUserData==='function'?getUserData():null)||{}}
// La pastille « Démo » d'un compte démo ; rien pour un compte réel.
function dmopPil(a,cls){return dmopDemo(a)&&typeof jdDemoPil==='function'?jdDemoPil(cls):''}
function dmopPilK(k,cls,d){return dmopPil((dmopD(d).accounts||{})[k],cls)}
/* Une liste (de clés de comptes, ou d'objets dont cle(x) donne la clé) : les comptes réels d'abord, puis les comptes démo,
   chacun dans son ordre. Sans compte démo, la liste revient dans son ordre. */
function dmopReelsDabord(L,cle,d){
  var A=dmopD(d).accounts||{},f=cle||function(x){return x},re=[],de=[];
  (L||[]).forEach(function(x){(dmopDemo(A[f(x)])?de:re).push(x)});
  return re.concat(de);
}
/* Les groupes linkés parmi des comptes (dans(n) dit si un compte compte), chacun dans son monde : un groupe qui mêlerait des
   comptes réels et des comptes démo se scinde (sa part démo garde le nom, son identifiant prend « -demo »).
   → [{id, nom, l (le groupe d'origine), m (ses comptes retenus, dans l'ordre du groupe), demo}] */
function dmopLiens(dans,d){
  d=dmopD(d);var A=d.accounts||{},L=[],out=[];
  try{L=typeof lkListe==='function'?lkListe(d):(Array.isArray(d.liens)?d.liens:[])}catch(_){L=[]}
  L.forEach(function(l){
    if(!l)return;
    var m=(l.comptes||[]).filter(function(n,i,t){return !!A[n]&&t.indexOf(n)===i&&(!dans||dans(n))});
    var re=m.filter(function(n){return !dmopDemo(A[n])}),de=m.filter(function(n){return dmopDemo(A[n])}),nom=String(l.nom||'').trim();
    if(re.length)out.push({id:String(l.id),nom:nom,l:l,m:re,demo:false});
    if(de.length)out.push({id:String(l.id)+(re.length?'-demo':''),nom:nom,l:l,m:de,demo:true});
  });
  return out;
}
/* Le monde d'une liste de comptes : 'demo' quand ce sont tous des comptes démo, sinon le réel (un compte démo ne se mêle jamais
   au réel, le réel passe avant) ; sans compte, celui du membre (démo pour qui n'a que des comptes démo). */
function dmopMonde(cles,d){
  d=dmopD(d);var A=d.accounts||{},L=(cles||[]).filter(function(k){return !!A[k]});
  if(L.length)return L.every(function(k){return dmopDemo(A[k])})?'demo':'reel';
  return typeof jdMondeDefaut==='function'?jdMondeDefaut(d):'reel';
}
