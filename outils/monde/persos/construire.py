# Le monde Minotor — fabrique les personnages (3d/persos/) à partir des packs CC0 de Quaternius.
#
# Sources (CC0 1.0, à télécharger à part, voir LISEZMOI.md) :
#   Universal Base Characters [Standard]          — têtes, yeux, sourcils, coiffures (rattachées à l'os de la tête)
#   Modular Character Outfits - Fantasy [Standard] — tenues Paysan et Rôdeur, homme et femme
#   Universal Animation Library [Standard]          — Unreal Engine/AL_Standard.fbx converti en glTF (FBX2glTF)
#   Universal Animation Library 2 [Standard]        — Unreal-Godot/UAL2_Standard.glb
#
# Sortie (avant compression par compresser.mjs) :
#   persos-h.glb, persos-f.glb : un squelette de 65 os et les pièces, regroupées par matière
#                                (une pièce = un seul maillage animé, donc un seul dessin)
#   anims.glb                  : les animations, sur le squelette des bibliothèques (re-ciblées au chargement)
#   tx/*.jpg                   : les textures, réduites et en atlas (peau : tête + mains ; cheveux : les deux planches)
#
#   python3 -I construire.py <dossier des packs dézippés> <dossier de sortie>
import json,struct,os,sys,math
import numpy as np
from PIL import Image

SRC=sys.argv[1] if len(sys.argv)>1 else '.'
OUT=sys.argv[2] if len(sys.argv)>2 else 'sortie'
os.makedirs(OUT+'/tx',exist_ok=True)
UBC=SRC+'/Universal Base Characters[Standard]/'
BASE=UBC+'Base Characters/Godot - UE/'
TEXB=UBC+'Base Characters/Textures/'
CHEV=UBC+'Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)/'
MCO=SRC+'/Modular Character Outfits - Fantasy[Standard]/'
TEN=MCO+'Exports/glTF (Godot-Unreal)/Outfits/'
TEXO=MCO+'Textures/'

CT={5126:np.float32,5123:np.uint16,5121:np.uint8,5125:np.uint32,5122:np.int16,5120:np.int8}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class Gltf:
    def __init__(s,path):
        s.dir=os.path.dirname(path)
        if path.endswith('.glb'):
            b=open(path,'rb').read();off=12;bins=[]
            while off<len(b):
                cl,ct=struct.unpack('<II',b[off:off+8]);d=b[off+8:off+8+cl]
                if ct==0x4E4F534A:s.js=json.loads(d)
                else:bins.append(d)
                off+=8+cl
            s.buf=[bins[0] if not bf.get('uri') else open(os.path.join(s.dir,bf['uri']),'rb').read() for bf in s.js['buffers']]
        else:
            s.js=json.load(open(path))
            s.buf=[open(os.path.join(s.dir,bf['uri']),'rb').read() for bf in s.js['buffers']]
        s.N=s.js['nodes']
    def acc(s,i,norm=True):
        a=s.js['accessors'][i];bv=s.js['bufferViews'][a['bufferView']];dt=np.dtype(CT[a['componentType']]);n=NC[a['type']]
        st=bv.get('byteStride',dt.itemsize*n);o=bv.get('byteOffset',0)+a.get('byteOffset',0);raw=s.buf[bv['buffer']]
        if st==dt.itemsize*n: arr=np.frombuffer(raw,dtype=dt,count=a['count']*n,offset=o).reshape(a['count'],n)
        else: arr=np.stack([np.frombuffer(raw,dtype=dt,count=n,offset=o+k*st) for k in range(a['count'])])
        arr=arr.copy()
        if a.get('normalized') and norm: arr=arr.astype(np.float32)/float(np.iinfo(dt).max)
        return arr
    def joints(s):
        return [s.N[j]['name'] for j in s.js['skins'][0]['joints']]
    def ibm(s):
        return s.acc(s.js['skins'][0]['inverseBindMatrices']).reshape(-1,4,4)

# Une pièce : des sommets (position, normale, uv, os, poids) et des triangles, dans l'ordre d'os de référence.
class Piece:
    def __init__(s,P,N,UV,J,W,I):s.P,s.N,s.UV,s.J,s.W,s.I=P,N,UV,J,W,I
    def __add__(a,b):
        if b is None:return a
        return Piece(np.vstack([a.P,b.P]),np.vstack([a.N,b.N]),np.vstack([a.UV,b.UV]),np.vstack([a.J,b.J]),np.vstack([a.W,b.W]),np.concatenate([a.I,b.I+len(a.P)]))
    def uv(s,f):
        c=s.UV.copy();c=f(c);return Piece(s.P,s.N,c,s.J,s.W,s.I)
    def garder(s,mt):
        # Garde les triangles choisis (mt : un booléen par triangle) et les sommets qui servent.
        T=s.I.reshape(-1,3)[mt];u=np.unique(T);rm=-np.ones(len(s.P),dtype=np.int64);rm[u]=np.arange(len(u))
        return Piece(s.P[u],s.N[u],s.UV[u],s.J[u],s.W[u],rm[T].reshape(-1))

def piece(g,prim,ordre,skin_ibm=None,ref_ibm=None):
    a=prim['attributes']
    P=g.acc(a['POSITION']).astype(np.float32);N=g.acc(a['NORMAL']).astype(np.float32);UV=g.acc(a['TEXCOORD_0']).astype(np.float32)
    J=g.acc(a['JOINTS_0'],False).astype(np.int64);W=g.acc(a['WEIGHTS_0']).astype(np.float32)
    I=g.acc(prim['indices']).reshape(-1).astype(np.int64) if 'indices' in prim else np.arange(len(P))
    noms=g.joints();rm=np.array([ordre.index(n) for n in noms])
    J=rm[J]
    W=W/np.maximum(W.sum(1,keepdims=True),1e-6)
    return Piece(P,N,UV,J,W,I)

def pieces_du_fichier(path,ordre,filtre=None):
    g=Gltf(path);out={}
    for n in g.N:
        if 'mesh' not in n:continue
        if filtre and not filtre(n['name']):continue
        m=g.js['meshes'][n['mesh']]
        for k,p in enumerate(m['primitives']):
            mat=g.js['materials'][p['material']]['name']
            out.setdefault(n['name'],[]).append((mat,piece(g,p,ordre)))
    return g,out

def squelette(path):
    g=Gltf(path);sk=g.js['skins'][0];J=sk['joints']
    par=g.js and {c:i for i,n in enumerate(g.N) for c in n.get('children',[])}
    os_=[]
    for j in J:
        n=g.N[j];os_.append({'nom':n['name'],'t':n.get('translation',[0,0,0]),'r':n.get('rotation',[0,0,0,1]),'s':n.get('scale',[1,1,1]),'parent':par.get(j)})
    idx={j:i for i,j in enumerate(J)}
    for o in os_:o['parent']=idx.get(o['parent'],-1)
    return os_,g.ibm()

CHAINE=['root','pelvis','spine_01','spine_02','spine_03','neck_01','Head']
def meme_squelette(a,b,tol=1e-4,seulement=None):
    # Mêmes os dans le même ordre ; mêmes poses de repos (toutes, ou seulement la chaîne bassin → tête).
    if [x['nom'] for x in a]!=[y['nom'] for y in b]:return False
    for x,y in zip(a,b):
        if 'leaf' in x['nom'] or 'end' in x['nom']:continue
        if seulement and x['nom'] not in seulement:continue
        if max(abs(p-q) for p,q in zip(x['t'],y['t']))>tol:return False
        if min(max(abs(p-q) for p,q in zip(x['r'],y['r'])),max(abs(p+q) for p,q in zip(x['r'],y['r'])))>tol:return False
    return True

# ── Les textures ──
def img(path,taille,mode='RGB'):
    im=Image.open(path).convert(mode)
    return im.resize((taille,taille),Image.LANCZOS) if taille else im
def jpg(im,nom,q=82):
    im.save(OUT+'/tx/'+nom,quality=q,optimize=True,progressive=False,subsampling=0 if q>=88 else 2)
    return os.path.getsize(OUT+'/tx/'+nom)
def atlas(a,b,nom,q=82):
    w,h=a.size;at=Image.new('RGB',(w*2,h));at.paste(a,(0,0));at.paste(b.resize((w,h),Image.LANCZOS),(w,0));return jpg(at,nom,q)

tailles={}
T1=1024;TN=512
tailles['tenue_paysan_1.jpg']=jpg(img(TEN+'T_Peasant_BaseColor.png',T1),'tenue_paysan_1.jpg',80)
tailles['tenue_paysan_2.jpg']=jpg(img(TEXO+'Peasant/T_Peasant_2_BaseColor.png',T1),'tenue_paysan_2.jpg',80)
tailles['tenue_rodeur_1.jpg']=jpg(img(TEN+'T_Ranger_BaseColor.png',T1),'tenue_rodeur_1.jpg',80)
tailles['tenue_rodeur_3.jpg']=jpg(img(TEXO+'Ranger/T_Ranger_3_BaseColor.png',T1),'tenue_rodeur_3.jpg',80)
tailles['tenue_paysan_n.jpg']=jpg(img(TEN+'T_Peasant_Normal.png',TN),'tenue_paysan_n.jpg',88)
tailles['tenue_rodeur_n.jpg']=jpg(img(TEN+'T_Ranger_Normal.png',TN),'tenue_rodeur_n.jpg',88)
tailles['tenue_paysan_orm.jpg']=jpg(img(TEN+'T_Peasant_ORM.png',TN),'tenue_paysan_orm.jpg',85)
tailles['tenue_rodeur_orm.jpg']=jpg(img(TEN+'T_Ranger_ORM.png',TN),'tenue_rodeur_orm.jpg',85)
# Peau : la tête (planche du corps de base) à gauche, les mains (planche du corps « Regular » des tenues) à droite.
for s,sh,rg in [('h','T_Superhero_Male_Dark.png','T_Regular_Male_Dark_BaseColor.png'),('f','T_Superhero_Female_Dark_BaseColor.png','T_Regular_Female_Dark_BaseColor.png')]:
    tailles['peau_'+s+'.jpg']=atlas(img(TEXB+sh,1024),img(TEN+rg,1024),'peau_'+s+'.jpg',84)
    nsh={'h':'T_Superhero_Male_Normal.png','f':'T_Superhero_Female_Normal.png'}[s];nrg={'h':'T_Regular_Male_Normal.png','f':'T_Regular_Female_Normal.png'}[s]
    tailles['peau_'+s+'_n.jpg']=atlas(img(BASE+nsh,512),img(TEN+nrg,512),'peau_'+s+'_n.jpg',88)
# Cheveux : les deux planches côte à côte (blanches : la couleur vient de la matière).
tailles['cheveux.jpg']=atlas(img(TEXB+'T_Hair_1_BaseColor.png',512),img(TEXB+'T_Hair_2_BaseColor.png',512),'cheveux.jpg',82)
tailles['cheveux_n.jpg']=atlas(img(BASE+'T_Hair_1_Normal.png',512),img(BASE+'T_Hair_2_Normal.png',512),'cheveux_n.jpg',86)
# Les yeux : leurs UV vont jusqu'à 1,2 (texture répétée) ; la planche est doublée en largeur et les UV divisés par 2,
# pour rester entre 0 et 1 (la quantification des UV l'exige).
oe=img(TEXB+'T_Eye_Brown.png',256);o2=Image.new('RGB',(512,256));o2.paste(oe,(0,0));o2.paste(oe,(256,0))
tailles['yeux.jpg']=jpg(o2,'yeux.jpg',88)
print('textures',{k:round(v/1024) for k,v in tailles.items()},'total Ko',round(sum(tailles.values())/1024))

# ── Les personnages ──
def gauche(uv):uv[:,0]=uv[:,0]*.5;return uv
def droite(uv):uv[:,0]=.5+uv[:,0]*.5;return uv
def tete_de(corps,ordre):
    # La tête et le cou du corps de base : les triangles dont les trois sommets suivent surtout la tête ou le cou.
    g,pp=pieces_du_fichier(corps,ordre)
    out={}
    for nom,L in pp.items():
        for mat,pc in L:
            if 'Superhero' in mat:
                h=[ordre.index('Head'),ordre.index('neck_01')]
                w=sum(np.where(np.isin(pc.J[:,k],h),pc.W[:,k],0) for k in range(4))
                T=pc.I.reshape(-1,3);mt=(w[T]>.3).all(1)
                out['tete']=pc.garder(mt)
            elif 'Eyes' in mat:out['yeux']=pc
            elif 'Hair' in mat:out['sourcils']=pc.uv(gauche if 'Hair_1' in mat else droite)
    return out

MAILLAGES={}
for sexe,corps,tenues,coiffures in [
    ('h','Superhero_Male_FullBody.gltf',{'paysan':'Male_Peasant.gltf','rodeur':'Male_Ranger.gltf'},
        {'raie':'Hair_SimpleParted.gltf','rase':'Hair_Buzzed.gltf','barbe':'Hair_Beard.gltf'}),
    ('f','Superhero_Female_FullBody.gltf',{'paysan':'Female_Peasant.gltf','rodeur':'Female_Ranger.gltf'},
        {'longs':'Hair_Long.gltf','chignons':'Hair_Buns.gltf','rases':'Hair_BuzzedFemale.gltf'})]:
    OS,IBM=squelette(TEN+tenues['paysan'])
    ordre=[o['nom'] for o in OS]
    # Les tenues : le même squelette. La tête, les yeux, les sourcils, les coiffures : la même chaîne bassin → tête
    # (le corps de base « Superhero » a les bras et les hanches un peu plus larges, on ne lui prend que la tête).
    for f in [TEN+t for t in tenues.values()]+[BASE+corps]+[CHEV+c for c in coiffures.values()]:
        o2,ibm2=squelette(f);tete_seule=not f.startswith(TEN)
        assert meme_squelette(OS,o2,seulement=CHAINE if tete_seule else None),'squelette différent : '+f
        ok=[j for j,o in enumerate(OS) if o['nom'] in CHAINE] if tete_seule else [j for j,o in enumerate(OS) if 'leaf' not in o['nom'] and 'end' not in o['nom']]
        print('   ',os.path.basename(f),'écart des matrices de liaison',float(np.abs(ibm2[ok]-IBM[ok]).max()))
    M={}
    T=tete_de(BASE+corps,ordre)
    def moitie(uv):uv[:,0]=uv[:,0]*.5;return uv
    tete=T['tete'].uv(gauche);M['yeux']=T['yeux'].uv(moitie);sourcils=T['sourcils']
    for k,pc in [('yeux',M['yeux']),('tete',tete),('sourcils',sourcils)]:assert pc.UV.min()>=0 and pc.UV.max()<=1,k+' : UV hors de [0,1]'
    for k,f in tenues.items():
        g,pp=pieces_du_fichier(TEN+f,ordre)
        tenue=None;mains=None;cap=None;epa=None
        for nom,L in pp.items():
            for mat,pc in L:
                if 'Regular' in mat:mains=pc.uv(droite)+mains
                elif 'Hood' in nom:cap=pc
                elif 'Pauldron' in nom:epa=pc
                else:tenue=pc+tenue
        M['peau_'+k]=tete+mains
        M['tenue_'+k]=tenue
        if cap is not None:M['capuche']=cap
        if epa is not None:M['epaulieres']=epa
    # Chaque coiffure porte les sourcils (un seul dessin) ; la barbe se combine avec n'importe laquelle.
    for k,f in coiffures.items():
        g,pp=pieces_du_fichier(CHEV+f,ordre)
        pc=None
        for nom,L in pp.items():
            for mat,p in L:pc=(p.uv(gauche) if 'Hair_1' in mat else p.uv(droite))+pc
        if k=='barbe':M['barbe']=pc
        else:M['cheveux_'+k]=pc+sourcils
    M['sourcils']=sourcils
    # Repères pour les accessoires (dans l'espace de l'os de la tête et du haut du dos) : sommet du crâne, tempes.
    MAILLAGES[sexe]=(OS,IBM,M)
    print(sexe,{k:(len(v.P),len(v.I)//3) for k,v in M.items()},'triangles',sum(len(v.I)//3 for v in M.values()))

# ── L'écriture d'un glTF binaire ──
class Ecrivain:
    def __init__(s):s.js={'asset':{'version':'2.0','generator':'Minotor construire.py'},'buffers':[],'bufferViews':[],'accessors':[],'nodes':[],'meshes':[],'materials':[],'skins':[],'scenes':[{'nodes':[]}],'scene':0};s.bin=bytearray()
    def vue(s,data,cible=None):
        while len(s.bin)%4:s.bin.append(0)
        o=len(s.bin);s.bin+=data;v={'buffer':0,'byteOffset':o,'byteLength':len(data)}
        if cible:v['target']=cible
        s.js['bufferViews'].append(v);return len(s.js['bufferViews'])-1
    def acc(s,arr,typ,ct,cible=None,norm=False,minmax=False):
        a=np.ascontiguousarray(arr);bv=s.vue(a.tobytes(),cible)
        d={'bufferView':bv,'componentType':ct,'count':int(a.shape[0]),'type':typ}
        if norm:d['normalized']=True
        if minmax:d['min']=[float(x) for x in a.reshape(a.shape[0],-1).min(0)];d['max']=[float(x) for x in a.reshape(a.shape[0],-1).max(0)]
        s.js['accessors'].append(d);return len(s.js['accessors'])-1
    def fin(s,path):
        while len(s.bin)%4:s.bin.append(0)
        s.js['buffers']=[{'byteLength':len(s.bin)}]
        for k in ['meshes','materials','skins','animations']:
            if k in s.js and not s.js[k]:del s.js[k]
        j=json.dumps(s.js,separators=(',',':')).encode()
        while len(j)%4:j+=b' '
        out=struct.pack('<III',0x46546C67,2,12+8+len(j)+8+len(s.bin))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(s.bin),0x004E4942)+bytes(s.bin)
        open(path,'wb').write(out);return len(out)

def noeuds_os(E,OS,extras=True):
    base=len(E.js['nodes'])
    for i,o in enumerate(OS):
        n={'name':o['nom'],'translation':[float(x) for x in o['t']],'rotation':[float(x) for x in o['r']]}
        if any(abs(x-1)>1e-5 for x in o['s']):n['scale']=[float(x) for x in o['s']]
        E.js['nodes'].append(n)
    for i,o in enumerate(OS):
        if o['parent']>=0:E.js['nodes'][base+o['parent']].setdefault('children',[]).append(base+i)
    return base

MATS=['peau','yeux','tenue_paysan','tenue_rodeur','cheveux']
def ecrire_perso(sexe):
    OS,IBM,M=MAILLAGES[sexe];E=Ecrivain()
    racine={'name':'Minotor_'+sexe,'children':[]};E.js['nodes'].append(racine)
    b=noeuds_os(E,OS);racine['children'].append(b)
    E.js['skins'].append({'joints':list(range(b,b+len(OS))),'inverseBindMatrices':E.acc(IBM.astype(np.float32).reshape(-1,16),'MAT4',5126),'skeleton':b,'name':'squelette'})
    mats={}
    for k in MATS:
        E.js['materials'].append({'name':k,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.8}});mats[k]=len(E.js['materials'])-1
    for nom,pc in M.items():
        mat=('peau' if nom.startswith('peau') else 'yeux' if nom=='yeux' else nom if nom.startswith('tenue') else 'tenue_rodeur' if nom in('capuche','epaulieres') else 'cheveux')
        # Les sommets au repos, pour poser les accessoires (couronne, cornes) sur le crâne et la cape sur le dos.
        J=pc.J.astype(np.uint8);W=pc.W.astype(np.float32)
        ind=pc.I.astype(np.uint16 if len(pc.P)<65535 else np.uint32)
        prim={'attributes':{'POSITION':E.acc(pc.P,'VEC3',5126,34962,minmax=True),'NORMAL':E.acc(pc.N/np.maximum(np.linalg.norm(pc.N,axis=1,keepdims=True),1e-6),'VEC3',5126,34962),
              'TEXCOORD_0':E.acc(pc.UV,'VEC2',5126,34962),'JOINTS_0':E.acc(J,'VEC4',5121,34962),'WEIGHTS_0':E.acc(W,'VEC4',5126,34962)},
              'indices':E.acc(ind,'SCALAR',5123 if ind.dtype==np.uint16 else 5125,34963),'material':mats[mat]}
        E.js['meshes'].append({'name':nom,'primitives':[prim]})
        E.js['nodes'].append({'name':nom,'mesh':len(E.js['meshes'])-1,'skin':0});racine['children'].append(len(E.js['nodes'])-1)
    E.js['scenes'][0]['nodes']=[0]
    return E.fin(OUT+'/persos-'+sexe+'.glb')
for s in 'hf':print('persos-'+s+'.glb',ecrire_perso(s)//1024,'Ko')
json.dump({s:[o['nom'] for o in MAILLAGES[s][0]] for s in 'hf'},open(OUT+'/os.json','w'))

# ── Les animations ──
# Les deux bibliothèques ont le squelette des personnages (mêmes 65 os, mêmes axes) mais pas leurs proportions :
# on garde les rotations de chaque os et le mouvement du bassin ; au chargement, chaque rotation est appliquée en
# écart à la pose de repos du personnage (re-ciblage), le bassin à l'échelle de ses jambes.
UAL1=sys.argv[3] if len(sys.argv)>3 else SRC+'/AL_UE.glb'
UAL2=sys.argv[4] if len(sys.argv)>4 else SRC+'/Universal Animation Library 2 [Standard]/Unreal-Godot/UAL2_Standard.glb'
CLIPS=sys.argv[5].split(',') if len(sys.argv)>5 else ['Idle_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop','Jump_Start','Jump_Loop','Jump_Land',
    'Dance_Loop','Yes','Idle_FoldArms_Loop','Idle_TalkingPhone_Loop','Idle_Talking_Loop','Driving_Loop','Sitting_Idle_Loop','Swim_Fwd_Loop','Swim_Idle_Loop']
def lire_clips(path,echelle):
    g=Gltf(path);out={}
    for a in g.js.get('animations',[]):
        nom=a['name'].split('|')[-1]
        pistes=[]
        for ch in a['channels']:
            n=g.N[ch['target']['node']].get('name');chemin=ch['target']['path'];s=a['samplers'][ch['sampler']]
            if n=='root' or chemin=='scale' or (chemin=='translation' and n!='pelvis'):continue
            t=g.acc(s['input']).reshape(-1).astype(np.float64);v=g.acc(s['output']).astype(np.float64)
            if chemin=='translation':v=v*echelle
            pistes.append((n,chemin,t,v,s.get('interpolation','LINEAR')))
        if pistes:
            t0=min(p[2][0] for p in pistes)
            out[nom]=[(n,c,t-t0,v,i) for n,c,t,v,i in pistes]
    return out
CL={}
if os.path.exists(UAL2):CL.update(lire_clips(UAL2,1.0))
if os.path.exists(UAL1):CL.update(lire_clips(UAL1,100.0))
print('clips disponibles',len(CL))
OSA,_=squelette(UAL2)
def ecrire_anims():
    E=Ecrivain();b=noeuds_os(E,OSA);E.js['scenes'][0]['nodes']=[b];idx={o['nom']:b+i for i,o in enumerate(OSA)}
    E.js['animations']=[]
    for nom in CLIPS:
        if nom not in CL:print('  absent :',nom);continue
        ch=[];sp=[]
        for n,c,t,v,interp in CL[nom]:
            if n not in idx:continue
            if c=='rotation':v=v/np.linalg.norm(v,axis=1,keepdims=True)
            ti=E.acc(t.astype(np.float32).reshape(-1,1),'SCALAR',5126,minmax=True)
            vo=E.acc(v.astype(np.float32),'VEC4' if c=='rotation' else 'VEC3',5126)
            sp.append({'input':ti,'output':vo,'interpolation':'LINEAR' if interp!='STEP' else 'STEP'});ch.append({'sampler':len(sp)-1,'target':{'node':idx[n],'path':c}})
        E.js['animations'].append({'name':nom,'channels':ch,'samplers':sp})
    return E.fin(OUT+'/anims.glb')
print('anims.glb',ecrire_anims()//1024,'Ko')
