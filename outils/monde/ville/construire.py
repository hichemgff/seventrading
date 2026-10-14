# Le monde Minotor — fabrique la nature du décor (3d/ville/nature.glb) et ses textures, à partir de kits CC0. La cité
# antique, elle, est faite en code (outils/monde/monde-ville.js) ; ses textures se fabriquent avec outils/monde/antique/.
#
# Sources (CC0 1.0, à télécharger à part, voir LISEZMOI.md) :
#   Stylized Nature MegaKit [Standard] (Quaternius) — arbres, pins, buissons, fleurs, herbes, rochers
#   Poly Haven (textures CC0)                       — pelouse, colline, sable, roche, dalles de marbre
#
# Sortie (avant compression par compresser.mjs) :
#   nature.glb  : une pièce = un nœud, ses primitives nommées par matière (écorce, feuilles, aiguilles…)
#   tx/*        : les textures réduites (JPEG ; WebP avec transparence pour le feuillage)
#
#   python3 -I construire.py <Nature glTF> <Nature Textures> <Poly Haven> <sortie>
import json,struct,os,sys
import numpy as np
from PIL import Image

NAT,NATX,PH,OUT=sys.argv[1:5]
os.makedirs(OUT+'/tx',exist_ok=True)
CT={5126:np.float32,5123:np.uint16,5121:np.uint8,5125:np.uint32,5122:np.int16,5120:np.int8}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class Gltf:
    def __init__(s,path):
        s.dir=os.path.dirname(path);s.js=json.load(open(path))
        s.buf=[open(os.path.join(s.dir,b['uri']),'rb').read() for b in s.js['buffers']]
    def acc(s,i):
        a=s.js['accessors'][i];bv=s.js['bufferViews'][a['bufferView']];dt=np.dtype(CT[a['componentType']]);n=NC[a['type']]
        st=bv.get('byteStride',dt.itemsize*n);o=bv.get('byteOffset',0)+a.get('byteOffset',0);raw=s.buf[bv['buffer']]
        if st==dt.itemsize*n: arr=np.frombuffer(raw,dtype=dt,count=a['count']*n,offset=o).reshape(a['count'],n)
        else: arr=np.stack([np.frombuffer(raw,dtype=dt,count=n,offset=o+k*st) for k in range(a['count'])])
        arr=arr.astype(np.float32) if a['componentType']==5126 else arr.copy()
        if a.get('normalized'):arr=arr.astype(np.float32)/float(np.iinfo(dt).max)
        return arr
def mat4(n):
    if 'matrix' in n:return np.array(n['matrix'],dtype=np.float64).reshape(4,4).T
    t=n.get('translation',[0,0,0]);q=n.get('rotation',[0,0,0,1]);sc=n.get('scale',[1,1,1]);x,y,z,w=q
    R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
    M=np.eye(4);M[:3,:3]=R*np.array(sc);M[:3,3]=t;return M

# Une pièce : ses primitives par matière, sommets dans le repère de la pièce (transformations des nœuds appliquées).
def lire_piece(path,renomme):
    g=Gltf(path);js=g.js;prims={}
    def visite(ni,M):
        n=js['nodes'][ni];M2=M@mat4(n)
        if 'mesh' in n:
            for p in js['meshes'][n['mesh']]['primitives']:
                a=p['attributes'];P=g.acc(a['POSITION']);N=g.acc(a['NORMAL']) if 'NORMAL' in a else np.zeros_like(P);UV=g.acc(a['TEXCOORD_0']) if 'TEXCOORD_0' in a else np.zeros((len(P),2),np.float32)
                I=g.acc(p['indices']).reshape(-1).astype(np.int64) if 'indices' in p else np.arange(len(P))
                P=(np.c_[P,np.ones(len(P))]@M2.T)[:,:3];Nm=np.linalg.inv(M2[:3,:3]).T;N=N@Nm.T;N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
                mn=js['materials'][p['material']]['name'] if 'material' in p else 'defaut'
                k=renomme(mn)
                if k is None:continue
                if k in prims:
                    a0=prims[k];I=I+len(a0[0]);prims[k]=(np.vstack([a0[0],P]),np.vstack([a0[1],N]),np.vstack([a0[2],UV]),np.concatenate([a0[3],I]))
                else:prims[k]=(P.astype(np.float32),N.astype(np.float32),UV.astype(np.float32),I)
        for c in n.get('children',[]):visite(c,M2)
    for r in js['scenes'][js.get('scene',0)]['nodes']:visite(r,np.eye(4))
    return prims

class Ecrivain:
    def __init__(s):s.js={'asset':{'version':'2.0','generator':'Minotor ville/construire.py'},'buffers':[],'bufferViews':[],'accessors':[],'nodes':[],'meshes':[],'materials':[],'scenes':[{'nodes':[]}],'scene':0};s.bin=bytearray();s.mats={}
    def vue(s,data,cible=None):
        while len(s.bin)%4:s.bin.append(0)
        o=len(s.bin);s.bin+=data;v={'buffer':0,'byteOffset':o,'byteLength':len(data)}
        if cible:v['target']=cible
        s.js['bufferViews'].append(v);return len(s.js['bufferViews'])-1
    def acc(s,arr,typ,ct,cible=None,minmax=False):
        a=np.ascontiguousarray(arr);bv=s.vue(a.tobytes(),cible)
        d={'bufferView':bv,'componentType':ct,'count':int(a.shape[0]),'type':typ}
        if minmax:d['min']=[float(x) for x in a.reshape(a.shape[0],-1).min(0)];d['max']=[float(x) for x in a.reshape(a.shape[0],-1).max(0)]
        s.js['accessors'].append(d);return len(s.js['accessors'])-1
    def mat(s,nom):
        if nom not in s.mats:s.js['materials'].append({'name':nom,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.8}});s.mats[nom]=len(s.js['materials'])-1
        return s.mats[nom]
    def piece(s,nom,prims):
        P=[]
        for k,(Ps,Ns,UV,I) in prims.items():
            if not len(I):continue
            ind=I.astype(np.uint16 if len(Ps)<65535 else np.uint32)
            P.append({'attributes':{'POSITION':s.acc(Ps,'VEC3',5126,34962,True),'NORMAL':s.acc(Ns,'VEC3',5126,34962),'TEXCOORD_0':s.acc(UV,'VEC2',5126,34962)},
                      'indices':s.acc(ind,'SCALAR',5123 if ind.dtype==np.uint16 else 5125,34963),'material':s.mat(k)})
        s.js['meshes'].append({'name':nom,'primitives':P});s.js['nodes'].append({'name':nom,'mesh':len(s.js['meshes'])-1});s.js['scenes'][0]['nodes'].append(len(s.js['nodes'])-1)
    def fin(s,path):
        while len(s.bin)%4:s.bin.append(0)
        s.js['buffers']=[{'byteLength':len(s.bin)}]
        j=json.dumps(s.js,separators=(',',':')).encode()
        while len(j)%4:j+=b' '
        out=struct.pack('<III',0x46546C67,2,12+8+len(j)+8+len(s.bin))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(s.bin),0x004E4942)+bytes(s.bin)
        open(path,'wb').write(out);return len(out)

# ── La nature ──
# Les arbres les plus légers (3 000 à 3 600 triangles) : deux feuillus, deux pins, un arbre mort (simplifié à la compression).
PIECES_NAT=['CommonTree_3','CommonTree_5','Pine_2','Pine_5','DeadTree_1',
  'Bush_Common','Bush_Common_Flowers','Flower_3_Group','Flower_4_Group','Grass_Common_Short','Grass_Common_Tall','Grass_Wispy_Short','Plant_1_Big','Fern_1',
  'Rock_Medium_1','Rock_Medium_2','Rock_Medium_3']
MAT_NAT={'Bark_NormalTree':'ecorce','Bark_DeadTree':'ecorce_morte','Bark_TwistedTree':'ecorce','Leaves_NormalTree':'feuilles','Leaves_Pine':'aiguilles','Leaves_TwistedTree':'feuilles_buisson',
  'Leaves':'feuillage','Flowers':'fleurs','Grass':'herbe','Rocks':'rochers','PathRocks':'rochers','Mushrooms':None}
E=Ecrivain();tri=0
for p in PIECES_NAT:
    prims=lire_piece(os.path.join(NAT,p+'.gltf'),lambda m:MAT_NAT.get(m,'feuillage'));E.piece(p,prims);tri+=sum(len(v[3])//3 for v in prims.values())
print('nature.glb',E.fin(OUT+'/nature.glb')//1024,'Ko',len(PIECES_NAT),'pièces',tri,'triangles')

# ── Les textures ──
tailles={}
def jpg(src,nom,taille,q=82,mode='RGB'):
    im=Image.open(src).convert(mode)
    if taille and im.size[0]!=taille:im=im.resize((taille,taille),Image.LANCZOS)
    im.save(OUT+'/tx/'+nom,quality=q,optimize=True);tailles[nom]=os.path.getsize(OUT+'/tx/'+nom)
def webp(src,nom,taille,q=82):
    im=Image.open(src).convert('RGBA')
    if taille and im.size[0]!=taille:im=im.resize((taille,taille),Image.LANCZOS)
    im.save(OUT+'/tx/'+nom,'WEBP',quality=q,method=6);tailles[nom]=os.path.getsize(OUT+'/tx/'+nom)
for k,f,t in [('ecorce','Bark_NormalTree',512),('ecorce_morte','Bark_DeadTree',512),('rochers','Rocks_Diffuse',512)]:jpg(os.path.join(NATX,f+'.png'),k+'.jpg',t,82)
for k,f,t in [('feuilles','Leaves_NormalTree_C',512),('aiguilles','Leaf_Pine_C',256),('feuilles_buisson','Leaves_TwistedTree_C',256),('feuillage','Leaves',512),('fleurs','Flowers',512),('herbe','Grass',256)]:webp(os.path.join(NATX,f+'.png'),k+'.webp',t,84)
for k,f in [('sol_herbe','leafy_grass'),('sol_colline','rocky_terrain_02'),('sol_sable','sand_01'),('sol_roche','rock_05'),('sol_place','marble_01')]:
    jpg(os.path.join(PH,f+'_d.jpg'),k+'.jpg',1024,80)
    if k in ('sol_roche','sol_place','sol_herbe','sol_sable'):jpg(os.path.join(PH,f+'_n.jpg'),k+'_n.jpg',512,86)
print('textures',len(tailles),'total Ko',round(sum(tailles.values())/1024))
for k in sorted(tailles):print('  ',k,round(tailles[k]/1024),'Ko')
