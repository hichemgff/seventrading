// Les news expliquées : le sens calibré et le marché qui tranche (outils/trading/news-affiche.js, 31 octobre 2026).
// Demande de l'utilisateur : « il faut améliorer CONSIDÉRABLEMENT les explications concernant les news, beaucoup d'erreurs »,
// puis « je n'utiliserai pas l'API de Claude pour les news, mais améliore ça quand même, trouve un moyen ».
//   node mtnewsaff.mjs [1440 900]      (et 390 844 ; JD_CLAIR=1 devant pour le mode clair ; JD_SANS_PAGE=1 : la partie 1 seule)
// Ce qu'il vérifie :
//  1. Sans navigateur (vm, comme mtnews.mjs) : la mesure par catégorie (nature × fiabilité) refaite avec le moteur du moment
//     sur les cas neufs de l'équipe rouge (mt-news-neufs.json) et sur la batterie (mt-news-cas.json, pour comparer) ; la règle
//     (MT_NX_A.regle) — aucune catégorie ouverte sous 95 % ni sous 10 cas, ni dans la mesure figée ni dans celle refaite —, aucun
//     sens affiché à tort parmi les cas neufs, le taux de « Sens incertain » (cas neufs, vrais titres du fil) ; la pastille (un
//     titre en prose → « Sens incertain », un chiffre → son sens, un scénario du compte à rebours et une lecture de l'IA → le
//     leur) ; les deux lectures (jamais un chiffre inventé, jamais le mécanisme d'un sens) ; le marché qui tranche sur des bougies
//     fabriquées (sous le seuil, au seuil, à l'inverse, trop tôt, trop tard, marché fermé, source muette, la même heure).
//  2. Dans la page (horloge de Playwright) : les pastilles du fil (« Sens incertain » pour la prose, les chiffres gardent leur
//     sens), la marque du marché d'un titre passé (rien avant 3 minutes, ni sous le seuil, ni marché fermé, ni source muette),
//     une seule série du NQ pour tout le fil, la plaque (la carte « Sens incertain », les deux lectures, la ligne du marché, « à
//     l'inverse », « n'a pas tranché »), le titre en grand et le briefing, rien de natif, aucun title, rien ne déborde, le clair.
import fs from 'fs';import vm from 'vm';
import {ouvrir,empireGros,S} from './base.mjs';
import {api,apiBib} from './mtdonnees.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600,clair=process.env.JD_CLAIR==='1';
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const info=m=>console.log('     '+m);
const lire=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');

// ══════════ 1. Sans navigateur ══════════
const NEWS=lire('../trading/news.js'),AFF=lire('../trading/news-affiche.js'),TRJ=lire('../trading/trading.js');
const ctx={MT_ICO:{},console,MT:{fed:{d:null},fil:{titres:[],fr:{},rouges:{}},oblig:{},cotes:{},resultats:{}}};
vm.createContext(ctx);
vm.runInContext(/var MT_PAYS=\{[\s\S]*?\};/.exec(TRJ)[0]+'\n'
  +'function mtFedReunions(now){var D=MT.fed.d;return D?D.reunions:[]}function mtProba(p){return Math.round(p*100)+" %"}function mtDateC(iso){return iso}\n'
  +'function mtGet(){return new Promise(function(){})}function mtMarche(){return {etat:MT.__etat||"us"}}function mtIco(){return ""}'
  +'function esc(x){return String(x==null?"":x).replace(/[&<>"\']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;","\'":"&#39;"}[c]})}'
  +'function mtHM(t){var d=new Date(t);return ("0"+d.getUTCHours()).slice(-2)+":"+("0"+d.getUTCMinutes()).slice(-2)}'
  +'function mtPct(x){return (x>0?"+":x<0?"−":"")+Math.abs(x).toFixed(2).replace(".",",")+" %"}\n'
  +NEWS+'\n'+AFF,ctx,{filename:'news.js+news-affiche.js'});
const REG={inflation:{hausse:.55,statu:.45,baisse:0},croissance:{baisse:.82,statu:.18,hausse:0},equilibre:{statu:.86,hausse:.1,baisse:.04}};
const regime=k=>{ctx.MT.fed.d=k?{reunions:[Object.assign({date:'2026-12-09',veille:{}},REG[k])]}:null};
const lireT=(t,f,r)=>ctx.mtNxLire(t,f||'',{rouge:!!r}),evt=(e,r)=>ctx.mtNxLireEvt(e,r||null);
const AX=vm.runInContext('MT_NX_A',ctx),RG=AX.regle;
const NEUFS=JSON.parse(lire('./mt-news-neufs.json')),BAT=JSON.parse(lire('./mt-news-cas.json')),REELS=JSON.parse(lire('./mt-news.json'));

// La mesure : chaque cas lu par le moteur du moment, rangé dans sa catégorie ; juste = le verdict est parmi ceux acceptés.
// ctxFil : le contexte de la Fed des titres (inconnu, comme la batterie ; ou « inflation », avec les verdicts vInf).
function mesurer(C,ctxFil){
  const L=[],note=(id,A,acc)=>L.push({id,cat:ctx.mtNxACat(A),vu:ctx.mtNxASensVu(A),v:A.verdict,juste:acc.includes(A.verdict),
    envers:(A.verdict==='favorable'&&acc.includes('defavorable')&&!acc.includes('favorable'))||(A.verdict==='defavorable'&&acc.includes('favorable')&&!acc.includes('defavorable'))});
  regime(ctxFil||'');(C.fil||[]).forEach(c=>{if(c.exp&&c.exp.v)note(c.id,lireT(c.t,c.f,c.r),ctxFil==='inflation'&&c.vInf?c.vInf:c.exp.v)});
  (C.regimes||[]).forEach(R=>{regime(R.k);R.cas.forEach(c=>note(c.id,lireT(c.t),c.exp?c.exp.v:[c.v]))});
  (C.cal||[]).forEach(c=>{if(!c.exp||!c.exp.v)return;regime(c.k||'');note(c.id,evt(Object.assign({id:'cal-'+c.id,ts:Date.now()+(c.r?-600e3:3600e3)},c.e),c.r),c.exp.v)});
  regime('');return L;
}
const parCat=L=>{const M={};L.forEach(x=>{const m=M[x.cat]||(M[x.cat]={j:0,n:0,e:0});m.n++;if(x.juste)m.j++;if(x.envers)m.e++});return M};
const pc=(j,n)=>n?Math.round(j/n*1000)/10+' %':'—';
const neufs=mesurer(NEUFS),neufsInf=mesurer({fil:NEUFS.fil},'inflation'),bat=mesurer({fil:BAT.fil,cal:BAT.cal,regimes:BAT.regimes});
const MN=parCat(neufs),MI=parCat(neufsInf),MB=parCat(bat),FIG=NEUFS.mesure||{};
const cats=[...new Set([...Object.keys(MN),...Object.keys(MB),...Object.keys(FIG)])].sort();
info('La mesure, par catégorie « nature|fiabilité » : cas neufs (moteur du moment) · figée le 31 octobre (production) · contexte « inflation » · batterie de réglage');
cats.forEach(k=>{const n=MN[k]||{j:0,n:0,e:0},f=FIG[k]||[0,0],i=MI[k],b=MB[k]||{j:0,n:0};
  info('  '+(RG[k]?'▲▼ ':'⇕  ')+k.padEnd(17)+' neufs '+(n.j+'/'+n.n).padEnd(6)+pc(n.j,n.n).padEnd(8)+(n.e?n.e+' à l’envers':'').padEnd(12)
    +'figée '+(f[0]+'/'+f[1]).padEnd(6)+(i?' inflation '+i.j+'/'+i.n:'').padEnd(17)+' batterie '+b.j+'/'+b.n)});
// La règle : une catégorie ouverte l'est sur une mesure neuve d'au moins 10 cas, juste au moins 95 % du temps — la mesure
// figée qui l'a fondée, et la mesure refaite avec le moteur du moment (une régression du moteur la ferait échouer).
const ouvertes=Object.keys(RG).filter(k=>RG[k]);
const fonde=ouvertes.filter(k=>{const f=FIG[k];return !f||f[1]<AX.minCas||f[0]/f[1]<AX.juste});
ok(ouvertes.length&&!fonde.length&&AX.juste===.95&&AX.minCas===10,'la règle est fondée : chaque catégorie qui montre son sens ('+ouvertes.join(', ')+') l’était sur au moins 10 cas neufs, justes au moins 95 % du temps ('
  +ouvertes.map(k=>k+' '+(FIG[k]||[0,0]).join('/')).join(', ')+')'+(fonde.length?' — sans fondement : '+fonde.join(', '):''));
const regress=ouvertes.filter(k=>{const n=MN[k];return n&&n.n&&n.j/n.n<AX.juste}).concat(ouvertes.filter(k=>{const i=MI[k];return i&&i.n&&i.j/i.n<AX.juste}));
ok(!regress.length,'le moteur du moment ne la dément pas : les catégories ouvertes restent au-dessus de 95 % sur les cas neufs, contexte de la Fed inconnu et « inflation »'
  +(regress.length?' — sous 95 % : '+[...new Set(regress)].join(', '):''));
const vus=neufs.filter(x=>x.vu),vusFaux=vus.filter(x=>!x.juste),inc=neufs.filter(x=>!x.vu),prose=neufs.filter(x=>/^prose/.test(x.cat));
ok(vus.length>=30&&vus.filter(x=>x.juste).length/vus.length>=AX.juste&&!vus.some(x=>x.envers),'aucun sens affiché sous 95 % : parmi les '+neufs.length+' cas neufs, '+vus.length+' montrent leur sens, '
  +vus.filter(x=>x.juste).length+' justes ('+pc(vus.filter(x=>x.juste).length,vus.length)+'), aucun à l’envers'+(vusFaux.length?' — faux : '+vusFaux.map(x=>x.id+' '+x.v).join(', '):''));
ok(prose.length&&prose.every(x=>!x.vu),'les '+prose.length+' titres en prose disent « Sens incertain » ('+prose.filter(x=>x.juste).length+' justes, '+prose.filter(x=>x.envers).length
  +' à l’envers avant la règle : ces erreurs ne se voient plus)');
info('« Sens incertain » : '+inc.length+' cas neufs sur '+neufs.length+' ('+pc(inc.length,neufs.length)+')');
// Les vrais titres du fil (13 octobre 2026) : combien des titres à pastille (urgents et importants) disent « Sens incertain ».
{const R=REELS.reels.map(x=>lireT(x.t,x.f,x.r)).filter(A=>A.niv==='urgent'||A.niv==='important'),ri=R.filter(A=>ctx.mtNxAIncertain(A));
  info('vrais titres du fil (mt-news.json) : '+ri.length+' « Sens incertain » sur '+R.length+' titres à pastille ('+pc(ri.length,R.length)+'), '+(R.length-ri.length)+' gardent leur sens (chiffres, résultats)');
  ok(R.length>=20&&R.filter(A=>!ctx.mtNxAIncertain(A)).every(A=>ctx.mtNxANature(A)==='chiffre'),'parmi les vrais titres du fil, seuls les chiffres et résultats gardent leur sens');}
// Les cas neufs qui sont entrés dans la batterie de réglage ne sont plus neufs (la prochaine mesure se fera sur un nouveau jeu).
{const bt=new Set(BAT.fil.map(c=>c.t)),plus=NEUFS.fil.filter(c=>bt.has(c.t));info(plus.length?plus.length+' cas neufs sont depuis entrés dans la batterie : la mesure figée reste celle qui compte':'aucun cas neuf n’est dans la batterie')}
// Une catégorie fermée qui passerait le seuil : à rouvrir seulement après une mesure sur un jeu neuf.
{const L=cats.filter(k=>!RG[k]&&MN[k]&&MN[k].n>=AX.minCas&&MN[k].j/MN[k].n>=AX.juste);if(L.length)info('à mesurer sur un jeu neuf avant de les rouvrir : '+L.join(', '))}

// La pastille.
{const P=(A,o)=>ctx.mtNxPilHTML(A,o||{}),t=h=>h.replace(/<[^>]+>/g,'');
  const pr=lireT("Fed's Logan pours cold water on hopes for a December rate cut",'',true),ch=lireT('US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%)'),neu=lireT('Heavy snow disrupts flights at Chicago O\'Hare');
  const hp=P(pr,{clic:true}),hc=P(ch,{clic:true}),hs=P({verdict:'favorable'},{sansTip:true,long:true,sansSr:true}),hn=P(neu,{});
  const ia=Object.assign({},pr,{src:'ia',verdict:'defavorable'}),hi=P(ia,{});
  const gl=AX.glyphe,G=vm.runInContext('MT_NX_V',ctx);
  ok(/^<span class="mt-nx-v inc" data-tip="Pour le Nasdaq : sens incertain, ce titre peut se lire dans les deux sens · ampleur habituelle \w+ · La Fed · un clic sur le titre pour comprendre">/.test(hp)
    &&t(hp)==='Pour le Nasdaq : Sens incertain'&&hp.includes(gl)&&!Object.values(G).some(V=>hp.includes(V.g))&&gl!==G.neutre.g&&gl!==G.double.g,
    'un titre en prose : « Sens incertain » (⇕ gris, ni ● ni ◆), sa bulle « Pour le Nasdaq : sens incertain, … » — '+pr.verdict+' pour le moteur, lecture '+pr.lec.conf);
  ok(/class="mt-nx-v def"/.test(hc)&&t(hc)==='Pour le Nasdaq : Défavorable'&&/class="mt-nx-v fav"/.test(hs)&&t(hs)==='Plutôt favorable'&&/class="mt-nx-v def"/.test(hi)&&/mt-nx-v inc/.test(hn),
    'un chiffre garde son sens (CPI ▼), le scénario du compte à rebours aussi (▲), et la lecture de l’IA (jamais mesurée, inactive) ; un titre sans signal dit aussi « Sens incertain »');
  ok(/Explication : sens incertain pour le Nasdaq, ce titre peut se lire dans les deux sens\./.test(ctx.mtNxDire(pr))&&/plutôt défavorable/.test(ctx.mtNxDire(ch)),'le lecteur d’écran : « '+ctx.mtNxDire(pr)+' »');}

// Les deux lectures d'un titre au sens incertain : le sujet seul, les réactions habituelles des deux sens, aucun mécanisme,
// aucun chiffre inventé (un nombre vient du titre, du poids d'une valeur dans le Nasdaq 100 ou d'une année citée).
{const ko=[],num=s=>(String(s).replace(/Nasdaq 100/g,'Nasdaq').match(/\d+(?:[.,]\d+)?/g)||[]);let n2=0;
  regime('');
  NEUFS.fil.concat(BAT.fil.slice(0,400)).forEach(c=>{const A=lireT(c.t,c.f,c.r);if(!ctx.mtNxAIncertain(A))return;
    const O=ctx.mtNxLecture(A,{inverse:true});O.tr=null;O.inc=true;ctx.mtNxADeuxSens(A,O);
    const txt=[O.sens,O.nq].concat((O.scen||[]).map(s=>s.t+' '+s.x)).join(' '),pb=[];
    if(O.mc)pb.push('mécanisme');
    if(O.scen){n2++;if(O.scen.length!==2||O.scen[0].v!=='favorable'||O.scen[1].v!=='defavorable'||O.scen.some(s=>!/^D’habitude|^Le marché|^La volatilité/.test(s.x)))pb.push('lectures '+JSON.stringify(O.scen.map(s=>s.v)))}
    if(/se montre plutôt|plutôt « (?:colombe|faucon) » :|une surprise « |penche vers|plutôt une (?:bonne|mauvaise) nouvelle|sans pencher|sans signal net/.test(O.sens))pb.push('sujet « '+O.sens+' »');
    if(O.nu.some(x=>/^Le marché réagit à l’inverse/.test(x)))pb.push('nuance d’un sens');
    num(txt).forEach(x=>{const v=x.replace(',','.');if(!c.t.includes(x)&&!c.t.includes(v)&&!/^(?:19|20)\d\d$/.test(x)&&+v!==A.poids&&!(A.mv&&+v===A.mv))pb.push('nombre '+x)});
    if(/achète|vends|achat|vente/i.test(txt))pb.push('conseil');
    if(pb.length)ko.push(c.id+' '+c.t.slice(0,50)+' → '+pb.join(', '))});
  ok(!ko.length&&n2>=50,'les deux lectures ('+n2+' titres) : le sujet sans le ton, ▲ puis ▼ avec leurs réactions habituelles, aucun mécanisme, aucun chiffre inventé, aucun conseil'
    +(ko.length?' — '+ko.slice(0,8).join(' | ')+(ko.length>8?' … (+'+(ko.length-8)+')':''):''));
  const A=lireT("Fed's Logan pours cold water on hopes for a December rate cut"),O=ctx.mtNxLecture(A,{});O.tr=null;O.inc=true;ctx.mtNxADeuxSens(A,O);
  ok(/^Logan, de la Fed, s’exprime sur la suite de sa politique\.$/.test(O.sens)&&/« colombe »/.test(O.scen[0].t)&&/« faucon »/.test(O.scen[1].t)&&/^Ce titre peut se lire dans les deux sens/.test(O.nq),
    'Logan : « '+O.sens+' » ; « '+O.scen[0].t+' » ▲ · « '+O.scen[1].t+' » ▼');}

// Le marché tranche : des bougies de 5 min fabriquées (le NQ), relatives à maintenant.
{const R=AX.rx,now=Date.now(),M5=3e5,j0=Math.floor(now/M5)*M5,N=2*288+40,B=[];
  // Deux jours de bougies calmes (±0,05 %), sans la pause des futures ; puis la fenêtre du titre.
  for(let k=N;k>0;k--){const t=j0-k*M5,pu=new Date(t).getUTCHours()===21;if(pu)continue;const o=B.length?B[B.length-1][4]:25000,e=.0005*Math.sin(k*1.7);B.push([t,o,o*(1+Math.abs(e)),o*(1-Math.abs(e)),+(o*(1+e)).toFixed(4)])}
  const RX=vm.runInContext('MTNX.rx',ctx),pose=b=>{RX[R.sym]={t:Date.now(),d:{b,p:b[b.length-1][4],maj:Date.now()}}};
  const t0=j0-6*M5+60e3;   // un titre une minute après le début d'une bougie, il y a 29 minutes : le quart d'heure est passé
  const i0=B.findIndex(b=>b[0]<=t0&&t0<b[0]+M5),fen=(pct)=>{const b=B.map(x=>x.slice()),o=b[i0][1];for(let m=0;m<3;m++){const oo=m?b[i0+m-1][4]:o,c=o*(1+pct/100*(m+1)/3);b[i0+m]=[b[i0+m][0],oo,Math.max(oo,c),Math.min(oo,c),c]}
    for(let m=i0+3;m<b.length;m++){const c0=b[m-1][4],r=b[m][4]/b[m][1];b[m]=[b[m][0],c0,c0*1.0002,c0*.9998,c0*r]}return b};
  pose(B);const X0=ctx.mtNxATranche({kind:'fil',d:t0});
  ok(X0&&X0.complet&&!X0.net&&X0.n===3&&X0.sigma>.03&&X0.sigma<.08&&Math.abs(X0.seuil-Math.max(.2,2.5*X0.sigma*Math.sqrt(3)))<1e-12,'le seuil : max(0,20 %, 2,5 × l’écart habituel d’une bougie ('
    +(X0&&X0.sigma.toFixed(3))+' %) × √3) = '+(X0&&X0.seuil.toFixed(3))+' % ; un marché calme ne tranche pas');
  const s=X0.seuil;
  pose(fen(-(s-.01)));const Xa=ctx.mtNxATranche({kind:'fil',d:t0});
  pose(fen(-(s+.005)));const Xb=ctx.mtNxATranche({kind:'fil',d:t0});
  pose(fen(s+.3));const Xc=ctx.mtNxATranche({kind:'fil',d:t0});
  ok(Xa&&!Xa.net&&Xb&&Xb.net&&Xb.sens==='defavorable'&&Xc&&Xc.net&&Xc.sens==='favorable','sous le seuil (−'+(s-.01).toFixed(3)+' %) : rien ; au seuil (−'+(s+.005).toFixed(3)+' %) : ▼ ; au-dessus (+'+(s+.3).toFixed(2)+' %) : ▲');
  // La ligne de la plaque : « Le marché l'a lu », « à l'inverse » d'un sens affiché, « n'a pas tranché ».
  const Ach=Object.assign(lireT('US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%)'),{kind:'fil',d:t0}),Apr=Object.assign(lireT("Fed's Logan pours cold water on hopes for a December rate cut"),{kind:'fil',d:t0});
  const ligne=(A,X)=>ctx.mtNxATrHTML(A,{tr:X,inc:ctx.mtNxAIncertain(A)}).replace(/<[^>]+>/g,'');
  const l1=ligne(Ach,Xc),l2=ligne(Apr,Xb),l3=ligne(Ach,X0);
  ok(/^Le marché l’a lu à l’inverse : plutôt favorable · NQ \+\d,\d\d % dans le quart d’heure après\s\d\d:\d\d$/.test(l1)&&/^Le marché l’a lu : plutôt défavorable · NQ −0,\d\d % dans le quart d’heure après\s\d\d:\d\d$/.test(l2)
    &&/^Le marché n’a pas tranché · NQ [+−]?0,\d\d % dans le quart d’heure après\s\d\d:\d\d, dans son bruit habituel$/.test(l3)&&!/différé|retard|achète|vends/i.test(l1+l2+l3),
    'la ligne de la plaque : « '+l1+' » · « '+l2+' » · « '+l3+' »');
  // Le fil : la marque d'un titre au sens incertain, une fois la réaction nette.
  pose(fen(-.6));ctx.MT.fil.titres=[];const mk=ctx.mtNxMetaHTML(Object.assign({},Apr,{niv:'urgent'}));
  ok(/<span class="mt-nx-v inc"[^>]*>.*?<\/span><\/span><span class="mt-nx-a-mk def" data-tip="Le marché l’a lu : plutôt défavorable · NQ −0,\d\d % dans le quart d’heure après\s\d\d:\d\d">/.test(mk)&&/>Marché<\/span><\/span>/.test(mk),
    'dans le fil : « Sens incertain » puis la marque « ▼ Marché » (sa bulle dit la réaction)');
  // Trop tôt, trop tard, en cours, marché fermé, source muette, l'écart de la même heure.
  pose(fen(-.6));
  const tard=ctx.mtNxATranche({kind:'fil',d:now-25*3600e3}),tot=ctx.mtNxATranche({kind:'fil',d:now-2*60e3});
  const pause=B.find(b=>new Date(b[0]).getUTCHours()===20&&new Date(b[0]).getUTCMinutes()===55),ferme=pause?ctx.mtNxATranche({kind:'fil',d:pause[0]+5*M5+60e3}):'?';
  const encours=(()=>{const b=fen(.9).slice(0,i0+2);RX[R.sym]={t:Date.now(),d:{b,p:b[b.length-1][4],maj:b[b.length-1][0]+120e3}};return ctx.mtNxATranche({kind:'fil',d:t0})})();
  delete RX[R.sym];const muet=ctx.mtNxATranche({kind:'fil',d:t0});
  ok(tard===null&&tot===null&&ferme===null&&encours&&!encours.complet&&encours.n===2&&encours.net&&muet===null,
    'rien avant 3 minutes ni après 24 h ; rien quand le marché était fermé à l’instant du titre (la pause des futures) ; en cours : « depuis » ; source muette : rien');
  // L'écart habituel de la même heure les jours d'avant : une heure agitée (l'ouverture) relève le seuil même après trois heures calmes.
  {const b=B.map(x=>x.slice()),h=new Date(b[i0][0]).getUTCHours(),mi=new Date(b[i0][0]).getUTCMinutes();
    for(let m=0;m<i0;m++){const d=new Date(b[m][0]);if(b[m][0]<b[i0][0]-12*3600e3&&Math.abs((d.getUTCHours()*60+d.getUTCMinutes())-(h*60+mi))<=30){const o=b[m][1],c=o*(1+.004*(m%2?1:-1));b[m]=[b[m][0],o,Math.max(o,c),Math.min(o,c),c]}}
    pose(b);const Xh=ctx.mtNxATranche({kind:'fil',d:t0});
    ok(Xh&&Xh.sigma>X0.sigma*3&&Xh.seuil>s,'l’écart habituel de la même heure les jours d’avant (une heure agitée) relève le seuil : '+(Xh&&Xh.seuil.toFixed(2))+' % au lieu de '+s.toFixed(2)+' %');}
  // Une annonce passée (son chiffre tombé) ; une annonce de la Fed passée ; une annonce à venir : rien.
  pose(fen(-.6));
  const Ae=evt({id:'cpi',titre:'CPI m/m',pays:'USD',ts:t0,impact:'High',prevu:'0.3%',prec:'0.4%'},{actuel:'0.4%',prevu:'0.3%',prec:'0.4%'}),Xe=ctx.mtNxATranche(Ae);
  const Af=evt({id:'fomc',titre:'FOMC Statement',pays:'USD',ts:t0,impact:'High',prevu:'',prec:''}),Xf=ctx.mtNxATranche(Af);
  const Av=evt({id:'ppi',titre:'PPI m/m',pays:'USD',ts:now+3600e3,impact:'High',prevu:'0.2%',prec:'0.1%'}),Xv=ctx.mtNxATranche(Av);
  ok(Xe&&Xe.net&&Xe.sens==='defavorable'&&Xf&&Xf.net&&Xv===null,'une annonce tombée et un communiqué de la Fed passé ont leur lecture du marché ; une annonce à venir, aucune');
  delete RX[R.sym];}
regime('');
// JD_SANS_PAGE=1 : la mesure et le moteur seulement (quelques secondes, sans navigateur).
if(process.env.JD_SANS_PAGE==='1')process.exit(process.exitCode||0);

// ══════════ 2. Dans la page ══════════
const T0=Date.parse('2026-10-14T15:10:00Z');            // mercredi 14 octobre 2026, 17:10 à Paris, 11:10 à New York (séance US)
let maintenant=T0,serieKO=false;const nSerie={};
const M5=3e5,cpi=Date.parse('2026-10-14T12:30:00Z');
const titres=[
  // [instant, titre, rouge]
  [cpi+4000,'US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%)',0],
  [T0-95*60e3,"Fed's Logan pours cold water on hopes for a December rate cut",1],
  [T0-60*60e3,'Trump says new tariffs on chips are coming soon',1],
  [T0-30*60e3,'European stocks drift as traders await earnings',0],
  [T0-2*60e3,"Fed's Waller: rate cuts still appropriate if inflation keeps cooling",1],
  [Date.parse('2026-10-13T21:20:00Z'),'White House says chip tariffs will go to 50%',1]
];
const fil=()=>({t:maintenant,rg:true,titres:titres.map(([d,t,r],i)=>Object.assign({id:'a'+i,t,d,l:''},r?{r:1}:{})).filter(x=>x.d<=maintenant).sort((a,b)=>b.d-a.d)});
// Le NQ en bougies de 5 min depuis le lundi : calme (±0,05 %), sans la pause des futures (21:00–22:00 UTC) ; les réactions : le CPI
// +0,57 % (à l'inverse de son ▼), Logan −0,6 %, Trump plat, Waller +0,75 % une fois passé.
const reactions=[[cpi,.19],[T0-95*60e3,-.2],[T0-60*60e3,.004],[T0-2*60e3,.25]];
function bougies(jusqua){
  const B=[],deb=Date.parse('2026-10-12T00:00:00Z');let c=25000;
  for(let t=deb,k=0;t+M5<=jusqua+M5;t+=M5,k++){if(new Date(t).getUTCHours()===21)continue;if(t>jusqua)break;
    const o=c,R=reactions.find(([r0])=>t>=Math.floor(r0/M5)*M5&&t<Math.floor(r0/M5)*M5+3*M5),e=R?R[1]/100:.0005*Math.sin(k*1.7);
    c=+(o*(1+e)).toFixed(2);B.push([t,o,Math.max(o,c)+.25,Math.min(o,c)-.25,c])}
  return B;
}
const fed=await api('taux.js',{q:'fed'}),ob=await api('taux.js',{q:'oblig'});
const {p,errs,fin}=await ouvrir(8931,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const sp=(a,b,n=24)=>Array.from({length:n},(_,i)=>+(a+(b-a)*i/(n-1)).toFixed(2));
const cote=(q,pc)=>({p:q,pc,pct:(q-pc)/pc*100,s:sp(pc,q)});
const cotes=()=>({t:maintenant,cotes:{NQ:cote(25150,25000),ES:cote(6800,6790),YM:cote(47120,47010),RTY:cote(2611.4,2598.2),VIX:cote(16.2,16.9),DXY:cote(98.42,98.6),US10Y:cote(4.12,4.1),GC:cote(4102.5,4088),CL:cote(61.2,62.05),BTC:cote(81704,80950)}});
const memo={};
await p.route(/\/api\/(fil|agenda|marche|taux|serie|macro|explique)/,async rt=>{
  const u=new URL(rt.request().url()),q=Object.fromEntries(u.searchParams),f=u.pathname.split('/').pop();
  const json=(b,st)=>rt.fulfill({status:st||200,contentType:'application/json',body:JSON.stringify(b)});
  if(f==='fil')return json(fil());
  if(f==='explique')return json({ia:false,raison:'cle'});
  if(f==='agenda')return json({t:maintenant,evts:[{id:'cpi',titre:'CPI m/m',pays:'USD',ts:cpi,impact:'High',prevu:'0.3%',prec:'0.4%'}],faibles:[],sem:[{de:'2026-10-11',a:'2026-10-17'}]});
  if(f==='taux'&&q.q==='fed')return json(fed.corps);
  if(f==='taux'&&q.q==='oblig')return json(ob.corps);
  if(f==='marche'&&(q.q==='cotes'||!q.q))return json(cotes());
  if(f==='marche'&&q.q==='direct')return json({t:maintenant});
  if(f==='serie'&&q.i==='5m'&&/^(?:NQ=F|\^NDX)$/.test(q.s)){nSerie[q.s]=(nSerie[q.s]||0)+1;
    if(serieKO)return json({erreur:'Source indisponible'},502);
    const B=bougies(maintenant);return json({t:maintenant,i:'5m',s:q.s,nom:q.s,p:B[B.length-1][4],pc:25000,maj:maintenant,b:B})}
  const k=u.pathname+u.search;
  if(!memo[k]){const R=await apiBib(f+'.js',q);memo[k]={status:R.st,body:JSON.stringify(R.corps||{})}}
  rt.fulfill({status:memo[k].status,contentType:'application/json',body:memo[k].body});
});
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};localStorage.removeItem('jd-mt')});
await p.clock.install({time:T0});
const tic=async ms=>{await p.clock.runFor(ms||1200);await p.waitForTimeout(250);await p.clock.runFor(300)};
const calmer=async()=>{await p.evaluate(()=>{MTA.bulles.vis.slice().forEach(b=>mtBulleFermer(b.id));MTA.bulles.file=[];MTA.flash.file=[];if(MTA.flash.cur)mtFlashFermer(true,true)});await p.clock.runFor(600)};
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(800);
await p.click('#mt-lance');await p.waitForTimeout(400);await p.clock.runFor(1500);
await calmer();await tic(3000);
// Le fil en entier (filtre « Tout »), en vue.
const voirFil=async()=>{await p.evaluate(()=>{const P=mtPref();P.filtre='tout';mtGarder();mtRendreBloc('fil');const b=document.getElementById('mt-b-fil'),m=document.getElementById('mt');if(b&&m)m.scrollTop+=b.getBoundingClientRect().top-70});await p.waitForTimeout(150)};
await voirFil();
const filLire=()=>p.evaluate(()=>[...document.querySelectorAll('.mt-fil li')].map(l=>{const v=l.querySelector('.mt-nx-v'),mk=l.querySelector('.mt-nx-a-mk');
  return {id:l.dataset.id,v:v?((v.className.match(/\b(fav|def|neu|dbl|inc)\b/)||[''])[0]):'',vt:v?v.textContent:'',tip:v?v.getAttribute('data-tip')||'':'',
    mk:mk?mk.className.replace('mt-nx-a-mk','').trim():'',mkt:mk?mk.textContent:'',mktip:mk?mk.getAttribute('data-tip')||'':''}}));
let F=await filLire();const fv=id=>F.find(x=>x.id===id)||{};
ok(fv('a0').v==='def'&&fv('a1').v==='inc'&&fv('a2').v==='inc'&&fv('a4').v==='inc'&&fv('a5').v==='inc'&&!fv('a3').v&&/Sens incertain$/.test(fv('a1').vt)
  &&/^Pour le Nasdaq : sens incertain, ce titre peut se lire dans les deux sens · /.test(fv('a1').tip),
  'le fil : les titres en prose disent « Sens incertain » (Logan, Trump, Waller, la Maison-Blanche), le CPI garde son ▼ ('+['a0','a1','a2','a3','a4','a5'].map(i=>i+':'+(fv(i).v||'—')).join(' ')+')');
ok(fv('a1').mk==='def'&&/Le marché l’a lu : plutôt défavorable/.test(fv('a1').mkt)&&/^Le marché l’a lu : plutôt défavorable · NQ −0,\d\d % dans le quart d’heure après\s15:3\d$/.test(fv('a1').mktip)
  &&!fv('a2').mk&&!fv('a4').mk&&!fv('a5').mk&&!fv('a0').mk,
  'la marque du marché : Logan ▼ (« '+fv('a1').mktip+' ») ; rien pour Trump (sous le seuil), Waller (moins de 3 minutes), la Maison-Blanche (marché fermé), ni le CPI (son sens est affiché)');
ok((nSerie['NQ=F']||0)>=1&&(nSerie['NQ=F']||0)<=2,'une seule série du NQ pour tout le fil ('+(nSerie['NQ=F']||0)+' demande)');
await p.screenshot({path:S+'shots/mtnewsaff_fil_'+W+(clair?'_clair':'')+'.png',clip:await p.evaluate(()=>{const b=document.getElementById('mt-b-fil').getBoundingClientRect();return {x:Math.max(0,b.x),y:Math.max(0,b.y),width:Math.min(b.width,innerWidth),height:Math.min(b.height,innerHeight-Math.max(0,b.y))}})});
// Le style : la pastille d'Apple, le ⇕ gris (ni le ● neutre, ni l'orange du ◆), la marque sans capsule.
const sty=await p.evaluate(()=>{const v=document.querySelector('.mt-fil .mt-nx-v.inc'),n=document.querySelector('.mt-fil .mt-nx-v.def'),g=v.querySelector('svg'),mk=document.querySelector('.mt-nx-a-mk'),cs=e=>getComputedStyle(e);
  return {bg:cs(v).backgroundColor,bd:cs(v).borderTopWidth,col:cs(v).color,fill:cs(g).fill,nfill:cs(n.querySelector('svg')).fill,mkbg:cs(mk).backgroundColor,mkfill:cs(mk.querySelector('svg')).fill,mkcol:cs(mk).color,
    h:Math.round(v.getBoundingClientRect().height),hm:Math.round(mk.getBoundingClientRect().height)}});
const gris=c=>{const m=(c||'').match(/rgba?\((\d+), (\d+), (\d+)/);return m&&Math.max(+m[1],+m[2],+m[3])-Math.min(+m[1],+m[2],+m[3])<=8};
ok(gris(sty.fill)&&gris(sty.bg)&&sty.bd==='0px'&&sty.fill!==sty.nfill&&gris(sty.mkbg)&&sty.hm===20&&(clair?/rgb\((52, 199, 89|255, 59, 48|36, 138, 61|215, 0, 21)\)/:/rgb\((48, 209, 88|255, 69, 58)\)/).test(sty.mkfill)&&sty.h===20,
  'au style d’Apple : la capsule grise sans bordure, le ⇕ gris ('+sty.fill+'), la marque dans une petite capsule grise ('+sty.mkbg+'), son ▼ rouge plein ('+sty.mkfill+')');

// La plaque d'un titre au sens incertain que le marché a tranché (Logan).
const nxLire=()=>p.evaluate(()=>{const pl=document.querySelector('#mt-nx .mt-nx-p');if(!pl||document.getElementById('mt-nx').hidden)return {vu:false};const q=s=>(pl.querySelector(s)||{}).textContent||'';
  const r=pl.getBoundingClientRect(),c=pl.querySelector('.mt-nx-c').getBoundingClientRect();
  return {vu:true,v:q('.mt-nx-vt b'),vcls:(pl.querySelector('.mt-nx-vd')||{className:''}).className,sous:q('.mt-nx-vt>span:not(.mt-nx-cf)'),cf:q('.mt-nx-cf'),cftip:(pl.querySelector('.mt-nx-cf')||{getAttribute:()=>''}).getAttribute('data-tip')||'',
    amp:q('.mt-nx-amp b'),tr:q('.mt-nx-a-tr'),trA:(pl.querySelector('.mt-nx-a-tr')||{dataset:{}}).dataset.a||'',trCls:(pl.querySelector('.mt-nx-a-tr')||{className:''}).className,
    trAvant:(()=>{const a=pl.querySelector('.mt-nx-a-tr'),b=pl.querySelector('.mt-nx-vd');return !!a&&!!b&&!!(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING)})(),
    mc:pl.querySelectorAll('.mt-nx-mc').length,sc:[...pl.querySelectorAll('.mt-nx-sc')].map(s=>s.className.replace('mt-nx-sc','').trim()+'|'+s.textContent),
    p:[...pl.querySelectorAll('.mt-nx-s>p')].map(x=>x.textContent),h3:[...pl.querySelectorAll('.mt-nx-s h3')].map(h=>h.textContent),txt:pl.textContent,
    titles:pl.querySelectorAll('[title]').length,
    hors:[...pl.querySelectorAll('.mt-nx-c *')].filter(e=>{if(e.closest('svg'))return false;const q=e.getBoundingClientRect();return q.width&&(q.right>c.right+1||q.left<c.left-1)}).map(e=>e.className).slice(0,5),
    l:Math.round(r.left),rr:Math.round(r.right),b:Math.round(r.bottom),w:innerWidth,h:innerHeight}});
const ouvrirNx=async id=>{await p.evaluate(id=>{const b=document.querySelector('.mt-fil-t[data-id="'+id+'"]'),m=document.getElementById('mt'),u=b.closest('.mt-fil');
  if(u)u.scrollTop+=b.getBoundingClientRect().top-u.getBoundingClientRect().top-30;m.scrollTop+=b.getBoundingClientRect().top-innerHeight/2},id);await p.waitForTimeout(80);
  await p.click('.mt-fil-t[data-id="'+id+'"]');await p.clock.runFor(600);await p.waitForTimeout(250);await p.clock.runFor(400)};
const fermerNx=async()=>{await p.keyboard.press('Escape');await p.clock.runFor(400);await p.waitForTimeout(150)};
await ouvrirNx('a1');
let nx=await nxLire();
ok(nx.vu&&nx.v==='Sens incertain'&&/\binc\b/.test(nx.vcls)&&nx.sous==='Le titre seul peut se lire dans les deux sens ; le marché, lui, a tranché.'&&nx.cf==='Titre en prose : Minotor n’en tranche pas le sens'
  &&/95 fois sur 100/.test(nx.cftip)&&!!nx.amp&&!nx.mc,'la plaque de Logan : la carte « Sens incertain » (« '+nx.sous+' », « '+nx.cf+' », sa bulle dit la règle des 95 %), l’ampleur habituelle, aucun mécanisme');
ok(nx.trA==='net'&&/\bdef\b/.test(nx.trCls)&&nx.trAvant&&/^Le marché l’a lu : plutôt défavorable · NQ −0,\d\d % dans le quart d’heure après\s15:3\d$/.test(nx.tr),'en tête du verdict : « '+nx.tr+' »');
ok(nx.sc.length===2&&/^fav( on)?\|S’il est lu « colombe »/.test(nx.sc[0])&&/^def on\|S’il est lu « faucon ».*Lu ainsi par le marché.*Plutôt défavorable/.test(nx.sc[1])
  &&/^Logan, de la Fed, s’exprime sur la suite de sa politique\.$/.test(nx.p[0])&&/le marché a retenu la lecture marquée/.test(nx.txt)&&!/se montre plutôt « colombe »/.test(nx.txt),
  'les deux lectures (« colombe » ▲, « faucon » ▼ « Lu ainsi par le marché »), le sujet sans le ton (« '+nx.p[0]+' »)');
ok(!nx.titles&&!nx.hors.length&&!/différé|retard|achète|vends/i.test(nx.txt)&&(mobile?nx.l===0&&nx.rr===nx.w&&Math.abs(nx.b-nx.h)<=1:true),'rien de natif, aucun title, rien ne déborde'+(nx.hors.length?' · '+nx.hors.join(', '):'')+(mobile?', la feuille en bas d’écran':''));
await p.screenshot({path:S+'shots/mtnewsaff_plaque_'+W+(clair?'_clair':'')+'.png'});
// ← → : le titre voisin, Trump (sous le seuil, le quart d'heure passé) : « Le marché n'a pas tranché ».
await p.focus('#mt-nx .mt-nx-p');await p.keyboard.press('ArrowRight');await p.clock.runFor(300);await p.waitForTimeout(200);
nx=await nxLire();if(!/Trump/.test(nx.txt)){await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowLeft');await p.clock.runFor(300);await p.waitForTimeout(200);nx=await nxLire()}
ok(/Trump/.test(nx.txt)&&nx.v==='Sens incertain'&&nx.trA==='egal'&&/^Le marché n’a pas tranché · NQ [+−]?0,0\d % dans le quart d’heure après\s16:1\d, dans son bruit habituel$/.test(nx.tr)
  &&nx.sc.length===2&&/droits de douane reculent/.test(nx.sc[0])&&!/Lu ainsi par le marché/.test(nx.txt)&&/^Trump parle de droits de douane et de commerce\.$/.test(nx.p[0]),
  'Trump : « '+nx.tr+' » ; ses deux lectures ; « '+nx.p[0]+' »');
await fermerNx();
// Le CPI : son ▼ affiché, le marché à l'inverse.
await ouvrirNx('a0');nx=await nxLire();
ok(nx.v==='Plutôt défavorable'&&nx.mc===1&&nx.trA==='inverse'&&/^Le marché l’a lu à l’inverse : plutôt favorable · NQ \+0,5\d % dans le quart d’heure après\s14:30$/.test(nx.tr)&&nx.trAvant,
  'un chiffre garde son sens et son mécanisme ; le marché l’a lu à l’inverse, la plaque le dit franchement (« '+nx.tr+' »)');
await p.screenshot({path:S+'shots/mtnewsaff_inverse_'+W+(clair?'_clair':'')+'.png'});
await fermerNx();
// La Maison-Blanche (pendant la pause des futures) : aucune ligne du marché.
await ouvrirNx('a5');nx=await nxLire();
ok(nx.v==='Sens incertain'&&!nx.tr&&nx.sc.length===2,'un titre tombé pendant la pause des futures : « Sens incertain », ses deux lectures, aucune ligne du marché');
await fermerNx();
// Waller : moins de 3 minutes, rien ; puis la réaction (+0,75 %) : la marque et la ligne arrivent (l'horloge avance).
await ouvrirNx('a4');nx=await nxLire();
ok(nx.v==='Sens incertain'&&!nx.tr,'Waller, deux minutes après le titre : rien de la part du marché');
await fermerNx();
// Quatorze minutes d'un coup (l'horloge saute, comme un écran rouvert) : le fil se relit, la série du NQ revient.
maintenant=T0+14*60e3;await p.clock.fastForward(14*60e3);await p.waitForTimeout(400);await p.clock.runFor(31000);await p.waitForTimeout(400);await p.clock.runFor(31000);await p.waitForTimeout(400);await calmer();await voirFil();
F=await filLire();
ok(fv('a4').mk==='fav'&&/^Le marché l’a lu : plutôt favorable · NQ \+0,\d\d % (?:depuis|dans le quart d’heure après)\s17:0\d$/.test(fv('a4').mktip)&&fv('a1').mk==='def',
  'quatorze minutes plus tard : Waller reçoit sa marque « ▲ Marché » (« '+fv('a4').mktip+' »), Logan garde la sienne');
ok((nSerie['NQ=F']||0)<=10,'la série du NQ : '+(nSerie['NQ=F']||0)+' demandes en un quart d’heure (toutes les deux minutes au plus)');
await ouvrirNx('a4');nx=await nxLire();
ok(nx.trA==='net'&&/plutôt favorable/.test(nx.tr)&&/^fav on\|.*Lu ainsi par le marché/.test(nx.sc[0]),'sa plaque : « '+nx.tr+' », la lecture « colombe » marquée');
await fermerNx();
// La source se tait : plus de marque ni de ligne, rien ne casse.
serieKO=true;await p.evaluate(()=>{delete MTNX.rx['NQ=F'];mtRendreBloc('fil')});await p.clock.runFor(2500);await p.waitForTimeout(300);
F=await filLire();
ok(!F.some(x=>x.mk)&&F.find(x=>x.id==='a1').v==='inc','la source se tait : plus aucune marque, les pastilles restent');
serieKO=false;
// Le titre en grand et le briefing : la pastille « Sens incertain ».
const bf=await p.evaluate(()=>{const v=document.querySelector('.mt-bf-l[data-vers="fil"] .mt-nx-v');return v?v.className+'|'+v.textContent:''});
ok(/\binc\b/.test(bf)&&/Sens incertain$/.test(bf),'le briefing cite le dernier titre urgent avec « Sens incertain » ('+bf.split('|')[1]+')');
titres.push([T0+15*60e3,"Fed's Hammack: Markets are getting ahead of themselves on rate cuts",1]);maintenant=T0+15*60e3+3000;
await p.evaluate(()=>mtFil());await p.clock.runFor(1200);await p.waitForTimeout(300);await p.clock.runFor(800);
const fl=await p.evaluate(()=>{const e=document.getElementById('mt-flash');return {vu:!e.hidden,pil:(e.querySelector('.mtf-tete .mt-nx-v')||{className:'',textContent:''}).className+'|'+(e.querySelector('.mtf-tete .mt-nx-v')||{textContent:''}).textContent}});
ok(fl.vu&&/\binc\b/.test(fl.pil)&&/Sens incertain$/.test(fl.pil),'le titre en grand porte « Sens incertain » ('+fl.pil.split('|')[1]+')');
await p.screenshot({path:S+'shots/mtnewsaff_flash_'+W+(clair?'_clair':'')+'.png'});
await calmer();
// Rien de natif dans la salle, rien qui déborde dans le fil.
const nat=await p.evaluate(()=>({titres:document.querySelectorAll('#mt [title]').length,selects:document.querySelectorAll('#mt select,#mt input[type="checkbox"],#mt input[type="radio"]').length,
  tasse:[...document.querySelectorAll('.mt-fil li')].filter(l=>{const r=l.getBoundingClientRect();return [...l.querySelectorAll('*')].some(c=>{if(c.closest('svg')||c.classList.contains('mt-sr'))return false;const q=c.getBoundingClientRect();return q.width&&(q.right>r.right+1||q.bottom>r.bottom+1)})}).map(l=>l.dataset.id),
  lrg:document.documentElement.scrollWidth<=innerWidth}));
ok(!nat.titres&&!nat.selects&&!natives.length&&!nat.tasse.length&&nat.lrg,'rien de natif (aucun title, aucune liste ni case native, aucune fenêtre du navigateur), rien ne déborde du fil'+(nat.tasse.length?' · '+nat.tasse.join(', '):''));
ok(!errs.length,'aucune erreur dans la page'+(errs.length?' · '+errs.slice(0,3).join(' | '):''));
await fin();
