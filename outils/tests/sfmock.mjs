// Un Firestore en mémoire, juste ce que la Communauté utilise, et une communauté fictive.
export async function communaute(p,opts={}){
  await p.evaluate((opts)=>{
    const db={};
    const cle=a=>a.filter(x=>typeof x==='string').join('/');
    const parts=a=>a.filter(x=>typeof x==='string');
    let nid=1;
    // Comme Firestore : un tableau dans un tableau est refusé (« Nested arrays are not supported »).
    const imbrique=v=>Array.isArray(v)?v.some(x=>Array.isArray(x)||imbrique(x)):(v&&typeof v==='object'?Object.values(v).some(imbrique):false);
    const refuse=(f,chemin,v)=>{if(imbrique(v)){const e=new Error('Function '+f+'() called with invalid data. Nested arrays are not supported (found in document '+chemin+')');e.code='invalid-argument';window.__refus=(window.__refus||[]).concat(chemin);throw e}};
    const ecoutes=[];
    // La règle des conversations absente (opts.dmKo) ; celle des mentions absente (window.__mentionsKo, mentions.mjs).
    const dmKo=p=>(!!opts.dmKo&&/^conversations(\/|$)/.test(p||''))||(!!window.__mentionsKo&&/^mentions(\/|$)/.test(p||''));
    const relancer=()=>setTimeout(()=>ecoutes.forEach(L=>L.on&&L.tirer&&L.tirer()),5);
    window.__relancer=relancer;
    const F=window.fbFns=Object.assign({},window.fbFns||{},{
      collection:(_,...a)=>({path:cle(a)}),
      doc:(_,...a)=>({path:cle(a),id:parts(a).slice(-1)[0]}),
      query:(c,...o)=>({path:c.path,o}),
      orderBy:(f,d)=>({t:'o',f,d}),limit:n=>({t:'l',n}),where:(f,op,v)=>({t:'w',f,op,v}),
      increment:n=>({__inc:n}),deleteField:()=>({__del:true}),
      // L'écoute en direct : chaque écriture relance les écoutes (comme le cache local de Firestore, sans délai notable).
      onSnapshot(ref,next,err){
        const L={ref,next,err,on:true};ecoutes.push(L);
        const tirer=()=>{if(!L.on)return;
          if(dmKo(ref.path)){L.on=false;const e=new Error('denied');e.code='permission-denied';if(err)err(e);return}
          // Comme la règle de lecture des messages, qui relit la conversation chez Firestore : une conversation encore en
          // route (opts.dmCourse) ou une lecture refusée (window.__dmLectureKo) → refusée pour de bon, comme le vrai SDK.
          const mc=/^conversations\/([^/]+)\/messages$/.exec(ref.path);
          if(mc&&((window.__enRoute||{})['conversations/'+mc[1]]||(opts.dmLectureKo&&window.__dmLectureKo))){L.on=false;const e=new Error('denied');e.code='permission-denied';if(err)err(e);return}
          if(ref.id&&ref.path.split('/').length%2===0){const v=db[ref.path];next({exists:()=>!!v,data:()=>v?JSON.parse(JSON.stringify(v)):undefined,id:ref.id});return}
          F.getDocs(ref.o?ref:{path:ref.path,o:[]}).then(next)};
        L.tirer=tirer;setTimeout(tirer,0);
        return ()=>{L.on=false};
      },
      async getDocs(q){
        if(dmKo(q.path)){const e=new Error('denied');e.code='permission-denied';throw e}
        const pre=q.path+'/', l=[];
        Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push({id:k.slice(pre.length),d:db[k]})});
        (q.o||[]).forEach(o=>{if(o.t==='w'&&o.op==='=='){for(let i=l.length-1;i>=0;i--)if(l[i].d[o.f]!==o.v)l.splice(i,1)}
          if(o.t==='w'&&o.op==='array-contains'){for(let i=l.length-1;i>=0;i--)if(!Array.isArray(l[i].d[o.f])||l[i].d[o.f].indexOf(o.v)<0)l.splice(i,1)}});
        // Comme Firestore : orderBy écarte les documents qui n'ont pas le champ (la salle des traders, sans « cree », n'est dans aucun fil).
        (q.o||[]).forEach(o=>{if(o.t==='o'){for(let i=l.length-1;i>=0;i--)if(l[i].d[o.f]===undefined)l.splice(i,1);l.sort((a,b)=>(o.d==='desc'?-1:1)*((a.d[o.f]||0)-(b.d[o.f]||0)))}});
        const lim=(q.o||[]).find(o=>o.t==='l'); const r=lim?l.slice(0,lim.n):l;
        return {forEach:f=>r.forEach(x=>f({id:x.id,data:()=>JSON.parse(JSON.stringify(x.d))}))};
      },
      async getDoc(d){if(dmKo(d.path)){const e=new Error('denied');e.code='permission-denied';throw e}const v=db[d.path];return {exists:()=>!!v,data:()=>v}},
      async addDoc(c,v){
        if(dmKo(c.path)){const e=new Error('denied');e.code='permission-denied';throw e}
        // Un message que Firestore refuse (opts.dmRefusMsg et window.__dmRefusMsg) : comme le vrai SDK, l'écoute le montre
        // tout de suite (la compensation de latence), puis il disparaît quand le refus arrive, puis la promesse échoue.
        if(opts.dmRefusMsg&&window.__dmRefusMsg&&/^conversations\/[^/]+\/messages$/.test(c.path)){
          const id='x'+(nid++);db[c.path+'/'+id]=JSON.parse(JSON.stringify(v));relancer();
          await new Promise(r=>setTimeout(r,300));delete db[c.path+'/'+id];relancer();
          await new Promise(r=>setTimeout(r,60));const e=new Error('denied');e.code='permission-denied';throw e}
        relancer();
        if(opts.strict&&c.path==='posts'&&Object.keys(v).some(k=>!['uid','pseudo','texte','img','cree','votes','nCom'].includes(k))){const e=new Error('denied');e.code='permission-denied';throw e}
        const id='x'+(nid++);refuse('addDoc',c.path+'/'+id,v);db[c.path+'/'+id]=JSON.parse(JSON.stringify(v));return {id}},
      async setDoc(d,v){
        if(opts.strict&&d.path.startsWith('public/')&&'av' in v){const e=new Error('denied');e.code='permission-denied';throw e}
        if(dmKo(d.path)){const e=new Error('denied');e.code='permission-denied';throw e}
        // une conversation déjà là : la règle refuse de la recréer (setDoc d'un document existant = mise à jour)
        if(/^conversations\/[^/]+$/.test(d.path)&&db[d.path]){const e=new Error('denied');e.code='permission-denied';throw e}
        relancer();
        refuse('setDoc',d.path,v);db[d.path]=JSON.parse(JSON.stringify(v));
        // La création d'une conversation que Firestore met un moment à confirmer (opts.dmCourse, en ms) : l'écoute des
        // conversations la voit tout de suite (comme le vrai SDK), Firestore ne l'a pas encore.
        if(opts.dmCourse&&/^conversations\/[^/]+$/.test(d.path)){
          (window.__enRoute=window.__enRoute||{})[d.path]=true;
          await new Promise(r=>setTimeout(r,opts.dmCourse));delete window.__enRoute[d.path]}},
      async deleteDoc(d){if(dmKo(d.path)){const e=new Error('denied');e.code='permission-denied';throw e}delete db[d.path];relancer()},
      async updateDoc(d,m){if(dmKo(d.path)){const e=new Error('denied');e.code='permission-denied';throw e}
        const o=db[d.path];if(!o)throw new Error('absent');refuse('updateDoc',d.path,m);
        Object.keys(m).forEach(k=>{const v=m[k];const ch=k.split('.');let t=o;for(let i=0;i<ch.length-1;i++){t[ch[i]]=t[ch[i]]||{};t=t[ch[i]]}
          const f=ch[ch.length-1];if(v&&v.__del){delete t[f];return}t[f]=v&&v.__inc!=null?(t[f]||0)+v.__inc:JSON.parse(JSON.stringify(v))});
        window.__ecrits=(window.__ecrits||[]).concat({path:d.path,m:JSON.parse(JSON.stringify(m))});relancer()}
    });
    // runTransaction (Pass) — une seule simulation pour tout le Pass (31 octobre 2026) : le marché des traders (pass-marche.js) et les
    // clés secrètes (pass-cles.js) ; des ajouts seulement :
    // · F.runTransaction(db, fn) : tx.get / update / set / delete en mémoire, appliqués après fn (tout ou rien) ; comme Firestore,
    //   un document lu qui a changé avant l'écriture relance fn (window.__txAvant : l'écriture d'un autre trader juste avant) ;
    // · les règles du marché simulées (comme regles/firestore.rules) : lire une annonce fermée ou absente dont on n'est pas,
    //   acheter une annonce qui n'est plus ouverte (expirée, réservée à un autre, au mauvais prix), retirer celle d'un autre,
    //   ra / rv au nom de l'autre, effacer avant d'être réglé, lister sans filtre : permission-denied ;
    // · window.__marcheKo : les règles marche, marcheOffres et passCles absentes (permission-denied sur tout) ;
    // · window.__passClesKo : la seule règle « passCles » absente (permission-denied à chaque lecture ou écriture d'une clé).
    const mkKo=p=>(!!window.__marcheKo&&/^(marche|marcheOffres|passCles)(\/|$)/.test(p||''))||(!!window.__passClesKo&&/^passCles(\/|$)/.test(p||''));
    const mkRefus=()=>{const e=new Error('Missing or insufficient permissions.');e.code='permission-denied';return e};
    const mkMoi=()=>(typeof currentUser!=='undefined'&&currentUser&&currentUser.uid)||'';
    const mkLire=p=>{const u=mkMoi(), v=db[p];
      if(/^marche\/[^/]+$/.test(p)&&!(v&&(v.etat==='ouvert'||v.vend===u||v.ach===u)))throw mkRefus();
      if(/^marcheOffres\/[^/]+$/.test(p)&&!(v&&(v.de===u||v.a===u)))throw mkRefus()};
    const mkLister=q=>{const p=q.path||'', u=mkMoi(), W=(q.o||[]).filter(o=>o.t==='w'&&o.op==='==');
      if(p==='marche'&&!W.some(o=>(o.f==='etat'&&o.v==='ouvert')||((o.f==='vend'||o.f==='ach')&&o.v===u)))throw mkRefus();
      if(p==='marcheOffres'&&!W.some(o=>(o.f==='de'||o.f==='a')&&o.v===u))throw mkRefus()};
    const mkEcrire=(op,p,m)=>{
      const u=mkMoi(), now=Date.now(), o=db[p], ks=Object.keys(m||{}), seul=L=>ks.every(k=>L.indexOf(k)>=0);
      if(/^marche\/[^/]+$/.test(p)){
        if(op==='set'){if(o||m.vend!==u||m.etat!=='ouvert'||!Number.isInteger(m.px)||m.px<10||m.px>100000||!(m.exp>now)||m.exp>now+691200000
          ||!seul(['v','vend','vps','o','t','r','px','cree','exp','etat']))throw mkRefus();return}
        if(!o)throw mkRefus();
        if(op==='delete'){if((o.vend===u&&o.etat==='retire')||((o.vend===u||o.ach===u)&&o.etat==='vendu'&&o.ra===true&&o.rv===true))return;throw mkRefus()}
        if(m.etat==='vendu'){const res=!!(o.res&&now<o.res.fin), pour=res&&o.res.a===u;
          if(o.etat!=='ouvert'||o.vend===u||!(now<o.exp)||!seul(['etat','ach','aps','vendu','pxv'])||m.ach!==u||!Number.isInteger(m.vendu)||typeof m.aps!=='string'||m.aps.length>40
            ||!(pour?m.pxv===o.res.px:(!res&&m.pxv===o.px)))throw mkRefus();return}
        if(seul(['ra'])&&m.ra===true&&o.etat==='vendu'&&o.ach===u)return;
        if(seul(['rv'])&&m.rv===true&&o.etat==='vendu'&&o.vend===u)return;
        if(seul(['etat'])&&m.etat==='retire'&&o.etat==='ouvert'&&o.vend===u)return;
        if(seul(['res'])&&o.etat==='ouvert'&&o.vend===u&&m.res){const of=db['marcheOffres/'+m.res.oid];
          if(of&&of.etat==='acceptee'&&of.lid===p.slice(7)&&of.de===m.res.a&&of.px===m.res.px&&m.res.fin<=now+90000000)return}
        throw mkRefus();
      }
      if(/^marcheOffres\/[^/]+$/.test(p)){
        if(op==='set'){const L=db['marche/'+m.lid];
          if(o||m.de!==u||m.a===u||m.etat!=='ouverte'||!Number.isInteger(m.px)||m.px<10||!L||L.etat!=='ouvert'||L.vend!==m.a||!(m.px<L.px))throw mkRefus();return}
        if(!o)throw mkRefus();
        if(op==='delete'){if(o.de===u||o.a===u)return;throw mkRefus()}
        if(seul(['etat'])&&o.etat==='ouverte'&&((o.a===u&&(m.etat==='acceptee'||m.etat==='refusee'))||(o.de===u&&m.etat==='annulee')))return;
        throw mkRefus();
      }
    };
    const mkBase={getDoc:F.getDoc,getDocs:F.getDocs,setDoc:F.setDoc,updateDoc:F.updateDoc,deleteDoc:F.deleteDoc,onSnapshot:F.onSnapshot};
    const mkChemin=p=>/^(marche|marcheOffres|passCles)(\/|$)/.test(p||'');
    F.getDoc=async d=>{if(!mkChemin(d.path))return mkBase.getDoc(d);if(mkKo(d.path))throw mkRefus();mkLire(d.path);
      const v=db[d.path]===undefined?undefined:JSON.parse(JSON.stringify(db[d.path]));return {exists:()=>!!v,data:()=>v,id:d.id}};
    F.getDocs=async q=>{if(mkChemin(q.path)){if(mkKo(q.path))throw mkRefus();mkLister(q)}return mkBase.getDocs(q)};
    F.setDoc=async(d,v)=>{if(mkChemin(d.path)){if(mkKo(d.path))throw mkRefus();mkEcrire('set',d.path,v)}return mkBase.setDoc(d,v)};
    F.updateDoc=async(d,m)=>{if(mkChemin(d.path)){if(mkKo(d.path))throw mkRefus();mkEcrire('update',d.path,m)}return mkBase.updateDoc(d,m)};
    F.deleteDoc=async d=>{if(mkChemin(d.path)){if(mkKo(d.path))throw mkRefus();mkEcrire('delete',d.path,{})}return mkBase.deleteDoc(d)};
    // L'écoute du marché : un refus va dans err (comme le SDK), jamais dans une promesse sans gardien.
    F.onSnapshot=(ref,next,err)=>{
      if(!mkChemin(ref&&ref.path))return mkBase.onSnapshot(ref,next,err);
      const L={ref,next,err,on:true};ecoutes.push(L);
      L.tirer=()=>{if(!L.on)return;
        const fin=e=>{L.on=false;if(err)err(e)};
        if(ref.id&&ref.path.split('/').length%2===0){F.getDoc(ref).then(s=>{if(L.on)next(s)},fin);return}
        F.getDocs(ref.o?ref:{path:ref.path,o:[]}).then(s=>{if(L.on)next(s)},fin)};
      setTimeout(L.tirer,0);
      return ()=>{L.on=false};
    };
    F.runTransaction=async(_,fn)=>{
      for(let essai=0;essai<5;essai++){
        const lus={}, ecr=[];
        const tx={
          get:async d=>{if(mkChemin(d.path)){if(mkKo(d.path))throw mkRefus();mkLire(d.path)}
            const v=db[d.path];lus[d.path]=JSON.stringify(v===undefined?null:v);
            return {exists:()=>!!v,data:()=>v?JSON.parse(JSON.stringify(v)):undefined,id:d.id}},
          update(d,m){ecr.push(['u',d,m]);return tx},set(d,v){ecr.push(['s',d,v]);return tx},delete(d){ecr.push(['d',d]);return tx}
        };
        const r=await fn(tx);
        if(window.__txAvant){const f=window.__txAvant;window.__txAvant=null;await f()}
        if(Object.keys(lus).some(k=>JSON.stringify(db[k]===undefined?null:db[k])!==lus[k]))continue;
        const avant={};ecr.forEach(x=>{const k=x[1].path;if(!(k in avant))avant[k]=db[k]===undefined?undefined:JSON.parse(JSON.stringify(db[k]))});
        try{for(const [k,d,v] of ecr){if(k==='u')await F.updateDoc(d,v);else if(k==='s')await F.setDoc(d,v);else await F.deleteDoc(d)}}
        catch(e){Object.keys(avant).forEach(k=>{if(avant[k]===undefined)delete db[k];else db[k]=avant[k]});relancer();throw e}
        window.__tx=(window.__tx||0)+1;
        return r;
      }
      const e=new Error('Transaction aborted');e.code='aborted';throw e;
    };
    // fin runTransaction (Pass)
    window.__db=db;
    currentUser={uid:'moi',email:'tom@jedusor.fr'};
    window.fbAuth={currentUser:null};
    const auj=todayISO(), h=new Date(auj+'T00:00:00');h.setDate(h.getDate()-1);
    const hier=h.toISOString().slice(0,10);
    // Mes trades d'aujourd'hui, pour « Ta séance ».
    const d=getUserData();
    d.social={pseudo:'TomJedusor',visible:true,suivis:['u2']};
    d.profil={prenom:'Tom',nom:'Jedusor'};
    const k=Object.keys(d.accounts).find(n=>d.accounts[n].phase==='funded');
    const acc=d.accounts[k]; acc.displayName='Apex 50K #3';
    let px=21400, mes=[];
    [[9,32,1,'L',120],[9,48,1,'S',-60],[10,5,2,'L',210],[10,31,1,'L',95],[11,2,1,'S',-40],[11,40,2,'L',180]].forEach(([H,M,q,s,b],i)=>{
      const t0=String(H).padStart(2,'0')+':'+String(M).padStart(2,'0')+':00', t1=String(H).padStart(2,'0')+':'+String(M+9).padStart(2,'0')+':00';
      mes.push({date:auj,t0,t1,ent:px,sor:px+(s==='L'?b:-b)/20/q,sens:s,qty:q,brut:b,sec:0}); px+=7;
    });
    acc.funded.tv={trades:mes};
    acc.funded.days.push({pl:505,date:auj,validated:true,notes:'',status:'',sessions:[],score:4});
    // La communauté
    const gens=[['u2','Eyniss'],['u3','SniperNQ'],['u4','LeaScalp'],['u5','Marco.ES'],['u6','QuantKid'],['u7','Yasmine_F']];
    const tr=(n,base,seed)=>{let s=seed,l=[];const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
      for(let i=0;i<n;i++){const H=9+Math.floor(i*5/n),M=(i*13)%50+3;const net=Math.round((r()-.38)*260);
        l.push([String(H).padStart(2,'0')+':'+String(M).padStart(2,'0')+':00',String(H).padStart(2,'0')+':'+String(M+6).padStart(2,'0')+':00',base,base+net/20,r()<.6?'L':'S',1+Math.floor(r()*2),net,0,i%3?'Apex 100K':'Topstep 50K'].join('|'))}
      return l};
    gens.forEach(([u,nom],i)=>{
      db['partage/'+u]={pseudo:nom,jours:{[i%2?hier:auj]:tr(5+i*2,19800+i*300,11+i*7)},maj:Date.now()};
      const jours={};for(let j=0;j<20;j++){const dd=new Date(auj+'T00:00:00');dd.setDate(dd.getDate()-j);jours[dd.toISOString().slice(0,10)]={pay:j%9===0?800+i*350:0,pnl:(j<i+1?1:-1)*(100+j*13)}}
      db['public/'+u]={pseudo:nom,visible:true,stats:{pay:3000+i*1700,jours},maj:Date.now()};
    });
    const S=(net,n,win,pts,titre,cpt)=>({iso:auj,titre,net,n,win,best:Math.max(...pts.slice(1).map((v,i)=>v-pts[i])),d0:34200,d1:34200+n*900,pts,mk:pts.slice(1).map((v,i)=>v>=pts[i]?1:-1),cpt,tr:[['09:35','L',120],['09:52','S',-45]],prs:net>600?['Meilleure séance du mois','Série verte · 4 jours']:[]});
    const now=Date.now();
    const posts=[
      {uid:'u3',pseudo:'SniperNQ',texte:'Ouverture NY propre sur le #NQ, trois entrées au retest du VWAP. Patience payée. #scalp',img:false,cree:now-25*60e3,votes:{u2:{l:true},u4:{l:true},u5:{l:true}},nCom:2,
        type:'seance',s:S(842.5,7,86,[0,120,95,260,410,380,620,842.5],'Séance du mercredi matin',['Apex 100K'])},
      {uid:'u4',pseudo:'LeaScalp',texte:'Journée rouge, j’ai forcé après le CPI. Leçon retenue : pas de trade dans les 5 premières minutes.',img:false,cree:now-3*3600e3,votes:{u3:{l:true}},nCom:0,
        type:'seance',s:S(-310,5,40,[0,-80,-20,-150,-260,-310],'Séance du mercredi matin',['Topstep 50K'])},
      {uid:'u2',pseudo:'Eyniss',texte:'Mon setup du jour sur l’ES 5 min, qu’en pensez-vous ? #ES #setup',img:true,cree:now-6*3600e3,votes:{},nCom:1},
      {uid:'u5',pseudo:'Marco.ES',texte:'Payout de 2 400 $ reçu chez Apex 🎉 Trois mois de discipline. Merci à la commu pour les retours sur mes journaux.',img:false,cree:now-26*3600e3,votes:{u2:{l:true},u3:{l:true},u4:{l:true},u6:{l:true},u7:{l:true}},nCom:0}
    ];
    posts.forEach((x,i)=>{db['posts/p'+i]=x});
    db['posts/p0/comments/c1']={uid:'u2',pseudo:'Eyniss',texte:'Propre ! Tu prends tes entrées sur le 1 min ?',cree:now-20*60e3};
    db['posts/p0/comments/c2']={uid:'u3',pseudo:'SniperNQ',texte:'Oui, confirmation 1 min après le retest #VWAP',cree:now-15*60e3};
    db['posts/p2/comments/c1']={uid:'u4',pseudo:'LeaScalp',texte:'Joli niveau',cree:now-5*3600e3};
    // Une image de graphique dessinée à la volée
    const c=document.createElement('canvas');c.width=1200;c.height=700;const g=c.getContext('2d');
    g.fillStyle='#0b0e14';g.fillRect(0,0,1200,700);g.strokeStyle='rgba(255,255,255,.05)';
    for(let x=0;x<1200;x+=60){g.beginPath();g.moveTo(x,0);g.lineTo(x,700);g.stroke()}
    let y=420;for(let x=30;x<1180;x+=22){const o=y,cl=y+(Math.sin(x/70)*30+(Math.random()-.5)*40);const up=cl<o;g.fillStyle=up?'#26a69a':'#ef5350';g.strokeStyle=g.fillStyle;
      g.beginPath();g.moveTo(x+6,Math.min(o,cl)-15);g.lineTo(x+6,Math.max(o,cl)+15);g.stroke();g.fillRect(x,Math.min(o,cl),12,Math.max(3,Math.abs(cl-o)));y=cl}
    g.strokeStyle='#f6c343';g.setLineDash([8,6]);g.beginPath();g.moveTo(0,380);g.lineTo(1200,380);g.stroke();
    db['postImg/p2']={uid:'u2',data:c.toDataURL('image/jpeg',.8)};
    // Des conversations (opts.dm) : avec Eyniss (que je suis, un message pas lu), SniperNQ (je lui ai écrit, il a lu),
    // et une demande de LeaScalp (que je ne suis pas).
    if(opts.dm){
      const m=(a,b,t,cree,x)=>Object.assign({uid:a,texte:t,cree},x||{});
      const conv=(o,ms,x)=>{const id=['moi',o].sort().join('_'),der=ms[ms.length-1];
        db['conversations/'+id]=Object.assign({membres:['moi',o].sort(),cree:ms[0].cree,maj:der.cree,dernier:{t:der.texte,uid:der.uid,cree:der.cree},lu:{},ok:{},noms:{moi:'TomJedusor'}},x);
        ms.forEach((y,i)=>{db['conversations/'+id+'/messages/m'+i]=JSON.parse(JSON.stringify(y))});return id};
      conv('u2',[m('u2','','Salut Tom ! Ta séance d’hier sur le NQ était propre, tu entres sur quel timeframe ?',now-26*3600e3),
        m('moi','','Merci ! Je prends mes entrées sur le 1 min, confirmation au retest du VWAP.',now-25.5*3600e3),
        m('moi','','Et toi, tu trades l’ouverture ?',now-25.4*3600e3),
        m('u2','','Oui, les 30 premières minutes seulement 🔥',now-50*60e3),
        m('u2','','Tu passes le CPI demain ou tu restes à plat ?',now-4*60e3)],
        {lu:{moi:now-25*3600e3,u2:now-50*60e3},ok:{moi:true,u2:true},noms:{moi:'TomJedusor',u2:'Eyniss'}});
      conv('u3',[m('u3','','Bien joué pour le payout 👏',now-3*86400e3),
        m('moi','','Merci ! 3 mois de discipline, ça paie enfin.',now-3*86400e3+12*60e3,{aime:{u3:true}})],
        {lu:{moi:now-3*86400e3+12*60e3,u3:now-2*86400e3},ok:{moi:true,u3:true},noms:{moi:'TomJedusor',u3:'SniperNQ'}});
      conv('u4',[m('u4','','Salut ! Je vois que tu es chez Apex aussi, tu as des conseils pour le PA ?',now-2*3600e3)],
        {lu:{u4:now-2*3600e3},ok:{u4:true},noms:{u4:'LeaScalp',moi:'TomJedusor'}});
    }
  },opts);
}

// Les cours du rail « Le marché » de la Communauté (outils/communaute/marche.js) : la séance en 40 points, et deux annonces
// fortes américaines dans deux heures (l'agenda). Pour les contrôles de style qui passent la Communauté.
export async function marcheSimule(p,o={}){
  const sp=(b,d,n=40)=>Array.from({length:n},(_,i)=>+(b+d*(i/(n-1))+Math.sin(i/3)*Math.abs(d)*.18).toFixed(2));
  const C={NQ:{p:25210.5,pc:25012.25,pct:.79,s:sp(25012,198)},ES:{p:6702.25,pc:6688.5,pct:.21,s:sp(6688,14)},YM:{p:46010,pc:46180,pct:-.37,s:sp(46180,-170)},
    RTY:{p:2461.3,pc:2470.1,pct:-.36,s:sp(2470,-9)},VIX:{p:17.42,pc:16.8,pct:3.69,s:sp(16.8,.62)},DXY:{p:98.41,pc:98.52,pct:-.11,s:sp(98.52,-.11)},
    US10Y:{p:4.031,pc:4.012,pct:.47,s:sp(4.012,.019)},GC:{p:4210.4,pc:4188.2,pct:.53,s:sp(4188,22)},CL:{p:61.12,pc:62.05,pct:-1.5,s:sp(62.05,-.93)},BTC:{p:108520,pc:107200,pct:1.23,s:sp(107200,1320)}};
  await p.route(/\/api\/marche\?q=cotes/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:Date.now(),cotes:C})}));
  if(o.agenda){
    const now=o.maintenant||Date.now(),h=3600e3;
    const evts=[{id:'ffk1',titre:'Core CPI m/m',pays:'USD',ts:now+2*h,impact:'High',prevu:'0.3%',prec:'0.3%'},
      {id:'ffk2',titre:'CPI y/y',pays:'USD',ts:now+2*h,impact:'High',prevu:'2.9%',prec:'2.9%'}];
    await p.route(/\/api\/agenda/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:Date.now(),evts,faibles:[],sem:[{de:'2000-01-01',a:'2100-12-31'}]})}));
  }
  return C;
}
