// Le Pass de la Communauté : un mois d'octobre de trader (bilans de Discipline, équations posées, séances notées, un challenge
// validé) pour le trader de démonstration, et le Pass publié des autres traders de la Communauté simulée (sfmock.mjs).
//   await passDemo(p)  — après empireGros(p) et communaute(p) ; passDemo(p,{seulPublic:true}) : seulement le Pass publié des autres
//   (sccl.mjs : les insignes et « Les champions de l'alpha » sans toucher aux données du trader)
export async function passDemo(p,o={}){
  await p.evaluate((o)=>{
    const d=getUserData(), pad=n=>String(n).padStart(2,'0');
    if(!o.seulPublic){
    d.risk=d.risk||{};d.risk.days=d.risk.days||{};
    d.risk.regles=[{id:'rg1',label:'Pas de revenge trading',desc:'',accounts:[],jours:[]},{id:'rg2',label:'Journal de trading rempli',desc:'',accounts:[],jours:[]}];
    d.rituals=d.rituals||{};
    // Un compte réel en cours reçoit ses séances notées d'octobre ; un autre est validé le 15 octobre.
    const K=Object.keys(d.accounts||{}).filter(k=>d.accounts[k].state==='active'&&!d.accounts[k].demo);
    const A=d.accounts[K[0]], V=d.accounts[K[1]];
    if(V){V.state='passed';V.passedAt='2026-10-15'}
    for(let j=1;j<=22;j++){
      const iso='2026-10-'+pad(j), wd=new Date(iso+'T12:00:00').getDay();if(wd===0||wd===6)continue;
      const it=riskItems(iso), ch={}, man={};
      it.forEach((x,i)=>{ch[x.key]=j%5===0?i===0:true;man[x.key]=1});
      d.risk.days[iso]={checks:ch,man:man,conclusion:j%3?'':'Bonne journée, plan tenu.'};
      if(j%2===0)d.rituals[iso]={v:5,posee:'09:'+pad(10+j)};
      if(A&&j%3===0)A.challenge.days.push({date:iso,pl:120+j*10,score:8,notes:'Plan respecté, deux entrées au retest.',status:'positive',validated:true,sessions:[]});
    }
    if(o.sansOctobre){d.risk.days={};d.rituals={};}
    }
    // Le Pass des autres traders (public/{uid}.pass) : niveaux, ligues, alpha de la semaine, du mois, du jour, objets portés ;
    // et (version 2) l'alpha de la semaine et du mois d'avant (wp, mp), leurs insignes (QuantKid, champion de la semaine
    // d'avant), leurs chiffres (k) et l'avatar, la typographie et l'ambiance qu'ils portent (a, p, m : les objets du lot 3). Les
    // ambiances ont quitté le Pass le 8 novembre 2026 : le m-cnossos de QuantKid reste, une publication d'avant qui doit être ignorée.
    const auj=psAuj(), lun=psLundi(auj), mois=auj.slice(0,7), lw=psDec(lun,-7), mp=psDec(mois+'-01',-1).slice(0,7);
    const P={
      u2:{n:24,g:5100,f:14,w:620,m:2400,d:90,wp:540,mp:2100,eq:{c:'c-egee',b:'b-egee',t:'t-hoplite',q:'q-stop'}},
      u3:{n:31,g:7500,f:19,w:910,m:3100,d:140,wp:780,mp:2900,eq:{c:'c-or',b:'b-or',t:'t-stratege',q:'q-trade',k:'k-bronze',p:'p-inscription'}},
      u4:{n:9,g:1300,f:6,w:240,m:900,d:40,wp:200,mp:800,eq:{c:'c-ardoise'}},
      u5:{n:47,g:14400,f:24,w:1300,m:5200,d:220,wp:1100,mp:4800,eq:{c:'c-pourpre',b:'b-pourpre',t:'t-maitre',q:'q-ego'}},
      u6:{n:66,g:25200,f:21,w:1750,m:6900,d:310,wp:1600,mp:6400,ins:['w1:'+lw],eq:{c:'c-minotaure',b:'b-minotaure',t:'t-minotaure',q:'q-labyrinthe',k:'k-minotaure',a:'a-cyber',p:'p-cyber',m:'m-cnossos'}},
      u7:{n:3,g:400,f:2,w:120,m:400,d:0,wp:90,mp:300,eq:{}}
    };
    Object.keys(P).forEach(u=>{const x=P[u], doc=__db['public/'+u];if(!doc)return;
      doc.pass={s:psSaison(auj).id,n:x.n,g:x.g,l:psLigue(x.n).id,w:{k:lun,g:x.w},m:{k:mois,g:x.m},d:{k:auj,g:x.d},f:x.f,eq:x.eq,dm:{k:mois,v:Math.min(20,x.f),q:20},
        wp:{k:lw,g:x.wp},mp:{k:mp,g:x.mp},ins:x.ins||[],k:{dj:Math.round(x.f*1.5),su:Math.round(x.n/4),no:5+Math.round(x.n/3)}}});
    // o.marche : le marché des traders (pass-marche.js) — quatre annonces ouvertes dans __db (marche/{lid}) : SniperNQ vend
    // « Égée de liquidité » (1 200) et « Patience d'Ulysse » (1 500), Marco.ES « Comptoir de Tyr » (9 000), QuantKid
    // « Obsidienne dark pool » (3 500), réservée 24 h à moi à 3 000 (mon offre acceptée, marcheOffres/of-moi-u6). La spécification
    // proposait « Égée liquide » (c-egee) : un cadre de la piste, qui ne s'échange pas — la bannière b-egee le remplace.
    if(o.marche){
      const now=Date.now(), J=864e5, H=36e5;
      const an=(lid,x)=>{__db['marche/'+lid]=Object.assign({v:1,cree:now-2*H,exp:now+5*J,etat:'ouvert'},x)};
      an('u3-egee',{vend:'u3',vps:'SniperNQ',o:'b-egee',t:'banniere',r:'rare',px:1200,cree:now-26*H,exp:now+6*J-26*H});
      an('u3-patient',{vend:'u3',vps:'SniperNQ',o:'t-patient',t:'titre',r:'rare',px:1500,cree:now-5*H,exp:now+7*J-5*H});
      an('u5-pourpre',{vend:'u5',vps:'Marco.ES',o:'b-pourpre',t:'banniere',r:'legendaire',px:9000,cree:now-50*H,exp:now+5*J});
      an('u6-obsidienne',{vend:'u6',vps:'QuantKid',o:'k-obsidienne',t:'cert',r:'epique',px:3500,cree:now-8*H,exp:now+6*J,
        res:{a:'moi',px:3000,fin:now+20*H,oid:'of-moi-u6'}});
      __db['marcheOffres/of-moi-u6']={de:'moi',dps:'TomJedusor',a:'u6',lid:'u6-obsidienne',o:'k-obsidienne',px:3000,cree:now-4*H,etat:'acceptee'};
    }
    if(typeof PS!=='undefined'){PS.ver++;PS.memo=null;PS.don=null}
    soc.public=null;
  },o);
}
