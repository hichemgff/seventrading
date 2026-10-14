// Le monde Minotor — inspecter un .glb (outil de fabrication) : ses matières, ses textures (extraites dans un dossier),
// ses maillages et son squelette.   node inspecter.mjs <fichier.glb> [dossier des textures]
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
import fs from 'fs';
const [,,SRC,OUT]=process.argv;
await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const doc=await io.read(SRC);const R=doc.getRoot();
R.listMaterials().forEach(m=>console.log('matière',m.getName(),'couleur',m.getBaseColorFactor().map(v=>+v.toFixed(3)),'rugosité',m.getRoughnessFactor(),'métal',m.getMetallicFactor(),
  'carte',m.getBaseColorTexture()&&m.getBaseColorTexture().getName(),'normales',m.getNormalTexture()&&m.getNormalTexture().getName()));
R.listTextures().forEach((t,i)=>{const ext=(t.getMimeType()||'image/png').split('/')[1];console.log('texture',i,t.getName(),t.getMimeType(),t.getSize());
  if(OUT)fs.writeFileSync(OUT+'/tx'+i+'.'+ext,t.getImage())});
R.listMeshes().forEach(m=>m.listPrimitives().forEach(p=>console.log('maillage',m.getName(),p.listSemantics().join(','),'sommets',p.getAttribute('POSITION').getCount(),
  'indices',p.getIndices()&&p.getIndices().getCount(),'matière',p.getMaterial()&&p.getMaterial().getName(),'boîte',JSON.stringify(p.getAttribute('POSITION').getMinNormalized([])),JSON.stringify(p.getAttribute('POSITION').getMaxNormalized([])))));
R.listSkins().forEach(s=>console.log('squelette',s.listJoints().length,'os :',s.listJoints().map(j=>j.getName()).join(' ')));
