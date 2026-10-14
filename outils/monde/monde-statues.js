/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — les statues de la cité antique (outils/monde/). De vrais chefs-d'œuvre grecs : les moulages de la
   collection royale du musée national du Danemark (SMK, Copenhague), scannés en 3D et versés au domaine public
   (https://open.smk.dk), allégés pour le jeu par outils/monde/antique/statues.mjs (3d/ville/statues.glb : chaque statue
   en quelques milliers de triangles, et sa version lointaine). Le jeu les habille de marbre ou de bronze patiné (le
   bronze pour celles qui en étaient à l'origine) et les pose sur leur socle :
   - à Cnossos, autour du Labyrinthe : un dieu ou un héros entre deux avenues (douze socles), tourné vers ceux qui
     arrivent ; deux lions couchés gardent l'entrée du Labyrinthe ;
   - au port : Poséidon, colossal, en bronze, sur un haut socle au bord du quai, qui lance son trident vers le large ;
     à l'allée des champions (les Jeux), le Discobole ;
   - sur la place de chaque île : deux statues de part et d'autre de la mosaïque, devant le temple de la firme ;
   - sous le portique des stoas : les hermès d'Homère et de Socrate (monde-ville.js, mdbStoa).
   Près d'une statue, l'invite dit son nom et son histoire. Tout est en instances (MdInst) : une forme et une matière
   pour toutes les statues d'un même modèle, de près les détails, de loin la silhouette.
   ══════════════════════════════════════════════════════════════════════ */
var MDST=null;
// La matière (marbre ou bronze) et la teinte de chaque statue ; son nom et sa plaque.
var MDST_DEF={
  poseidon:{mat:'bronze',nom:'Poséidon du cap Artémision',txt:'Bronze, vers 460 av. J.-C. Le dieu des mers lance son trident : il veille sur les navires de Cnossos.'},
  apollon:{mat:'marbre',c:0xDDD4C3,nom:'Apollon du Belvédère',txt:'Le dieu de la lumière et des arts, d’après un bronze de Léocharès (vers 330 av. J.-C.).'},
  venus:{mat:'marbre',c:0xE2DACB,nom:'Aphrodite de Milo',txt:'La déesse de l’amour et de la beauté, retrouvée sur l’île de Milo en 1820 (vers 150 av. J.-C.).'},
  kore:{mat:'marbre',c:0xDCD0BC,nom:'Korè',txt:'Une jeune fille vêtue du chiton et du manteau, offerte aux dieux à l’époque archaïque.'},
  discobole:{mat:'bronze',nom:'Le Discobole de Myron',txt:'L’athlète au disque (vers 450 av. J.-C.) : l’instant suspendu avant le lancer. Il veille sur les Jeux.'},
  doryphore:{mat:'bronze',nom:'Le Doryphore de Polyclète',txt:'Le porteur de lance (vers 440 av. J.-C.) : le canon de la beauté grecque, chaque mesure en proportion.'},
  cariatide:{mat:'marbre',c:0xDAD0BE,nom:'Cariatide de l’Érechthéion',txt:'L’une des six jeunes filles qui portent le toit du portique, sur l’Acropole d’Athènes (vers 420 av. J.-C.).'},
  herakles:{mat:'marbre',c:0xDDD3C2,nom:'Héraclès',txt:'Le héros des douze Travaux, la massue sur l’épaule et la peau du lion de Némée au bras.'},
  athena:{mat:'bronze',nom:'Athéna Lemnia',txt:'La déesse de la sagesse et de la stratégie, d’après Phidias (vers 450 av. J.-C.).'},
  lion:{mat:'marbre',c:0xD6CBB6,nom:'Lion couché',txt:'Il garde l’entrée du Labyrinthe. Au centre, le Minotaure veille sur le trésor de tes payouts.'},
  homere:{mat:'marbre',c:0xDCD3C3,nom:'Homère',txt:'Le poète de l’Iliade et de l’Odyssée.'},
  socrate:{mat:'marbre',c:0xDCD3C3,nom:'Socrate',txt:'« Connais-toi toi-même. » Le philosophe d’Athènes (469 – 399 av. J.-C.).'},
  guerrier:{mat:'marbre',c:0xD9CFBD,nom:'Guerrier d’Égine',txt:'Un hoplite au bouclier, du fronton du temple d’Aphaïa (vers 500 av. J.-C.).'}
};
/* Charger les statues (3d/ville/statues.glb) : chaque forme rejoint les formes de la cité (MDV_GEOS, « st-<id> » et
   « st-<id>-loin »), à sa vraie taille, en mètres, le pied à y = 0, tournée vers +z. Sans elles, la cité n'en a pas. */
function mdStatuesCharger(){
  if(mdStatuesCharger.p)return mdStatuesCharger.p;
  mdStatuesCharger.p=mdPersosScripts().then(function(){
    var L=new THREE.GLTFLoader();L.setMeshoptDecoder(window.MeshoptDecoder);
    return new Promise(function(ok,ko){L.load(MDV_URL+'statues.glb',ok,undefined,ko)});
  }).then(function(g){
    var St={};g.scene.updateMatrixWorld(true);
    g.scene.traverse(function(o){
      if(!o.isMesh||!o.name)return;
      var geo=mdstAplatir(o.geometry,o.matrixWorld);geo.computeBoundingBox();geo.computeBoundingSphere();
      MDV_GEOS['st-'+o.name]=geo;
      if(!/-loin$/.test(o.name)){var b=geo.boundingBox;St[o.name]={id:o.name,dims:[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z],inv:(o.userData||{}).inv||''}}
      o.geometry.dispose();
    });
    MDST=St;return St;
  }).catch(function(e){mdStatuesCharger.p=null;console.warn('statues :',e);return null});
  return mdStatuesCharger.p;
}
/* Les sommets sont quantifiés (meshopt) : three.js r128 ne les dénormalise pas — on les remet en flottants, dans le repère
   du monde (la matrice du nœud porte l'échelle de la quantification). */
function mdstAplatir(geo,m){
  var T=THREE, pa=geo.attributes.position, na=geo.attributes.normal, n=pa.count, v=new T.Vector3(), nm=new T.Matrix3().getNormalMatrix(m);
  var k=function(a){if(!a||!a.normalized)return 1;var arr=a.isInterleavedBufferAttribute?a.data.array:a.array;
    return arr instanceof Int16Array?1/32767:arr instanceof Uint16Array?1/65535:arr instanceof Int8Array?1/127:arr instanceof Uint8Array?1/255:1};
  var kp=k(pa), kn=k(na), P=new Float32Array(n*3), N=new Float32Array(n*3);
  for(var i=0;i<n;i++){
    v.set(Math.max(-1,pa.getX(i)*kp),Math.max(-1,pa.getY(i)*kp),Math.max(-1,pa.getZ(i)*kp)).applyMatrix4(m);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;
    if(na){v.set(Math.max(-1,na.getX(i)*kn),Math.max(-1,na.getY(i)*kn),Math.max(-1,na.getZ(i)*kn)).applyMatrix3(nm).normalize();N[i*3]=v.x;N[i*3+1]=v.y;N[i*3+2]=v.z}
  }
  var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));
  if(na)g.setAttribute('normal',new T.BufferAttribute(N,3));
  if(geo.index)g.setIndex(new T.BufferAttribute(geo.index.array.slice(),1));
  if(!na)g.computeVertexNormals();
  return g;
}
/* Une forme de statue est-elle là ? */
function mdstGeo(id){return !!(MDST&&MDST[id]&&MDV_GEOS['st-'+id])}

/* Poser une statue : son socle de marbre (plinthe, dé, corniche), la statue de près (tous ses triangles, son ombre) et de
   loin (sa silhouette, sans ombre). o : k (échelle), socle (hauteur ; 0 = pas de socle), sw / sd (largeur, profondeur du
   socle), c (teinte), mat, dPres (distance du détail). Retourne la hauteur du pied de la statue. */
function mdstPoser(S,id,x,y,z,ry,o){
  o=o||{};var I=S.inst, st=MDST&&MDST[id], D=MDST_DEF[id]||{};if(!st||!I||!mdstGeo(id))return null;
  var T=THREE, m4=new T.Matrix4(), k=o.k||1, mat=o.mat||D.mat||'marbre', c=mdvC(o.c!=null?o.c:D.c!=null?D.c:null);
  var dx=st.dims[0]*k, dz=st.dims[2]*k, H=st.dims[1]*k, sh=o.socle==null?1.15:o.socle;
  var sw=o.sw||Math.max(.9,Math.min(dx,dz*1.6)+.3), sd=o.sd||Math.max(.9,dz+.3);
  var gT=I.groupe(x,z,Math.max(sw,sd)+H*.5,1e9), dP=o.dPres||(62+H*9), gP=I.groupe(x,z,Math.max(sw,sd),dP), gL=I.groupe(x,z,Math.max(sw,sd),dP,{loin:true});
  if(sh>0){
    // (la plinthe qui déborde, le dé, la corniche ; un socle de plus de 2 m a un second gradin)
    // (un marbre de l'Hymette, gris et plus sourd que la statue : au soleil, le socle ne l'éclipse plus)
    var cs=mdvC(0xC8C0B1), cd=mdvC(0xD3CBBC), y1=y;
    if(sh>2){I.poser(gT,mdvT(I,'boite','marbre'),mdvMatM(x,y+.2,z,ry,sw+.9,.4,sd+.9,m4),cs);y1+=.4}
    I.poser(gT,mdvT(I,'boite','marbre'),mdvMatM(x,y1+.1,z,ry,sw+.3,.2,sd+.3,m4),cs);
    I.poser(gT,mdvT(I,'boite','marbre'),mdvMatM(x,(y1+.2+y+sh-.2)/2,z,ry,sw,y+sh-.2-(y1+.2),sd,m4),cd);
    I.poser(gT,mdvT(I,'boite','marbre'),mdvMatM(x,y+sh-.1,z,ry,sw+.22,.2,sd+.22,m4),cs);
  }
  var ys=y+sh;
  I.poser(gP,mdvT(I,'st-'+id,mat),mdvMatM(x,ys,z,ry,k,k,k,m4),c);
  I.poser(gL,mdvTLoin(I,'st-'+id+'-loin',mat),mdvMatM(x,ys,z,ry,k,k,k,m4),c);
  var r=Math.max(sw,sd)/2+.15;
  S.cols.push({x:x,z:z,r:r,h:sh+H,y0:y,statue:true});
  (S.sculptures=S.sculptures||[]).push({id:id,x:x,y:ys,z:z,ry:ry,k:k,h:H,r:r,nom:D.nom||id,txt:D.txt||''});
  return ys;
}

/* ── Les statues de la cité ── */
function mdStatuesPoser(S){
  if(!MDST||!S.inst)return;
  var W=S.W, U=W.hub.urb, sol=function(x,z){return mdSolMarche(W,x,z).y};
  var libre=function(x,z,r){return mdeLibre(S,x,z,r)&&!mdeArbre(S,x,z,r+.9)};
  // ① L'agora de Cnossos : douze dieux et héros entre les avenues, adossés au mur du Labyrinthe et tournés vers ceux qui
  // arrivent (plus loin du mur, vus d'une avenue, ils se cachaient pile derrière les colonnes du bout de la colonnade) ;
  // chacun deux fois, face à face de part et d'autre du Labyrinthe.
  var dieux=['athena','apollon','venus','herakles','kore','doryphore'], rad=U.radiales, N=rad.length, dA=Math.PI*2/N, R=28.7;
  rad.forEach(function(a,i){
    var id=dieux[i%dieux.length], q=null;
    [0,.035,-.035,.07,-.07,.1,-.1].some(function(d){var b=a+dA/2+d, x=Math.cos(b)*R, z=Math.sin(b)*R;if(libre(x,z,1.25)){q={x:x,z:z,b:b};return true}return false});
    if(q)mdstPoser(S,id,q.x,sol(q.x,q.z),q.z,Math.atan2(Math.cos(q.b),Math.sin(q.b)),{socle:1.3});
  });
  // ② L'entrée du Labyrinthe : deux lions couchés sur leurs socles, tournés vers l'avenue.
  if(S.labyrinthe){var e=MD_LAB.entree, ce=Math.cos(e), se=Math.sin(e), tx=-se, tz=ce, Re=S.labyrinthe.R[MD_LAB.n]+4.4;
    [-1,1].forEach(function(sg){var x=ce*Re+tx*sg*2.9, z=se*Re+tz*sg*2.9;if(libre(x,z,.9))mdstPoser(S,'lion',x,sol(x,z),z,Math.atan2(ce,se),{socle:.62,sw:1.05,sd:2.3})})}
  // ③ Le port : Poséidon colossal, en bronze, sur un haut socle au bord du quai, tourné vers le large ; à l'allée des
  // champions, le Discobole (les Jeux).
  var po=U.ports&&U.ports[0];
  if(po){
    var posee=false;
    [.075,.1,.125,-.11,-.14].some(function(d){var a=po.a+d, r=mdRayonCote(W.hub,a)-3.6, x=Math.cos(a)*r, z=Math.sin(a)*r;
      if(!mdTrottoir(W,x,z)||!libre(x,z,1.9))return false;
      mdstPoser(S,'poseidon',x,sol(x,z),z,Math.atan2(Math.cos(a),Math.sin(a)),{k:2.4,socle:2.7,sw:2.6,sd:2.6,dPres:220});posee=true;return true});
    [-.075,-.1,-.13,.15].some(function(d){var a=po.a+d, r=mdRayonCote(W.hub,a)-5.2, x=Math.cos(a)*r, z=Math.sin(a)*r;
      if(!mdTrottoir(W,x,z)||!libre(x,z,1.2))return false;
      mdstPoser(S,'discobole',x,sol(x,z),z,Math.atan2(-Math.cos(a),-Math.sin(a)),{k:1.15,socle:1.25,sw:1.5,sd:1.1});return true});
  }
  // ④ Sur la place de chaque île : deux statues encadrent la mosaïque, devant le temple de la firme (face à Cnossos).
  var paires=[['apollon','athena'],['herakles','venus'],['doryphore','kore'],['cariatide','cariatide'],['athena','herakles'],['venus','apollon'],['kore','doryphore'],['guerrier','guerrier']];
  W.iles.forEach(function(il,i){
    var Ui=il.urb;if(!Ui||Ui.type!=='grille'||!il.tour)return;
    var p=paires[i%paires.length], ry=Math.atan2(Ui.ux,Ui.uz);
    [-1,1].forEach(function(sg,j){
      var q=null;[[11.3,4.6],[11.3,5.4],[10.9,3.9],[11.6,6.2]].some(function(c){var w=mdMonde(Ui,c[0],sg*c[1]);if(libre(w.x,w.z,1)){q=w;return true}return false});
      if(q)mdstPoser(S,p[j],q.x,sol(q.x,q.z),q.z,ry,{socle:1.2,k:p[j]==='guerrier'?1.35:1});
    });
  });
}

/* ── Près d'une statue : l'invite dit son nom et son histoire (seulement si rien d'autre n'est à portée). ── */
function mdstFrame(S){
  var i=document.getElementById('md-invite');
  var cache=function(){S.stProche=null;if(i&&i.classList.contains('statue')){i.classList.remove('statue');mdInvite(S,null)}};
  if(S.mode!=='marche'||(S.vh&&S.vh.moi)||S.barre||S.place||S.guide||S.defi){cache();return}
  if(S.proche||S.vhProche||S.batProche){S.stProche=null;if(i)i.classList.remove('statue');return}
  if(i&&i.classList.contains('info'))return;
  var P=S.p, best=null, dm=3.4;
  (S.sculptures||[]).forEach(function(s){var d=Math.hypot(s.x-P.x,s.z-P.z)-s.r;if(d<dm){dm=d;best=s}});
  if(best===S.stProche)return;
  if(!best){cache();return}
  S.stProche=best;
  mdInvite(S,typeof best.html==='function'?best.html():'<b>'+mdE(best.nom)+'</b><span>'+mdE(best.txt)+'</span>');
  if(i)i.classList.add('statue');
}

MD_CROCHETS.construit.push(function(S){mdStatuesPoser(S)});
MD_CROCHETS.image.push(function(S){if(S.sculptures&&S.sculptures.length)mdstFrame(S)});
