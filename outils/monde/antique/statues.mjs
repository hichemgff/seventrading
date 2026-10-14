// Le monde Minotor — les statues de la cité antique (3d/ville/statues.glb) : des moulages d'œuvres grecques scannés
// par le musée national du Danemark (SMK, Statens Museum for Kunst, collection des moulages royaux), versés au domaine
// public (https://open.smk.dk, « Public Domain » : libres, crédit de courtoisie dans 3d/ville/LICENCE.txt). Les scans
// (STL de 200 000 à 400 000 triangles, un GLB pour le Doryphore) sont allégés pour le jeu : chaque statue garde sa
// silhouette en quelques milliers de triangles (« <id> ») et une version lointaine (« <id>-loin »), redressée (debout
// sur +y, le visage vers +z), mise à sa vraie hauteur (en mètres), le pied à y = 0 et centrée. Pas de matière : le jeu
// les habille de marbre ou de bronze (monde-statues.js). Quantifiées puis compressées (EXT_meshopt_compression).
//   npm install                                    (dans ce dossier)
//   node statues.mjs <dossier des scans téléchargés> ../../../3d/ville/statues.glb [apercu.json]
// Les scans se téléchargent depuis l'API du SMK (https://api.smk.dk/api/v1/download-3d/<fichier>), un par un, dans un
// dossier à part (voir LISEZMOI.md) ; ce script ne fait que les lire.
import fs from 'fs';
import path from 'path';
import {Document,NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {quantize,prune,reorder} from '@gltf-transform/functions';
import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';
const [,,ENT,SOR,APERCU]=process.argv;
if(!ENT||!SOR){console.log('node statues.mjs <dossier des scans> <sortie.glb>');process.exit(1)}

// id, fichier du SMK, n° d'inventaire, titre, hauteur réelle en mètres (de la statue, socle du moulage compris),
// axe vertical du scan, quart de tour (autour de la verticale) qui la tourne vers +z, triangles de près et de loin.
export const STATUES=[
  {id:'poseidon',f:'7m01br55g_smk-poseidon.stl',inv:'KAS2100',t:'Poséidon (ou Zeus) du cap Artémision',h:2.09,up:'z',rot:0,pres:9000,loin:900},
  {id:'apollon',f:'wm117v118_smk-apollo-belvedere.stl',inv:'KAS353',t:'Apollon du Belvédère',h:2.32,up:'z',rot:0,pres:8000,loin:800},
  {id:'venus',f:'w0892g669_smk-venus-de-milo.stl',inv:'KAS434',t:'Aphrodite de Milo',h:2.04,up:'z',rot:0,pres:7000,loin:700},
  {id:'kore',f:'9c67ws64f_smk-kore.stl',inv:'KAS1800',t:'Korè vêtue du chiton et de l’épiblema',h:2.05,up:'z',rot:0,pres:5000,loin:500},
  {id:'discobole',f:'t148fn71j_KAS1074_small.stl',inv:'KAS1074',t:'Le Discobole',h:1.68,up:'z',rot:0,pres:8000,loin:800},
  {id:'doryphore',f:'pc289q07k_smk-doryphoros.glb',inv:'KAS11',t:'Le Doryphore (le porteur de lance)',h:2.13,up:'auto',rot:0,pres:7000,loin:700},
  {id:'cariatide',f:'6t053m586_KAS838_small.stl',inv:'KAS838',t:'Cariatide de l’Érechthéion',h:2.35,up:'z',rot:0,pres:6000,loin:600},
  {id:'herakles',f:'kd17cz49m_KAS224_small.stl',inv:'KAS224',t:'Héraclès Lansdowne',h:2.08,up:'z',rot:0,pres:7000,loin:700},
  {id:'athena',f:'p5547x350_KAS40_small.stl',inv:'KAS40',t:'Athéna Lemnia',h:2.08,up:'z',rot:0,pres:6000,loin:600},
  {id:'lion',f:'4j03d4308_KAS782_small.stl',inv:'KAS782',t:'Lion couché',h:1.07,up:'z',rot:3,pres:6000,loin:600},
  {id:'homere',f:'ms35tf42j_KAS210_small.stl',inv:'KAS210',t:'Portrait d’Homère',h:.42,up:'z',rot:0,pres:3000,loin:300},
  {id:'socrate',f:'8g84ms153_KAS635_small.stl',inv:'KAS635',t:'Portrait de Socrate',h:.51,up:'z',rot:0,pres:3000,loin:300},
  {id:'guerrier',f:'m900p029n_KAS2126_small.stl',inv:'KAS2126',t:'Guerrier au bouclier du temple d’Aphaïa (Égine)',h:1.28,up:'z',rot:0,pres:6000,loin:600},
];

await MeshoptEncoder.ready;await MeshoptDecoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});

/* Lire un STL binaire : 80 octets d'en-tête, le nombre de triangles, puis 50 octets par triangle. */
function lireStl(f){
  const b=fs.readFileSync(f), n=b.readUInt32LE(80);
  if(84+n*50!==b.length)throw new Error(f+' : STL ASCII ou tronqué');
  const p=new Float32Array(n*9);
  for(let i=0;i<n;i++){const o=84+i*50+12;for(let k=0;k<9;k++)p[i*9+k]=b.readFloatLE(o+k*4)}
  return {pos:p,idx:null};
}
/* Lire un GLB : tous ses maillages, transformés dans le repère de la scène. */
async function lireGlb(f){
  const doc=await io.read(f), out=[], ids=[];let base=0;
  for(const node of doc.getRoot().listNodes()){const m=node.getMesh();if(!m)continue;const M=node.getWorldMatrix();
    for(const pr of m.listPrimitives()){
      const a=pr.getAttribute('POSITION'), n=a.getCount(), v=[0,0,0];
      for(let i=0;i<n;i++){a.getElement(i,v);const x=v[0],y=v[1],z=v[2];
        out.push(M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14])}
      const ix=pr.getIndices();if(ix){const arr=ix.getArray();for(let i=0;i<arr.length;i++)ids.push(arr[i]+base)}else for(let i=0;i<n;i++)ids.push(i+base);
      base+=n;
    }}
  return {pos:new Float32Array(out),idx:new Uint32Array(ids)};
}
/* Souder les sommets confondus (un STL répète chaque sommet dans chacun de ses triangles). */
function souder(pos,idx){
  let mn=[1e30,1e30,1e30],mx=[-1e30,-1e30,-1e30];
  for(let i=0;i<pos.length;i+=3)for(let a=0;a<3;a++){if(pos[i+a]<mn[a])mn[a]=pos[i+a];if(pos[i+a]>mx[a])mx[a]=pos[i+a]}
  const q=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])/(1<<20), carte=new Map(), np=[], nv=pos.length/3, rm=new Uint32Array(nv);
  for(let v=0;v<nv;v++){
    const k=Math.round((pos[v*3]-mn[0])/q)+','+Math.round((pos[v*3+1]-mn[1])/q)+','+Math.round((pos[v*3+2]-mn[2])/q);
    let j=carte.get(k);if(j===undefined){j=np.length/3;carte.set(k,j);np.push(pos[v*3],pos[v*3+1],pos[v*3+2])}rm[v]=j;
  }
  const src=idx||Uint32Array.from({length:nv},(x,i)=>i), out=[];
  for(let t=0;t<src.length;t+=3){const a=rm[src[t]],b=rm[src[t+1]],c=rm[src[t+2]];if(a!==b&&b!==c&&a!==c)out.push(a,b,c)}
  return {pos:new Float32Array(np),idx:new Uint32Array(out)};
}
/* Redresser (l'axe vertical du scan devient +y), tourner vers +z, mettre à la hauteur réelle, poser le pied sur y = 0. */
function redresser(pos,S){
  let up=S.up;
  if(up==='auto'){const e=[0,1,2].map(a=>{let lo=1e30,hi=-1e30;for(let i=a;i<pos.length;i+=3){if(pos[i]<lo)lo=pos[i];if(pos[i]>hi)hi=pos[i]}return hi-lo});
    up=e[2]>=e[1]&&e[2]>=e[0]?'z':e[1]>=e[0]?'y':'x'}
  const out=new Float32Array(pos.length), c=Math.cos(S.rot*Math.PI/2), s=Math.sin(S.rot*Math.PI/2);
  for(let i=0;i<pos.length;i+=3){
    let x=pos[i],y=pos[i+1],z=pos[i+2], X,Y,Z;
    if(up==='z'){X=x;Y=z;Z=-y}else if(up==='-z'){X=x;Y=-z;Z=y}else if(up==='x'){X=-y;Y=x;Z=z}else{X=x;Y=y;Z=z}
    out[i]=c*X+s*Z;out[i+1]=Y;out[i+2]=-s*X+c*Z;
  }
  let mn=[1e30,1e30,1e30],mx=[-1e30,-1e30,-1e30];
  for(let i=0;i<out.length;i+=3)for(let a=0;a<3;a++){if(out[i+a]<mn[a])mn[a]=out[i+a];if(out[i+a]>mx[a])mx[a]=out[i+a]}
  const k=S.h/(mx[1]-mn[1]), cx=(mn[0]+mx[0])/2, cz=(mn[2]+mx[2])/2;
  for(let i=0;i<out.length;i+=3){out[i]=(out[i]-cx)*k;out[i+1]=(out[i+1]-mn[1])*k;out[i+2]=(out[i+2]-cz)*k}
  return {pos:out,dims:[(mx[0]-mn[0])*k,S.h,(mx[2]-mn[2])*k]};
}
/* Alléger : le simplificateur de meshoptimizer (les petits morceaux isolés du scan disparaissent : « Prune »), puis, s'il
   reste trop de triangles (une surface trouée ne se simplifie pas jusqu'au bout), la méthode « sloppy ». */
function alleger(pos,idx,cible,err){
  let [r]=MeshoptSimplifier.simplify(idx,pos,3,cible*3,err,['Prune']);
  if(r.length>cible*3*1.25){const [r2]=MeshoptSimplifier.simplifySloppy(r,pos,3,null,cible*3,err*4);if(r2.length>=cible*3*.5)r=r2}
  return r;
}
/* Ne garder que les sommets utilisés, et des normales lisses (pondérées par l'aire des faces). */
function compacter(pos,idx){
  const rm=new Int32Array(pos.length/3).fill(-1), np=[], ni=new Uint32Array(idx.length);
  for(let i=0;i<idx.length;i++){let j=rm[idx[i]];if(j<0){j=rm[idx[i]]=np.length/3;np.push(pos[idx[i]*3],pos[idx[i]*3+1],pos[idx[i]*3+2])}ni[i]=j}
  const P=new Float32Array(np), N=new Float32Array(P.length);
  for(let t=0;t<ni.length;t+=3){const a=ni[t]*3,b=ni[t+1]*3,c=ni[t+2]*3;
    const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    for(const o of [a,b,c]){N[o]+=nx;N[o+1]+=ny;N[o+2]+=nz}}
  for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}
  return {P,N,I:ni};
}

const doc=new Document(), buf=doc.createBuffer(), scene=doc.createScene('statues'), bilan=[], apercu={};
function ajouter(nom,m,extras){
  const pr=doc.createPrimitive()
    .setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(m.P).setBuffer(buf))
    .setAttribute('NORMAL',doc.createAccessor().setType('VEC3').setArray(m.N).setBuffer(buf))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(m.P.length/3>65535?m.I:Uint16Array.from(m.I)).setBuffer(buf));
  const node=doc.createNode(nom).setMesh(doc.createMesh(nom).addPrimitive(pr)).setExtras(extras||{});
  scene.addChild(node);
}
for(const S of STATUES){
  const f=path.join(ENT,S.f);if(!fs.existsSync(f)){console.log('absent :',S.f);continue}
  const brut=f.endsWith('.glb')?await lireGlb(f):lireStl(f);
  const n0=(brut.idx?brut.idx.length:brut.pos.length/3)/3;
  const R=redresser(brut.pos,S), W=souder(R.pos,brut.idx);
  const pres=compacter(W.pos,alleger(W.pos,W.idx,S.pres,.004));
  const loin=compacter(W.pos,alleger(W.pos,W.idx,S.loin,.03));
  const ex={titre:S.t,inv:S.inv,dims:R.dims.map(x=>+x.toFixed(3))};
  ajouter(S.id,pres,ex);ajouter(S.id+'-loin',loin,ex);
  bilan.push(`${S.id} ${n0} → ${pres.I.length/3} / ${loin.I.length/3} · ${R.dims.map(x=>x.toFixed(2)).join(' × ')} m`);
  if(APERCU)apercu[S.id]={P:Array.from(pres.P,x=>+x.toFixed(4)),I:Array.from(pres.I),dims:R.dims};
}
await doc.transform(quantize({quantizePosition:14,quantizeNormal:10}),prune({keepLeaves:true}),reorder({encoder:MeshoptEncoder}));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
await io.write(SOR,doc);
if(APERCU)fs.writeFileSync(APERCU,JSON.stringify(apercu));
console.log(bilan.join('\n'));
console.log(SOR,Math.round(fs.statSync(SOR).size/1024),'Ko');
