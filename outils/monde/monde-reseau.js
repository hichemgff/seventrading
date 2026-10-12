/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — l'open world (outils/monde/). Chaque trader dans le monde publie sa présence dans
   monde/{uid} : pseudo (« Un trader » pour un profil privé), skin, position, orientation, geste, heure.
   Une écriture par seconde au plus quand il bouge, un battement toutes les 12 s sinon ; on écoute la
   collection et on dessine les autres, leur pseudo au-dessus de la tête. Règle Firestore attendue :
     match /monde/{uid} {
       allow read: if connecte();
       allow write: if connecte() && request.auth.uid == uid
         && request.resource.data.keys().hasOnly(['p','s','x','y','z','r','g','t','v']);
       allow delete: if connecte() && request.auth.uid == uid;
     }
   Tant qu'elle manque, le monde reste jouable seul (S.reseauKo).
   ══════════════════════════════════════════════════════════════════════ */
function mdReseauDemarrer(S){
  var F=window.fbFns, db=window.fbDb, u=window.fbAuth&&fbAuth.currentUser;
  if(!F||!db||!u||!F.onSnapshot){S.reseauKo=!u?false:true;return}
  S.uid=u.uid;S.res={t:0,bat:0,x:null,z:null,r:null};
  var d=getUserData()||{};S.pseudoPub=(d.social&&d.social.prive)?'Un trader':mdPseudo();
  try{
    S.resOff=F.onSnapshot(F.collection(db,'monde'),function(snap){
      var vus={};
      snap.forEach(function(doc){
        if(doc.id===S.uid)return;
        var v=doc.data()||{};
        if(!(v.t>Date.now()-45000))return;
        vus[doc.id]=1;mdAutre(S,doc.id,v);
      });
      Object.keys(S.autres).forEach(function(k){if(!vus[k])mdAutreRetirer(S,k)});
      mdNbJoueurs(S);
    },function(){S.reseauKo=true;mdNbJoueurs(S)});
  }catch(e){S.reseauKo=true}
  mdReseauPousser(S,true);
  var bye=function(){mdReseauQuitter(S)};
  window.addEventListener('pagehide',bye);S.off.push(function(){window.removeEventListener('pagehide',bye)});
}
function mdReseauStop(S){
  if(S.resOff){try{S.resOff()}catch(_){}S.resOff=null}
  mdReseauQuitter(S);
}
function mdReseauQuitter(S){
  var F=window.fbFns, db=window.fbDb;if(!F||!db||!S.uid||S.reseauKo)return;
  try{F.deleteDoc(F.doc(db,'monde',S.uid)).catch(function(){})}catch(_){}
}
function mdReseauPousser(S,force){
  var F=window.fbFns, db=window.fbDb;if(!F||!db||!S.uid||S.reseauKo)return;
  var P=S.p, now=Date.now(), R=S.res;
  // En selle, dans un char ou à la barre, on publie la place et le cap de la monture (chez les autres, ton personnage y est).
  var V=S.vh&&S.vh.moi, B=S.barre, px=B?B.x:V?V.x:P.x, pz=B?B.z:V?V.z:P.z, py=V?V.y:P.y, pr=B?B.ry:V?V.ry:P.ry;
  var g=B&&typeof mdBarreCode==='function'?mdBarreCode(S):V&&typeof mdvhCode==='function'?mdvhCode(S):P.nage&&typeof mdNageCode==='function'?mdNageCode(S):(S.geste||'');
  var bouge=R.x==null||Math.hypot(px-R.x,pz-R.z)>.25||Math.abs(pr-R.r)>.15||g!==R.g;
  if(!force&&!(bouge&&now-R.t>1000)&&now-R.t<12000)return;
  R.t=now;R.x=px;R.z=pz;R.r=pr;R.g=g;
  var o={p:String(S.pseudoPub||'Un trader').slice(0,40),s:mdSkinCode(S.skin,S.app),x:Math.round(px*10)/10,y:Math.round(py*10)/10,z:Math.round(pz*10)/10,r:Math.round(pr*100)/100,g:g,t:now,v:1};
  try{F.setDoc(F.doc(db,'monde',S.uid),o).catch(function(){S.reseauKo=true;mdNbJoueurs(S)})}catch(_){S.reseauKo=true}
}
function mdAutre(S,uid,v){
  var o=S.autres[uid];
  if(!o){
    var L=mdSkinLire(v.s);
    o=S.autres[uid]={uid:uid,x:v.x,z:v.z,y:v.y,r:v.r,tx:v.x,tz:v.z,ty:v.y,tr:v.r,s:v.s,p:v.p,g:v.g,v:0,acc:0};
    o.obj=mdPerso(L.skin,L.app);S.scene.add(o.obj);
    var e=document.createElement('div');e.className='md-lab joueur';S.lab.appendChild(e);
    o.lab={x:v.x,y:v.y+2.3,z:v.z,prio:5,dmax:140,cls:'joueur',html:'',el:e,vu:false};S.labels.push(o.lab);
  }
  if(v.s!==o.s){var L2=mdSkinLire(v.s);mdPersoJeter(o.obj);o.obj=mdPerso(L2.skin,L2.app);S.scene.add(o.obj);o.s=v.s}
  o.tx=v.x;o.tz=v.z;o.ty=v.y;o.tr=v.r;o.p=v.p;o.g=v.g;o.t=v.t;o.vu=true;
  o.lab.el.innerHTML='<b>'+mdE(o.p)+'</b><em>'+mdE(mdSkin(o.s).nom)+'</em>';o.lab.bw=0;
}
function mdAutreRetirer(S,uid){
  var o=S.autres[uid];if(!o)return;
  if(o.bat&&typeof mdBarreAutreFin==='function')mdBarreAutreFin(S,o);
  mdPersoJeter(o.obj);if(o.lab){o.lab.el.remove();S.labels=S.labels.filter(function(l){return l!==o.lab})}
  delete S.autres[uid];
}
function mdNbJoueurs(S){var n=document.getElementById('md-nb-j');if(n)n.textContent=String(1+Object.keys(S.autres).length)}
function mdReseauFrame(S,dt){
  mdReseauPousser(S,false);
  // Les autres s'animent à plein régime de près, plus rarement au loin, pas du tout hors de l'écran (ni au-delà de 260 m).
  var T=THREE, C=S.cam, fr=S.frustum||(S.frustum=new T.Frustum()), m4=S.m4||(S.m4=new T.Matrix4()), sp=S.sphere||(S.sphere=new T.Sphere(new T.Vector3(),1.3));
  C.updateMatrixWorld();m4.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);fr.setFromProjectionMatrix(m4);
  Object.keys(S.autres).forEach(function(k){
    var o=S.autres[k], k1=Math.min(1,dt*6), ox=o.x, oz=o.z;
    // En selle, entre deux nouvelles, il continue sur sa lancée (sa vitesse est dans g).
    if(o.vh&&o.vh.v){o.tx+=Math.sin(o.tr)*o.vh.v*dt;o.tz+=Math.cos(o.tr)*o.vh.v*dt}
    if(o.bat){var Lb=typeof mdBarreLire==='function'?mdBarreLire(o.g):null;if(Lb&&Lb.v){o.tx+=Math.sin(o.tr)*Lb.v*dt;o.tz+=Math.cos(o.tr)*Lb.v*dt}}
    o.x+=(o.tx-o.x)*k1;o.z+=(o.tz-o.z)*k1;o.y+=(o.ty-o.y)*k1;
    var dr=((o.tr-o.r+Math.PI*3)%(Math.PI*2))-Math.PI;o.r+=dr*k1;
    var v=Math.hypot(o.x-ox,o.z-oz)/Math.max(dt,1e-3);o.v+=(v-o.v)*Math.min(1,dt*5);
    var auVolant=typeof mdvhAutre==='function'&&mdvhAutre(S,o,dt);
    var aLaBarre=!auVolant&&typeof mdBarreAutre==='function'&&mdBarreAutre(S,o,dt);
    if(!auVolant&&!aLaBarre){o.obj.position.set(o.x,o.y,o.z);o.obj.rotation.y=o.r}
    var d=Math.hypot(o.x-C.position.x,o.z-C.position.z);sp.center.set(o.x,o.y+.9,o.z);
    o.obj.visible=d<260;o.acc+=dt;
    var pas=d<45?0:d<110?1/20:1/8;
    if(o.obj.visible&&fr.intersectsSphere(sp)&&o.acc>=pas){mdAnimer(o.obj,o.acc,auVolant||aLaBarre?0:o.v,false,auVolant?(typeof mdvhGeste==='function'?mdvhGeste(o.vh.id):'conduite'):aLaBarre?'barre':(o.g||null),S.t);o.acc=0}
    o.lab.x=o.x;o.lab.y=o.y+2.3;o.lab.z=o.z;
  });
}
