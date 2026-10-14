/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — embellir sa cité (outils/monde/). Choix de l'utilisateur : « les payouts deviennent de l'or du jeu
   pour décorer la ville ; les réussites ouvrent de nouveaux quartiers ». L'or (monde-missions.js : 1 pour 25 $ de payouts
   reçus, plus celui des Travaux) s'échange contre des embellissements de l'Antiquité : massifs, buissons, jarres fleuries,
   amphores, rocailles, platanes, cyprès, bancs de marbre, braseros, hermès, l'étendard de la firme, un autel, une fontaine,
   une colonne votive, le sceau Minotor, ta statue de bronze.
   On les pose soi-même (« Placer » : l'objet suit, vert là où il peut aller, R pour tourner, Entrée pour poser) et on les
   range quand on veut (l'or revient). Des quartiers s'ouvrent avec les réussites : les rues de tes îles d'emblée, leur
   nature dès un challenge validé, Cnossos dès le premier payout. Les plus beaux objets aussi (validé, financé,
   payout, niveau). Rien ne se pose sur la chaussée, dans l'eau, sur une pente, ni sur un autre objet.
   Données : users/{uid}.monde.deco = [{t, x, z, r}] (80 au plus). Chaque embellissement est posé en instances avec le
   reste de la ville (ses arbres rejoignent la forêt).
   ══════════════════════════════════════════════════════════════════════ */
var MDD_RESERVE=40, MDD_MAX=80;
var MDD_QUARTIERS=[
  {id:'rues',nom:'Les rues de tes îles',quoi:'Les trottoirs et les places des îles où tu as un compte.',ok:function(){return true}},
  {id:'nature',nom:'La nature de tes îles',quoi:'Leurs prairies et leurs collines.',si:'Ton premier challenge validé',ok:function(F){return F.val>=1}},
  {id:'cite',nom:'Cnossos',quoi:'Son agora, ses trottoirs et son quai.',si:'Ton premier payout',ok:function(F){return F.nbPay>=1}}
];
// pieces : [nom, x, y, z, ry, sx, sy, sz] autour du point posé ; r : rayon d'encombrement ; ok : ce qui l'ouvre.
// pieces : [nom, x, y, z, ry, sx, sy, sz, teinte] autour du point posé (« #forme.matière » : une pièce faite en code) ;
// r : rayon d'encombrement ; ok : ce qui l'ouvre.
var MDD_TERRE=0xB0603A, MDD_MARBRE=0xEAE3D4;
var MDD_CAT={
  massif:{nom:'Massif de fleurs',prix:15,ico:'fleur',r:.9,h:.5,pieces:[['Flower_3_Group',0,0,0,0,1,1,1],['Flower_4_Group',.62,0,.28,1.2,1,1,1],['Flower_3_Group',-.5,0,-.42,2.4,.9,.9,.9]]},
  buisson:{nom:'Buisson',prix:10,ico:'fleur',r:.8,h:1,pieces:[['Bush_Common',0,0,0,0,1.1,1.1,1.1]]},
  jardiniere:{nom:'Jarre fleurie',prix:25,ico:'amphore',r:.7,h:1.4,pieces:[['#sph.enduit',0,.5,0,0,.86,.95,.86,MDD_TERRE],['#cyl.enduit',0,1,0,0,.42,.22,.42,MDD_TERRE],['#anneau.enduit',0,1.1,0,0,.5,.5,.5,MDD_TERRE],['Bush_Common_Flowers',0,1.02,0,0,.5,.5,.5]]},
  amphores:{nom:'Amphores',prix:12,ico:'amphore',r:.8,h:1.2,pieces:[['#sph.enduit',0,.42,0,0,.5,.82,.5,MDD_TERRE],['#cone.enduit',0,.9,0,0,.2,.3,.2,MDD_TERRE],['#sph.enduit',.55,.36,.2,0,.44,.72,.44,0xA85A34],['#cone.enduit',.55,.78,.2,0,.17,.26,.17,0xA85A34],['#sph.enduit',-.3,.3,.45,0,.4,.6,.4,0xC07040]]},
  rocaille:{nom:'Rocaille',prix:15,ico:'rocher',r:1,h:.8,pieces:[['Rock_Medium_1',0,-.12,0,0,.62,.45,.62],['Rock_Medium_2',.82,-.08,.3,1,.42,.32,.42],['Flower_4_Group',-.6,0,.5,.4,.8,.8,.8]]},
  platane:{nom:'Platane',prix:35,ico:'arbre',r:.6,h:8,arbre:'CommonTree_3',pieces:[['#c_noir',0,.005,0,0,1.2,.012,1.2]]},
  cypres:{nom:'Cyprès',prix:30,ico:'cypres',r:.6,h:6.5,arbre:'Cypres',pieces:[['#c_noir',0,.005,0,0,.9,.012,.9]]},
  banc:{nom:'Banc de marbre',prix:20,ico:'banc',r:1.1,h:1,banc:true},
  lampadaire:{nom:'Brasero',prix:40,ico:'lampe',r:.5,h:2.6,brasero:true,pieces:[['#boite.marbre',0,.21,0,0,.46,.42,.46,MDD_MARBRE],['#cyl8.bronze',0,1.1,0,0,.11,1.5,.11],['#vasque.bronze',0,1.95,0,0,.72,.36,.72],['#sph.braise',0,2,0,0,.52,.12,.52],['#cone.feu',0,2.42,0,0,.46,.8,.46]]},
  herme:{nom:'Hermès de pierre',prix:45,ico:'herme',r:.5,h:2,buste:true,pieces:[['#boite.marbre',0,.15,0,0,.62,.3,.62,MDD_MARBRE],['#boite.marbre',0,.95,0,0,.36,1.3,.32,MDD_MARBRE],['#boite.marbre',0,1.66,0,0,.5,.14,.4,MDD_MARBRE],['#sph.marbre',0,1.92,0,0,.3,.36,.32,MDD_MARBRE]]},
  drapeau:{nom:'Étendard de la firme',prix:60,ico:'drapeau',r:.5,h:6.5,drapeau:true,si:'Ton premier compte financé',ok:function(F){return F.fin>=1},pieces:[['#boite.marbre',0,.15,0,0,.6,.3,.6,MDD_MARBRE],['#cyl8.bronze',0,3.3,0,0,.08,6.4,.08],['#boite.bronze',.84,6.42,0,0,1.75,.05,.05]]},
  autel:{nom:'Autel des offrandes',prix:90,ico:'autel',r:1.1,h:1.6,si:'Ton premier challenge validé',ok:function(F){return F.val>=1},
    pieces:[['#boite.marbre',0,.12,0,0,1.9,.24,1.2,MDD_MARBRE],['#boite.marbre',0,.62,0,0,1.6,.8,.9,MDD_MARBRE],['#boite.marbre',0,1.08,0,0,1.75,.14,1.02,MDD_MARBRE],['#cyl.marbre',-.78,1.2,0,0,.16,.16,.9,MDD_MARBRE],['#cyl.marbre',.78,1.2,0,0,.16,.16,.9,MDD_MARBRE],['#sph.braise',0,1.2,0,0,.7,.12,.5],['#cone.feuSacre',0,1.55,0,0,.5,.7,.5]]},
  fontaine:{nom:'Fontaine',prix:150,ico:'fontaine',r:3.5,h:2.5,fontaine:true,si:'Ton premier challenge validé',ok:function(F){return F.val>=1}},
  obelisque:{nom:'Colonne votive',prix:180,ico:'colonne',r:1.2,h:7,si:'Ton premier challenge validé',ok:function(F){return F.val>=1},
    pieces:[['#boite.marbre',0,.3,0,0,1.7,.6,1.7,MDD_MARBRE],['#boite.marbre',0,.75,0,0,1.3,.3,1.3,MDD_MARBRE],['#col.colonne',0,3.6,0,0,.82,5.4,.82,MDD_MARBRE],['#echine.marbre',0,6.42,0,0,1.02,.26,1.02,MDD_MARBRE],['#boite.marbre',0,6.62,0,0,1.06,.16,1.06,MDD_MARBRE],['#vasque.or',0,7.05,0,0,.62,.6,.62]]},
  sceau:{nom:'Le sceau Minotor',prix:250,ico:'sceau',r:1.5,h:4,sceau:true,si:'Ton premier payout',ok:function(F){return F.nbPay>=1},
    pieces:[['#cyl_pierre',0,.35,0,0,1.35,.7,1.35],['#cyl_pierre',0,.8,0,0,1.1,.2,1.1],['#c_noir',0,2.25,0,0,.22,2.7,.5]]},
  statue:{nom:'Ta statue de bronze',prix:600,ico:'statue',r:1.3,h:3.4,statue:true,si:'Le niveau 8',ok:function(F,N){return N.n>=8},
    pieces:[['#cyl_pierre',0,.45,0,0,1.15,.9,1.15],['#cyl_pierre',0,.95,0,0,.95,.12,.95]]}
};
/* Le nom d'une pièce en instances : « #forme.matière » se crée à la demande (mdvT) ; les autres sont des pièces du kit. */
function mddPiece(I,nom){var m=/^#(\w+)\.(\w+)$/.exec(nom);return m?mdvT(I,m[1],m[2]):nom}
Object.assign(MD_ICO,{
  fleur:'<circle cx="12" cy="9" r="2.4"/><path d="M12 6.6c0-2.4 3-2.4 3 0M12 6.6c0-2.4-3-2.4-3 0M14.4 9c2.4 0 2.4 3 0 3M9.6 9c-2.4 0-2.4 3 0 3M12 11.4V21M12 17c-2.5 0-4-1.5-4.5-3.5M12 18c2.5 0 4-1.5 4.5-3.5"/>',
  rocher:'<path d="M3 19l3.5-7 4 2 3-6 7.5 11z"/>',
  amphore:'<path d="M10 3h4M10.5 3v2.5C7 7 6 10 6.5 13.5 7 17.5 9.5 20 12 21c2.5-1 5-3.5 5.5-7.5.5-3.5-.5-6.5-4-8V3"/><path d="M7.5 7.5c-2 .5-2 3.5 0 4M16.5 7.5c2 .5 2 3.5 0 4"/>',
  cypres:'<path d="M12 21v-3M12 3c-3 4-3.5 9-2.5 12.5.5 1.8 1.5 2.5 2.5 2.5s2-.7 2.5-2.5C15.5 12 15 7 12 3z"/>',
  herme:'<circle cx="12" cy="5" r="2.2"/><path d="M10 8h4v10h-4zM8 21h8M9 18h6"/>',
  autel:'<path d="M4 11h16v3H4zM6 14v5h12v-5M3 21h18M12 11V8M10 5c0 1.5 2 1.5 2 3 0-1.5 2-1.5 2-3"/>',
  colonne:'<path d="M7 21h10M8 19h8M9 19V7M15 19V7M12 19V7M7.5 5h9M8 7h8M10 3h4l1 2H9z"/>',arbre:'<path d="M12 21v-6M7 15h10l-5-11z"/>',banc:'<path d="M4 11h16M5 15h14M6 15v4M18 15v4M5 7h14v4H5z"/>',
  lampe:'<path d="M12 21V8M9 21h6M8 8h8l-1.5-4h-5z"/>',fontaine:'<path d="M4 15h16v4H4zM12 15V7M8 7c0-2 2-3 4-3s4 1 4 3M7 11c1.5 0 2-1.5 5-1.5S15.5 11 17 11"/>',
  obelisque:'<path d="M9 21l1.5-15L12 3l1.5 3L15 21zM6 21h12"/>',sceau:'<circle cx="12" cy="11" r="6.5"/><path d="M8 21h8M9 6.5c1 1.5 5 1.5 6 0M9.5 11h5"/>',statue:'<circle cx="12" cy="5" r="2"/><path d="M12 7v7M9 9l3 1 3-1M10 21l2-7 2 7M7 21h10"/>'
});

/* Où peut-on poser ? → {ok, q (quartier), msg}. */
function mddZone(S,x,z){
  var W=S.W, F=S.F, h=mdHaut(W,x,z);
  if(h<.65)return {ok:false,msg:'Pas dans l’eau'};
  if(mdSurPont(W,x,z))return {ok:false,msg:'Pas sur un pont'};
  var il=mdIleDe(W,x,z);if(!il)return {ok:false,msg:'Ici, rien ne t’appartient'};
  var tr=mdTrottoir(W,x,z);
  if(il.hub){
    if(!(F.nbPay>=1))return {ok:false,msg:'Cnossos s’ouvre avec ton premier payout'};
    if(!tr)return {ok:false,msg:'Sur un trottoir, une place ou la promenade'};
    if(Math.hypot(x,z)<27)return {ok:false,msg:'Trop près du Labyrinthe'};
    return {ok:true,q:'cite'};
  }
  if(!(il.nbComptes>0))return {ok:false,msg:'Cette île n’est pas encore à toi : ouvre un compte chez '+il.nom};
  if(tr)return {ok:true,q:'rues'};
  if(mdDistVille(il.urb,x,z)<1.5)return {ok:false,msg:'Pas sur la chaussée'};
  if(!(F.val>=1))return {ok:false,msg:'La nature de tes îles s’ouvre avec ton premier challenge validé'};
  if(h<1.5)return {ok:false,msg:'Pas sur la plage'};
  var pente=Math.abs(mdHaut(W,x+1.2,z)-mdHaut(W,x-1.2,z))+Math.abs(mdHaut(W,x,z+1.2)-mdHaut(W,x,z-1.2));
  if(pente>.9)return {ok:false,msg:'Trop en pente'};
  return {ok:true,q:'nature'};
}
function mddOuvert(S,it){return !it.ok||it.ok(S.F,S.niv)}

/* ── Poser un embellissement (au chargement, ou tout juste placé) ── */
function mddPoser(S,d){
  var it=MDD_CAT[d.t];if(!it)return null;
  var T=THREE, I=S.inst, W=S.W, y=mdSolMarche(W,d.x,d.z).y, c=Math.cos(d.r||0), s=Math.sin(d.r||0), m4=new T.Matrix4(), n0=S.cols.length;
  var g=I.groupe(d.x,d.z,(it.r||1)+3,it.h>5?130:90);
  // (l'hermès porte le buste d'Homère ou de Socrate — un vrai moulage, monde-statues.js — à la place de sa tête ronde)
  var bu=it.buste&&typeof mdstGeo==='function'?((Math.round(d.x*7+d.z*3)&1)?'homere':'socrate'):null;if(bu&&!mdstGeo(bu))bu=null;
  (it.pieces||[]).forEach(function(q){if(bu&&q[0]==='#sph.marbre')return;var x=d.x+q[1]*c+q[3]*s, z=d.z-q[1]*s+q[3]*c;I.poser(g,mddPiece(I,q[0]),mdvMatM(x,y+q[2],z,(d.r||0)+(q[4]||0),q[5],q[6],q[7],m4),q[8]!=null?mdvC(q[8]):null)});
  if(bu)I.poser(g,mdvT(I,'st-'+bu,'marbre'),mdvMatM(d.x,y+1.73,d.z,d.r||0,1.05,1.05,1.05,m4),mdvC(MDD_MARBRE));
  // (un brasero ou un autel éclaire la nuit)
  if(it.brasero)(S.lumieres=S.lumieres||[]).push({x:d.x,y:y+2.7,z:d.z,feu:true,sol:y,halo:.62});
  if(it.banc)mdBanc(S,I,g,d.x,y,d.z,d.r||0);
  if(it.fontaine)mdFontaine(S,I,g,d.x,y,d.z);
  else S.cols.push({x:d.x,z:d.z,r:it.r*.8,h:it.h||2,deco:true});
  var o={d:d,it:it,g:g,y:y,cols:S.cols.slice(n0)};
  if(it.arbre){o.arbre={t:it.arbre,x:d.x,y:y-.05,z:d.z,s:1.32,r:d.r||0,deco:true};(S.arbres=S.arbres||[]).push(o.arbre)}
  (S.decos=S.decos||[]).push(o);
  return o;
}
/* Les instances ont été créées à leur taille : celles qui débordent sont refaites (et le voisinage recalculé). */
function mddRelancer(S){
  var I=S.inst;
  for(var k in I.types){var ty=I.types[k];if(ty.meshes&&ty.arr&&ty.arr.length<ty.total*16){ty.meshes.forEach(function(q){I.racine.remove(q.mesh);if(q.mesh.dispose)q.mesh.dispose()});ty.meshes=null;ty.sale=true}}
  var c=S.cam.position;I.maj({x:c.x,y:c.y,z:c.z},0,true);if(S.foret)S.foret.maj(c,0,true);
  mdGrille(S);mddSpeciaux(S);
}
/* Retirer : ses pièces, ses obstacles, son arbre. */
function mddRetirerObjet(S,o){
  var I=S.inst, g=o.g;
  Object.keys(g.parts).forEach(function(n){var p=g.parts[n], ty=p.ty, i=ty.membres.indexOf(p);if(i>=0)ty.membres.splice(i,1);ty.total-=p.m.length/16;ty.sale=true});
  g.parts={};var gi=I.groupes.indexOf(g);if(gi>=0)I.groupes.splice(gi,1);
  o.cols.forEach(function(cl){var i=S.cols.indexOf(cl);if(i>=0)S.cols.splice(i,1)});
  if(o.arbre){var ai=S.arbres.indexOf(o.arbre);if(ai>=0)S.arbres.splice(ai,1)}
  if(o.statue){mdPersoJeter(o.statue)}
  var di=S.decos.indexOf(o);if(di>=0)S.decos.splice(di,1);
}

/* ── Ce qui n'est pas une pièce du kit : les drapeaux (l'atlas des bannières), le sceau, les statues ── */
var MDD_SCEAU=null;
function mddSpeciaux(S){
  var T=THREE, L=S.decos||[];
  // Les drapeaux : la bannière de la firme de l'île (ta firme principale à Cnossos), deux faces, en haut du mât.
  if(S.mddDrap){S.scene.remove(S.mddDrap);S.mddDrap.geometry.dispose();S.mddDrap=null}
  var dr=[], E=S.enseignes, fid=mddFirmeDe(S);
  L.forEach(function(o){if(!o.it.drapeau)return;var il=mdIleDe(S.W,o.d.x,o.d.z), k=E&&E.cases?E.cases[(il&&!il.hub?il.id:fid)]:null;if(k==null)return;
    var r=o.d.r||0, ux=Math.cos(r), uz=-Math.sin(r), y=o.y+5.7;
    dr.push({x:o.d.x+ux*.84,y:y,z:o.d.z+uz*.84,ry:r,w:1.6,h:1,k:k},{x:o.d.x+ux*.84,y:y,z:o.d.z+uz*.84,ry:r+Math.PI,w:1.6,h:1,k:k})});
  if(dr.length&&E&&E.matBan)S.mddDrap=mdePanneaux(S,E.matBan,dr,'mdd-drapeaux');
  // Le sceau Minotor : le taureau d'or, sur ses deux faces, posé sur sa stèle.
  if(S.mddSceau){S.scene.remove(S.mddSceau);S.mddSceau.geometry.dispose();S.mddSceau=null}
  var sc=L.filter(function(o){return o.it.sceau});
  if(sc.length){
    if(!MDD_SCEAU){var im=document.querySelector('#jd-seal image'), url=im&&(im.getAttribute('href')||im.getAttribute('xlink:href'));
      MDD_SCEAU=new T.MeshStandardMaterial({color:0xffffff,metalness:.75,roughness:.32,transparent:false,alphaTest:.45,side:T.FrontSide,envMap:S.env,envMapIntensity:1.1});
      if(url)new T.TextureLoader().load(url,function(t){t.encoding=T.sRGBEncoding;MDD_SCEAU.map=t;MDD_SCEAU.needsUpdate=true})}
    var gs=new T.PlaneGeometry(2.5,2.5), ims=new T.InstancedMesh(gs,MDD_SCEAU,sc.length*2), m4=new T.Matrix4(), q=new T.Quaternion(), v=new T.Vector3(), un=new T.Vector3(1,1,1), Y=new T.Vector3(0,1,0);
    sc.forEach(function(o,i){var r=o.d.r||0, fx=Math.sin(r), fz=Math.cos(r);
      [[1,r],[-1,r+Math.PI]].forEach(function(f,j){m4.compose(v.set(o.d.x+fx*.27*f[0],o.y+2.35,o.d.z+fz*.27*f[0]),q.setFromAxisAngle(Y,f[1]),un);ims.setMatrixAt(i*2+j,m4)})});
    ims.castShadow=true;ims.name='mdd-sceaux';S.scene.add(ims);S.mddSceau=ims;
  }
  // Ta statue : ton personnage, en bronze, le pouce levé.
  L.forEach(function(o){if(o.it.statue&&!o.statue)o.statue=mdStatue(S,S.skin,S.app,o.d.x,o.y+1.01,o.d.z,o.d.r||0)});
}
function mddFirmeDe(S){var B=(S.batis||[]).filter(function(b){return b.ile&&!b.ile.hub}), n={};B.forEach(function(b){n[b.ile.id]=(n[b.ile.id]||0)+1});var best=null;Object.keys(n).forEach(function(k){if(!best||n[k]>n[best])best=k});return best||(S.W.iles[0]&&S.W.iles[0].id)}
/* Une statue de bronze d'un personnage (ta statue, celles des champions du mois : monde-defis.js). */
var MDD_BRONZE=null;
function mdStatue(S,skin,app,x,y,z,ry,ech){
  var T=THREE, P=mdPerso(skin,app);P.position.set(x,y,z);P.rotation.y=ry;P.scale.setScalar(ech||1.22);S.scene.add(P);P.statue=true;
  var essais=0, figer=function(){
    if(MD!==S||P.jete)return;
    if(!P.reel){if(++essais<40)setTimeout(figer,300);return}
    if(!MDD_BRONZE){MDD_BRONZE={peau:new T.MeshStandardMaterial({color:0x8A6A44,metalness:.88,roughness:.34,envMap:S.env,envMapIntensity:1.15,skinning:true}),
      dur:new T.MeshStandardMaterial({color:0x8A6A44,metalness:.88,roughness:.34,envMap:S.env,envMapIntensity:1.15})}}
    P.reel.pieces.forEach(function(m){m.material=MDD_BRONZE.peau;m.castShadow=true});
    P.traverse(function(o){if(o.isMesh&&!o.isSkinnedMesh)o.material=MDD_BRONZE.dur});
    if(P.aura)P.aura.visible=false;
    for(var i=0;i<6;i++)mdAnimer(P,.05,0,false,'bravo',i*.05);
    var A=P.reel.anim;if(A&&A.cur&&A.etat==='bravo'){A.cur.time=A.cur.getClip().duration*.45;A.mixer.update(0)}
  };
  figer();
  return P;
}

/* ── Le mode « placer » ── */
function mddChoisir(t){
  var S=MD;if(!S)return;var it=MDD_CAT[t];if(!it)return;
  if(!mddOuvert(S,it))return;
  if(mdOr(S).solde<it.prix){mdmToast(S,'info','Pas assez d’or',it.nom+' coûte '+it.prix+' or','');return}
  if((((getUserData()||{}).monde||{}).deco||[]).length>=MDD_MAX){mdmToast(S,'info','Ta cité est pleine',MDD_MAX+' embellissements au plus : range-en un d’abord','');return}
  mdPanFermer();
  if(S.mode!=='marche')mdMode('marche');
  if(S.vh&&S.vh.moi)mdvhSortir(S,true);if(S.barre)mdBarreQuitter(S,true);
  mddAnnuler(true);
  S.place={t:t,it:it,r:S.p.ry+Math.PI,ok:false,fantome:mddFantome(S,it)};
  mddInvite(S);
}
function mddFantome(S,it){
  var T=THREE, g=new T.Group(), I=S.inst, mat=new T.MeshBasicMaterial({color:0x4BE08A,transparent:true,opacity:.42,depthWrite:false});
  var ajoute=function(nom,x,y,z,ry,sx,sy,sz){var ty=I.type(mddPiece(I,nom));if(!ty)return;ty.prims.forEach(function(pr){var m=new T.Mesh(pr.geo,mat);m.matrixAutoUpdate=false;m.matrix.copy(mdvMatM(x,y,z,ry,sx,sy,sz)).multiply(pr.m);g.add(m)})};
  (it.pieces||[]).forEach(function(q){ajoute(q[0],q[1],q[2],q[3],q[4]||0,q[5],q[6],q[7])});
  if(it.banc){ajoute('#c_bois',0,.46,0,0,1.9,.07,.48);ajoute('#c_bois',0,.78,-.24,0,1.9,.36,.05)}
  if(it.fontaine){ajoute('#cyl_pierre',0,.35,0,0,3.3,.7,3.3);ajoute('#cyl_pierre',0,1.1,0,0,.45,1.5,.45);ajoute('#cyl_pierre',0,1.9,0,0,1.25,.25,1.25)}
  if(it.arbre){ajoute('#cyl_bois',0,1.6,0,0,.25,3.2,.25);ajoute('#cone_toit',0,5.2,0,0,2.6,4.4,2.6)}
  if(it.statue){ajoute('#cyl_bois',0,2.2,0,0,.32,2.2,.32)}
  if(it.sceau){ajoute('#cyl_pierre',0,2.35,0,0,1.2,.08,1.2)}
  if(it.drapeau){ajoute('#c_metal',.84,5.7,0,0,1.6,1,.04)}
  // (l'emprise au sol : un disque)
  var disque=new T.Mesh(new T.RingGeometry(Math.max(.2,it.r-.08),it.r,40),mat);disque.rotation.x=-Math.PI/2;disque.position.y=.06;g.add(disque);
  g.mat=mat;g.renderOrder=5;S.scene.add(g);return g;
}
function mddInvite(S){
  var P=S.place;if(!P)return;
  mdInvite(S,'<b>Placer : '+mdE(P.it.nom)+'</b><span id="mdd-msg">'+(P.msg||'Avance pour choisir l’endroit')+'</span>'
    +'<button type="button" class="md-btn" onclick="mddTourner()">'+mdIco('fleche')+'Tourner <kbd>R</kbd></button>'
    +'<button type="button" class="md-btn mdd-ok" onclick="mddValider()">Poser · '+P.it.prix+' or <kbd>↵</kbd></button>'
    +'<button type="button" class="md-btn" onclick="mddAnnuler()">Annuler</button>');
}
function mddTourner(){var S=MD;if(!S||!S.place)return;S.place.r+=Math.PI/8}
function mddAnnuler(muet){var S=MD;if(!S||!S.place)return;var g=S.place.fantome;if(g){S.scene.remove(g);g.traverse(function(o){if(o.geometry&&o.geometry.type==='RingGeometry')o.geometry.dispose()});g.mat.dispose()}S.place=null;if(!muet)mdInvite(S,null)}
function mddFrame(S){
  var P=S.place;if(!P)return;
  var p=S.p, dist=P.it.r+1.6, x=p.x+Math.sin(p.ry)*dist, z=p.z+Math.cos(p.ry)*dist, y=mdSolMarche(S.W,x,z).y;
  var Z=mddZone(S,x,z), libre=Z.ok&&mdeLibre(S,x,z,P.it.r*.85), ok=Z.ok&&libre;
  P.x=x;P.z=z;P.ok=ok;
  var msg=!Z.ok?Z.msg:!libre?'Trop près d’un autre objet':(MDD_QUARTIERS.find(function(q){return q.id===Z.q})||{}).nom;
  if(msg!==P.msg){P.msg=msg;var m=document.getElementById('mdd-msg');if(m)m.textContent=msg}
  var g=P.fantome;g.position.set(x,y,z);g.rotation.y=P.r;g.mat.color.setHex(ok?0x4BE08A:0xF2555A);
  var b=document.querySelector('#md-invite .mdd-ok');if(b)b.disabled=!ok;
}
function mddValider(){
  var S=MD;if(!S||!S.place)return;var P=S.place, it=P.it;
  if(!P.ok){mdmToast(S,'info','Pas ici',P.msg||'Choisis un autre endroit','');return}
  if(mdOr(S).solde<it.prix){mdmToast(S,'info','Pas assez d’or',it.nom+' coûte '+it.prix+' or','');mddAnnuler();return}
  var d={t:P.t,x:Math.round(P.x*100)/100,z:Math.round(P.z*100)/100,r:Math.round((((P.r%(Math.PI*2))+Math.PI*2)%(Math.PI*2))*1000)/1000};
  var data=getUserData()||{}, deco=((data.monde||{}).deco||[]).slice();deco.push(d);
  mdMondeSauver({deco:deco});
  mddAnnuler(true);mdInvite(S,null);
  mddPoser(S,d);mddRelancer(S);
  mdmToast(S,'ok','Posé : '+it.nom,'Ta cité s’embellit','−'+it.prix+' or');
  if(typeof mdmMoiMaj==='function')mdmMoiMaj(S);
}
function mddRanger(i){
  var S=MD;if(!S)return;var o=(S.decos||[])[i];if(!o)return;
  var data=getUserData()||{}, deco=((data.monde||{}).deco||[]).filter(function(x){return !(x.t===o.d.t&&Math.abs(x.x-o.d.x)<.01&&Math.abs(x.z-o.d.z)<.01)});
  mdMondeSauver({deco:deco});
  mddRetirerObjet(S,o);mddRelancer(S);
  mdmToast(S,'ok','Rangé : '+o.it.nom,'L’or te revient','+'+o.it.prix+' or');
  if(typeof mdmMoiMaj==='function')mdmMoiMaj(S);
  mdEmpireOuvrir('embellir');
}
function mddAller(i){var S=MD;if(!S)return;var o=(S.decos||[])[i];if(!o)return;var a=(o.d.r||0), d=o.it.r+3;mdMode('marche');mdTeleporter(S,o.d.x+Math.sin(a)*d,o.d.z+Math.cos(a)*d,a+Math.PI);mdPanFermer()}

/* ── L'onglet « Embellir » ── */
function mddPanneauHTML(S){
  var O=mdOr(S), F=S.F;
  var cartes=Object.keys(MDD_CAT).map(function(k){var it=MDD_CAT[k], ouvert=mddOuvert(S,it), assez=O.solde>=it.prix;
    return '<button type="button" class="md-dc'+(ouvert?'':' bloque')+(ouvert&&!assez?' cher':'')+'"'+(ouvert&&assez?' onclick="mddChoisir(\''+k+'\')"':' disabled')+'>'
      +'<span class="md-dc-i">'+mdIco(it.ico)+'</span><b>'+mdE(it.nom)+'</b><em>'+(ouvert?it.prix+' or':mdE(it.si||''))+'</em>'+(ouvert?'':'<span class="md-dc-c">'+mdIco('cadenas')+'</span>')+'</button>'}).join('');
  var quart=MDD_QUARTIERS.map(function(q){var ok=q.ok(F);return '<div class="md-dq'+(ok?' ok':'')+'"><i>'+mdIco(ok?'ok':'cadenas')+'</i><span><b>'+mdE(q.nom)+'</b><em>'+mdE(q.quoi)+(ok?'':' S’ouvre avec : '+q.si.toLowerCase()+'.')+'</em></span></div>'}).join('');
  var L=(S.decos||[]).map(function(o,i){var il=mdIleDe(S.W,o.d.x,o.d.z);return '<div class="md-eb"><span class="md-dc-i petit">'+mdIco(o.it.ico)+'</span><span class="md-eb-n"><b>'+mdE(o.it.nom)+'</b><em>'+mdE(il?(il.hub?'Cnossos':il.nom):'')+'</em></span>'
    +'<button type="button" class="md-rond" onclick="mddAller('+i+')" data-tip="Y aller" aria-label="Y aller">'+mdIco('pin')+'</button>'
    +'<button type="button" class="md-btn md-eb-r" onclick="mddRanger('+i+')">Ranger</button></div>'}).join('');
  return '<div class="md-em-or">'+mdIco('piece')+'<div><b>'+O.solde+' or</b><em>'+O.payouts+' de tes payouts (1 or pour 25 $) · '+O.missions+' des missions'+(O.depense?' · '+O.depense+' dans ta cité':'')+'</em></div></div>'
    +'<p class="md-em-p">Choisis un objet, avance jusqu’à l’endroit voulu (il devient vert), tourne-le avec R et pose-le avec Entrée. Tu peux le ranger quand tu veux : l’or te revient.</p>'
    +'<section class="md-em-s"><header><b>Les quartiers</b><em>Tes réussites ouvrent de nouveaux endroits</em></header>'+quart+'</section>'
    +'<section class="md-em-s"><header><b>La boutique</b><em>'+(S.decos||[]).length+' / '+MDD_MAX+' posés</em></header><div class="md-dcs">'+cartes+'</div></section>'
    +(L?'<section class="md-em-s"><header><b>Ta cité</b><em>Ce que tu as posé</em></header>'+L+'</section>':'');
}

/* ── Les crochets ── */
MD_CROCHETS.construit.push(function(S){
  ((((getUserData()||{}).monde||{}).deco)||[]).slice(0,MDD_MAX).forEach(function(d){if(d&&MDD_CAT[d.t]&&isFinite(d.x)&&isFinite(d.z))mddPoser(S,d)});
});
MD_CROCHETS.pret.push(function(S){if((S.decos||[]).length)mddSpeciaux(S)});
MD_CROCHETS.image.push(function(S){if(S.place)mddFrame(S)});
MD_CROCHETS.touche.push(function(S,k){if(!S.place)return false;if(k==='r'){mddTourner();return true}if(k==='enter'){mddValider();return true}if(k==='e'||k==='c')return true;return false});
MD_CROCHETS.echap.push(function(S){if(S.place){mddAnnuler();return true}});
// (les matières partagées partent avec le monde : refaites au prochain, sur son reflet du ciel)
MD_CROCHETS.fermer.push(function(){MDD_BRONZE=null;MDD_SCEAU=null});
