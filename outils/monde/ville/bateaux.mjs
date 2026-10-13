// Le monde Minotor — les bateaux (3d/ville/bateaux.glb) : trois vrais modèles de Sketchfab sous licence CC BY 4.0
// (auteurs et liens dans 3d/ville/LICENCE.txt), remis à l'échelle réelle, la proue vers +z, la ligne de flottaison
// à y = 0, centrés ; un maillage par bateau (« Superyacht », « Yacht », « Voilier »), une primitive par matière ;
// textures en WebP, géométrie quantifiée et compressée (meshopt, lisible par three.js r128).
//   node bateaux.mjs <Yacht de Sergei.glb> <Yate de vicente betoret ferrero.glb> <Sailboat de Sergei.glb> <sortie.glb>
// Les fichiers d'origine : le miroir Objaverse de Sketchfab (huggingface.co/datasets/allenai/objaverse, glbs/…).
import {NodeIO,getBounds} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {dedup,prune,join,weld,quantize,textureCompress,transformPrimitive,mergeDocuments,unpartition} from '@gltf-transform/functions';
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
const [,,SY,YA,VO,SOR='../../../3d/ville/bateaux.glb']=process.argv;
await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
// longueur hors tout (m) ; tirant = hauteur de la flottaison au-dessus du point le plus bas (m) ; tx = taille des textures.
const MODELES=[
  {nom:'Superyacht',f:SY,longueur:40.3,tirant:2.9,tx:{base:1024,normal:1024,orm:512}},
  {nom:'Yacht',f:YA,longueur:24,tirant:2.45,tx:{base:512,normal:512,orm:512}},
  {nom:'Voilier',f:VO,longueur:16.9,tirant:2.6,tx:{base:1024,normal:512,orm:512},deuxFaces:true}
];
const mul=(a,b)=>{const o=new Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const ID=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
async function preparer(M){
  const doc=await io.read(M.f), R=doc.getRoot(), sc=R.listScenes()[0];
  const maillage=doc.createMesh(M.nom), noeud=doc.createNode(M.nom).setMesh(maillage);
  // Chaque primitive passe dans le repère du monde (un maillage animé par un seul os : l'os × sa matrice de liaison).
  for(const n of R.listNodes()){
    const me=n.getMesh();if(!me||n===noeud)continue;
    let W=n.getWorldMatrix(), sk=n.getSkin();
    if(sk){const j=sk.listJoints(), ibm=sk.getInverseBindMatrices();
      if(j.length===1&&ibm){const a=ibm.getElement(0,[]);W=mul(j[0].getWorldMatrix(),a)}}
    for(const p of me.listPrimitives()){
      if(/water|eau/i.test(me.getName()+' '+(p.getMaterial()?p.getMaterial().getName():'')))continue;
      p.setAttribute('JOINTS_0',null);p.setAttribute('WEIGHTS_0',null);
      transformPrimitive(p,W);maillage.addPrimitive(p);me.removePrimitive(p);
    }
    me.dispose();
  }
  for(const s of R.listSkins())s.dispose();for(const a of R.listAnimations())a.dispose();
  for(const n of R.listNodes())if(n!==noeud)n.dispose();
  sc.addChild(noeud);
  // L'échelle, l'axe du bateau (sa longueur le long de z), le centre, la flottaison.
  let b=getBounds(sc), dx=b.max[0]-b.min[0], dz=b.max[2]-b.min[2];
  const rot=dx>dz, L0=Math.max(dx,dz), s=M.longueur/L0;
  let T=[s,0,0,0, 0,s,0,0, 0,0,s,0, 0,0,0,1];
  if(rot)T=mul([0,0,-1,0, 0,1,0,0, 1,0,0,0, 0,0,0,1],T);
  for(const p of maillage.listPrimitives())transformPrimitive(p,T);
  b=getBounds(sc);
  const cx=(b.min[0]+b.max[0])/2, cz=(b.min[2]+b.max[2])/2, y0=b.min[1]+M.tirant;
  for(const p of maillage.listPrimitives())transformPrimitive(p,[1,0,0,0, 0,1,0,0, 0,0,1,0, -cx,-y0,-cz,1]);
  // La proue : l'extrémité la plus fine au-dessus de l'eau (le tableau arrière est large).
  b=getBounds(sc);const Lz=b.max[2]-b.min[2];let av=0,ar=0;
  for(const p of maillage.listPrimitives()){const P=p.getAttribute('POSITION');for(let i=0;i<P.getCount();i++){const v=P.getElement(i,[]);if(v[1]<.4||v[1]>3.5)continue;
    if(v[2]>b.max[2]-Lz*.1)av=Math.max(av,Math.abs(v[0]));if(v[2]<b.min[2]+Lz*.1)ar=Math.max(ar,Math.abs(v[0]))}}
  if(av>ar)for(const p of maillage.listPrimitives())transformPrimitive(p,[-1,0,0,0, 0,1,0,0, 0,0,-1,0, 0,0,0,1]);
  b=getBounds(sc);
  // Le haut du mât (le pavillon y flotte) et les dimensions, pour le jeu (userData du nœud).
  let top=[0,-1e9,0];for(const p of maillage.listPrimitives()){const P=p.getAttribute('POSITION');for(let i=0;i<P.getCount();i++){const v=P.getElement(i,[]);if(v[1]>top[1])top=v.slice()}}
  noeud.setExtras({pavillon:top.map(v=>+v.toFixed(3)),longueur:+(b.max[2]-b.min[2]).toFixed(2),largeur:+(b.max[0]-b.min[0]).toFixed(2),hauteur:+b.max[1].toFixed(2)});
  // Les noms des matières et des textures portent le bateau (pour les régler et les compresser à part).
  for(const m of R.listMaterials()){m.setName(M.nom+'/'+m.getName());if(M.deuxFaces)m.setDoubleSided(true)}
  for(const t of R.listTextures()){
    const slots=R.listMaterials().flatMap(m=>[['base',m.getBaseColorTexture()],['normal',m.getNormalTexture()],['orm',m.getMetallicRoughnessTexture()],['orm',m.getOcclusionTexture()]]).filter(x=>x[1]===t).map(x=>x[0]);
    t.setName(M.nom+'-'+(slots[0]||'base'));t.setURI('');
  }
  console.log(M.nom,'échelle',+s.toFixed(4),rot?'(tourné)':'','proue',av>ar?'retournée':'à +z','taille',[0,1,2].map(i=>+(b.max[i]-b.min[i]).toFixed(2)).join(' × '),'sous l\'eau',+(-b.min[1]).toFixed(2),'m');
  return doc;
}
// Le voilier au port : les mêmes coque, mât et bôme, voiles affalées (les grands panneaux plats au-dessus du roof).
function affaler(doc,nom){
  const R=doc.getRoot(), src=R.listNodes().find(n=>n.getName()===nom);if(!src)return;
  const me2=doc.createMesh(nom+'_amarre');let gardes=0,otes=0;
  for(const p of src.getMesh().listPrimitives()){
    const q=p.clone();for(const sem of p.listSemantics())q.setAttribute(sem,p.getAttribute(sem).clone());
    const P=q.getAttribute('POSITION'), I=p.getIndices().getArray(), garde=[];
    const v=[[],[],[]];
    for(let t=0;t<I.length;t+=3){
      for(let k=0;k<3;k++)P.getElement(I[t+k],v[k]);
      const e=[0,1,2].map(k=>{const a=v[k],b=v[(k+1)%3];return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])});
      const ux=v[1][0]-v[0][0],uy=v[1][1]-v[0][1],uz=v[1][2]-v[0][2],wx=v[2][0]-v[0][0],wy=v[2][1]-v[0][1],wz=v[2][2]-v[0][2];
      const nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,aire=Math.hypot(nx,ny,nz)/2, haut=2*aire/Math.max(...e);
      const cy=(v[0][1]+v[1][1]+v[2][1])/3, ext=k=>Math.max(v[0][k],v[1][k],v[2][k])-Math.min(v[0][k],v[1][k],v[2][k]);
      const voile=cy>3.2&&haut>.22&&Math.abs(nx)/(2*aire||1)>.45&&ext(2)>.5&&ext(1)>.5;
      if(voile)otes++;else{garde.push(I[t],I[t+1],I[t+2]);gardes++}
    }
    q.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(garde)));
    me2.addPrimitive(q);
  }
  R.listScenes()[0].addChild(doc.createNode(nom+'_amarre').setMesh(me2));
  console.log(nom+'_amarre : voiles ôtées',otes,'triangles, gardés',gardes);
  doc.getRoot().listNodes().find(n=>n.getName()===nom+'_amarre').setExtras(Object.assign({},src.getExtras()));
}
const docs=[];for(const M of MODELES)docs.push(await preparer(M));
affaler(docs[2],'Voilier');
const out=docs[0], scene=out.getRoot().listScenes()[0];
for(const d of docs.slice(1)){const map=mergeDocuments(out,d);for(const s of d.getRoot().listScenes()){const s2=map.get(s);for(const n of s2.listChildren())scene.addChild(n);s2.dispose()}}
out.getRoot().getAsset().extras={licence:'CC BY 4.0 — voir 3d/ville/LICENCE.txt'};
await out.transform(dedup(),join({keepMeshes:true,keepNamed:true}),weld());
for(const M of MODELES)for(const k of ['base','normal','orm'])
  await out.transform(textureCompress({encoder:sharp,targetFormat:'webp',resize:[M.tx[k],M.tx[k]],quality:k==='normal'?88:82,pattern:new RegExp('^'+M.nom+'-'+k+'$')}));
await out.transform(quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:12}),prune({keepAttributes:true}),unpartition());
out.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
await io.write(SOR,out);
for(const m of out.getRoot().listMeshes()){let t=0;m.listPrimitives().forEach(p=>t+=(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3);console.log(' ',m.getName(),m.listPrimitives().length,'primitives',t,'triangles')}
console.log('bateaux',Math.round(fs.statSync(SOR).size/1024),'Ko');
