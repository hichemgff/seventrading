// Le monde Minotor — les voitures et les motos (3d/ville/vehicules.glb) : de vrais modèles de Sketchfab sous licence
// CC BY 4.0 (auteurs et liens dans 3d/ville/LICENCE.txt), à l'échelle réelle, l'avant vers +z, la gauche vers +x, les roues
// posées sur y = 0. Chaque véhicule est un nœud « <id> » :
// (les noms des pièces sont « <id>-corps »… : three.js retire les « : » des noms de nœuds)
//   <id>-corps   la caisse et l'habitacle (moteur, panneaux intérieurs, suspensions ôtés : on ne les voit pas), une
//                primitive par matière ; la carrosserie peinte a sa propre matière « peinture… » (teintée par véhicule)
//   <id>-roue_av / <id>-roue_ar   une roue de gauche, centrée sur son moyeu (l'essieu le long de x) ; à droite, retournée
//   <id>-guidon  la fourche et le guidon d'une moto (ils tournent autour de la colonne de direction)
//   <id>-loin    la version lointaine : allégée, roues comprises, les couleurs des textures cuites dans les sommets, la
//                carrosserie marquée (_PEINT) pour garder sa teinte — un seul appel de dessin pour tous les exemplaires
// Ses mesures sont dans ses extras : empattement, voie, rayon, place de chaque roue, du conducteur, pivot de direction ;
// pour une moto, ses poignées (pour les mains du pilote) et l'inclinaison du buste.
// Les textures (les mêmes atlas d'un modèle à l'autre) passent en WebP, la géométrie est quantifiée et compressée.
//   node vehicules.mjs <dossier des modèles téléchargés> <sortie.glb>
import {NodeIO,getBounds} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {dedup,prune,join,quantize,textureCompress,transformPrimitive,mergeDocuments,unpartition} from '@gltf-transform/functions';
import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
const [,,DIR,SOR='../../../3d/ville/vehicules.glb']=process.argv;
await MeshoptEncoder.ready;await MeshoptDecoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});

// Les modèles. avant : l'axe vers lequel regarde le modèle d'origine ; L : longueur réelle (m) ; peint : la matière
// de la carrosserie (et les pièces à ne pas teindre) ; roues : par nom de nœud, ou « iles » (des îlots d'un même maillage).
const PEINT={mat:/^body ?colou?r$|^body$|bodycolour|_body$/i};
const DZ={avant:'-x',roues:{FL:/^wheel_?fl$/i,FR:/^wheel_?fr$/i,RL:/^wheel_?rl$/i,RR:/^wheel_?rr$/i},peint:PEINT};
const MODELES=[
  {id:'citadine',dos:'dz-ace11',L:3.95,...DZ,peint:{mat:/MODERNHATCH_body/,sauf:/light|wheel|grill|badge|plate|mirror/i}},
  {id:'berline',dos:'dz-fairheaven-lt80',L:4.98,...DZ},
  {id:'police',dos:'dz-fairheaven-cop',L:5.05,...DZ,peint:null},
  {id:'taxi',dos:'dz-canyon75-taxi',L:5.31,...DZ,peint:null},
  {id:'luxe',dos:'dz-riverside88',L:4.91,...DZ},
  {id:'van',dos:'dz-shvan92-van',L:4.91,...DZ},
  {id:'pickup',dos:'dz-conquer89-pickup',L:5.28,...DZ},
  {id:'coupe',dos:'dz-exterminator00',L:4.70,...DZ,roues:{FL:/^wheel_01$/i,RL:/^wheel_02$/i,RR:/^wheel_03$/i,FR:/^wheel_04$/i}},
  {id:'sportive',dos:'dz-phoenix455-71',L:4.90,...DZ,avant:'+z'},
  {id:'supercar',dos:'dz-saba-v12-95',L:4.51,...DZ},
  {id:'ancienne',dos:'dz-duntov57',L:4.54,...DZ},
  {id:'suv',dos:'dz-urban10',L:4.32,...DZ,roues:'iles',ilesDe:/^wheels$/i},
  {id:'custom',dos:'moto-cruiser-cesar4091',cat:'moto',L:2.19,avant:'+z',roues:{av:/^Llanta$/,ar:/^Llanta\.002$/},guidon:/^(Timon\.002|Barras Delanteras)$/,peint:null,poignees:[.42,1,.12],penche:.1,selle:.06},
  {id:'roadster',dos:'moto-scrambler-pavel',cat:'moto',L:2.10,avant:'-z',roues:'iles',ote:/^Object_[23]$/,peint:null,poignees:[.35,1,.22],penche:.36,selle:.06},
  {id:'moto_sport',dos:'moto-red-sportbike',cat:'moto',L:2.03,avant:'-z',roues:'iles',peint:null,poignees:[.27,.93,.38],penche:.78,selle:.1}
];
// Ce qu'on ne voit jamais : le moteur sous le capot, les doublures des portes et du capot, les suspensions, la colonne.
const OTE=/engine|_inner\b|_inner_|inner_|suspension|gearknob|steering_column|doorcard|^shadow$/i;
const GENERIQUE=/^(Object_?\d*|RootNode|Sketchfab_model|.*\.(fbx|obj|gles).*|Collada.*|defaultMaterial|polySurface\d+)$/i;

const mul=(a,b)=>{const o=new Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
const RY=a=>{const c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]};
const SC=k=>[k,0,0,0,0,k,0,0,0,0,k,0,0,0,0,1];
function boite(prims){const b={min:[1e9,1e9,1e9],max:[-1e9,-1e9,-1e9]};for(const p of prims){const P=p.getAttribute('POSITION'),v=[];for(let i=0;i<P.getCount();i++){P.getElement(i,v);for(let k=0;k<3;k++){b.min[k]=Math.min(b.min[k],v[k]);b.max[k]=Math.max(b.max[k],v[k])}}}return b}
const centre=b=>[0,1,2].map(k=>(b.min[k]+b.max[k])/2);
// Une primitive à elle seule (ses attributs et ses indices copiés) : on peut la transformer sans toucher aux autres.
function detacher(doc,p){const q=p.clone();for(const s of p.listSemantics())q.setAttribute(s,p.getAttribute(s).clone());if(p.getIndices())q.setIndices(p.getIndices().clone());return q}
// Les îlots d'une primitive (triangles reliés par des sommets au même endroit) : une primitive par îlot.
function ilots(doc,p){
  const P=p.getAttribute('POSITION'), n=P.getCount(), I=p.getIndices()?p.getIndices().getArray():Uint32Array.from({length:n},(_,i)=>i);
  const cle=new Map(), rac=new Int32Array(n), v=[];
  for(let i=0;i<n;i++){P.getElement(i,v);const k=v.map(x=>Math.round(x*2e3)).join(',');if(!cle.has(k))cle.set(k,i);rac[i]=cle.get(k)}
  const par=Int32Array.from({length:n},(_,i)=>i), tr=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};
  for(let t=0;t<I.length;t+=3){const a=tr(rac[I[t]]),b=tr(rac[I[t+1]]),c=tr(rac[I[t+2]]);par[b]=a;par[tr(c)]=a}
  const grp=new Map();for(let t=0;t<I.length;t+=3){const r=tr(rac[I[t]]);if(!grp.has(r))grp.set(r,[]);grp.get(r).push(I[t],I[t+1],I[t+2])}
  return [...grp.values()].map(ix=>{const q=detacher(doc,p);compacter(doc,q,ix);return q});
}
// Ne garder d'une primitive que les sommets que ses triangles utilisent.
function compacter(doc,q,ix){
  const n0=q.getAttribute('POSITION').getCount(), rm=new Int32Array(n0).fill(-1);let n=0;
  for(let i=0;i<ix.length;i++)if(rm[ix[i]]<0)rm[ix[i]]=n++;
  for(const sem of q.listSemantics()){const a=q.getAttribute(sem), k=a.getElementSize(), src=a.getArray(), dst=new src.constructor(n*k);
    for(let v=0;v<n0;v++)if(rm[v]>=0)for(let c=0;c<k;c++)dst[rm[v]*k+c]=src[v*k+c];a.setArray(dst)}
  const ni=new Uint32Array(ix.length);for(let i=0;i<ix.length;i++)ni[i]=rm[ix[i]];
  q.setIndices(doc.createAccessor().setType('SCALAR').setArray(ni));
}
function utiliseUV1(m){if(!m)return false;for(const k of ['getBaseColorTextureInfo','getNormalTextureInfo','getMetallicRoughnessTextureInfo','getOcclusionTextureInfo','getEmissiveTextureInfo']){const i=m[k]&&m[k]();if(i&&i.getTexCoord&&i.getTexCoord()===1&&m[k.replace('Info','')]())return true}return false}
// Les couleurs : celle de la texture sous chaque sommet (en linéaire), fois la couleur de la matière.
const TEX=new Map();
async function pixels(t){if(TEX.has(t))return TEX.get(t);const {data,info}=await sharp(Buffer.from(t.getImage())).ensureAlpha().raw().toBuffer({resolveWithObject:true});const o={d:data,w:info.width,h:info.height};TEX.set(t,o);return o}
const lin=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
async function couleurs(p,blanc){
  const m=p.getMaterial(), f=m?m.getBaseColorFactor():[1,1,1,1], tx=m&&m.getBaseColorTexture(), uv=p.getAttribute('TEXCOORD_0'), P=p.getAttribute('POSITION'), n=P.getCount(), out=new Float32Array(n*3);
  const verre=m&&m.getAlphaMode()==='BLEND';
  const px=tx&&uv?await pixels(tx):null, u=[];
  for(let i=0;i<n;i++){
    let r=1,g=1,b=1;
    if(px){uv.getElement(i,u);const x=Math.min(px.w-1,Math.max(0,Math.floor((u[0]-Math.floor(u[0]))*px.w))), y=Math.min(px.h-1,Math.max(0,Math.floor((u[1]-Math.floor(u[1]))*px.h))), k=(y*px.w+x)*4;
      r=lin(px.d[k]/255);g=lin(px.d[k+1]/255);b=lin(px.d[k+2]/255)}
    r*=f[0];g*=f[1];b*=f[2];
    if(blanc&&!px){r=g=b=1}
    // Les vitres, opaques au loin : un verre fumé.
    if(verre){r=.018;g=.022;b=.026}
    out[i*3]=r;out[i*3+1]=g;out[i*3+2]=b;
  }
  return out;
}
// La version lointaine : tout soudé par position, allégé, puis chaque triangle à plat avec sa couleur moyenne.
async function lointain(doc,prims,ratio){
  const pos=[], col=[], pe=[], idx=[], cle=new Map(), v=[];
  for(const {p,peint} of prims){
    const P=p.getAttribute('POSITION'), C=await couleurs(p,peint), I=p.getIndices()?p.getIndices().getArray():Uint32Array.from({length:P.getCount()},(_,i)=>i), loc=new Int32Array(P.getCount());
    for(let i=0;i<P.getCount();i++){P.getElement(i,v);const k=v.map(x=>Math.round(x*400)).join(',');let j=cle.get(k);
      if(j===undefined){j=pos.length/3;cle.set(k,j);pos.push(v[0],v[1],v[2]);col.push(C[i*3],C[i*3+1],C[i*3+2],1);pe.push(peint?1:0)}
      else{col[j*4]+=C[i*3];col[j*4+1]+=C[i*3+1];col[j*4+2]+=C[i*3+2];col[j*4+3]++;if(peint)pe[j]=1}
      loc[i]=j}
    for(let t=0;t<I.length;t++)idx.push(loc[I[t]]);
  }
  const nv=pos.length/3, cible=Math.max(240,Math.floor(idx.length/3*ratio)*3);
  const [res]=MeshoptSimplifier.simplify(Uint32Array.from(idx),Float32Array.from(pos),3,cible,.012,['Prune']);
  const N=res.length, P2=new Float32Array(N*3), Nn=new Float32Array(N*3), C2=new Float32Array(N*3), E2=new Float32Array(N);
  for(let t=0;t<N;t+=3){
    const a=res[t]*3,b=res[t+1]*3,c=res[t+2]*3, ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],wx=pos[c]-pos[a],wy=pos[c+1]-pos[a+1],wz=pos[c+2]-pos[a+2];
    let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    let r=0,g=0,bl=0,e=0;for(let q=0;q<3;q++){const j=res[t+q];r+=col[j*4]/col[j*4+3];g+=col[j*4+1]/col[j*4+3];bl+=col[j*4+2]/col[j*4+3];e+=pe[j]}
    for(let q=0;q<3;q++){const j=res[t+q]*3, o=(t+q)*3;P2[o]=pos[j];P2[o+1]=pos[j+1];P2[o+2]=pos[j+2];Nn[o]=nx;Nn[o+1]=ny;Nn[o+2]=nz;C2[o]=r/3;C2[o+1]=g/3;C2[o+2]=bl/3;E2[t+q]=e>=2?1:0}
  }
  const q=doc.createPrimitive()
    .setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(P2))
    .setAttribute('NORMAL',doc.createAccessor().setType('VEC3').setArray(Nn))
    .setAttribute('COLOR_0',doc.createAccessor().setType('VEC3').setArray(C2))
    .setAttribute('_PEINT',doc.createAccessor().setType('SCALAR').setArray(E2));
  return {q,tri:N/3,de:idx.length/3};
}

async function preparer(M){
  const f=fs.readdirSync(path.join(DIR,M.dos)).find(x=>x.endsWith('.glb'));
  const doc=await io.read(path.join(DIR,M.dos,f)), R=doc.getRoot(), sc=R.listScenes()[0], moto=M.cat==='moto';
  // Toutes les primitives dans le repère du monde, avec le chemin de leurs nœuds (pour savoir à quelle pièce elles sont).
  const vues=new Set(), parts=[];
  const chemin=n=>{const c=[];for(let q=n;q;q=q.getParentNode())c.unshift(q.getName());return c};
  for(const n of R.listNodes()){const me=n.getMesh();if(!me)continue;const W=n.getWorldMatrix(), ch=chemin(n).filter(x=>!GENERIQUE.test(x));
    for(const p0 of me.listPrimitives()){const p=vues.has(p0)?detacher(doc,p0):p0;vues.add(p0);transformPrimitive(p,W);parts.push({p,ch,nom:ch.join('/'),nn:n.getName()})}}
  // Le repère du jeu : l'avant vers +z, puis l'échelle réelle.
  const rot=M.avant==='-x'?RY(Math.PI/2):M.avant==='+x'?RY(-Math.PI/2):M.avant==='-z'?RY(Math.PI):RY(0);
  // (et ce que le modèle demande d'ôter, comme une ombre posée au sol)
  let gard=parts.filter(o=>!(OTE.test(o.nom)||(M.ote&&(M.ote.test(o.nn)||o.ch.some(x=>M.ote.test(x))))));
  for(const o of gard)transformPrimitive(o.p,rot);
  let b=boite(gard.map(o=>o.p)), s=M.L/(b.max[2]-b.min[2]);
  for(const o of gard)transformPrimitive(o.p,SC(s));
  // Les roues : par nom de nœud, ou par îlots.
  const roues={};
  if(M.roues==='iles'){
    const sources=M.ilesDe?gard.filter(o=>o.ch.some(x=>M.ilesDe.test(x))):gard.slice();
    const isl=[];for(const o of sources){for(const q of ilots(doc,o.p))isl.push({p:q,src:o});}
    // Les pneus : de grands disques posés au sol, minces de côté.
    b=boite(gard.map(o=>o.p));const sol=b.min[1];
    const info=isl.map(o=>{const bb=boite([o.p]);return {o,bb,dx:bb.max[0]-bb.min[0],dy:bb.max[1]-bb.min[1],dz:bb.max[2]-bb.min[2],c:centre(bb)}});
    if(moto){
      const pneus=info.filter(i=>i.dy>.42&&i.dy<.85&&Math.abs(i.dy-i.dz)<.14*i.dy&&i.dx<.32&&i.bb.min[1]-sol<.06).sort((a,b)=>b.c[2]-a.c[2]);
      if(pneus.length<2)throw new Error(M.id+' : pneus introuvables');
      const av=pneus[0], ar=pneus[pneus.length-1];
      for(const [k,pn] of [['av',av],['ar',ar]]){roues[k]=info.filter(i=>i.bb.min[1]>=pn.bb.min[1]-.02&&i.bb.max[1]<=pn.bb.max[1]+.02&&i.bb.min[2]>=pn.bb.min[2]-.02&&i.bb.max[2]<=pn.bb.max[2]+.02&&i.dx<=Math.max(.34,pn.dx+.06)).map(i=>i.o)}
      const pris=new Set([...roues.av,...roues.ar]);
      for(const o of sources){const i=gard.indexOf(o);if(i>=0)gard.splice(i,1)}
      for(const i of info)if(!pris.has(i.o))gard.push({p:i.o.p,ch:i.o.src.ch,nom:i.o.src.nom});
      roues.av=roues.av.map(o=>({p:o.p,ch:o.src.ch,nom:o.src.nom}));roues.ar=roues.ar.map(o=>({p:o.p,ch:o.src.ch,nom:o.src.nom}));
    }else{
      for(const o of sources){const i=gard.indexOf(o);if(i>=0)gard.splice(i,1)}
      const bw=boite(info.map(i=>i.o.p)), cw=centre(bw);
      for(const i of info){const k=(i.c[2]>cw[2]?'F':'R')+(i.c[0]>cw[0]?'L':'R');(roues[k]=roues[k]||[]).push({p:i.o.p,ch:i.o.src.ch,nom:i.o.src.nom})}
    }
  }else{
    for(const k in M.roues){roues[k]=gard.filter(o=>o.ch.some(x=>M.roues[k].test(x))&&!/caliper|brake/i.test(o.nom));}
    const toutes=new Set(Object.values(roues).flat());gard=gard.filter(o=>!toutes.has(o));
  }
  // Le sol sous les roues à y = 0, le véhicule centré.
  const toutes=Object.values(roues).flat().map(o=>o.p), bR=boite(toutes), bA=boite(gard.map(o=>o.p).concat(toutes)), cx=(bA.min[0]+bA.max[0])/2, cz=(bA.min[2]+bA.max[2])/2;
  const recal=T(-cx,-bR.min[1],-cz);for(const o of gard)transformPrimitive(o.p,recal);for(const p of toutes)transformPrimitive(p,recal);
  // Les roues de gauche servent de modèle (centrées sur leur moyeu) ; la place de chacune va dans les extras.
  const cR=k=>{const bb=boite(roues[k].map(o=>o.p));return {c:centre(bb),r:(bb.max[1]-bb.min[1])/2}};
  const maillage=nom=>doc.createMesh(M.id+'-'+nom), noeud=doc.createNode(M.id), ajouter=(nom,prims)=>{const me=maillage(nom);prims.forEach(p=>me.addPrimitive(p));noeud.addChild(doc.createNode(M.id+'-'+nom).setMesh(me));return me};
  let pl=[], r0=.33, emp, voie=0;
  if(moto){
    const av=cR('av'), ar=cR('ar');r0=av.r;emp=av.c[2]-ar.c[2];
    for(const [k,w] of [['av',av],['ar',ar]]){for(const o of roues[k])transformPrimitive(o.p,T(-w.c[0],-w.c[1],-w.c[2]));pl.push([0,+w.c[1].toFixed(3),+w.c[2].toFixed(3),k==='av'?1:0,0,'roue_'+k])}
  }else{
    const W={FL:cR('FL'),FR:cR('FR'),RL:cR('RL'),RR:cR('RR')};r0=W.FL.r;emp=(W.FL.c[2]+W.FR.c[2])/2-(W.RL.c[2]+W.RR.c[2])/2;voie=W.FL.c[0]-W.FR.c[0];
    for(const k of ['FL','FR','RL','RR'])pl.push([+W[k].c[0].toFixed(3),+W[k].c[1].toFixed(3),+W[k].c[2].toFixed(3),k[0]==='F'?1:0,k[1]==='L'?1:0,k[0]==='F'?'roue_av':'roue_ar']);
    for(const o of roues.FL)transformPrimitive(o.p,T(-W.FL.c[0],-W.FL.c[1],-W.FL.c[2]));
    for(const o of roues.RL)transformPrimitive(o.p,T(-W.RL.c[0],-W.RL.c[1],-W.RL.c[2]));
    roues.av=roues.FL;roues.ar=roues.RL;
  }
  // La version lointaine, avant de toucher aux matières : la caisse (sans l'habitacle) et toutes les roues à leur place.
  const pourLoin=[];
  const estPeint=o=>!!(M.peint&&o.p.getMaterial()&&M.peint.mat.test(o.p.getMaterial().getName())&&!(M.peint.sauf&&M.peint.sauf.test(o.nom)));
  for(const o of gard)if(!/interior|seat|dashboard|steering|mirror_r|rearview/i.test(o.nom))pourLoin.push({p:detacher(doc,o.p),peint:estPeint(o)});
  for(const w of pl){const src=w[5]==='roue_av'?roues.av:roues.ar, g=w[4]||moto;for(const o of src){const q=detacher(doc,o.p);if(!g)transformPrimitive(q,RY(Math.PI));transformPrimitive(q,T(w[0],w[1],w[2]));pourLoin.push({p:q,peint:false})}}
  const L=await lointain(doc,pourLoin,moto?.22:.13);
  for(const o of pourLoin)o.p.dispose();
  // La carrosserie peinte : sa propre matière, blanche (la teinte de chaque voiture la colore). Marquée dans ses extras : sinon,
  // copie d'une matière à texture (la citadine), dedup la refondait dans l'originale et la teinte ne prenait plus.
  let peinte=null;
  for(const o of gard)if(estPeint(o)){if(!peinte){peinte=o.p.getMaterial().clone().setName('peinture-'+M.id).setExtras({peinture:true});if(!peinte.getBaseColorTexture())peinte.setBaseColorFactor([1,1,1,1])}o.p.setMaterial(peinte)}
  // Le guidon (moto) : fourche et guidon tournent autour de la colonne, du haut de la fourche vers la roue avant.
  let guidon=[], pivot=null, chasse=null;
  if(M.guidon){guidon=gard.filter(o=>o.ch.some(x=>M.guidon.test(x)));gard=gard.filter(o=>!guidon.includes(o));
    const bg=boite(guidon.map(o=>o.p)), av=pl.find(w=>w[3]);pivot=[0,+bg.max[1].toFixed(3),+(bg.max[2]-(bg.max[2]-bg.min[2])*.55).toFixed(3)];
    const ay=pivot[1]-av[1], az=pivot[2]-av[2], l=Math.hypot(ay,az);chasse=+Math.atan2(-az/l,ay/l).toFixed(3)}
  // Allégées (les bords verrouillés : aucune fente), sans tangentes (three.js les calcule) ni second jeu d'UV inutile.
  const alleger=p=>{
    for(const sem of ['TANGENT','TEXCOORD_1','COLOR_0'])if(p.getAttribute(sem)&&!(sem==='TEXCOORD_1'&&utiliseUV1(p.getMaterial())))p.setAttribute(sem,null);
    const n=p.getIndices()?p.getIndices().getCount()/3:0;if(n<260)return;
    const pos=p.getAttribute('POSITION').getArray(), idx=Uint32Array.from(p.getIndices().getArray());
    const [res]=MeshoptSimplifier.simplify(idx,Float32Array.from(pos),3,Math.floor(idx.length*(moto?.7:.55)/3)*3,.0035,['LockBorder']);
    compacter(doc,p,res);
  };
  for(const o of gard)alleger(o.p);for(const o of roues.av.concat(roues.ar||[]))alleger(o.p);
  ajouter('corps',gard.map(o=>o.p));
  ajouter('roue_av',roues.av.map(o=>o.p));if(roues.ar)ajouter('roue_ar',roues.ar.map(o=>o.p));
  if(guidon.length)ajouter('guidon',guidon.map(o=>o.p));
  const loinM=doc.createMaterial('loin').setRoughnessFactor(.5).setMetallicFactor(.15);L.q.setMaterial(loinM);ajouter('loin',[L.q]);
  // Le conducteur : à gauche, sur le siège avant (au milieu de la selle pour une moto).
  const bC=boite(gard.map(o=>o.p)), larg=bC.max[0]-bC.min[0], haut=bC.max[1];
  let siege;
  // (à moto, au milieu de la selle, avancé de « selle » pour que les mains tiennent les poignées)
  if(moto)siege=[0,+(r0*.78).toFixed(3),+(-emp*.02+(M.selle||0)).toFixed(3)];
  // La place du conducteur = la racine de son personnage assis (dans Driving_Loop, le bassin est 0,56 m au-dessus de la racine
  // et 0,31 m derrière elle) : le bassin sur l'assise du siège avant (le bas des sièges + 0,3 m), 0,43 m derrière son bord.
  else{const st=gard.filter(o=>/seat/i.test(o.nom)), bs=st.length?boite(st.map(o=>o.p)):null;
    siege=bs?[+(Math.max(.25,bs.max[0]*.5)).toFixed(3),+(bs.min[1]-.26).toFixed(3),+(bs.max[2]-.12).toFixed(3)]:[+(larg*.21).toFixed(3),+(r0*.55-.28).toFixed(3),+(.35).toFixed(3)]}
  noeud.setExtras({cat:moto?'moto':'auto',long:+(bA.max[2]-bA.min[2]).toFixed(3),larg:+larg.toFixed(3),haut:+haut.toFixed(3),emp:+emp.toFixed(3),voie:+voie.toFixed(3),r:+r0.toFixed(3),
    roues:pl,siege,pivot,chasse,peinture:peinte?peinte.getName():null,...(M.poignees?{poignees:M.poignees,penche:M.penche}:{})});
  // Le reste du fichier d'origine part ; seul notre nœud reste dans la scène.
  for(const n of R.listNodes())if(n!==noeud&&!n.getName().startsWith(M.id+'-'))n.dispose();
  sc.addChild(noeud);
  // Les noms des matières et des textures portent le véhicule (les atlas identiques se retrouveront par dedup).
  for(const t of R.listTextures())t.setURI('');
  const tri=me=>me.listPrimitives().reduce((s,p)=>s+(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3,0);
  console.log(M.id.padEnd(11),'×'+s.toFixed(4),'L',+(bA.max[2]-bA.min[2]).toFixed(2),'l',+larg.toFixed(2),'h',+haut.toFixed(2),'emp',+emp.toFixed(2),'voie',+voie.toFixed(2),'r',+r0.toFixed(2),
    '| près',noeud.listChildren().filter(c=>!/-loin$/.test(c.getName())).reduce((s,c)=>s+tri(c.getMesh()),0),'tri | loin',L.tri,'tri (de',L.de+')',peinte?'| peinture':'');
  return doc;
}
const docs=[];for(const M of MODELES){try{docs.push(await preparer(M))}catch(e){console.log('ÉCHEC',M.id,e.message)}}
const out=docs[0], scene=out.getRoot().listScenes()[0];
for(const d of docs.slice(1)){const map=mergeDocuments(out,d);for(const s of d.getRoot().listScenes()){const s2=map.get(s);for(const n of s2.listChildren())scene.addChild(n);s2.dispose()}}
out.getRoot().getAsset().extras={licence:'CC BY 4.0 — voir 3d/ville/LICENCE.txt'};
await out.transform(dedup(),join({keepMeshes:true,keepNamed:true}),prune({keepAttributes:true}));
await out.transform(textureCompress({encoder:sharp,targetFormat:'webp',resize:[512,512],quality:80}));
await out.transform(quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:12,quantizeColor:8,quantizeGeneric:8}),prune({keepAttributes:true}),unpartition());
out.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
await io.write(SOR,out);
const R=out.getRoot();console.log('textures',R.listTextures().length,'matières',R.listMaterials().length,'vehicules',Math.round(fs.statSync(SOR).size/1024),'Ko');
