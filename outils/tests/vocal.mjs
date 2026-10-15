// Les vocaux des notes de session : enregistrer (micro simulé de Chromium), la voix écrite dans
// les notes (retranscription simulée), écouter (lecteur maison : lecture, onde, vitesse), annuler,
// supprimer, sans retranscription, micro refusé, fiche fermée pendant l'enregistrement, groupe
// linké (la page du groupe et la fiche d'un membre), copie Firestore et retour depuis Firestore.
//   node vocal.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8463,W,H,false,['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const att=ms=>p.waitForTimeout(ms);
// La retranscription simulée : ce qu'on « dit » arrive d'abord en provisoire, puis en définitif.
const FAUX_SR=`(()=>{
  window.SpeechRecognition=window.webkitSpeechRecognition=class{
    constructor(){this.continuous=false;this.interimResults=false;this.lang='';window._sr=this;window._srN=(window._srN||0)+1}
    _ev(l,i){return {resultIndex:i,results:l.map(([t,f])=>Object.assign([{transcript:t}],{isFinal:f}))}}
    start(){window._srLang=this.lang;this._t=[
      setTimeout(()=>this.onresult&&this.onresult(this._ev([['bon setup sur',false]],0)),250),
      setTimeout(()=>this.onresult&&this.onresult(this._ev([['bon setup sur l’ouverture',true]],0)),600),
      setTimeout(()=>this.onresult&&this.onresult(this._ev([['bon setup sur l’ouverture',true],['j’ai respecté mon plan',false]],1)),900)]}
    stop(){this._t.forEach(clearTimeout);setTimeout(()=>{this.onresult&&this.onresult(this._ev([['bon setup sur l’ouverture',true],['j’ai respecté mon plan',true]],1));this.onend&&this.onend()},120)}
    abort(){this._t.forEach(clearTimeout);setTimeout(()=>this.onend&&this.onend(),30)}
  };
})()`;
await p.evaluate(FAUX_SR);
// Un faux Firestore : la copie du son et son retour.
await p.evaluate(()=>{
  window._fs={};
  window.fbDb={};currentUser={uid:'u1',email:'t@t.fr'};
  window.fbFns=Object.assign({},window.fbFns||{},{
    doc:(db,c,id)=>({c,id}),
    setDoc:async(r,d)=>{window._fs[r.c+'/'+r.id]=JSON.parse(JSON.stringify(d))},
    getDoc:async r=>({exists:()=>!!window._fs[r.c+'/'+r.id],data:()=>window._fs[r.c+'/'+r.id]}),
    deleteDoc:async r=>{delete window._fs[r.c+'/'+r.id]}
  });
  window.saveUserData=async d=>{userDataCache=d};
  const j=(date,pl,notes)=>Object.assign(emptyDay(),{date,pl,status:pl>0?'validated':'failed',validated:pl>0,notes:notes||''});
  const mk=(firm,disp,days)=>({propFirm:firm,size:50000,phase:'challenge',state:'active',displayName:disp,createdAt:'2026-09-01',challenge:{target:3000,days},funded:{target:250,days:[]}});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
    accounts:{
      'A':mk('Apex','Apex seul',[j('2026-10-08',420,'Matin propre.'),j('2026-10-09',-120)]),
      'B':mk('TradeDay','Tradeday 06',[j('2026-10-07',200),j('2026-10-08',150)]),
      'C':mk('TradeDay','Tradeday 07',[j('2026-10-07',190),j('2026-10-08',140)]),
      'D':mk('Apex','Apex 2',[j('2026-10-08',90)])},
    liens:[{id:'g1',nom:'Tradeday × 2',comptes:['B','C']}]}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');openAccountPage('A');
});
await att(800);
const carte=p.locator('#dc-0');
await carte.locator('.dc-sum').click();await att(500);
const vx=carte.locator('.vx');
await vx.scrollIntoViewIfNeeded();
const b0=await p.evaluate(()=>{const h=document.querySelector('#dc-0 .vx');return {btn:h&&h.querySelector('.vx-rec')?.textContent.trim(),aide:h&&h.querySelector('.vx-aide')?.textContent,
  dans:!!document.querySelector('#dc-0 .day-field textarea')&&document.querySelector('#dc-0 .vx').parentElement.contains(document.querySelector('#dc-0 .day-field-full textarea'))}});
ok(b0.btn==='Enregistrer un vocal'&&/s’écrit dans les notes/.test(b0.aide),'sous les notes de session : « '+b0.btn+' » — '+b0.aide);
await p.screenshot({path:S+'shots/vocal_bouton_'+W+'.png'});

// 1. Enregistrer, la voix s'écrit en direct
await carte.locator('.vx-rec').click();
await att(1300);
const live=await p.evaluate(()=>{const l=document.querySelector('#dc-0 .vx-live');if(!l)return null;
  return {t:l.querySelector('.vx-t').textContent,tx:l.querySelector('.vx-tx').textContent,
    h:[...l.querySelectorAll('.vx-lv i')].map(i=>parseFloat(i.style.height)||0),max:Math.max(...VX.rec.niv),autres:[...document.querySelectorAll('.vx-rec')].filter(b=>!b.disabled).length,lang:window._srLang}});
ok(live&&/^0:0[1-2]/.test(live.t),'enregistrement en cours : minuteur '+(live&&live.t));
ok(live&&/bon setup sur l’ouverture/.test(live.tx)&&/respecté mon plan/.test(live.tx)&&live.lang==='fr-FR','la voix s’écrit en direct, en français : « '+(live&&live.tx)+' »');
ok(live&&live.max>0.002&&live.h.some(v=>v>8),'le niveau de la voix bouge (crête '+(live&&live.max.toFixed(3))+', barres '+(live&&live.h.filter(v=>v>8).length)+')');
ok(live&&live.autres===0,'un seul vocal à la fois : les autres boutons attendent');
await p.screenshot({path:S+'shots/vocal_enreg_'+W+'.png'});
await att(1200);
await carte.locator('.vx-ok').click();
await att(1600);
const r1=await p.evaluate(async()=>{const d=getUserData().accounts.A.challenge.days[0];const v=(d.vocaux||[])[0]||{};
  return {n:(d.vocaux||[]).length,ms:v.ms,pk:v.pk,tx:v.tx,at:v.at,notes:d.notes,ta:document.querySelector('#dc-0 textarea').value,
    local:await vxExiste(v.id),fs:Object.keys(window._fs).filter(k=>/^vocaux\//.test(k)),sync:v.sync,mark:!!document.querySelector('#dc-0 .dc-sum .dm.vxk'),item:!!document.querySelector('#dc-0 .vx-i'),rec:VX.rec}});
ok(r1.n===1&&r1.ms>=2000&&/[1-9]/.test(r1.pk||'')&&(r1.pk||'').length===40&&r1.tx===1&&/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(r1.at||''),'vocal gardé dans la séance : '+r1.ms+' ms, onde '+r1.pk+', à '+r1.at);
ok(r1.notes==='Matin propre.\nBon setup sur l’ouverture j’ai respecté mon plan.'&&r1.ta===r1.notes,'le texte s’ajoute aux notes (majuscule, point) : '+JSON.stringify(r1.notes));
ok(r1.local&&r1.mark&&r1.item&&!r1.rec,'son gardé sur l’appareil, marque dans le résumé de la séance, vocal dans la liste');
ok(r1.fs.length===1&&/^vocaux\/u1_/.test(r1.fs[0])&&r1.sync===1,'copie dans Firestore pour un autre appareil : '+r1.fs.join());
const doc1=await p.evaluate(()=>{const x=window._fs[Object.keys(window._fs).find(k=>/^vocaux\//.test(k))];return {uid:x.uid,type:x.type,b64:(x.data||'').length,ms:x.ms}});
ok(doc1.uid==='u1'&&/^audio\//.test(doc1.type)&&doc1.b64>1000,'document vocaux : '+JSON.stringify(doc1));

// 2. Écouter : lecture, onde, vitesse, avancer
await carte.locator('.vx-play').click();
await att(900);
const l1=await p.evaluate(()=>{const el=document.querySelector('#dc-0 .vx-i');return {joue:el.classList.contains('joue'),on:el.querySelectorAll('.vx-w i.on').length,
  d:el.querySelector('.vx-d').textContent,lect:!!VX.lect,t:VX.lect&&VX.lect.audio.currentTime}});
ok(l1.joue&&l1.lect&&l1.t>0.3,'lecture du vocal (à '+(l1.t||0).toFixed(1)+' s, '+l1.on+' barres lues, '+l1.d+')');
await carte.locator('.vx-v').click();
ok(await p.evaluate(()=>VX.vitesse===1.5&&VX.lect&&VX.lect.audio.playbackRate===1.5&&document.querySelector('#dc-0 .vx-v').textContent==='×1,5'),'vitesse ×1,5');
await carte.locator('.vx-v').click();await carte.locator('.vx-v').click();
ok(await p.evaluate(()=>VX.vitesse===1),'vitesse revenue à ×1');
const wb=await carte.locator('.vx-w').boundingBox();
await p.mouse.click(wb.x+wb.width*0.8,wb.y+wb.height/2);await att(250);
const l2=await p.evaluate(()=>{const L=VX.lect;const d=isFinite(L.audio.duration)&&L.audio.duration>0?L.audio.duration:L.ms/1000;return {q:L.audio.currentTime/d}});
ok(l2.q>0.6,'un clic sur l’onde avance la lecture ('+Math.round(l2.q*100)+' %)');
await carte.locator('.vx-play').click();await att(200);
ok(await p.evaluate(()=>VX.lect&&VX.lect.audio.paused&&!document.querySelector('#dc-0 .vx-i').classList.contains('joue')),'pause');
await p.evaluate(()=>vxStopLecture());

// 3. Annuler : rien n'est gardé
await carte.locator('.vx-rec').click();await att(900);
await carte.locator('.vx-ann').click();await att(400);
ok(await p.evaluate(()=>getUserData().accounts.A.challenge.days[0].vocaux.length===1&&!VX.rec&&!document.querySelector('.vx-live')),'« Annuler » : rien n’est gardé');

// 4. Sans retranscription (Firefox) : le vocal est gardé, les notes ne bougent pas
await p.evaluate(()=>{window._srSauv=window.webkitSpeechRecognition;delete window.webkitSpeechRecognition;delete window.SpeechRecognition;vxToutMaj()});
const aide2=await p.evaluate(()=>document.querySelector('#dc-0 .vx-aide').textContent);
ok(/n’écrit pas la voix/.test(aide2),'sans retranscription, le bouton le dit : '+aide2);
await carte.locator('.vx-rec').click();await att(1500);
ok(/n’écrit pas la voix/.test(await p.evaluate(()=>document.querySelector('#dc-0 .vx-tx').textContent)),'pendant l’enregistrement aussi');
await carte.locator('.vx-ok').click();await att(900);
const r4=await p.evaluate(()=>{const d=getUserData().accounts.A.challenge.days[0];return {n:d.vocaux.length,tx:d.vocaux[1]&&d.vocaux[1].tx,notes:d.notes}});
ok(r4.n===2&&!r4.tx&&r4.notes===r1.notes,'vocal gardé sans texte, notes intactes ('+r4.n+' vocaux)');
await p.evaluate(()=>{window.SpeechRecognition=window.webkitSpeechRecognition=window._srSauv;vxToutMaj()});

// 5. Supprimer : le son part, le texte reste
await carte.locator('.vx-i').nth(1).locator('.vx-x').click();await att(400);
ok(await p.locator('.jda-ov').count()>0,'suppression : fenêtre maison');
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-ov button')].find(b=>b.textContent.trim()==='Supprimer');b&&b.click()});await att(600);
const r5=await p.evaluate(async()=>{const d=getUserData().accounts.A.challenge.days[0];return {n:d.vocaux.length,notes:d.notes,items:document.querySelectorAll('#dc-0 .vx-i').length}});
ok(r5.n===1&&r5.items===1&&r5.notes===r1.notes,'vocal supprimé, le texte des notes reste');

// 6. Un vocal absent de cet appareil : depuis Firestore s'il y est, sinon il le dit
await p.evaluate(async()=>{const v=getUserData().accounts.A.challenge.days[0].vocaux[0];await vaultDel(v.id);
  getUserData().accounts.A.challenge.days[0].vocaux.push({id:'loin',ms:4000,at:'2026-10-08 18:00',type:'audio/webm',size:5000,pk:'1234567890123456789012345678901234567890'});renderDays()});
await att(600);
const r6=await p.evaluate(()=>[...document.querySelectorAll('#dc-0 .vx-i')].map(e=>e.className+'|'+e.querySelector('.vx-play').disabled));
ok(/ailleurs\|false/.test(r6[0])&&/absent\|true/.test(r6[1]),'copie Firestore : écoutable ; sans copie : « sur l’appareil où il a été enregistré » ('+r6.join(' ; ')+')');
await p.locator('#dc-0 .vx-i').first().locator('.vx-play').click();await att(1000);
ok(await p.evaluate(async()=>!!VX.lect&&VX.lect.audio.currentTime>0&&await vxExiste(getUserData().accounts.A.challenge.days[0].vocaux[0].id)),'le son revient de Firestore, est lu et gardé sur l’appareil');
await p.evaluate(()=>{vxStopLecture();const d=getUserData().accounts.A.challenge.days[0];d.vocaux=d.vocaux.filter(v=>v.id!=='loin');renderDays()});
await att(300);

// 7. Micro refusé : fenêtre maison
await p.evaluate(()=>{window._gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=()=>Promise.reject(Object.assign(new Error('non'),{name:'NotAllowedError'}))});
await carte.locator('.vx-rec').click();await att(500);
ok(/Micro refusé/.test(await p.evaluate(()=>(document.querySelector('.jda-ov')||{}).innerText||''))&&await p.evaluate(()=>!VX.rec),'micro refusé : fenêtre maison qui explique');
await p.evaluate(()=>{const b=document.querySelector('.jda-ov .jda-ok');b&&b.click();navigator.mediaDevices.getUserMedia=window._gum});await att(400);

// 8. La fiche se ferme pendant l'enregistrement : le vocal est gardé sur le bon compte
await carte.locator('.vx-rec').click();await att(1400);
await p.evaluate(()=>closeAccountPage());
await p.waitForFunction(()=>!VX.rec&&(getUserData().accounts.A.challenge.days[0].vocaux||[]).length===2,null,{timeout:8000}).catch(()=>{});
const r8=await p.evaluate(()=>({rec:!!VX.rec,n:(getUserData().accounts.A.challenge.days[0].vocaux||[]).length}));
ok(!r8.rec&&r8.n===2,'fiche fermée en route : le vocal est terminé et gardé ('+r8.n+' vocaux)');

// 9. Groupe linké : depuis la page du groupe, pour tous ses comptes
await p.evaluate(()=>{lkOuvrir('g1')});await att(800);
const jg=p.locator('#lk-host .lk-j').filter({hasText:'8 oct'}).first();
await jg.scrollIntoViewIfNeeded();
ok(await jg.locator('.vx-rec').count()===1&&/tous les comptes du groupe/.test(await jg.locator('.vx-aide').textContent()),'journal du groupe : « Enregistrer un vocal » pour tous les comptes');
await jg.locator('.vx-rec').click();await att(1500);
await jg.locator('.vx-ok').click();await att(1200);
const r9=await p.evaluate(()=>['B','C'].map(n=>{const d=getUserData().accounts[n].challenge.days.find(x=>x.date==='2026-10-08');return (d.vocaux||[]).length+'|'+d.notes}));
ok(r9[0]===r9[1]&&/^1\|Bon setup/.test(r9[0]),'le vocal et son texte vont dans chaque compte du groupe : '+r9.join(' ; '));
ok(await p.evaluate(()=>document.querySelectorAll('#lk-host .lk-j .vx-i').length===1),'un seul vocal affiché pour le groupe');
await p.screenshot({path:S+'shots/vocal_groupe_'+W+'.png'});
// … et depuis la fiche d'un membre, il se recopie dans la séance de même date des autres
await p.evaluate(()=>{lkRetour=null;openAccountPage('B')});await att(800);
const cb=p.locator('#dc-0');await cb.locator('.dc-sum').click();await att(400);
await cb.locator('.vx-rec').click();await att(1400);await cb.locator('.vx-ok').click();await att(1200);
const r10=await p.evaluate(()=>['B','C'].map(n=>{const d=getUserData().accounts[n].challenge.days.find(x=>x.date==='2026-10-07');return (d.vocaux||[]).length+'|'+(d.notes||'')}));
ok(r10[0]===r10[1]&&/^1\|Bon setup/.test(r10[0]),'depuis la fiche d’un membre : recopié dans le compte linké ('+r10.join(' ; ')+')');

// 10. Rien qui déborde, rien de natif, aucune bulle title
const deb=await p.evaluate(()=>{const W=innerWidth;const out=[];document.querySelectorAll('.vx, .vx *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1))out.push(e.className+':'+Math.round(r.left)+'→'+Math.round(r.right))});
  const c=document.querySelector('#dc-0 .vx');const cr=c&&c.getBoundingClientRect(), pr=c&&c.closest('.day-card').getBoundingClientRect();
  return {out:out.slice(0,5),dans:!c||(cr.left>=pr.left-1&&cr.right<=pr.right+1),title:document.querySelectorAll('.vx [title]').length,sel:document.querySelectorAll('.vx select,.vx audio').length,
    scroll:document.documentElement.scrollWidth>innerWidth+1}});
ok(!deb.out.length&&deb.dans&&!deb.scroll,'rien ne déborde '+JSON.stringify(deb.out));
// Dans une ligne de vocal, rien ne se chevauche (l'onde, la durée, la vitesse, la croix)
const chev=await p.evaluate(()=>[...document.querySelectorAll('.vx-i')].filter(e=>e.offsetParent).map(el=>{
  const w=el.querySelector('.vx-w'),wr=w.getBoundingClientRect(),bs=[...w.querySelectorAll('i')].map(i=>i.getBoundingClientRect());
  const dr=el.querySelector('.vx-d').getBoundingClientRect();
  return (bs.length&&Math.max(...bs.map(r=>r.right))>wr.right+0.5?'barres hors de l’onde ':'')+(wr.right>dr.left+0.5?'onde sur la durée':'')}).filter(Boolean));
ok(!chev.length,'rien ne se chevauche dans un vocal '+chev.join(' ; '));
ok(!deb.title&&!deb.sel,'aucun title, aucun lecteur natif');
if(W<=860){const t=await p.evaluate(()=>[...document.querySelectorAll('#dc-0 .vx button')].filter(b=>b.offsetParent).map(b=>{const r=b.getBoundingClientRect();return Math.round(Math.min(r.width,r.height))}));
  ok(t.every(v=>v>=40),'cibles de 40 px au doigt : '+t.join(','))}
await cb.locator('.vx').scrollIntoViewIfNeeded();
await p.screenshot({path:S+'shots/vocal_liste_'+W+'.png'});
ok(natives===0,'aucune fenêtre native');
console.log(errs.length?errs.slice(0,6):'NO ERRORS');
await fin();
