// Le monde Minotor — compresse les personnages fabriqués par construire.py (dossier d'entrée → 3d/persos/).
//   node compresser.mjs <entrée> <sortie>
// Tenues simplifiées (meshoptimizer, bords et coutures d'UV verrouillés : la texture ne glisse pas), géométrie
// quantifiée (KHR_mesh_quantization), animations allégées des images-clés redondantes : three.js r128 lit tout cela
// sans décodeur supplémentaire.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {quantize,resample,prune,dedup} from '@gltf-transform/functions';
import {MeshoptSimplifier,MeshoptEncoder} from 'meshoptimizer';
import fs from 'fs';
const [,,ENT='sortie',SOR='../../../3d/persos']=process.argv;
fs.mkdirSync(SOR+'/tx',{recursive:true});
await MeshoptSimplifier.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
// La compression meshopt sans filtres (méthode QUANTIZE) : le décodeur de three.js r128 (meshoptimizer 0.14) la lit.
const compresser=doc=>doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
// Combien garder de chaque pièce : les tenues beaucoup moins (bottes et brassards très détaillés), la tête et les cheveux tout.
const GARDER={tenue_rodeur:.42,tenue_paysan:.6,capuche:.6,epaulieres:.6};
const ERREUR=.0012;

// Simplifie une primitive (les sommets gardés ne bougent pas : peau et os intacts), puis retire les sommets devenus inutiles.
function simplifier(p,garder){
  const pos=p.getAttribute('POSITION').getArray(), idx=Uint32Array.from(p.getIndices().getArray());
  const cible=Math.floor(idx.length*garder/3)*3;
  const [res]=MeshoptSimplifier.simplify(idx,Float32Array.from(pos),3,cible,ERREUR,['LockBorder']);
  compacter(p,res);
  return res.length/3;
}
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
for(const s of ['h','f']){
  const doc=await io.read(`${ENT}/persos-${s}.glb`);
  const bilan={};
  for(const m of doc.getRoot().listMeshes()){
    const p=m.listPrimitives()[0], avant=p.getIndices().getCount()/3, g=GARDER[m.getName()];
    const uv=p.getAttribute('TEXCOORD_0').getArray();
    if(Math.min(...uv)<0||Math.max(...uv)>1)throw new Error(m.getName()+' : UV hors de [0,1]');
    bilan[m.getName()]=g?avant+' → '+simplifier(p,g):avant;
  }
  await doc.transform(quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:12,quantizeWeight:8,quantizationVolume:'scene'}),
    dedup({keepUniqueNames:true}),prune({keepAttributes:true,keepLeaves:true}));
  compresser(doc);
  await io.write(`${SOR}/persos-${s}.glb`,doc);
  console.log(s,JSON.stringify(bilan),Math.round(fs.statSync(`${SOR}/persos-${s}.glb`).size/1024),'Ko');
}
{
  const doc=await io.read(`${ENT}/anims.glb`);
  await doc.transform(resample({tolerance:2e-4}),dedup(),prune({keepLeaves:true}));
  // Les rotations en entiers 16 bits normalisés (permis par glTF pour les rotations, lus par three.js r128).
  for(const a of doc.getRoot().listAnimations())for(const ch of a.listChannels()){
    if(ch.getTargetPath()!=='rotation')continue;
    const out=ch.getSampler().getOutput(), v=out.getArray(), q=new Int16Array(v.length);
    for(let i=0;i<v.length;i++)q[i]=Math.round(Math.max(-1,Math.min(1,v[i]))*32767);
    out.setArray(q).setNormalized(true);
  }
  compresser(doc);
  await io.write(`${SOR}/anims.glb`,doc);
  console.log('anims',Math.round(fs.statSync(`${SOR}/anims.glb`).size/1024),'Ko');
}
for(const f of fs.readdirSync(`${ENT}/tx`))fs.copyFileSync(`${ENT}/tx/${f}`,`${SOR}/tx/${f}`);
console.log('textures',Math.round(fs.readdirSync(`${SOR}/tx`).reduce((t,f)=>t+fs.statSync(`${SOR}/tx/${f}`).size,0)/1024),'Ko');
