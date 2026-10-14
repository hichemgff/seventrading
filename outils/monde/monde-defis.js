/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — les défis entre traders, les Jeux (outils/monde/). Choix de l'utilisateur : « des courses en voiture
   et en bateau, un classement du monde, les rencontres ; les meilleurs traders du mois ont leur statue dans la Cité » ;
   avec la Grèce antique : la course de chars, la course à cheval, la régate des galères, la traversée à la nage.
   Cinq épreuves contre la montre, chacune avec la même monture pour tous (c'est l'adresse qui compte, pas l'écurie) : la
   course de chars autour de Cnossos, la course à cheval, le sprint du pont jusqu'aux propylées d'une île, la régate du
   port à la barre d'une galère, la traversée à la nage. Des portes balisent le parcours (la prochaine s'allume) ; le chrono part au passage
   de la première et s'arrête à la dernière. Le record de chacun est gardé (users/{uid}.monde.rec, et .recM pour le mois)
   et publié dans defis/{uid} = {p (pseudo, « Un trader » pour un profil privé), s (skin), t {défi: ms} (records),
   m (mois « AAAA-MM »), tm {défi: ms} (records du mois), u}. Le meilleur temps du mois de chaque défi a sa statue de
   bronze dans l'allée des champions, au bord du port. Sans la règle Firestore, les records restent à soi.
   Règle attendue :
     match /defis/{uid} {
       allow read: if connecte();
       allow write: if connecte() && request.auth.uid == uid
         && request.resource.data.keys().hasOnly(['p','s','t','m','tm','u']);
     }
   ══════════════════════════════════════════════════════════════════════ */
// engin : course (le char de course), bai (le cheval bai), bateau, nage ; min : un temps en dessous est impossible (ms).
var MDF_DEFIS=[
  {id:'cite-auto',nom:'La course de chars',sous:'En char de course, autour du grand boulevard de Cnossos',engin:'course',ico:'char',min:14000},
  {id:'cite-moto',nom:'La course à cheval',sous:'Sur un cheval bai, le même tour',engin:'bai',ico:'cheval',min:12000},
  {id:'pont',nom:'Le sprint du pont',sous:'En char, de l’agora de Cnossos aux propylées d’une île',engin:'course',ico:'portique',min:12000},
  {id:'regate',nom:'La régate du port',sous:'À la barre d’une galère, six bouées',engin:'bateau',ico:'barre',min:20000},
  {id:'nage',nom:'La traversée à la nage',sous:'Du bout d’un ponton à la bouée, et retour',engin:'nage',ico:'vague',min:20000}
];
function mdfDefi(id){return MDF_DEFIS.find(function(d){return d.id===id})}
function mdfMois(){return mdmAuj().slice(0,7)}
function mdfTemps(ms){if(!(ms>0))return '—';var s=ms/1000, m=Math.floor(s/60), r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(1).replace('.',',')}

/* Le parcours d'un défi : {depart:{x,z,ry}, portes:[{a:{x,z}, b:{x,z}, eau}]}. */
function mdfParcours(S,id){
  var W=S.W, U=W.hub.urb, E=MD_ETOILE, P=[], porte=function(cx,cz,ux,uz,demi,eau){var lx=-uz, lz=ux;return {a:{x:cx+lx*demi,z:cz+lz*demi},b:{x:cx-lx*demi,z:cz-lz*demi},c:{x:cx,z:cz},ux:ux,uz:uz,eau:!!eau}};
  if(id==='cite-auto'||id==='cite-moto'){
    // Le grand boulevard (le second anneau), dans le sens des aiguilles d'une montre vu du ciel : huit portes, retour à la première.
    var rc=(E.b2[0]+E.b2[1])/2, a0=U.radiales[0]+Math.PI/W.iles.length;
    for(var k=0;k<=8;k++){var a=a0-k*Math.PI/4, cx=Math.cos(a)*rc, cz=Math.sin(a)*rc;P.push(porte(cx,cz,Math.sin(a),-Math.cos(a),(E.b2[1]-E.b2[0])/2+.4))}
    var ad=a0+.16;return {depart:{x:Math.cos(ad)*(rc+1.6),z:Math.sin(ad)*(rc+1.6),ry:Math.atan2(Math.sin(a0),-Math.cos(a0))},portes:P,boucle:true};
  }
  if(id==='pont'){
    var il=W.iles[0], B=W.ponts.find(function(p){return p.ile===il.id}), Pt=S.enseignes&&S.enseignes.portiques.find(function(q){return q.ile===il.id});if(!B)return null;
    var ux=B.ux, uz=B.uz;
    [E.b1[1]+8,E.b2[1]+10,E.quai[1]+6].forEach(function(r){P.push(porte(ux*r,uz*r,ux,uz,E.avenue/2+.5))});
    P.push(porte(B.x0+ux*B.L*.5,B.z0+uz*B.L*.5,ux,uz,4.6));
    var fx=Pt?Pt.x:B.x1+ux*10, fz=Pt?Pt.z:B.z1+uz*10;P.push(porte(fx,fz,ux,uz,4.6));
    // (sur la voie de droite de l'avenue, avant les montures attachées)
    return {depart:{x:ux*(E.b1[1]+2)-uz*1.8,z:uz*(E.b1[1]+2)+ux*1.8,ry:Math.atan2(ux,uz)},portes:P};
  }
  if(id==='regate'){
    var po=U.ports[0], c=Math.cos(po.a), s=Math.sin(po.a), R0=245, ra=55, rt=36;
    for(var k2=0;k2<=6;k2++){var th=Math.PI-k2*Math.PI/3, u=R0+Math.cos(th)*ra, v=Math.sin(th)*rt, x=c*u-s*v, z=s*u+c*v;
      var du=-Math.sin(th)*ra*-1, dv=Math.cos(th)*rt*-1, dx=c*du-s*dv, dz=s*du+c*dv, l=Math.hypot(dx,dz)||1;P.push(porte(x,z,dx/l,dz/l,8,true))}
    return {depart:null,portes:P,boucle:true,port:po};
  }
  if(id==='nage'){
    var p1=U.ports[1]||U.ports[0], c1=Math.cos(p1.a), s1=Math.sin(p1.a), tip=p1.r+34;
    P.push(porte(c1*(tip+4),s1*(tip+4),c1,s1,5,true));P.push(porte(c1*(tip+55),s1*(tip+55),c1,s1,5,true));P.push(porte(c1*(tip+4),s1*(tip+4),-c1,-s1,5,true));
    return {depart:{x:c1*(tip-2),z:s1*(tip-2),ry:Math.atan2(c1,s1)},portes:P};
  }
  return null;
}

/* ── Les portes : deux poteaux et un bandeau (sur l'eau : deux bouées et leur feu), la prochaine s'allume. ── */
var MDF_MATS=null;
function mdfMats(){
  if(MDF_MATS)return MDF_MATS;var T=THREE;
  MDF_MATS={poteau:new T.MeshStandardMaterial({color:0x2A2D33,metalness:.5,roughness:.4}),
    vive:new T.MeshBasicMaterial({color:0x4BE08A}),suite:new T.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:.55}),eteinte:new T.MeshBasicMaterial({color:0x8A8F98,transparent:true,opacity:.35}),
    voile:new T.MeshBasicMaterial({color:0x4BE08A,transparent:true,opacity:.12,side:T.DoubleSide,depthWrite:false}),
    bouee:new T.MeshStandardMaterial({color:0xF2555A,roughness:.5}),boueeB:new T.MeshStandardMaterial({color:0xF2F2F4,roughness:.5})};
  return MDF_MATS;
}
function mdfPortesPoser(S,R){
  var T=THREE, M=mdfMats(), g=new T.Group();g.name='mdf-portes';
  R.portes.forEach(function(p,i){
    if(R.boucle&&i===R.portes.length-1)return;   // (la dernière porte d'une boucle est la première)
    var q=new T.Group(), L=Math.hypot(p.b.x-p.a.x,p.b.z-p.a.z), ry=Math.atan2(p.ux,p.uz), y0=p.eau?0:mdSolMarche(S.W,p.c.x,p.c.z).y;
    if(p.eau){[p.a,p.b].forEach(function(e,j){var b=new T.Mesh(new T.CylinderGeometry(.55,.65,1.3,16),j?M.boueeB:M.bouee);b.position.set(e.x,.25,e.z);q.add(b);
      var f=new T.Mesh(new T.CylinderGeometry(.12,.12,2.4,8),M.eteinte);f.position.set(e.x,2,e.z);f.userData.feu=true;q.add(f)})}
    else{[p.a,p.b].forEach(function(e){var y=mdSolMarche(S.W,e.x,e.z).y, c=new T.Mesh(new T.CylinderGeometry(.16,.2,4.6,10),M.poteau);c.position.set(e.x,y+2.3,e.z);q.add(c)});
      var bd=new T.Mesh(new T.BoxGeometry(L,.42,.3),M.eteinte);bd.position.set(p.c.x,y0+4.5,p.c.z);bd.rotation.y=ry+Math.PI/2;bd.userData.feu=true;q.add(bd)}
    var vo=new T.Mesh(new T.PlaneGeometry(L,p.eau?3:4.3),M.voile);vo.position.set(p.c.x,(p.eau?1.4:y0+2.2),p.c.z);vo.rotation.y=ry;vo.visible=false;vo.userData.voile=true;q.add(vo);
    q.userData.i=i;g.add(q);
  });
  S.scene.add(g);return g;
}
function mdfPortesMaj(S){
  var D=S.defi;if(!D||!D.g)return;var M=mdfMats(), n=D.R.portes.length, cur=D.i, suiv=cur+1;
  D.g.children.forEach(function(q){var i=q.userData.i, j=i, vis=i===cur||(D.R.boucle&&cur===n-1&&i===0);
    q.children.forEach(function(o){if(o.userData.feu)o.material=vis?M.vive:(j===suiv?M.suite:M.eteinte);if(o.userData.voile)o.visible=vis})});
}
function mdfPortesJeter(S){var D=S.defi;if(!D||!D.g)return;S.scene.remove(D.g);D.g.traverse(function(o){if(o.geometry)o.geometry.dispose()});D.g=null}

/* ── Lancer, courir, finir ── */
function mdfLancer(id){
  var S=MD;if(!S)return;var d=mdfDefi(id), R=mdfParcours(S,id);if(!d||!R)return;
  mdfAbandon(true);mdPanFermer();
  if(typeof mddAnnuler==='function')mddAnnuler(true);
  if(S.mode!=='marche')mdMode('marche');
  if(S.vh&&S.vh.moi)mdvhSortir(S,true);if(S.barre)mdBarreQuitter(S,true);
  if(d.engin==='bateau'){
    // Le navire amarré le plus proche du départ, au port.
    var p0=R.portes[0].c, best=null, dm=1e9;(S.navires||[]).forEach(function(N){if(!N.quai||N.distant)return;var q=N.n.position, dd=Math.hypot(q.x-p0.x,q.z-p0.z);if(dd<dm){dm=dd;best=N}});
    if(!best){mdmToast(S,'info','Pas de galère libre','Reviens dans un instant','');return}
    mdTeleporter(S,best.n.position.x,best.n.position.z,0);mdBarrePrendre(S,best);
    if(!S.barre){mdmToast(S,'info','La barre n’est pas libre','Essaie une autre galère','');return}
  }else if(d.engin==='nage'){
    mdTeleporter(S,R.depart.x,R.depart.z,R.depart.ry);
  }else{
    if(!MDVH||!MDVH[d.engin]){mdmToast(S,'info','Les chevaux arrivent','Réessaie dans un instant','');return}
    mdTeleporter(S,R.depart.x+Math.cos(R.depart.ry)*2.6,R.depart.z-Math.sin(R.depart.ry)*2.6,R.depart.ry);
    var y=mdSolMarche(S.W,R.depart.x,R.depart.z).y, g={id:d.engin,x:R.depart.x,y:y,z:R.depart.z,ry:R.depart.ry,ci:3,c:mdvhTeinte(d.engin,3),col:null};
    (S.garees=S.garees||[]).push(g);mdvhMonter(S,g);
  }
  S.defi={d:d,R:R,i:0,t0:0,t:0,etat:'pret',prec:null,teleT:S.teleT};
  S.defi.g=mdfPortesPoser(S,R);mdfPortesMaj(S);mdfHud(S);
}
function mdfPosition(S){var B=S.barre, V=S.vh&&S.vh.moi, P=S.p;return B?{x:B.x,z:B.z}:V?{x:V.x,z:V.z}:{x:P.x,z:P.z}}
function mdfCroise(p0,p1,a,b){
  var d1=function(p,q,r){return (q.x-p.x)*(r.z-p.z)-(q.z-p.z)*(r.x-p.x)};
  var s1=d1(a,b,p0), s2=d1(a,b,p1), s3=d1(p0,p1,a), s4=d1(p0,p1,b);
  return s1*s2<=0&&s3*s4<=0&&!(s1===0&&s2===0);
}
function mdfFrame(S,dt){
  var D=S.defi;if(!D)return;var d=D.d, pos=mdfPosition(S);
  // L'abandon : on a quitté l'engin du défi, on s'est téléporté, on est passé en vue du ciel.
  var engin=d.engin==='bateau'?!!S.barre:d.engin==='nage'?true:!!(S.vh&&S.vh.moi&&S.vh.moi.id===d.engin);
  if(!engin||S.mode!=='marche'||S.teleT!==D.teleT){mdfAbandon();return}
  if(d.engin==='nage'&&D.etat==='course'&&!S.p.nage&&!S.p.mouille&&(D.sec=(D.sec||0)+dt)>6){mdfAbandon('Défi à la nage : reste dans l’eau');return}
  if(D.etat==='course')D.t=performance.now()-D.t0;
  if(D.prec){var p=D.R.portes[D.i];
    if(mdfCroise(D.prec,pos,p.a,p.b)){
      if(D.i===0&&D.etat==='pret'){D.etat='course';D.t0=performance.now();D.t=0}
      D.i++;
      if(D.i>=D.R.portes.length){mdfFini(S);return}
      mdfPortesMaj(S);
    }
  }
  D.prec={x:pos.x,z:pos.z};
  if((D.hudT=(D.hudT||0)-dt)<=0){D.hudT=.1;mdfHudMaj(S)}
}
function mdfAbandon(msg){
  var S=MD;if(!S||!S.defi)return;mdfPortesJeter(S);S.defi=null;mdfHud(S);
  if(msg!==true)mdmToast(S,'info','Défi abandonné',typeof msg==='string'?msg:'Relance-la depuis l’onglet Les Jeux','');
}
function mdfFini(S){
  var D=S.defi, d=D.d, ms=Math.round(performance.now()-D.t0);mdfPortesJeter(S);S.defi=null;
  if(ms<d.min){mdfHud(S);mdmToast(S,'info','Temps non retenu','Ce chrono paraît trop court','');return}
  var data=getUserData()||{}, m=data.monde||{}, rec=Object.assign({},m.rec||{}), mois=mdfMois(), recM=m.recM&&m.recM.m===mois?{m:mois,t:Object.assign({},m.recM.t||{})}:{m:mois,t:{}};
  var perso=!(rec[d.id]>0)||ms<rec[d.id], duMois=!(recM.t[d.id]>0)||ms<recM.t[d.id];
  if(perso)rec[d.id]=ms;if(duMois)recM.t[d.id]=ms;
  mdMondeSauver({rec:rec,recM:recM});
  // La mission du monde « Termine un défi ».
  if(S.mis){S.mis.c.defi=(Number(S.mis.c.defi)||0)+1;S.mdmSale=true;if(typeof mdmVerifier==='function')mdmVerifier(S)}
  mdmToast(S,'defi',d.nom+' · '+mdfTemps(ms),perso?'Record personnel !':'Ton record : '+mdfTemps(rec[d.id]),'');
  S.defiFin={d:d,ms:ms,perso:perso,t:S.t};mdfHud(S);
  if(perso||duMois)mdfPublier(S,rec,recM);
}
/* Publier ses records (le classement du monde). */
function mdfPublier(S,rec,recM){
  var F=window.fbFns, db=window.fbDb, u=window.fbAuth&&fbAuth.currentUser;if(!F||!db||!u||!F.setDoc)return;
  var d=getUserData()||{}, p=(d.social&&d.social.prive)?'Un trader':mdPseudo();
  var o={p:String(p||'Un trader').slice(0,40),s:mdSkinCode(S.skin,S.app),t:rec,m:recM.m,tm:recM.t,u:Date.now()};
  try{F.setDoc(F.doc(db,'defis',u.uid),o).then(function(){S.mdfCl=null}).catch(function(){S.mdfKo=true})}catch(_){S.mdfKo=true}
}
/* Lire le classement (une fois par minute au plus). */
function mdfClassement(S,fini){
  var F=window.fbFns, db=window.fbDb;
  if(S.mdfCl&&Date.now()-S.mdfCl.t<60000){fini(S.mdfCl.L);return}
  if(!F||!db||!F.getDocs){fini(null);return}
  try{F.getDocs(F.collection(db,'defis')).then(function(snap){var L=[];snap.forEach(function(doc){var v=doc.data()||{};v.uid=doc.id;L.push(v)});S.mdfCl={t:Date.now(),L:L};S.mdfKo=false;fini(L)}).catch(function(){S.mdfKo=true;fini(null)})}catch(_){S.mdfKo=true;fini(null)}
}
function mdfTop(L,id,mois){
  var mo=mdfMois();
  return (L||[]).map(function(v){var t=mois?(v.m===mo&&v.tm?v.tm[id]:0):(v.t?v.t[id]:0);return {uid:v.uid,p:v.p||'Un trader',s:v.s,t:Number(t)||0}})
    .filter(function(x){var d=mdfDefi(id);return x.t>=(d?d.min:0)}).sort(function(a,b){return a.t-b.t});
}

/* ── Le chrono ── */
function mdfHud(S){
  var el=document.getElementById('md-chrono');if(!el){el=document.createElement('div');el.id='md-chrono';el.className='md-chrono';S.el.appendChild(el)}
  var D=S.defi, F=S.defiFin&&S.t-S.defiFin.t<7?S.defiFin:null;
  S.el.classList.toggle('md-defi',!!(D||F));
  if(!D&&!F){el.classList.remove('on');return}
  if(D){var rec=(((getUserData()||{}).monde||{}).rec||{})[D.d.id];
    el.innerHTML='<span class="md-ch-i">'+mdIco(D.d.ico)+'</span><span class="md-ch-t"><b>'+mdE(D.d.nom)+'</b><em id="mdf-p"></em></span><b class="md-ch-n" id="mdf-t">0:00,0</b>'
      +'<span class="md-ch-r">'+(rec?'Record '+mdfTemps(rec):'Premier essai')+'</span><button type="button" class="md-rond" onclick="mdfAbandon()" data-tip="Abandonner (Échap)" aria-label="Abandonner">'+mdIco('fermer')+'</button>';
    mdfHudMaj(S);
  }else el.innerHTML='<span class="md-ch-i">'+mdIco('chrono')+'</span><span class="md-ch-t"><b>'+mdE(F.d.nom)+'</b><em>'+(F.perso?'Record personnel':'Défi terminé')+'</em></span><b class="md-ch-n">'+mdfTemps(F.ms)+'</b>'
    +'<button type="button" class="md-btn" onclick="mdfLancer(\''+F.d.id+'\')">Rejouer</button>';
  el.classList.add('on');
}
function mdfHudMaj(S){
  var D=S.defi;if(!D)return;var t=document.getElementById('mdf-t'), p=document.getElementById('mdf-p'), n=D.R.portes.length-(D.R.boucle?1:0);
  if(t)t.textContent=D.etat==='course'?mdfTemps(D.t):'0:00,0';
  if(p)p.textContent=D.etat==='course'?'Porte '+Math.min(D.i,n)+' / '+n:'Passe la première porte pour lancer le chrono';
}

/* ── L'onglet « Défis » ── */
function mdfPanneauHTML(S){
  var m=(getUserData()||{}).monde||{}, rec=m.rec||{}, mois=mdfMois(), recM=m.recM&&m.recM.m===mois?m.recM.t||{}:{};
  var cartes=MDF_DEFIS.map(function(d){
    return '<div class="md-df"><span class="md-mi-i">'+mdIco(d.ico)+'</span><div class="md-mi-t"><b>'+mdE(d.nom)+'</b><em>'+mdE(d.sous)+'</em>'
      +'<span class="md-mi-g">Ton record : '+mdfTemps(rec[d.id])+(recM[d.id]?' · ce mois-ci '+mdfTemps(recM[d.id]):'')+'</span><div class="md-df-cl" data-defi="'+d.id+'"></div></div>'
      +'<div class="md-mi-d"><button type="button" class="md-btn md-mi-go" onclick="mdfLancer(\''+d.id+'\')">Lancer'+mdIco('fleche')+'</button></div></div>'}).join('');
  setTimeout(function(){mdfClassement(S,function(L){mdfClassementRemplir(S,L)})},0);
  return '<p class="md-em-p">Comme à Olympie, la même monture pour tous : c’est l’adresse qui compte. Le chrono part à la première porte ; quitter sa monture ou Échap abandonne. Le meilleur temps du mois de chaque épreuve a sa statue de bronze dans l’allée des champions, au bord du port.</p>'
    +'<section class="md-em-s"><header><b>Les Jeux</b><em>Contre la montre, contre les autres traders</em></header>'+cartes+'</section>'
    +'<p class="md-vide md-df-ko" id="mdf-ko"></p>';
}
function mdfClassementRemplir(S,L){
  var ko=document.getElementById('mdf-ko');if(ko)ko.textContent=L?'':'Le classement du monde ouvrira bientôt : tes records restent gardés en attendant.';
  if(!L)return;var moi=window.fbAuth&&fbAuth.currentUser&&fbAuth.currentUser.uid;
  document.querySelectorAll('#md-pan .md-df-cl').forEach(function(el){var id=el.getAttribute('data-defi'), T=mdfTop(L,id,true).slice(0,5);
    el.innerHTML=T.length?'<b>Ce mois-ci</b>'+T.map(function(x,i){return '<span class="'+(x.uid===moi?'moi':'')+'"><i>'+(i+1)+'</i>'+mdE(x.p)+'<em>'+mdfTemps(x.t)+'</em></span>'}).join(''):'<em>Personne ce mois-ci : la statue t’attend.</em>'});
}

/* ── L'allée des champions : la statue du meilleur temps du mois de chaque épreuve, au bord du port. ── */
function mdfStatues(S,L){
  if(MD!==S||!L)return;
  (S.mdfStat||[]).forEach(function(o){if(o.P)mdPersoJeter(o.P);if(o.socle){S.scene.remove(o.socle);o.socle.geometry.dispose()}if(o.lab&&o.lab.el){o.lab.el.remove();var i=S.labels.indexOf(o.lab);if(i>=0)S.labels.splice(i,1)}});
  S.mdfStat=[];
  var U=S.W.hub.urb, po=U.ports[0], T=THREE, mat=new T.MeshStandardMaterial({color:0xE4DED0,roughness:.6,envMap:S.env,envMapIntensity:.6}), places=[];
  for(var k=1;k<=14&&places.length<MDF_DEFIS.length;k++){[1,-1].forEach(function(sg){if(places.length>=MDF_DEFIS.length)return;var a=po.a+sg*k*.04, r=mdRayonCote(S.W.hub,a)-5.2, x=Math.cos(a)*r, z=Math.sin(a)*r;
    if(mdTrottoir(S.W,x,z)&&mdeLibre(S,x,z,1.6)&&!places.some(function(p){return Math.hypot(p.x-x,p.z-z)<4}))places.push({x:x,z:z,a:a})})}
  MDF_DEFIS.forEach(function(d,i){var top=mdfTop(L,d.id,true)[0], pl=places[i];if(!top||!pl)return;
    var y=mdSolMarche(S.W,pl.x,pl.z).y, so=new T.Mesh(new T.CylinderGeometry(1.05,1.15,1.1,32),mat);so.position.set(pl.x,y+.55,pl.z);so.castShadow=true;so.receiveShadow=true;S.scene.add(so);
    var ry=Math.atan2(-Math.cos(pl.a),-Math.sin(pl.a)), sk=mdSkinLire(top.s), P=mdStatue(S,sk.skin,sk.app,pl.x,y+1.1,pl.z,ry,1.2);
    S.cols.push({x:pl.x,z:pl.z,r:1.2,h:3.6,statue:true});
    var e=document.createElement('div');e.className='md-lab statue';e.innerHTML='<b>'+mdE(top.p)+'</b><em>'+mdE(d.nom)+' · '+mdfTemps(top.t)+' · champion du mois</em>';if(S.lab)S.lab.appendChild(e);
    var lab={x:pl.x,y:y+4.4,z:pl.z,prio:1,dmax:70,cls:'statue',el:e,vu:false};S.labels.push(lab);
    S.mdfStat.push({P:P,socle:so,lab:lab});
  });
  mdGrille(S);
}

/* ── Les crochets ── */
/* ── Le départ des Jeux : sur le grand boulevard de Cnossos, la ligne de départ de marbre (la balbis) en travers de la voie,
   et de part et d'autre les bornes de virage (trois cônes sur un socle, comme à l'hippodrome) ; à côté, le trépied de bronze
   promis au vainqueur. On y voit d'où part la course de chars (et la course à cheval). ── */
function mdfDecor(S){
  var R=mdfParcours(S,'cite-auto'), I=S.inst;if(!R||!R.portes.length||!I)return;
  var T=THREE, m4=new T.Matrix4(), P=R.portes[0], c=P.c, ry=Math.atan2(P.ux,P.uz), lx=-P.uz, lz=P.ux, L=Math.hypot(P.a.x-P.b.x,P.a.z-P.b.z);
  var y=mdSolMarche(S.W,c.x,c.z).y, g=I.groupe(c.x,c.z,L/2+3,1e9), gP=I.groupe(c.x,c.z,L/2+3,90);
  // (la ligne dépasse de 3 cm le dallage de la voie, posé 2 cm au-dessus du sol et décalé en profondeur : plus bas, elle s'y perdait)
  I.poser(g,mdvT(I,'boite','marbre'),mdvMatM(c.x,y+.04,c.z,ry,L-.6,.03,.5,m4),mdvC(0xE3DCCD));
  [-1,1].forEach(function(sg){
    var q=null;[.6,1.1,1.6].some(function(d){var x=c.x+lx*sg*(L/2+d), z=c.z+lz*sg*(L/2+d);if(mdeLibre(S,x,z,.7)){q={x:x,z:z};return true}return false});if(!q)return;
    var yb=mdSolMarche(S.W,q.x,q.z).y;
    I.poser(g,mdvT(I,'cyl','marbre'),mdvMatM(q.x,yb+.25,q.z,0,1.15,.5,1.15,m4),mdvC(0xC8C0B1));
    [0,1,2].forEach(function(k){var a=k/3*Math.PI*2+ry, ox=Math.cos(a)*.3, oz=Math.sin(a)*.3;
      I.poser(g,mdvT(I,'cone','marbre'),mdvMatM(q.x+ox,yb+.5+.95,q.z+oz,0,.3,1.9,.3,m4),mdvC(0xD9D1C1));
      I.poser(gP,mdvT(I,'sph','or'),mdvMatM(q.x+ox,yb+2.45,q.z+oz,0,.14,.14,.14,m4))});
    S.cols.push({x:q.x,z:q.z,r:.65,h:2.5});
    // (le trépied du vainqueur, d'un seul côté : une colonnette de marbre, le trépied et sa cuve de bronze)
    // (à côté de la borne, devant ou derrière elle, là où il y a de la place)
    var tq=null;if(sg>0)[[2.2,0],[-2.2,0],[2.2,.8],[-2.2,.8],[3.4,0],[-3.4,0]].some(function(o){var x=q.x+P.ux*o[0]+lx*o[1], z=q.z+P.uz*o[0]+lz*o[1];
      var il=mdIleDe(S.W,x,z);if(il&&mdeLibre(S,x,z,.6)&&mdDistRue(il,x,z)>.3){tq={x:x,z:z};return true}return false});
    if(tq){var tx=tq.x, tz=tq.z;{var yt=mdSolMarche(S.W,tx,tz).y;
      I.poser(g,mdvT(I,'cyl','marbre'),mdvMatM(tx,yt+.6,tz,0,.55,1.2,.55,m4),mdvC(0xD3CBBC));
      [0,1,2].forEach(function(k){var a=k/3*Math.PI*2+.3;I.poser(gP,mdvT(I,'cyl8','bronze'),mdvMatE({x:tx+Math.cos(a)*.17,z:tz+Math.sin(a)*.17,h:yt+1.2+.38,ry:0},0,0,0,-a,0,.22,.035,.8,.035,m4))});
      I.poser(gP,mdvT(I,'vasque','bronze'),mdvMatM(tx,yt+1.2+.86,tz,0,.62,.3,.62,m4));
      [-1,1].forEach(function(s2){I.poser(gP,mdvT(I,'anneau','bronze'),mdvMatE({x:tx+s2*.33,z:tz,h:yt+1.2+1.08,ry:0},0,0,0,0,0,0,.26,.26,.26,m4))});
      S.cols.push({x:tx,z:tz,r:.45,h:2.4});S.jeuxTrepied={x:tx,z:tz}}}
  });
  S.jeuxDepart={x:c.x,z:c.z,ry:ry};
}

MD_CROCHETS.construit.push(function(S){try{mdfDecor(S)}catch(e){console.warn('Jeux, le départ :',e)}});
MD_CROCHETS.pret.push(function(S){setTimeout(function(){if(MD===S)mdfClassement(S,function(L){mdfStatues(S,L)})},2500)});
MD_CROCHETS.image.push(function(S,dt){if(S.defi)mdfFrame(S,dt);else if(S.defiFin&&S.t-S.defiFin.t>7){S.defiFin=null;mdfHud(S)}});
MD_CROCHETS.echap.push(function(S){if(S.defi){mdfAbandon();return true}});
MD_CROCHETS.fermer.push(function(S){if(S.defi)mdfPortesJeter(S);MDF_MATS=null});
