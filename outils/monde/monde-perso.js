/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — le personnage, ses skins et le niveau du trader (outils/monde/).
   Les skins se débloquent avec le vrai parcours du trader (choix de l'utilisateur) : séances, challenges
   validés, comptes financés, payouts, séries vertes. Le niveau monte avec les mêmes faits.
   ══════════════════════════════════════════════════════════════════════ */
/* Les faits du trader, lus dans ses données. */
function mdFaits(data){
  data=data||getUserData()||{};
  var A=data.accounts||{}, acc=data.accounting||{}, parJour={}, seances=0, val=0, fin=0, live=0;
  Object.keys(A).forEach(function(n){
    var a=A[n]||{}, ph=a.phase==='funded'?'funded':'challenge';
    if(ph==='challenge'&&a.state==='passed')val++;
    if(ph==='funded'){fin++;if(a.live)live++}
    if(a.sourceChallengeName&&ph==='funded')val=Math.max(val,0);
    ['challenge','funded'].forEach(function(p){
      ((a[p]||{}).days||[]).forEach(function(d){
        var iso=String(d&&d.date||'').slice(0,10), v=parseFloat(d&&d.pl)||0;
        if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||!v)return;
        seances++;parJour[iso]=(parJour[iso]||0)+v;
      });
    });
  });
  // Un financé est né d'un challenge validé, même si ce challenge n'est plus dans la liste.
  Object.keys(A).forEach(function(n){var a=A[n]||{};if(a.phase==='funded'&&a.sourceChallengeName&&!(A[a.sourceChallengeName]&&A[a.sourceChallengeName].state==='passed'))val++});
  var jours=Object.keys(parJour).sort(), serie=0, best=0;
  jours.forEach(function(j){if(parJour[j]>0){serie++;best=Math.max(best,serie)}else serie=0});
  var pays=(acc.payouts||[]).filter(function(p){return Number(p.amount)>0});
  var pay=pays.reduce(function(s,p){return s+Number(p.amount)},0);
  return {seances:seances,val:val,fin:fin,live:live,serie:best,serieNow:serie,pay:pay,nbPay:pays.length};
}
/* Le niveau : chaque fait rapporte de l'expérience. */
function mdNiveau(F){
  var xp=Math.round(F.seances*4+F.val*90+F.fin*120+F.live*160+F.nbPay*60+F.pay/40+F.serie*30);
  var n=1;while(xp>=mdSeuil(n+1))n++;
  var a=mdSeuil(n), b=mdSeuil(n+1);
  return {n:n,xp:xp,p:(xp-a)/(b-a),reste:b-xp};
}
function mdSeuil(n){return Math.round(60*(n-1)*(n-1)+40*(n-1))}

/* Les skins. look : couleurs et accessoires du personnage. */
var MD_SKINS=[
  {id:'recrue',nom:'Recrue',quoi:'Le premier pas dans l’empire',ok:function(){return true},look:{haut:0x4E6A86,bas:0x3A3A40,bottes:0x3A2A1E,ceinture:0x5A3E26,col:0xE8E0D0}},
  {id:'apprenti',nom:'Apprenti',quoi:'10 séances tradées',ok:function(F){return F.seances>=10},prog:function(F){return [F.seances,10]},look:{haut:0x8A6A44,bas:0x4A3A2A,bottes:0x2A211A,ceinture:0x2B1E14,chapeau:'bonnet',chapeauC:0x6B2E2E}},
  {id:'conquerant',nom:'Conquérant',quoi:'Un challenge validé',ok:function(F){return F.val>=1},prog:function(F){return [F.val,1]},look:{haut:0x2F7D52,bas:0x3A3A3E,bottes:0x2A211A,ceinture:0x1E1A14,echarpe:0x2FCB6E}},
  {id:'finance',nom:'Financé',quoi:'Un compte financé',ok:function(F){return F.fin>=1},prog:function(F){return [F.fin,1]},look:{haut:0xE8E2D4,bas:0x2D3540,bottes:0x1E1A16,ceinture:0x5C3E26,cape:0x1F8A4C,col:0xF2EEE6}},
  {id:'premier',nom:'Premier payout',quoi:'Ton premier payout',ok:function(F){return F.nbPay>=1},prog:function(F){return [F.nbPay,1]},look:{haut:0x2B3E5C,bas:0x23262C,bottes:0x1A1612,ceinture:0x1A1612,echarpe:0xD9B44A,chapeau:'tricorne',chapeauC:0x1E2026}},
  {id:'serie5',nom:'Série verte',quoi:'5 journées vertes d’affilée',ok:function(F){return F.serie>=5},prog:function(F){return [F.serie,5]},look:{haut:0x1E5A3C,bas:0x26302A,bottes:0x1A1612,ceinture:0x2B2018,cape:0x2FCB6E,aura:0x2FCB6E}},
  {id:'marchand',nom:'Marchand',quoi:'5 payouts',ok:function(F){return F.nbPay>=5},prog:function(F){return [F.nbPay,5]},look:{haut:0x7A2E2E,bas:0x2E2622,bottes:0x2A1C12,ceinture:0xD9B44A,manteau:0x5A1E1E,chapeau:'feutre',chapeauC:0x2A1C12}},
  {id:'serie10',nom:'Inarrêtable',quoi:'10 journées vertes d’affilée',ok:function(F){return F.serie>=10},prog:function(F){return [F.serie,10]},look:{haut:0x9AA4AE,bas:0x5A6470,bottes:0x3A3F46,ceinture:0x2FCB6E,armure:0xB8C0C8,cape:0x1C7A46,aura:0x4BE08A}},
  {id:'live',nom:'Mage du live',quoi:'Un compte live',ok:function(F){return F.live>=1},prog:function(F){return [F.live,1]},look:{haut:0x3E2A7A,bas:0x2A1E52,bottes:0x1A1430,ceinture:0xC4B5FD,robe:0x4B2E96,chapeau:'capuche',chapeauC:0x3E2A7A,aura:0x8B5CF6}},
  {id:'chevalier',nom:'Chevalier d’or',quoi:'10 000 $ de payouts',ok:function(F){return F.pay>=10000},prog:function(F){return [Math.round(F.pay),10000]},look:{haut:0xC9CED4,bas:0x8A9098,bottes:0x5A6068,ceinture:0xD9B44A,armure:0xD9DEE4,dore:0xD9B44A,chapeau:'heaume',chapeauC:0xC9CED4,cape:0x1F8A4C}},
  {id:'roi',nom:'Roi',quoi:'25 000 $ de payouts',ok:function(F){return F.pay>=25000},prog:function(F){return [Math.round(F.pay),25000]},look:{haut:0x5A2A7A,bas:0x2A1E30,bottes:0x1E1418,ceinture:0xD9B44A,cape:0x6B2E8A,col:0xF4F0E8,chapeau:'couronne',chapeauC:0xD9B44A,aura:0xD9B44A}},
  {id:'minotaure',nom:'Minotaure',quoi:'50 000 $ de payouts',ok:function(F){return F.pay>=50000},prog:function(F){return [Math.round(F.pay),50000]},look:{haut:0x1E1E22,bas:0x141418,bottes:0x0E0E10,ceinture:0xD9B44A,armure:0x2A2A30,dore:0xD9B44A,chapeau:'cornes',chapeauC:0xD9B44A,cape:0x111114,aura:0xD9B44A}}
];
function mdSkin(id){return MD_SKINS.find(function(s){return s.id===id})||MD_SKINS[0]}
function mdSkinChoisi(F){
  var d=getUserData()||{}, id=(d.monde||{}).skin||'recrue', s=mdSkin(id);
  return s.ok(F||mdFaits(d))?s:MD_SKINS[0];
}

/* Le personnage : 1,8 m, articulé (hanches, genoux, épaules) pour marcher, courir, sauter, saluer. */
function mdPerso(look,peau){
  var T=THREE, g=new T.Group(), L=look||MD_SKINS[0].look;
  var mat=function(c,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:.82},o||{}))};
  var mPeau=mat(peau||0xD9A47E), mHaut=mat(L.haut), mBas=mat(L.bas), mBot=mat(L.bottes,{roughness:.6}), mCei=mat(L.ceinture,{metalness:L.ceinture===0xD9B44A?.9:0,roughness:.45});
  var cyl=function(r1,r2,h,m,n){var x=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n||16),m);x.castShadow=true;return x};
  var sph=function(r,m,sx,sy,sz){var x=new T.Mesh(new T.SphereGeometry(r,18,12),m);x.scale.set(sx||1,sy||1,sz||1);x.castShadow=true;return x};
  var box=function(w,h,d,m){var x=new T.Mesh(new T.BoxGeometry(w,h,d),m);x.castShadow=true;return x};
  var corps=new T.Group();corps.position.y=0;g.add(corps);
  // Le bassin et le tronc.
  var bassin=new T.Group();bassin.position.y=.95;corps.add(bassin);
  var hanche=box(.36,.2,.22,mBas);bassin.add(hanche);
  var tronc=new T.Group();tronc.position.y=.08;bassin.add(tronc);
  var torse=cyl(.205,.165,.54,mHaut);torse.position.y=.28;torse.scale.z=.66;tronc.add(torse);
  var poitrine=sph(.19,mHaut,1.05,.55,.62);poitrine.position.y=.44;tronc.add(poitrine);
  var ceint=cyl(.185,.185,.07,mCei);ceint.position.y=.04;ceint.scale.z=.74;tronc.add(ceint);
  if(L.robe){var robe=cyl(.19,.34,.82,mat(L.robe));robe.position.y=-.32;robe.scale.z=.8;tronc.add(robe)}
  if(L.manteau){var mt=cyl(.215,.27,.7,mat(L.manteau));mt.position.y=.0;mt.scale.z=.78;tronc.add(mt)}
  if(L.armure){var ar=cyl(.215,.19,.4,mat(L.armure,{metalness:.85,roughness:.32}));ar.position.y=.32;ar.scale.z=.76;tronc.add(ar);
    [-1,1].forEach(function(f){var ep=sph(.12,mat(L.dore||L.armure,{metalness:.9,roughness:.3}),1,.7,1);ep.position.set(f*.24,.5,0);tronc.add(ep)})}
  if(L.col){var col=cyl(.2,.22,.08,mat(L.col));col.position.y=.56;col.scale.z=.8;tronc.add(col)}
  if(L.echarpe){var e=box(.06,.62,.02,mat(L.echarpe,{metalness:L.echarpe===0xD9B44A?.7:0}));e.position.set(0,.28,.15);e.rotation.z=.62;tronc.add(e)}
  // Les épaules, arrondies.
  [-1,1].forEach(function(f){var ep=sph(.085,L.armure?mat(L.armure,{metalness:.85,roughness:.32}):mHaut,1,.9,1);ep.position.set(f*.2,.5,0);tronc.add(ep)});
  // La tête : un visage (yeux, sourcils, nez, bouche, oreilles) et des cheveux qui ont du volume.
  var cou=cyl(.055,.065,.12,mPeau);cou.position.y=.6;tronc.add(cou);
  var tete=new T.Group();tete.position.y=.755;tronc.add(tete);
  var crane=sph(.115,mPeau,1,1.16,1.06);tete.add(crane);
  var machoire=sph(.095,mPeau,1,.7,.95);machoire.position.set(0,-.06,.015);tete.add(machoire);
  var mCh=mat(L.cheveux||0x3A2618,{roughness:.9});
  var chev=sph(.123,mCh,1.02,.78,1.06);chev.position.set(0,.045,-.018);tete.add(chev);
  var frange=sph(.09,mCh,1.15,.38,.7);frange.position.set(0,.085,.06);tete.add(frange);
  var mBlanc=mat(0xF4F1EA,{roughness:.4}), mIris=mat(0x2E3A44,{roughness:.3}), mSour=mat(L.cheveux||0x2A1C12);
  [-1,1].forEach(function(f){
    var oe=sph(.02,mBlanc,1.2,.85,.5);oe.position.set(f*.042,.018,.103);tete.add(oe);
    var ir=sph(.011,mIris,1,1,.5);ir.position.set(f*.042,.017,.112);tete.add(ir);
    var so=box(.04,.008,.012,mSour);so.position.set(f*.043,.048,.108);so.rotation.z=f*-.12;tete.add(so);
    var or=sph(.025,mPeau,.5,1,.8);or.position.set(f*.115,.0,0);tete.add(or);
  });
  var nez=sph(.02,mPeau,.9,1.35,1.3);nez.position.set(0,-.012,.118);tete.add(nez);
  var bouche=box(.036,.007,.01,mat(0x8A4A40));bouche.position.set(0,-.058,.104);tete.add(bouche);
  mdChapeau(tete,L,mat);
  // Les bras.
  var bras=[-1,1].map(function(f){
    var ep=new T.Group();ep.position.set(f*.25,.5,0);tronc.add(ep);
    var b=cyl(.055,.05,.3,mHaut);b.position.y=-.15;ep.add(b);
    var coude=new T.Group();coude.position.y=-.3;ep.add(coude);
    var ab=cyl(.048,.042,.28,L.armure?mat(L.armure,{metalness:.8,roughness:.35}):mHaut);ab.position.y=-.14;coude.add(ab);
    var main=sph(.046,mPeau,.9,1.25,.75);main.position.y=-.31;coude.add(main);
    var pouce=sph(.018,mPeau,1,1.6,1);pouce.position.set(f*-.03,-.3,.025);coude.add(pouce);
    var poignet=cyl(.046,.046,.04,L.armure?mat(L.dore||L.armure,{metalness:.8,roughness:.3}):mHaut);poignet.position.y=-.27;coude.add(poignet);
    return {ep:ep,coude:coude};
  });
  // Les jambes.
  var jambes=[-1,1].map(function(f){
    var hc=new T.Group();hc.position.set(f*.1,-.04,0);bassin.add(hc);
    var cu=cyl(.075,.065,.42,mBas);cu.position.y=-.21;hc.add(cu);
    var ge=new T.Group();ge.position.y=-.42;hc.add(ge);
    var ti=cyl(.062,.055,.4,mBas);ti.position.y=-.2;ge.add(ti);
    var bo=box(.1,.09,.2,mBot);bo.position.set(0,-.43,.03);ge.add(bo);
    var bout=sph(.052,mBot,1,.85,1.2);bout.position.set(0,-.435,.12);ge.add(bout);
    var sem=box(.11,.025,.25,mat(0x1A1612));sem.position.set(0,-.47,.05);ge.add(sem);
    var tb=cyl(.064,.07,.18,mBot);tb.position.y=-.33;ge.add(tb);
    return {hc:hc,ge:ge};
  });
  // La cape, qui flotte derrière.
  var cape=null;
  if(L.cape){
    var cg=new T.PlaneGeometry(.5,.95,4,8);cg.translate(0,-.47,0);
    cape=new T.Mesh(cg,mat(L.cape,{side:T.DoubleSide,roughness:.9}));cape.position.set(0,.56,-.13);cape.castShadow=true;tronc.add(cape);
    cape.base=cg.attributes.position.array.slice();
  }
  // L'aura des grands skins : un anneau lumineux au sol.
  if(L.aura){
    var au=new T.Mesh(new T.RingGeometry(.42,.56,40),new T.MeshBasicMaterial({color:L.aura,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false}));
    au.rotation.x=-Math.PI/2;au.position.y=.04;g.add(au);g.aura=au;
  }
  g.os={corps:corps,bassin:bassin,tronc:tronc,tete:tete,bras:bras,jambes:jambes,cape:cape};
  g.phase=0;
  return g;
}
function mdChapeau(tete,L,mat){
  var T=THREE, c=L.chapeauC||0x222222, m=mat(c,{metalness:(L.chapeau==='couronne'||L.chapeau==='cornes')?.95:L.chapeau==='heaume'?.8:0,roughness:.35});
  var add=function(o){o.castShadow=true;tete.add(o);return o};
  if(L.chapeau==='bonnet'){var b=add(new T.Mesh(new T.SphereGeometry(.14,14,8,0,Math.PI*2,0,Math.PI/2),m));b.position.y=.04;b.scale.y=1.2}
  else if(L.chapeau==='tricorne'){var t=add(new T.Mesh(new T.CylinderGeometry(.24,.24,.03,3),m));t.position.y=.1;t.rotation.y=Math.PI;var t2=add(new T.Mesh(new T.CylinderGeometry(.11,.13,.12,12),m));t2.position.y=.16}
  else if(L.chapeau==='feutre'){var f=add(new T.Mesh(new T.CylinderGeometry(.22,.22,.025,20),m));f.position.y=.1;var f2=add(new T.Mesh(new T.CylinderGeometry(.11,.13,.16,16),m));f2.position.y=.19}
  else if(L.chapeau==='capuche'){var cp=add(new T.Mesh(new T.ConeGeometry(.17,.34,16,1,true),m));cp.position.set(0,.1,-.03);cp.rotation.x=-.25;cp.material.side=T.DoubleSide}
  else if(L.chapeau==='heaume'){var h=add(new T.Mesh(new T.SphereGeometry(.15,16,10),m));h.scale.set(1,1.1,1.05);h.position.y=.02;var v=add(new T.Mesh(new T.BoxGeometry(.2,.03,.02),mat(0x111111)));v.position.set(0,.02,.15);var cr=add(new T.Mesh(new T.BoxGeometry(.03,.08,.22),mat(0x1F8A4C)));cr.position.y=.17}
  else if(L.chapeau==='couronne'){var co=add(new T.Mesh(new T.CylinderGeometry(.13,.13,.07,16,1,true),m));co.position.y=.12;co.material.side=T.DoubleSide;
    for(var i=0;i<6;i++){var a=i/6*Math.PI*2, p=add(new T.Mesh(new T.ConeGeometry(.025,.07,6),m));p.position.set(Math.cos(a)*.13,.18,Math.sin(a)*.13)}}
  else if(L.chapeau==='cornes'){var cs=add(new T.Mesh(new T.SphereGeometry(.15,16,10),mat(L.armure||0x2A2A30,{metalness:.8,roughness:.35})));cs.scale.set(1.05,1.08,1.08);
    [-1,1].forEach(function(f){var cn=add(new T.Mesh(new T.ConeGeometry(.035,.26,10),m));cn.position.set(f*.17,.12,0);cn.rotation.z=-f*1.05})}
}
/* Les gestes : marcher, courir, sauter, saluer, applaudir, danser. v = vitesse (m/s). */
function mdAnimer(P,dt,v,enLair,geste,t){
  var O=P.os;if(!O)return;
  var course=Math.min(1,v/6), amp=v>.15?(.45+course*.45):0;
  P.phase+=dt*(v>.15?(5+v*1.2):0);
  var s=Math.sin(P.phase), c=Math.cos(P.phase);
  O.jambes[0].hc.rotation.x=s*amp;O.jambes[1].hc.rotation.x=-s*amp;
  O.jambes[0].ge.rotation.x=Math.max(0,-c)*amp*1.1;O.jambes[1].ge.rotation.x=Math.max(0,c)*amp*1.1;
  O.bras[0].ep.rotation.x=-s*amp*.8;O.bras[1].ep.rotation.x=s*amp*.8;
  O.bras[0].coude.rotation.x=-.25-course*.6;O.bras[1].coude.rotation.x=-.25-course*.6;
  O.bras[0].ep.rotation.z=.06;O.bras[1].ep.rotation.z=-.06;
  O.bassin.position.y=.95+(v>.15?Math.abs(s)*.05*(1+course):Math.sin(t*1.6)*.006);
  O.tronc.rotation.x=course*.18;
  if(enLair){O.jambes[0].hc.rotation.x=-.6;O.jambes[1].hc.rotation.x=.3;O.jambes[0].ge.rotation.x=.9;O.jambes[1].ge.rotation.x=.5;O.bras[0].ep.rotation.z=.5;O.bras[1].ep.rotation.z=-.5}
  // Les gestes (visibles par les autres traders).
  if(geste==='salut'&&v<.3){O.bras[1].ep.rotation.z=-2.7;O.bras[1].ep.rotation.x=0;O.bras[1].coude.rotation.z=Math.sin(t*9)*.45;O.bras[1].coude.rotation.x=0}
  else{O.bras[1].coude.rotation.z=0}
  if(geste==='bravo'&&v<.3){var k=Math.abs(Math.sin(t*10))*.35;O.bras[0].ep.rotation.x=-1.2;O.bras[1].ep.rotation.x=-1.2;O.bras[0].ep.rotation.z=.5-k;O.bras[1].ep.rotation.z=-.5+k;O.bras[0].coude.rotation.x=-.9;O.bras[1].coude.rotation.x=-.9}
  if(geste==='danse'&&v<.3){O.bassin.position.y=.95+Math.abs(Math.sin(t*6))*.08;O.tronc.rotation.z=Math.sin(t*6)*.18;O.bras[0].ep.rotation.z=1.6+Math.sin(t*6)*.5;O.bras[1].ep.rotation.z=-1.6+Math.sin(t*6)*.5;O.jambes[0].hc.rotation.x=Math.sin(t*6)*.3;O.jambes[1].hc.rotation.x=-Math.sin(t*6)*.3}
  else O.tronc.rotation.z=0;
  // La cape ondule avec la vitesse.
  if(O.cape){var p=O.cape.geometry.attributes.position, b=O.cape.base;
    for(var i=0;i<p.count;i++){var y=b[i*3+1], f=-y/.95;p.array[i*3+2]=b[i*3+2]-f*f*(.12+course*.55)+Math.sin(t*4+y*6+b[i*3]*3)*.03*f*(1+course)}
    p.needsUpdate=true}
  if(P.aura){P.aura.material.opacity=.3+Math.sin(t*2.4)*.15;P.aura.rotation.z=t*.4}
}
