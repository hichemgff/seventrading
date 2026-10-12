// Le monde Minotor — compresse le décor fabriqué par construire.py (dossier d'entrée → 3d/ville/).
//   node compresser.mjs <entrée> <sortie>
// Chaque arbre, buisson et rocher reçoit une version lointaine simplifiée (« <nom>_loin ») ; tout est quantifié
// (KHR_mesh_quantization) puis compressé (EXT_meshopt_compression sans filtres : lu par three.js r128).
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {quantize,prune,dedup,weld} from '@gltf-transform/functions';
import {MeshoptSimplifier,MeshoptEncoder} from 'meshoptimizer';
import fs from 'fs';
const [,,ENT='sortie',SOR='../../../3d/ville']=process.argv;
fs.mkdirSync(SOR+'/tx',{recursive:true});
await MeshoptSimplifier.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
const compresser=doc=>doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});

function compacter(p,idx){
  const n0=p.getAttribute('POSITION').getCount(), rm=new Int32Array(n0).fill(-1);let n=0;
  for(let i=0;i<idx.length;i++)if(rm[idx[i]]<0)rm[idx[i]]=n++;
  for(const sem of p.listSemantics()){
    const a=p.getAttribute(sem), k=a.getElementSize(), src=a.getArray(), dst=new src.constructor(n*k);
    for(let v=0;v<n0;v++)if(rm[v]>=0)for(let c=0;c<k;c++)dst[rm[v]*k+c]=src[v*k+c];
    a.setArray(dst);
  }
  const ni=n>65535?new Uint32Array(idx.length):new Uint16Array(idx.length);
  for(let i=0;i<idx.length;i++)ni[i]=rm[idx[i]];
  p.getIndices().setArray(ni);
}
// La version lointaine : la même pièce, beaucoup moins de triangles (la silhouette suffit à plus de 80 m).
const LOIN={CommonTree:.12,Pine:.14,DeadTree:.12,Bush_Common:.25,Rock_Medium:.4};
// L'arbre mort de près : ses branches se simplifient bien (des surfaces continues).
const PRES={DeadTree:.45};
async function nature(){
  const doc=await io.read(`${ENT}/nature.glb`), root=doc.getRoot(), scene=root.listScenes()[0];
  await doc.transform(weld());
  const bilan={};
  for(const node of root.listNodes()){
    const m=node.getMesh();if(!m)continue;
    const cle=Object.keys(LOIN).find(k=>m.getName().startsWith(k));if(!cle)continue;
    const m2=doc.createMesh(m.getName()+'_loin');
    let t0=0,t1=0;
    for(const p of m.listPrimitives()){
      const q=p.clone();
      for(const sem of p.listSemantics())q.setAttribute(sem,p.getAttribute(sem).clone());
      q.setIndices(p.getIndices().clone());
      const pos=q.getAttribute('POSITION').getArray(), idx=Uint32Array.from(q.getIndices().getArray());
      const cible=Math.max(36,Math.floor(idx.length*LOIN[cle]/3)*3);
      // « Prune » : les petites cartes de feuillage isolées disparaissent (sinon le feuillage ne se simplifie pas).
      const [res]=MeshoptSimplifier.simplify(idx,Float32Array.from(pos),3,cible,.12,['Prune']);
      t0+=idx.length/3;t1+=res.length/3;
      compacter(q,res);m2.addPrimitive(q);
    }
    scene.addChild(doc.createNode(m.getName()+'_loin').setMesh(m2));
    bilan[m.getName()]=t0+' → '+t1;
  }
  for(const m of root.listMeshes()){const k=Object.keys(PRES).find(k=>m.getName().startsWith(k)&&!m.getName().endsWith('_loin'));if(!k)continue;
    for(const p of m.listPrimitives()){const pos=p.getAttribute('POSITION').getArray(), idx=Uint32Array.from(p.getIndices().getArray());
      const [res]=MeshoptSimplifier.simplify(idx,Float32Array.from(pos),3,Math.floor(idx.length*PRES[k]/3)*3,.01,['LockBorder']);compacter(p,res)}}
  await doc.transform(quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:12}),dedup({keepUniqueNames:true}),prune({keepAttributes:true,keepLeaves:true}));
  compresser(doc);await io.write(`${SOR}/nature.glb`,doc);
  console.log('nature',JSON.stringify(bilan),Math.round(fs.statSync(`${SOR}/nature.glb`).size/1024),'Ko');
}
await nature();
// Les textures de la nature et du sol rejoignent celles de la cité (fabriquées par outils/monde/antique/textures.py).
for(const f of fs.readdirSync(`${ENT}/tx`))fs.copyFileSync(`${ENT}/tx/${f}`,`${SOR}/tx/${f}`);
console.log('textures',fs.readdirSync(`${ENT}/tx`).length,'fichiers');
