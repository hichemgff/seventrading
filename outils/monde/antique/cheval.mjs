// Le monde Minotor — le cheval (3d/ville/cheval.glb) : le modèle « Horse » de Nicole Harris (Sketchfab, CC BY 4.0 :
// crédits obligatoires, dans 3d/ville/LICENCE.txt et le panneau « Les commandes » du monde), un cheval texturé et gréé
// (36 os : colonne, cou, tête, oreilles, queue en trois os, quatre jambes de quatre os chacune). Le jeu l'anime lui-même
// (le pas, le trot, le galop, l'arrêt : monde-montures.js), ses animations d'origine ne servent pas.
//   « cheval »       le maillage détaillé (allégé à ~11 000 triangles), lié au squelette
//   « cheval-loin »  le même, très allégé (~2 400 triangles), lié au même squelette (cuit en poses au chargement, pour les
//                    chevaux lointains, dessinés en instances)
// Textures : couleur 1024 et normales 512 en WebP. Pas de quantification (le jeu lit les sommets pour cuire les poses).
//   node cheval.mjs <modèle.glb> <sortie.glb>      (depuis outils/monde/ville, où sont les dépendances)
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {prune,dedup,weld,simplifyPrimitive,textureCompress,reorder} from '@gltf-transform/functions';
import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';
import sharp from 'sharp';
const [,,SRC,SOR]=process.argv;
await MeshoptEncoder.ready;await MeshoptDecoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const doc=await io.read(SRC);
const R=doc.getRoot();
// Les animations d'origine : le jeu anime le cheval lui-même.
R.listAnimations().forEach(a=>{a.listChannels().forEach(c=>c.dispose());a.listSamplers().forEach(s=>s.dispose());a.dispose()});
await doc.transform(weld({}));
// Le maillage détaillé et sa version lointaine (le même squelette).
const nM=R.listNodes().find(n=>n.getMesh()&&n.getSkin());
const mesh=nM.getMesh().setName('cheval'), loin=doc.createMesh('cheval-loin');
mesh.listPrimitives().forEach(p=>loin.addPrimitive(p.clone()));
nM.setName('cheval');
const nL=doc.createNode('cheval-loin').setMesh(loin).setSkin(nM.getSkin());
nM.getParentNode().addChild(nL);
const tri=m=>m.listPrimitives().reduce((s,p)=>s+(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3,0);
console.log('d’origine',tri(mesh),'triangles');
for(const p of mesh.listPrimitives())simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:.46,error:.002,lockBorder:true});
for(const p of loin.listPrimitives()){simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:.1,error:.02,lockBorder:false});p.setAttribute('TANGENT',null)}
mesh.listPrimitives().forEach(p=>p.setAttribute('TANGENT',null));
console.log('détaillé',tri(mesh),'· lointain',tri(loin));
// Les textures : couleur 1024, normales 512, en WebP.
const tx=R.listTextures();
for(const t of tx){
  const nom=t.getName()||'', img=t.getImage(), est=R.listMaterials().some(m=>m.getNormalTexture()===t);
  const out=await sharp(Buffer.from(img)).resize(est?512:1024,est?512:1024).webp({quality:est?90:84}).toBuffer();
  t.setImage(new Uint8Array(out)).setMimeType('image/webp');
}
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
await doc.transform(prune(),reorder({encoder:MeshoptEncoder}));
await io.write(SOR,doc);
const fs=await import('fs');console.log(SOR,Math.round(fs.statSync(SOR).size/1024),'Ko');
