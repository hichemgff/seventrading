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
  var bouge=R.x==null||Math.hypot(P.x-R.x,P.z-R.z)>.25||Math.abs(P.ry-R.r)>.15;
  if(!force&&!(bouge&&now-R.t>1000)&&now-R.t<12000)return;
  R.t=now;R.x=P.x;R.z=P.z;R.r=P.ry;
  var o={p:String(S.pseudoPub||'Un trader').slice(0,40),s:S.skin.id,x:Math.round(P.x*10)/10,y:Math.round(P.y*10)/10,z:Math.round(P.z*10)/10,r:Math.round(P.ry*100)/100,g:S.geste||'',t:now,v:1};
  try{F.setDoc(F.doc(db,'monde',S.uid),o).catch(function(){S.reseauKo=true;mdNbJoueurs(S)})}catch(_){S.reseauKo=true}
}
function mdAutre(S,uid,v){
  var o=S.autres[uid];
  if(!o){
    o=S.autres[uid]={uid:uid,x:v.x,z:v.z,y:v.y,r:v.r,tx:v.x,tz:v.z,ty:v.y,tr:v.r,s:v.s,p:v.p,g:v.g,v:0};
    o.obj=mdPerso(mdSkin(v.s).look);S.scene.add(o.obj);
    var e=document.createElement('div');e.className='md-lab joueur';S.lab.appendChild(e);
    o.lab={x:v.x,y:v.y+2.3,z:v.z,prio:5,dmax:140,cls:'joueur',html:'',el:e,vu:false};S.labels.push(o.lab);
  }
  if(v.s!==o.s){S.scene.remove(o.obj);o.obj=mdPerso(mdSkin(v.s).look);S.scene.add(o.obj);o.s=v.s}
  o.tx=v.x;o.tz=v.z;o.ty=v.y;o.tr=v.r;o.p=v.p;o.g=v.g;o.t=v.t;o.vu=true;
  o.lab.el.innerHTML='<b>'+mdE(o.p)+'</b><em>'+mdE(mdSkin(o.s).nom)+'</em>';o.lab.bw=0;
}
function mdAutreRetirer(S,uid){
  var o=S.autres[uid];if(!o)return;
  S.scene.remove(o.obj);if(o.lab){o.lab.el.remove();S.labels=S.labels.filter(function(l){return l!==o.lab})}
  delete S.autres[uid];
}
function mdNbJoueurs(S){var n=document.getElementById('md-nb-j');if(n)n.textContent=String(1+Object.keys(S.autres).length)}
function mdReseauFrame(S,dt){
  mdReseauPousser(S,false);
  Object.keys(S.autres).forEach(function(k){
    var o=S.autres[k], k1=Math.min(1,dt*6), ox=o.x, oz=o.z;
    o.x+=(o.tx-o.x)*k1;o.z+=(o.tz-o.z)*k1;o.y+=(o.ty-o.y)*k1;
    var dr=((o.tr-o.r+Math.PI*3)%(Math.PI*2))-Math.PI;o.r+=dr*k1;
    var v=Math.hypot(o.x-ox,o.z-oz)/Math.max(dt,1e-3);o.v+=(v-o.v)*Math.min(1,dt*5);
    o.obj.position.set(o.x,o.y,o.z);o.obj.rotation.y=o.r;
    mdAnimer(o.obj,dt,o.v,false,o.g||null,S.t);
    o.lab.x=o.x;o.lab.y=o.y+2.3;o.lab.z=o.z;
  });
}
