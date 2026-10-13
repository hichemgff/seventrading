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
// Les pièces des immeubles : allégées une fois, les bords verrouillés (aucune fente entre deux pièces voisines). Au loin,
// ce sont les façades peintes au chargement (monde-ville.js, mdvAtlas) qui prennent le relais : pas de version « _loin ».
async function ville(){
  const doc=await io.read(`${ENT}/ville.glb`), root=doc.getRoot();
  await doc.transform(weld());
  const bilan={};
  for(const node of root.listNodes()){
    const m=node.getMesh();if(!m)continue;
    let t0=0,t1=0;
    for(const p of m.listPrimitives()){
      const tri=p.getIndices().getCount()/3;t0+=tri;
      // Seulement les primitives détaillées.
      if(tri>60){const pos=p.getAttribute('POSITION').getArray(), idx=Uint32Array.from(p.getIndices().getArray());
        const [res]=MeshoptSimplifier.simplify(idx,Float32Array.from(pos),3,Math.floor(idx.length*.5/3)*3,.006,['LockBorder']);compacter(p,res)}
      t1+=p.getIndices().getCount()/3;
    }
    bilan[m.getName()]=t0+'→'+t1;
  }
  console.log('ville',JSON.stringify(bilan));
  await doc.transform(quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:12}),dedup({keepUniqueNames:true}),prune({keepAttributes:true,keepLeaves:true}));
  compresser(doc);await io.write(`${SOR}/ville.glb`,doc);
  console.log('ville',Math.round(fs.statSync(`${SOR}/ville.glb`).size/1024),'Ko');
}
// La rue : les voitures et les lampadaires sont simplifiés (les roues et les fûts cannelés sont très détaillés).
// Ces modèles sont à facettes (une normale par face) : on soude par position seule, on simplifie, puis on
// redonne à chaque triangle sa normale de face.
const SIMPL_RUE={Auto_:.4,Lampadaire_:.4,Feu_:.8,Panneau_:.8};
function simplifierPlat(p,ratio){
  const pos=p.getAttribute('POSITION').getArray(), ind=p.getIndices()?p.getIndices().getArray():null, n=ind?ind.length:pos.length/3;
  const cle=new Map(), P=[], idx=new Uint32Array(n);
  for(let i=0;i<n;i++){const v=ind?ind[i]:i, k=Math.round(pos[v*3]*1e4)+','+Math.round(pos[v*3+1]*1e4)+','+Math.round(pos[v*3+2]*1e4);
    let j=cle.get(k);if(j===undefined){j=P.length/3;cle.set(k,j);P.push(pos[v*3],pos[v*3+1],pos[v*3+2])}idx[i]=j}
  const [res]=MeshoptSimplifier.simplify(idx,Float32Array.from(P),3,Math.max(36,Math.floor(n*ratio/3)*3),.015,[]);
  const out=new Float32Array(res.length*3), nor=new Float32Array(res.length*3);
  for(let t=0;t<res.length;t+=3){
    const a=res[t]*3,b=res[t+1]*3,c=res[t+2]*3;
    const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    for(let q=0;q<3;q++){const v=res[t+q]*3;out[(t+q)*3]=P[v];out[(t+q)*3+1]=P[v+1];out[(t+q)*3+2]=P[v+2];nor[(t+q)*3]=nx;nor[(t+q)*3+1]=ny;nor[(t+q)*3+2]=nz}
  }
  p.getAttribute('POSITION').setArray(out);p.getAttribute('NORMAL').setArray(nor);
  for(const sem of p.listSemantics())if(sem!=='POSITION'&&sem!=='NORMAL')p.setAttribute(sem,null);
  p.setIndices(null);
  return [n/3,res.length/3];
}
async function rue(){
  const doc=await io.read(`${ENT}/rue.glb`), root=doc.getRoot();
  const bilan={};
  for(const m of root.listMeshes()){
    const k=Object.keys(SIMPL_RUE).find(k=>m.getName().startsWith(k));if(!k)continue;let t0=0,t1=0;
    for(const p of m.listPrimitives()){const r=p.getAttribute('POSITION').getCount()<360?null:simplifierPlat(p,SIMPL_RUE[k]);
      const c=p.getAttribute('POSITION').getCount()/3;t0+=r?r[0]:c;t1+=r?r[1]:c}
    bilan[m.getName()]=Math.round(t0)+' → '+Math.round(t1);
  }
  await doc.transform(weld(),quantize({quantizePosition:14,quantizeNormal:10}),dedup({keepUniqueNames:true}),prune({keepAttributes:true,keepLeaves:true}));
  compresser(doc);await io.write(`${SOR}/rue.glb`,doc);
  console.log('rue',JSON.stringify(bilan),Math.round(fs.statSync(`${SOR}/rue.glb`).size/1024),'Ko');
}
await ville();await nature();await rue();
for(const f of fs.readdirSync(`${ENT}/tx`))fs.copyFileSync(`${ENT}/tx/${f}`,`${SOR}/tx/${f}`);
console.log('textures',Math.round(fs.readdirSync(`${SOR}/tx`).reduce((t,f)=>t+fs.statSync(`${SOR}/tx/${f}`).size,0)/1024),'Ko');
