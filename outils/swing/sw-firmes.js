/* ═══ MINOTOR — LE COMPARATEUR ET CYCLES EN MODE SWING (outils/swing/sw-firmes.js et sw-firmes.css) ═══
   Demande de l'utilisateur (18 octobre 2026) : « finaliser toutes les sections pour le swing ». Ce qui compte pour un swing
   trader chez une prop firm de futures : la nuit et le week-end (la règle de chaque formule, lue dans le comparateur — cpfSwing
   d'outils/comparateur/cpf.js : Phidias Premium, DayTraders.com et Elite Trader Funding gardent la nuit et le week-end, le
   programme Swing de The5ers la nuit seule ; ailleurs tout se ferme chaque soir à l'heure de flat de la firme, celle de Paris,
   et garder une position la nuit n'y est possible que là où la firme l'autorise pour ton compte, « Ce compte l'autorise »
   d'Où swinguer), le type de drawdown (EOD : le seuil
   ne bouge qu'à la clôture, un stop large ne le tire pas pendant la séance ; trailing intrajour : chaque gain latent le
   remonte ; statique), la perte max du jour (un gap contre toi peut la toucher), la constance ou la cohérence (une grosse
   journée de swing pèse lourd dans le profit) et les règles des annonces.
   1. La lecture Swing d'une offre (swf2Lecture) : ces cinq points en pastilles d'Apple (.ap-badge), chacun sa bulle (data-tip)
      qui dit pourquoi — l'orange pour ce qui gêne le swing, une coche grise pour ce qui l'aide, le gris pour le neutre (le
      vert ne dit qu'un gain : pas ici) ; « Garde la nuit et le week-end », « Garde la nuit · à plat le vendredi » ou « À plat
      chaque soir à 22:59 » selon la formule (swf2NuitPt ; une firme sans formule, le guide : swf2NuitFirmePt ; « Non précisée »
      pour la perte max du jour d'un financé reste neutre). Sur les cartes (à la place de
      la lecture Minotor), les lignes de la liste (la colonne « Pour le swing », des symboles), la fiche d'une offre (avant la
      lecture Minotor, une liste d'Apple), la fenêtre de comparaison (la plaque « Pour le swing » en tête) et le guide d'une
      firme (l'encart « Pour le swing » en tête : son heure de flat, chaque formule et la plus adaptée).
   2. Le rang swing (swf2Cmp) : une formule qui garde la nuit passe devant celles qui se ferment chaque soir (swf2NuitRang),
      puis le score swing (swf2Score, sur 100, interne : jamais affiché), le drawdown d'abord (EOD > statique > trailing) : le
      drawdown (EOD 45, statique 25, inconnu 15, trailing ou intrajour 0), la perte max du jour (aucune : 20, non précisée : 10), la constance ou la
      cohérence (aucune : 15, sinon au prorata de son pourcentage), le drawdown face à l'objectif (15 × drawdown ÷ objectif, 15 au
      plus ; un financé : face à 6 % de sa taille ; un compte direct, sans objectif : 7,5), les annonces (autorisées : 5,
      inconnues : 2,5, restreintes : 0). Un EOD passe ainsi devant un trailing même chargé d'une perte max du jour et d'une
      constance (un trailing remonte avec chaque gain latent d'une position gardée plusieurs jours). L'intention
      « Pour le swing » (en tête, choisie d'office à chaque entrée dans le comparateur en mode Swing, retirable comme les autres)
      garde les comptes en drawdown EOD ou statique sans perte max du jour et les range par ce score ; le tri « Adapté au
      swing » (en Swing seulement, en tête des tris) range tout, l'évaluation comme le financé ; « À la une » dit le plus adapté
      au swing, puis le moins cher et le mieux noté parmi ceux de l'intention ; le financé, ses repères du swing.
   3. Cycles (cycles.js, reinvest.js) : chaque carte de firme porte la lecture swing de la taille choisie ; « ce que tu détiens
      chez elle » compte les comptes du swing (jdCompteDuMode : Swing et les deux modes) ; « Réinvestir ses payouts » lit ses
      verdicts et son plan sur ces comptes et sur les lignes de la comptabilité du swing (jdFiltreLignes) — la cagnotte, elle,
      reste une seule, tous les payouts y versent leur part — et, chez chaque firme, ne propose que la formule au drawdown le plus
      favorable au swing quand elle existe à la même taille (EOD, puis statique, puis trailing) ; le plan le dit.
   Le mode Scalping ne change pas : chaque enveloppe rend la fonction d'origine telle quelle hors du mode Swing (les listes des
   intentions et des tris sont remises dans leur état d'avant). Jamais un conseil d'achat ou de vente : une lecture des règles
   publiées par les firmes, à vérifier chez elles. Préfixe swf2 (swf est pris par les feuilles des positions), état SWF2.
   Test : outils/tests/swfirmes.mjs. */

var SWF2={modeVu:'',entree:false,avant:null,parc:null,ecart:{},rv:null,icOk:false,memo:typeof WeakMap==='function'?new WeakMap():null};
function swf2Sw(){return typeof jdMode==='function'&&jdMode()==='swing'}
function swf2E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function swf2Js(s){return swf2E(String(s==null?'':s).replace(/\\/g,'\\\\').replace(/'/g,"\\'"))}
function swf2SF(n,c){return typeof jdSF==='function'&&typeof JD_SF!=='undefined'&&JD_SF[n]?jdSF(n,c):''}
function swf2Usd(v,d){return typeof cpfUSD==='function'?cpfUSD(v,d):'$'+Math.round(+v||0).toLocaleString('en-US')}
function swf2K(t){return typeof cpfK==='function'?cpfK(t):Math.round(t/1000)+'K'}
// Le libellé d'une offre, tel que l'écrit le comparateur (aria-label de ses cartes et de ses lignes).
function swf2Nom(o){var t=o.p.nom+' '+swf2K(o.l.t)+' chez '+o.f.nom;return typeof esc==='function'?esc(t):swf2E(t)}

/* ══════════ 1. La lecture Swing d'une offre ══════════ */
// L'heure de flat d'une firme, telle que le comparateur l'écrit (heure de Paris) : « 22h59 » → « 22:59 ».
function swf2Flat(F){
  if(typeof swFlatTxt==='function')return swFlatTxt(F);
  var m=/^(\d{1,2})\s*h\s*(\d{2})?/.exec(String(F&&F.flat||''));return m?(+m[1]<10?'0':'')+(+m[1])+':'+(m[2]||'00'):'';
}
/* La nuit d'une offre : la règle de sa formule dans le comparateur (cpfSwing : {nuit, weekend, limite, note, src}) ; sans elle,
   tout se ferme chaque soir à l'heure de flat de la firme. Une offre sans formule (le guide d'une firme, une gamme de Cycles qui
   n'est reliée à aucune) : ce que disent ses formules. */
function swf2Sw1(p){try{return typeof cpfSwing==='function'?cpfSwing(p):null}catch(_){return null}}
// Le rang de la nuit : 2 la nuit et le week-end, 1 la nuit seule, 0 tout se ferme chaque soir.
function swf2NuitRang(o){var s=swf2Sw1(o&&o.p);return s&&s.nuit?(s.weekend?2:1):0}
function swf2NomF(p){return String(p&&p.nom||'').replace(/\s*·.*$/,'')}
var SWF2_LU=' D’après ses règles officielles relevées dans le comparateur : vérifie-les chez elle avant de garder une position.';
function swf2NuitPt(o,on){
  var F=o.f||{}, p=o.p||{};
  if(!p.id)return swf2NuitFirmePt(F,on);
  var nom=F.nom||'Cette firme', flat=swf2Flat(F), s=swf2Sw1(p), qui=(p.nom?swf2NomF(p)+' chez ':'')+nom;
  var lim=s&&s.limite?' (la taille permise la nuit : '+s.limite+')':'', note=s&&s.note?' '+String(s.note).trim().replace(/([^.!?])$/,'$1.'):'';
  if(s&&s.nuit&&s.weekend)return {k:'nuit',sf:'moon',lib:'La nuit et le week-end',e:'aide',txt:'Garde la nuit et le week-end',mot:'garde la nuit et le week-end',
    tip:qui+' laisse garder une position d’un jour à l’autre, le week-end compris'+lim+'.'+note+SWF2_LU};
  if(s&&s.nuit)return {k:'nuit',sf:'moon',lib:'La nuit et le week-end',e:'aide',txt:'Garde la nuit'+(flat?' · à plat le vendredi':''),mot:'garde la nuit, pas le week-end',
    tip:qui+' laisse garder une position la nuit, pas le week-end'+(flat?' : à plat le vendredi à '+flat+' (heure de Paris)':'')+lim+'.'+note+SWF2_LU};
  return swf2FlatPt(F,on,'sur '+(p.nom?'sa formule '+swf2NomF(p):'cette formule'),p);
}
// Tout se ferme chaque soir : l'heure de flat de la firme ; ses autres formules qui gardent la nuit, sinon son exception (son live).
function swf2FlatPt(F,on,sur,p){
  var nom=F.nom||'Cette firme', flat=swf2Flat(F);
  var G=((on==='fin'?F.finances:F.evals)||[]).filter(function(x){var s=swf2Sw1(x);return x!==p&&s&&s.nuit});
  var exc=!G.length&&typeof cpfSwingExc==='function'?cpfSwingExc(F):'';
  var aussi=G.length?' Chez elle, '+swf2Liste(G.map(swf2NomF))+(G.length>1?' gardent':' garde')+' la nuit.':exc?' '+exc.charAt(0).toUpperCase()+exc.slice(1)+'.':'';
  if(!flat)return {k:'nuit',sf:'moon',lib:'La nuit et le week-end',e:'neutre',txt:'Nuit : règle inconnue',mot:'règle de nuit inconnue',
    tip:'Le comparateur ne dit pas l’heure à laquelle '+nom+' demande d’être à plat : vérifie sa règle avant de garder une position la nuit.'+aussi};
  return {k:'nuit',sf:'moon',lib:'La nuit et le week-end',e:'gene',txt:'À plat chaque soir à '+flat,mot:'à plat chaque soir à '+flat,
    tip:nom+' demande d’être à plat chaque soir à '+flat+' (heure de Paris), le week-end compris, '+sur+' : une position gardée la nuit enfreint sa règle, sauf si elle l’autorise pour ton compte. Vérifie-le chez elle, puis dis-le dans « Où swinguer ».'+aussi};
}
// La nuit d'une firme (le guide, une gamme de Cycles sans formule) : ce que disent ses formules de l'onglet.
function swf2NuitFirmePt(F,on){
  var nom=F.nom||'Cette firme', flat=swf2Flat(F), L=((on==='fin'?F.finances:F.evals)||[]);
  var G=L.filter(function(p){var s=swf2Sw1(p);return s&&s.nuit}), we=G.filter(function(p){return !!swf2Sw1(p).weekend});
  if(!G.length)return swf2FlatPt(F,on,'sur ses comptes d’évaluation et financés',null);
  var lib='La nuit et le week-end', toutes=L.length>1?'toutes ses formules':'sa formule';
  if(G.length===L.length&&we.length===G.length)return {k:'nuit',sf:'moon',lib:lib,e:'aide',txt:'Garde la nuit et le week-end',mot:'garde la nuit et le week-end',
    tip:nom+' laisse garder une position d’un jour à l’autre, le week-end compris, sur '+toutes+'.'+SWF2_LU};
  if(G.length===L.length)return {k:'nuit',sf:'moon',lib:lib,e:'aide',txt:'Garde la nuit'+(!we.length&&flat?' · à plat le vendredi':''),mot:'garde la nuit'+(we.length?'':', pas le week-end'),
    tip:nom+' laisse garder une position la nuit sur '+toutes+(we.length?' ; le week-end, seulement sur '+swf2Liste(we.map(swf2NomF)):', pas le week-end'+(flat?' : à plat le vendredi à '+flat+' (heure de Paris)':''))+'.'+SWF2_LU};
  var noms=swf2Liste(G.map(swf2NomF));
  return {k:'nuit',sf:'moon',lib:lib,e:'aide',txt:(we.length===G.length?'Nuit et week-end':'La nuit')+' : '+G.length+' formule'+(G.length>1?'s':''),mot:'la nuit sur '+noms,
    tip:noms+(G.length>1?' gardent':' garde')+' la nuit'+(we.length===G.length?' et le week-end':we.length?' (le week-end : '+swf2Liste(we.map(swf2NomF))+')':', pas le week-end')
      +' chez '+nom+' ; ses autres formules se ferment chaque soir'+(flat?' à '+flat+' (heure de Paris)':'')+'.'+SWF2_LU};
}
// Le type de drawdown face au swing : EOD et sur le solde aident, statique neutre, trailing et intrajour gênent ; r = son rang (pour le plan).
var SWF2_DD={
  EOD:{e:'aide',r:2,pts:45,txt:'Drawdown EOD',mot:'drawdown EOD',
    tip:'En fin de journée : le seuil ne se recalcule qu’à la clôture. Une position qui respire pendant la séance ne le tire pas vers le haut, un stop large reste possible.'},
  BALANCE:{e:'aide',r:2,pts:40,txt:'Drawdown sur le solde',mot:'drawdown sur le solde',
    tip:'Sur le solde : le seuil ne suit que ton solde clôturé. Un gain latent ne le remonte pas, une position swing peut respirer ; il monte seulement quand tu fermes un trade à un nouveau plus haut.'},
  STATIC:{e:'neutre',r:1,pts:25,txt:'Drawdown statique',mot:'drawdown statique',
    tip:'Statique : le seuil ne bouge jamais, un gain latent ne le remonte pas. Mais il reste là où il est : un stop de swing doit tenir dedans.'},
  TRAIL:{e:'gene',r:0,pts:0,txt:'Drawdown trailing',mot:'drawdown trailing',
    tip:'Trailing : le seuil suit le plus haut de ton solde pendant la séance. Chaque gain latent d’une position swing le remonte, et un simple repli peut le toucher.'},
  INTRADAY:{e:'gene',r:0,pts:0,txt:'Drawdown intrajour',mot:'drawdown intrajour',
    tip:'Intrajour : le seuil suit ton solde pendant la séance, gains latents compris. Une position swing qui respire le remonte, et un simple repli peut le toucher.'}
};
function swf2DD(l){return SWF2_DD[String(l&&l.ddType||'').toUpperCase()]||null}
// La perte max du jour : un nombre sur une évaluation, un texte sur un financé (« Oui (active $1,000) », « Aucune »).
function swf2Dll(l,fin){
  if(!fin){var v=+(l&&l.dll);return v>0?{avec:true,v:v}:{avec:false}}
  var s=String(l&&l.dll||'').trim();
  if(/^non\s+pr[ée]cis/i.test(s))return {avec:false,inconnu:true,txt:s};
  if(!s||/^(aucune|non|sans)\b/i.test(s))return {avec:false,txt:s};
  var m=/\$\s?(\d[\d,]*)/.exec(s);
  return {avec:true,v:m?+m[1].replace(/,/g,''):null,txt:s,doux:/soft|souple/i.test(s)};
}
// La taille financée qui suit une évaluation (la formule de wcfFinPour, la même taille), comme le Mode Trading (mtRegles).
function swf2TailleFin(o){
  var F=o.f, fm=null;
  try{if(typeof wcfFinPour==='function')fm=wcfFinPour(F,o.p.id,+o.l.t,+o.l.dd)}catch(_){fm=null}
  if(!fm)return null;
  return (typeof prTaille==='function'?prTaille(fm,+o.l.t,+o.l.dd):null)||(fm.tailles||[]).find(function(t){return +t.t===+o.l.t})||null;
}
// La règle des annonces : celle du financé ; une évaluation ne dit rien des news, celle du financé qui la suit fait foi —
// sinon, si toutes les formules financées de la firme disent la même chose, c'est la règle.
function swf2NewsTxt(o,on){
  if(on==='fin')return String(o.l.news||'').trim();
  var tf=swf2TailleFin(o);if(tf&&tf.news)return String(tf.news).trim();
  var vus={};((o.f&&o.f.finances)||[]).forEach(function(p){(p.tailles||[]).forEach(function(t){if(t.news)vus[String(t.news).trim()]=1})});
  var k=Object.keys(vus);return k.length===1?k[0]:'';
}
function swf2NewsCat(t){t=String(t||'').trim();return !t?'inconnu':/^autoris/i.test(t)?'ok':/interdit|restreint/i.test(t)?'restreint':'inconnu'}
function swf2Pc(v){return String(v).replace(/(\d+(?:[.,]\d+)?)\s*%/g,function(_,n){return n.replace('.',',')+' %'})}

function swf2Lecture(o,on){
  var M=SWF2.memo, c=M&&o&&o.l&&typeof o.l==='object'?M.get(o.l):null, cle=on==='fin'?'f':'e';
  if(c&&c[cle])return c[cle];
  var X=swf2LectureCalc(o,on);
  if(M&&o&&o.l&&typeof o.l==='object'){if(!c)M.set(o.l,c={});c[cle]=X}
  return X;
}
function swf2LectureCalc(o,on){
  var F=o.f||{}, l=o.l||{}, fin=on==='fin', P=[], nom=F.nom||'Cette firme', taille=+l.t>0?' sur un '+swf2K(+l.t):'';
  // 1. La nuit et le week-end : la règle de la formule (le comparateur), sinon l'heure de flat de la firme
  P.push(swf2NuitPt(o,on));
  // 2. Le drawdown
  var D=swf2DD(l), dd=+l.dd>0?+l.dd:0;
  P.push(D?{k:'dd',sf:'arrow_down_right',lib:'Le drawdown',e:D.e,txt:D.txt,mot:D.mot,tip:D.tip+(dd?' Drawdown de '+swf2Usd(dd)+taille+'.':'')}
    :{k:'dd',sf:'arrow_down_right',lib:'Le drawdown',e:'neutre',txt:'Drawdown : type inconnu',mot:'type de drawdown inconnu',tip:'Le comparateur ne dit pas comment se calcule le drawdown de cette offre : vérifie-le chez la firme.'});
  // 3. La perte max du jour
  var L=swf2Dll(l,fin);
  P.push(L.inconnu?{k:'dll',sf:'calendar_today',lib:'La perte max du jour',e:'neutre',txt:'Perte max du jour : non précisée',mot:'perte max du jour non précisée',
      tip:'Le comparateur ne dit pas si cette offre a une perte max par jour (règle de la firme : « '+L.txt+' ») : vérifie-la chez elle avant de garder une position.'}
    :L.avec?{k:'dll',sf:'calendar_today',lib:'La perte max du jour',e:'gene',txt:'Perte max du jour'+(L.v?' '+swf2Usd(L.v):''),mot:'perte max du jour'+(L.v?' de '+swf2Usd(L.v):''),
      tip:'Une perte max par jour'+(L.v?' de '+swf2Usd(L.v):'')+' : un gap contre toi à l’ouverture peut la toucher d’un coup, avant même ton stop'+(L.doux?' — ici une limite souple : la journée s’arrête, le compte reste':'')+'.'+(fin&&L.txt?' Règle de la firme : « '+L.txt+' ».':'')}
    :{k:'dll',sf:'calendar_today',lib:'La perte max du jour',e:'aide',txt:'Sans perte max du jour',mot:'sans perte max du jour',
      tip:'Aucune perte max par jour : un gap contre toi n’arrête pas la journée, seuls ton stop et le drawdown comptent.'});
  // 4. La constance (évaluation) ou la cohérence (financé)
  if(fin){
    var ct=String(l.coherence||'').trim(), aucune=typeof cpfCohCat==='function'?cpfCohCat(ct)==='aucune':!ct||/^aucune/i.test(ct);
    var court=typeof cpfCohCourt==='function'?cpfCohCourt(ct):ct;
    P.push(aucune?{k:'cons',sf:'chart_pie',lib:'La cohérence',e:'aide',txt:'Sans cohérence',mot:'sans cohérence',
        tip:'Aucune règle de cohérence pour un payout : une grosse journée de swing, une position qui touche sa cible, compte en entier.'}
      :{k:'cons',sf:'chart_pie',lib:'La cohérence',e:'gene',txt:'Cohérence '+swf2Pc(court),mot:'cohérence de '+swf2Pc(court),
        tip:'Pour un payout, ta meilleure journée ne doit pas dépasser une part du profit du cycle (règle de la firme : « '+ct+' ») : une grosse journée de swing pèse lourd, il faut plus de profit pour la diluer.'});
  }else{
    var cs=l.constance, sans=cs==null||cs===''||+cs>=100;
    P.push(sans?{k:'cons',sf:'chart_pie',lib:'La constance',e:'aide',txt:'Sans constance',mot:'sans constance',
        tip:'Aucune règle de régularité : une grosse journée de swing, une position qui touche sa cible, compte en entier pour l’objectif.'}
      :{k:'cons',sf:'chart_pie',lib:'La constance',e:'gene',txt:'Constance '+(+cs)+' %',mot:'constance de '+(+cs)+' %',
        tip:'Ta meilleure journée ne doit pas dépasser '+(+cs)+' % de ton profit : une position swing qui touche sa cible fait souvent une très grosse journée, et l’objectif à atteindre monte d’autant.'});
  }
  // 5. Les annonces
  var nt=swf2NewsTxt(o,on), nc=swf2NewsCat(nt), dit=fin?'':'Sur le financé qui suit : ';
  if(nc==='ok'){var pr=/\(([^)]+)\)/.exec(nt);
    P.push({k:'news',sf:'speaker_3',lib:'Les annonces',e:'aide',txt:'News autorisées',mot:'news autorisées',
      tip:dit+'les annonces ne sont pas restreintes'+(pr?' ('+pr[1]+')':'')+' : une position swing peut traverser un CPI ou une décision de la Fed sans enfreindre la règle.'})}
  else if(nc==='restreint'){var mn=/±\s*(\d+)\s*min/i.exec(nt), t1=/tier\s*1/i.test(nt)&&/interdit/i.test(nt)&&!mn;
    P.push({k:'news',sf:'speaker_3',lib:'Les annonces',e:'gene',txt:t1?'Tier 1 interdites':mn?'News ±'+mn[1]+' min':'News restreintes',mot:t1?'annonces Tier 1 interdites':'news restreintes',
      tip:dit+'« '+nt+' ». Autour d’une annonce forte, un stop ou une cible exécutés dans la fenêtre peuvent enfreindre la règle : vérifie si elle vise aussi les positions gardées.'})}
  else P.push({k:'news',sf:'speaker_3',lib:'Les annonces',e:'neutre',txt:'News : règle inconnue',mot:'règle des news inconnue',
    tip:'Le comparateur ne dit pas la règle des annonces de cette offre : vérifie-la chez la firme avant de garder une position pendant un CPI ou une décision de la Fed.'});
  return {pts:P,score:swf2ScoreCalc(o,on,D,L,nc),resume:P.map(function(x){return x.mot}).join(', ')};
}
// Le score swing (interne) : voir l'en-tête.
function swf2ScoreCalc(o,on,D,L,nc){
  var l=o.l||{}, fin=on==='fin', s=D?D.pts:15, dd=+l.dd||0;
  if(!L.avec)s+=L.inconnu?10:20;
  if(fin){
    var ct=String(l.coherence||'').trim();
    if(typeof cpfCohCat==='function'?cpfCohCat(ct)==='aucune':!ct)s+=15;
    else{var m=ct.match(/(\d+(?:[.,]\d+)?)\s*%/);s+=m?15*Math.min(100,parseFloat(m[1].replace(',','.')))/100:7.5}
    s+=dd>0&&+l.t>0?15*Math.min(1,dd/(+l.t*.06)):7.5;
  }else{
    var c=l.constance;s+=c==null||c===''||+c>=100?15:15*Math.max(0,+c)/100;
    s+=+l.objectif>0&&dd>0?15*Math.min(1,dd/+l.objectif):7.5;
  }
  s+=nc==='ok'?5:nc==='restreint'?0:2.5;
  return Math.round(s*100)/100;
}
function swf2Score(o,on){return swf2Lecture(o,on).score}
// L'intention « Pour le swing » : un drawdown qui ne suit pas tes gains latents (EOD, sur le solde ou statique) et aucune perte max du jour.
function swf2Pour(o){var t=String(o.l.ddType||'').toUpperCase();return (t==='EOD'||t==='STATIC'||t==='BALANCE')&&!(+o.l.dll>0)}
// Le plus adapté au swing d'abord : une formule qui garde la nuit, puis le score ; à égalité, le week-end, le moins cher, puis
// la plus petite taille.
function swf2Cmp(on){return function(a,b){
  var na=swf2NuitRang(a), nb=swf2NuitRang(b);
  if(!na!==!nb)return na?-1:1;
  var x=swf2Score(a,on), y=swf2Score(b,on);
  return y-x||nb-na||(a.total==null?1e9:a.total)-(b.total==null?1e9:b.total)||a.l.t-b.l.t||String(a.f.nom).localeCompare(String(b.f.nom));
}}

/* ── Le dessin : les pastilles, les symboles d'une ligne, la fiche ── */
function swf2PastilleHTML(x,sr){
  var cls=x.e==='gene'?' ap-t-ora':x.e==='neutre'?' ap-t-neu':'';
  return '<span class="ap-badge swf2-p e-'+x.e+cls+'" data-tip="'+swf2E(x.tip)+'">'+(x.e==='aide'?swf2SF('checkmark','swf2-pi'):swf2SF(x.sf,'swf2-pi'))
    +'<span class="swf2-pt">'+swf2E(x.txt)+'</span>'+(sr?'<span class="swf2-sr"> — '+swf2E(x.tip)+'</span>':'')+'</span>';
}
function swf2PastillesHTML(X,cls,sauf,sr){
  return '<div class="swf2-ps'+(cls?' '+cls:'')+'">'+X.pts.filter(function(x){return !sauf||sauf.indexOf(x.k)<0}).map(function(x){return swf2PastilleHTML(x,sr)}).join('')+'</div>';
}
// Une ligne de la liste : un symbole par point, à la couleur de son état (orange : gêne ; gris clair et une coche : aide).
function swf2IconesHTML(X){
  return '<span class="swf2-ic">'+X.pts.map(function(x){
    return '<i class="swf2-ic-i e-'+x.e+'" data-tip="'+swf2E(x.lib+' : '+x.txt+'. '+x.tip)+'">'+swf2SF(x.sf)+(x.e==='aide'?'<b aria-hidden="true">'+swf2SF('checkmark')+'</b>':'')+'</i>'}).join('')+'</span>';
}
// La fiche d'une offre : une liste d'Apple, un point par ligne (sa bulle au survol et au clavier, lue par un lecteur d'écran).
function swf2FicheHTML(o,on){
  var X=swf2Lecture(o,on);
  return '<h4 class="swf2-fi-t">Pour le swing</h4><div class="swf2-fi" role="list" aria-label="Pour le swing">'+X.pts.map(function(x){
    return '<div class="swf2-fi-r swf2-tt" role="listitem" tabindex="0" data-tip="'+swf2E(x.tip)+'" aria-label="'+swf2E(x.lib+' : '+x.txt+'. '+x.tip)+'">'
      +'<span class="swf2-tu" aria-hidden="true">'+swf2SF(x.sf)+'</span>'
      +'<span class="swf2-fi-b" aria-hidden="true"><span class="swf2-fi-l">'+swf2E(x.lib)+'</span>'+swf2PastilleHTML(x)+'</span></div>'}).join('')
    +'</div><p class="swf2-fi-n">D’après les règles publiées dans le comparateur : vérifie-les chez la firme.</p>';
}

/* ══════════ 2. Le comparateur ══════════ */
var SWF2_PRESET={k:'swing',l:'Pour le swing',t:function(o){return swf2Pour(o)},tri:{k:'swing',s:-1}};
var SWF2_TRI=['swing','Adapté au swing'];
if(typeof CPX_INTENTS==='object'&&CPX_INTENTS)CPX_INTENTS.swing=['Pour le swing','EOD, sur le solde ou statique, sans perte max du jour'];
// Le symbole de l'intention : la lune du mode Swing (posé à la première fois, quand le jeu de symboles est là).
function swf2Icone(){
  if(SWF2.icOk||typeof CPX_IC!=='object'||!CPX_IC)return;
  var d=typeof JD_SF!=='undefined'&&JD_SF.moon;
  CPX_IC.swing=d?'<svg class="jd-sfi" x="1.44" y="1.44" width="21.12" height="21.12" style="width:21.12px;height:21.12px" viewBox="0 0 56 56"><path class="jd-sfp" d="'+d+'"/></svg>'
    :'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>';
  SWF2.icOk=!!d;
}
// L'intention et le tri du swing n'existent qu'en mode Swing : ajoutés en tête, retirés en Scalping (les listes d'avant).
function swf2Appliquer(sw){
  if(typeof CPF_PRESETS!=='undefined'){var i=CPF_PRESETS.indexOf(SWF2_PRESET);if(sw&&i<0)CPF_PRESETS.unshift(SWF2_PRESET);if(!sw&&i>=0)CPF_PRESETS.splice(i,1)}
  if(typeof CPX_TRIS!=='undefined')['eval','fin'].forEach(function(on){var L=CPX_TRIS[on];if(!L)return;var j=L.indexOf(SWF2_TRI);if(sw&&j<0)L.unshift(SWF2_TRI);if(!sw&&j>=0)L.splice(j,1)});
  if(sw)swf2Icone();
}
/* Avant chaque dessin du comparateur : le mode est-il le même qu'au dessin d'avant ? En entrant dans le comparateur en mode
   Swing (ou en passant en Swing), les deux onglets se rangent par popularité, comme en Scalping (24 octobre 2026 : le tri
   « Adapté au swing » mettait en tête une firme que personne ne connaît ; il reste à un clic, et le comparateur Swing ne
   montre déjà que les formules qui gardent la nuit ; l'intention « Pour le swing » aussi reste à un clic, elle n'est pas
   choisie d'office — elle cacherait le forex, dont les comptes ont presque tous une perte max du jour) ; en repassant en
   Scalping, le comparateur retrouve l'intention et les tris qu'il avait. */
function swf2Avant(){
  if(typeof cpf==='undefined')return;
  var sw=swf2Sw(), etait=SWF2.modeVu==='swing';
  swf2Appliquer(sw);
  if(sw&&(!etait||SWF2.entree)){
    if(!etait)SWF2.avant={preset:cpf.preset,ev:Object.assign({},cpf.tri.eval),fi:Object.assign({},cpf.tri.fin)};
    if(!etait&&cpf.preset&&cpf.preset!=='swing')cpf.preset='';
    // l'intention « Pour le swing » gardée d'une visite à l'autre range toujours par son tri (le swing)
    cpf.tri.eval=cpf.preset==='swing'?{k:'swing',s:-1}:{k:'pop',s:-1};cpf.tri.fin={k:'pop',s:-1};cpf.nb=24;
  }else if(!sw&&etait){
    var A=SWF2.avant||{};
    if(cpf.preset==='swing')cpf.preset=A.preset&&A.preset!=='swing'?A.preset:'';
    if(cpf.tri.eval.k==='swing')cpf.tri.eval=A.ev&&A.ev.k!=='swing'?A.ev:{k:'pop',s:-1};
    if(cpf.tri.fin.k==='swing')cpf.tri.fin=A.fi&&A.fi.k!=='swing'?A.fi:{k:'pop',s:-1};
    cpf.nb=24;SWF2.avant=null;
  }
  SWF2.entree=false;SWF2.modeVu=sw?'swing':'scalping';
}

/* Le bandeau du comparateur Swing : le titre, ce que montre la liste, puis « À la une » (évaluation) ou les repères du swing
   (financé). La nuit, firme par firme, est dans le bandeau du comparateur Swing (cpxSwingHTML de cpf.js). */
function swf2HeroHTML(on,base){
  var sw=typeof cpf!=='undefined'&&!!cpf.swing, cote='', vu={};
  base.forEach(function(o){vu[o.f.id]=1});
  var nF=Object.keys(vu).length, parmi='parmi les comptes qui gardent la nuit, en drawdown EOD ou statique sans perte max du jour.';
  if(on==='eval'){
    // Seulement chez les dix prop firms les plus populaires de la liste (cpfPopTop) : À la une ne met jamais en avant une firme
    // que personne ne connaît (demande de l'utilisateur, 24 octobre 2026).
    var px0=base.filter(function(o){return o.total!=null}), top=typeof cpfPopTop==='function'?cpfPopTop(px0,10):null;
    var px=top?px0.filter(function(o){return top[o.f.id]}):px0, pour=px.filter(swf2Pour);
    var meil=px.slice().sort(swf2Cmp('eval'))[0];
    var cher=pour.slice().sort(function(a,b){return a.total-b.total||swf2Score(b,'eval')-swf2Score(a,'eval')})[0];
    var note=pour.filter(function(o){return cpfNote(o)!=null}).sort(function(a,b){return cpfNote(b)-cpfNote(a)||a.total-b.total})[0];
    var une=function(o,lib,val,tip){if(!o)return '';
      return '<button type="button" class="cpx-une-c swf2-une" onclick="cpxFiche(\''+cpfJs(o.id)+'\')" aria-label="'+swf2E(lib+' : '+o.p.nom+' '+swf2K(o.l.t)+' chez '+o.f.nom+'. '+tip)+'"><span class="cpx-une-l" data-tip="'+swf2E(tip)+'">'+lib+'</span>'
        +'<span class="cpx-une-m">'+cpfLogo(o.f,'sm')+'<span><b>'+swf2E(o.p.nom)+' · '+swf2K(o.l.t)+'</b><small>'+swf2E(o.f.nom)+'</small></span></span><strong>'+val+'</strong></button>'};
    cote='<div class="cpx-une">'
      +une(meil,'Le plus adapté au swing',meil?swf2Usd(meil.total,2):'',meil?'Le premier du tri « Adapté au swing » chez les dix prop firms les plus populaires : '+swf2Lecture(meil,'eval').resume+'.':'')
      +une(cher,'Le moins cher pour le swing',cher?swf2Usd(cher.total,2):'','Tout compris, chez les dix prop firms les plus populaires, '+parmi)
      +une(note,'Le mieux noté pour le swing',note?(String(cpfNote(note)).replace('.',',')+'<small>/10</small>'):'','La note Minotor, chez les dix prop firms les plus populaires, '+parmi)
    +'</div>';
  }else{
    var n=function(t){return base.filter(t).length};
    var tuile=function(v,l){return '<div class="cpx-une-c stat"><strong>'+v+'</strong><span class="cpx-une-l">'+l+'</span></div>'};
    cote='<div class="cpx-une">'
      +tuile(n(function(o){return String(o.l.ddType||'').toUpperCase()==='EOD'}),'comptes financés en drawdown EOD')
      +tuile(n(function(o){var L=swf2Dll(o.l,true);return !L.avec&&!L.inconnu}),'sans perte max du jour')
      +tuile(n(function(o){return typeof cpfCohCat==='function'&&cpfCohCat(o.l.coherence)==='aucune'}),'sans règle de cohérence')
    +'</div>';
  }
  return '<div class="cpx-hero swf2-hero"><div class="cpx-hero-t"><span class="cpx-eye">Comparateur Minotor · swing</span>'
    +'<h1>'+(on==='fin'?'Ton swing, une fois <em>financé</em>.':'Trouve le compte qui va avec ton <em>swing</em>.')+'</h1>'
    +'<p>'+swf2HeroTxt(on,base,nF,sw)+'</p>'
    +'</div>'+cote+'</div>';
}

// La phrase du bandeau : combien de comptes, chez combien de firmes (et de quels marchés), et ce qu'ils gardent.
function swf2HeroTxt(on,base,nF,sw){
  var nB=base.length, pl=function(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}, crit=on==='fin'?'cohérence':'constance';
  var quoi=on==='fin'?pl(nB,'compte financé','comptes financés'):pl(nB,'compte d’évaluation','comptes d’évaluation'), lus=nB>1?' lus':' lu';
  var M={futures:{},forex:{},crypto:{}};base.forEach(function(o){M[typeof cpfMarcheDe==='function'?cpfMarcheDe(o.f):'futures'][o.f.id]=1});
  var nFu=Object.keys(M.futures).length, nFx=Object.keys(M.forex).length, nCx=Object.keys(M.crypto).length;
  var parts=[[nFu,'de futures'],[nFx,'de forex et de CFD'],[nCx,'de crypto']].filter(function(x){return x[0]});
  var chez=parts.length>1?pl(nF,'prop firm')+' ('+parts.map(function(x){return x[0]+' '+x[1]}).join(', ')+')':pl(nF,'prop firm')+' '+(parts[0]?parts[0][1]:'de futures');
  var nWe=base.filter(function(o){return swf2NuitRang(o)===2}).length;
  return quoi+' chez '+chez+(nB>1?' gardent':' garde')+' ta position d’un jour à l’autre'
    +(nWe===nB&&nB?', week-end compris':nWe?' ('+nWe+' aussi le week-end)':'')+','+lus+' pour le swing : le drawdown, la perte max du jour, la '+crit+' et les annonces.';
}

/* ══════════ 3. Cycles ══════════ */
// « Ce que tu détiens chez elle », compté sur les comptes réels du swing (Swing et les deux modes) : la forme de simParc (un
// compte démo ne s'achète pas et ne pèse pas sur les plafonds d'une firme).
function swf2Parc(){
  var data=ensureAccountingShape(getUserData()||{}), idx=firmIndex(), parc={}, po=null;
  try{po=typeof swcPortes==='function'?swcPortes(data):null}catch(_){po=null}
  Object.keys(data.accounts||{}).forEach(function(n){
    var a=data.accounts[n];if(!a||(typeof estDemo==='function'&&estDemo(a)))return;
    if(typeof jdCompteDuMode==='function'&&!jdCompteDuMode(n,'swing',data,po||undefined))return;
    var k=firmRoot(firmKey(a.propFirm||''),idx.keys);if(!k)return;
    if(!parc[k])parc[k]={total:0,actifs:0,passes:0,crames:0,archives:0,phases:{challenge:0,funded:0}};
    var p=parc[k], e=a.state||'active';
    p.total++;
    if(e==='blown')p.crames++;else if(e==='passed')p.passes++;else if(e==='archived')p.archives++;
    else{p.actifs++;p.phases[(a.phase||'challenge')==='funded'?'funded':'challenge']++}
  });
  return {parc:parc,idx:idx,swing:true,de:function(nom){return parc[firmRoot(firmKey(nom),idx.keys)]||null}};
}
// La lecture swing de la taille choisie sur une carte de Cycles : la formule du comparateur reliée à la gamme.
function swf2CyHTML(g){
  var S=typeof simSelOf==='function'?simSelOf(g):null;if(!S||!S.f)return '';
  var gm=S.f, of=(gm.offres||[]).find(function(x){return x.id===S.o})||null;
  var plan=null;try{plan=gm.cpf&&typeof cpfPfPlan==='function'?cpfPfPlan(gm.cpf):null}catch(_){plan=null}
  var X=null;
  if(plan&&of){
    var T=(plan.p.tailles||[]).filter(function(t){return +t.t===+of.taille});
    var l=T.length>1?(T.find(function(t){return +t.dd===+of.perteMax})||T[0]):T[0];
    if(l)X=swf2Lecture({f:plan.f,p:plan.p,l:l},'eval');
  }
  if(!X){
    // Une gamme sans formule du comparateur : la règle de nuit de la firme seule.
    var F=null;try{F=typeof cpfPfFirmeDe==='function'?cpfPfFirmeDe(g.nom,g.gammes):null}catch(_){F=null}
    if(!F)return '';
    var x=swf2LectureCalc({f:F,p:{id:'',nom:''},l:{}},'eval').pts[0];
    return '<div class="swf2-cy" aria-label="Pour le swing">'+swf2PastilleHTML(x,true)+'</div>';
  }
  return swf2PastillesHTML(X,'swf2-cy',null,true);
}

/* ══ Réinvestir ses payouts, lu sur le swing ══ */
// La formule d'une option du plan (le catalogue de Cycles) : son drawdown au comparateur, s'il est relié.
function swf2RangOption(x){
  try{
    var F=typeof cpfFirme==='function'?cpfFirme(x.fid):null;if(!F||!x.p)return null;
    var p=(F.evals||[]).find(function(e){return e.id===x.p});if(!p)return null;
    var T=(p.tailles||[]).filter(function(t){return +t.t===+x.taille});
    var l=T.length>1?(T.find(function(t){return +t.dd===+x.dd})||T[0]):T[0];
    var D=l?swf2DD(l):null, s=swf2Sw1(p), nuit=!!(s&&s.nuit);
    if(!D&&!nuit)return null;
    return {r:(nuit?10:0)+(D?D.r:0),txt:nuit?(s.weekend?'garde la nuit et le week-end':'garde la nuit')+(D?', '+D.mot:''):D.mot};
  }catch(_){return null}
}
// Chez chaque firme et à chaque taille, seulement la formule la plus favorable au swing : celle qui garde la nuit, puis le
// drawdown (EOD, puis statique, puis trailing) ; une formule hors du comparateur reste. Ce qui est écarté est retenu
// (SWF2.ecart) pour que le plan le dise.
function swf2Options(O){
  SWF2.ecart={};
  Object.keys(O||{}).forEach(function(fid){
    var L=O[fid];if(!Array.isArray(L)||L.length<2)return;
    var R=L.map(swf2RangOption), mx={};
    L.forEach(function(x,i){if(R[i]&&(mx[x.taille]==null||R[i].r>mx[x.taille]))mx[x.taille]=R[i].r});
    var garde=[];
    L.forEach(function(x,i){
      if(!R[i]||R[i].r>=mx[x.taille]){garde.push(x);return}
      var E=SWF2.ecart[fid]||(SWF2.ecart[fid]={nom:x.nom,ecart:{},garde:{}});
      E.ecart[x.gamme||'Gamme unique']=R[i].txt;
    });
    garde.forEach(function(x,i){if(SWF2.ecart[fid]&&R[L.indexOf(x)])SWF2.ecart[fid].garde[x.gamme||'Gamme unique']=R[L.indexOf(x)].txt});
    if(garde.length)O[fid]=garde;
  });
  return O;
}
function swf2Liste(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' et '+L[L.length-1]}
// Les raisons du plan en mode Swing : d'où viennent ses chiffres, et la formule choisie chez chaque firme.
function swf2Raisons(P,G){
  var R=P.raisons||(P.raisons=[]), I=SWF2.rv||{}, pl=function(n,s,p){return n+' '+(n>1?(p||s+'s'):s)};
  R.unshift({k:'swing',t:'Lu sur tes comptes du swing (Swing et les deux modes) : '+pl(I.comptes||0,'compte')+', '+pl(G.termines||0,'challenge terminé','challenges terminés')
    +', '+pl(G.nPay||0,'payout reçu','payouts reçus')+'.'
    // une ligne de la comptabilité qui ne nomme aucun compte ne se range dans aucun mode : le plan le dit
    +(I.sans>0?' '+pl(I.sans,'ligne','lignes')+' de ta comptabilité ne '+(I.sans>1?'nomment':'nomme')+' aucun compte : '+(I.sans>1?'elles restent':'elle reste')+' hors de cette lecture.':'')
    +' Ta cagnotte, elle, reste une seule : tous tes payouts y versent leur part.'});
  (P.choix||[]).forEach(function(c){
    var E=SWF2.ecart[c.x.fid];if(!E)return;
    var ec=Object.keys(E.ecart);if(!ec.length)return;
    R.push({k:'swing-f',fid:c.x.fid,nom:c.x.nom,t:'Pour le swing, chez '+c.x.nom+' : '+(c.x.gamme||'cette formule')+' ('+(swf2RangOption(c.x)||{txt:'son drawdown'}).txt+') plutôt que '
      +swf2Liste(ec.map(function(n){return n+' ('+E.ecart[n]+')'}))+'.'});
  });
}
// « Pour le swing » au titre d'une plaque de Réinvestir : sa bulle dit sur quoi elle est lue.
function swf2RvMarque(h,fin,tip){
  var i=h.indexOf(fin);if(i<0)return h;
  return h.slice(0,i)+' <i class="swf2-rvt swf2-tt" data-tip="'+swf2E(tip)+'">Pour le swing<span class="swf2-sr"> : '+swf2E(tip)+'</span></i>'+h.slice(i);
}

/* ══════════ 4. Les branchements ══════════ */
(function(){
  var W=window;
  var env=function(nom,f){var o=W[nom];if(typeof o!=='function')return;W[nom]=f(o)};
  // Le dessin du comparateur : le mode d'abord (intention, tris), puis le dessin d'origine.
  env('renderComparateur',function(o){return function(){try{swf2Avant()}catch(e){console.warn('swing, comparateur :',e)}return o.apply(this,arguments)}});
  // Entrer dans le comparateur en mode Swing choisit l'intention « Pour le swing ».
  env('switchView',function(o){return function(v){try{if(v==='comparateur'&&(typeof currentView==='undefined'||currentView!=='comparateur'))SWF2.entree=true}catch(_){}return o.apply(this,arguments)}});
  env('cpxHeroHTML',function(o){return function(on,base){
    if(!swf2Sw())return o.apply(this,arguments);
    try{return swf2HeroHTML(on,base)}catch(e){console.warn('swing, comparateur :',e);return o.apply(this,arguments)}}});
  env('cpxIntentsHTML',function(o){return function(){
    var h=o.apply(this,arguments);return swf2Sw()?'<div class="swf2-intw">'+h.replace('<div class="cpx-int">','<div class="cpx-int swf2-int">')+'</div>':h}});
  // Le tri « Adapté au swing » : le plus adapté d'abord (décroissant), à égalité le moins cher.
  env('cpfTrier',function(o){return function(L,onglet){
    var t=typeof cpf!=='undefined'&&cpf.tri[onglet];
    if(!t||t.k!=='swing')return o.apply(this,arguments);
    var c=swf2Cmp(onglet);return L.slice().sort(t.s>0?function(a,b){return c(b,a)}:c)}});
  env('cpfTri',function(o){return function(k){
    if(k!=='swing')return o.apply(this,arguments);
    var t=cpf.tri[cpf.onglet];if(t.k==='swing')t.s=-t.s;else{t.k='swing';t.s=-1}
    cpf.triPop=false;cpxRe()}});
  // Sur le bouton du tri, « Swing » suffit (la barre tient sur une ligne) ; le menu garde « Adapté au swing ».
  env('cpxBarHTML',function(o){return function(on){
    var h=o.apply(this,arguments), t=typeof cpf!=='undefined'&&cpf.tri[on];
    if(!swf2Sw()||!t||t.k!=='swing')return h;
    return h.replace('<span>Adapté au swing</span>','<span>Swing</span>').replace('onclick="cpxTriPop(event)"','onclick="cpxTriPop(event)" aria-label="Trier : adapté au swing"')}});
  env('cpxActifsHTML',function(o){return function(on){
    var h=o.apply(this,arguments), t=typeof cpf!=='undefined'&&cpf.tri[on];
    if(!t||t.k!=='swing')return h;
    return h.replace('classés par adapté au swing',t.s>0?'les moins adaptés au swing d’abord':'les plus adaptés au swing d’abord')}});
  env('cpxRangHTML',function(o){return function(r,on){
    var h=o.apply(this,arguments), t=typeof cpf!=='undefined'&&cpf.tri[on];
    return t&&t.k==='swing'?h.replace(' au classement par adapté au swing',t.s>0?' en partant du moins adapté au swing':' pour le swing'):h}});
  // La ligne « La nuit · Le week-end » d'une carte du mode swing du comparateur : les pastilles du swing la disent déjà.
  env('cpxSwLigneHTML',function(o){return function(){return swf2Sw()?'':o.apply(this,arguments)}});
  // La lecture Minotor des cartes laisse sa place à la lecture Swing (la fiche garde les deux).
  env('cpxLectureHTML',function(o){return function(x,grand){return swf2Sw()&&!grand?'':o.apply(this,arguments)}});
  env('cpxCarte',function(o){return function(x,on){
    var h=o.apply(this,arguments);
    if(!swf2Sw())return h;
    try{
      var X=swf2Lecture(x,on), lab=swf2Nom(x);
      h=h.replace('aria-label="'+lab+'"','aria-label="'+lab+swf2E(' — pour le swing : '+X.resume)+'"');
      var i=h.lastIndexOf('</div><div class="cpx-c-a">');
      if(i>=0)h=h.slice(0,i)+swf2PastillesHTML(X,'swf2-c')+h.slice(i);
    }catch(e){console.warn('swing, comparateur :',e)}
    return h}});
  env('cpxLigneTete',function(o){return function(on){
    var h=o.apply(this,arguments);if(!swf2Sw())return h;
    return on==='fin'?h.replace('<span>News</span>','<span>Pour le swing</span>'):h.replace('<span>Objectif / DD</span>','<span>Pour le swing</span>')}});
  env('cpxLigne',function(o){return function(x,on){
    var h=o.apply(this,arguments);
    if(!swf2Sw())return h;
    try{
      var X=swf2Lecture(x,on), lab=swf2Nom(x), c='<span class="cpx-l-lec swf2-l">'+swf2IconesHTML(X)+'</span>';
      h=h.replace('aria-label="'+lab+'"','aria-label="'+lab+swf2E(' — pour le swing : '+X.resume)+'"');
      h=on==='fin'?h.replace(/<span class="cpx-l-k"><b class="[vr]">(?:Autorisées|Restreintes)<\/b><\/span>(<span class="cpx-l-go">)/,function(_,g){return c+g})
        :h.replace(/<span class="cpx-l-lec">[\s\S]*?<\/span>/,c);
    }catch(e){console.warn('swing, comparateur :',e)}
    return h}});
  // La fiche d'une offre : « Pour le swing » avant la lecture Minotor (l'évaluation) ou avant ses règles (le financé).
  env('cpfFicheHTML',function(o){return function(){
    var h=o.apply(this,arguments);
    if(!h||!swf2Sw())return h;
    try{
      var x=cpfOffres(cpf.onglet).find(function(y){return y.id===cpf.fiche});if(!x)return h;
      var m=cpf.onglet==='fin'?'<div class="cpx-kvs">':'<h4>La lecture Minotor</h4>', i=h.indexOf(m);
      if(i<0){var g='data-garde="fiche">';i=h.indexOf(g);if(i<0)return h;i+=g.length}
      return h.slice(0,i)+swf2FicheHTML(x,cpf.onglet)+h.slice(i);
    }catch(e){console.warn('swing, comparateur :',e);return h}}});
  // La fenêtre de comparaison : la plaque « Pour le swing » en tête des critères.
  env('cpfModalHTML',function(o){return function(){
    var h=o.apply(this,arguments);
    if(!h||!swf2Sw())return h;
    try{
      var S=cpfSelOffres();if(S.length<2)return h;
      // (« Seulement les différences » peut vider toutes les plaques : alors avant la note du pied)
      var i=h.indexOf('<section class="cpx-cw-g">');if(i<0)i=h.indexOf('<p class="cpx-cw-n">');if(i<0)return h;
      return h.slice(0,i)+swf2CwHTML(S)+h.slice(i);
    }catch(e){console.warn('swing, comparateur :',e);return h}}});
  // Le guide d'une firme : l'encart « Pour le swing » entre le bandeau et l'essentiel (pas dans l'aperçu de l'admin).
  env('cpfGuideHTML',function(o){return function(f){
    var h=o.apply(this,arguments);
    if(!swf2Sw()||!f||(typeof currentView!=='undefined'&&currentView==='admin'))return h;
    try{
      var m='<div class="cpx-ess cpx-rv cpx-st">', i=h.indexOf(m);if(i<0)return h;
      return h.slice(0,i)+swf2GuideHTML(f)+h.slice(i);
    }catch(e){console.warn('swing, comparateur :',e);return h}}});
  // Cycles : la carte d'une firme (le parc du swing, sa lecture swing).
  env('cy2CartesHTML',function(o){return function(){
    if(!swf2Sw())return o.apply(this,arguments);
    try{SWF2.parc=swf2Parc()}catch(e){SWF2.parc=null;console.warn('swing, Cycles :',e)}
    try{return o.apply(this,arguments)}finally{SWF2.parc=null}}});
  env('cy2CarteHTML',function(o){return function(g,i,C,PARC){
    if(!swf2Sw())return o.apply(this,arguments);
    var h=o.call(this,g,i,C,SWF2.parc||PARC);
    try{
      if(SWF2.parc)h=h.replace(/( compte(?:s)?) en cours<\/span>/,'$1 en swing</span>');
      var lec=swf2CyHTML(g);
      if(lec){var a=h.indexOf('<div class="cy2-f-of">'), b=h.indexOf('<div class="cy2-f-vide">'), j=a>=0?a:b;
        if(j>=0)h=h.slice(0,j)+lec+h.slice(j)}
    }catch(e){console.warn('swing, Cycles :',e)}
    return h}});
  // Réinvestir : l'historique des comptes du swing, les formules du swing, les raisons et les titres qui le disent.
  env('rvHisto',function(o){return function(d,F){
    if(!swf2Sw()||!d)return o.apply(this,arguments);
    try{
      var f=jdFiltreLignes('swing',d), A={}, acc=d.accounting||{};
      // les comptes réels du swing (un compte démo ne dit rien d'une firme : rvHisto l'écarte aussi)
      Object.keys(d.accounts||{}).forEach(function(k){if(!(typeof estDemo==='function'&&estDemo(d.accounts[k]))&&jdCompteDuMode(k,'swing',d,f.X&&f.X.po||undefined))A[k]=d.accounts[k]});
      var d2=Object.assign({},d,{accounts:A,accounting:Object.assign({},acc,{expenses:(acc.expenses||[]).filter(f),payouts:(acc.payouts||[]).filter(f)})});
      var r=o.call(this,d2,F);
      SWF2.rv={comptes:Object.keys(A).length,sans:f.sans};
      return r;
    }catch(e){console.warn('swing, réinvestir :',e);return o.apply(this,arguments)}}});
  env('rvOptions',function(o){return function(){var O=o.apply(this,arguments);if(!swf2Sw())return O;try{return swf2Options(O)}catch(e){console.warn('swing, réinvestir :',e);return O}}});
  env('rvRaisons',function(o){return function(P,G){var r=o.apply(this,arguments);if(swf2Sw())try{swf2Raisons(P,G)}catch(e){console.warn('swing, réinvestir :',e)}return r}});
  env('rvPlanHTML',function(o){return function(){var h=o.apply(this,arguments);if(!swf2Sw())return h;
    return swf2RvMarque(h,'</h2>','Le plan est lu sur tes comptes du swing (Swing et les deux modes) et les lignes de ta comptabilité qui les nomment ; chez chaque firme, la formule au drawdown le plus favorable au swing. Ta cagnotte reste une seule.')}});
  env('rvPermHTML',function(o){return function(){var h=o.apply(this,arguments);if(!swf2Sw())return h;
    return swf2RvMarque(h,'</h2>','Les verdicts sont lus sur tes comptes du swing (Swing et les deux modes) et les lignes de ta comptabilité qui les nomment.')}});
  // Une bulle d'explication au clavier : le focus montre la bulle, comme le survol.
  // (une seconde fois un instant après : le défilement que fait le focus, dans une feuille, range la bulle)
  document.addEventListener('focusin',function(e){var t=e.target;try{if(t&&t.matches&&t.matches('.swf2-tt[data-tip]:focus-visible')){
    var montrer=function(){if(document.activeElement===t)t.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}))};montrer();setTimeout(montrer,160)}}catch(_){}});
})();

/* ── La plaque « Pour le swing » de la fenêtre de comparaison ── */
function swf2CwHTML(S){
  var Xs=S.map(function(o){return swf2Lecture(o,'eval')}), sc=Xs.map(function(X){return X.score}), nr=S.map(function(o){return swf2NuitRang(o)?1:0});
  var ordre=S.map(function(o,i){return i}).sort(function(a,b){return nr[b]-nr[a]||sc[b]-sc[a]||(S[a].total==null?1e9:S[a].total)-(S[b].total==null?1e9:S[b].total)});
  var b=ordre[0], egal=nr[b]===nr[ordre[1]]&&Math.abs(sc[b]-sc[ordre[1]])<.01, lettre=function(i){return '<b class="cpx-cw-lt">'+'ABCD'[i]+'</b>'};
  var K=['nuit','dd','dll','cons','news'];
  // Ce qui le fait passer devant : les points qui l'aident et ne sont pas les mêmes chez tous.
  var atouts=Xs[b].pts.filter(function(x){return x.e==='aide'&&Xs.some(function(Y){var y=Y.pts.find(function(z){return z.k===x.k});return y&&y.e!=='aide'})}).map(function(x){return x.mot});
  var ver='<p class="swf2-cw-v">'+(egal
    ?'Pour le swing, ces comptes se valent : leurs règles de nuit, de drawdown, de perte max du jour, de constance et des annonces pèsent autant.'
    :'Pour le swing, '+lettre(b)+' <b>'+swf2E(S[b].p.nom+' '+swf2K(S[b].l.t))+'</b> chez '+swf2E(S[b].f.nom)+' passe devant'+(atouts.length?' : '+swf2E(atouts.join(', '))+'.':'.'))+'</p>';
  var lignes=K.map(function(k){
    var V=Xs.map(function(X){return X.pts.find(function(x){return x.k===k})}), lib=V[0]?V[0].lib:k;
    var same=V.every(function(v){return v&&V[0]&&v.txt===V[0].txt&&v.e===V[0].e});
    if(cpf.diff&&same)return '';
    var tete='<div class="cpx-cw-k"><span>'+swf2E(lib)+'</span></div>';
    if(same)return '<div class="cpx-cw-r same swf2-cw-r">'+tete+'<div class="cpx-cw-eg">'+swf2PastilleHTML(V[0],true)+'<i>pareil pour les '+S.length+'</i></div></div>';
    return '<div class="cpx-cw-r swf2-cw-r">'+tete+V.map(function(v){return '<div class="cpx-cw-v">'+(v?swf2PastilleHTML(v,true):'—')+'</div>'}).join('')+'</div>';
  }).join('');
  return '<section class="cpx-cw-g swf2-cw" aria-label="Pour le swing"><header><span class="swf2-tu" aria-hidden="true">'+swf2SF('moon')+'</span><h4>Pour le swing</h4></header>'
    +ver+lignes+'</section>';
}

/* ── L'encart « Pour le swing » du guide d'une firme ── */
function swf2GuideHTML(f){
  var flat=swf2Flat(f), rows=[];
  (f.evals||[]).forEach(function(p){
    var T=p.tailles||[], l=T.find(function(t){return +t.t===50000})||T[0];if(!l)return;
    var o={f:f,p:p,l:l,total:typeof cpfTotal==='function'?cpfTotal(l):null};
    rows.push({o:o,X:swf2Lecture(o,'eval')});
  });
  if(!rows.length&&!flat)return '';
  var best=rows.slice().sort(function(a,b){return swf2Cmp('eval')(a.o,b.o)})[0];
  var atouts=best?best.X.pts.filter(function(x){return x.e==='aide'}).map(function(x){return x.mot}):[];
  var nuit=swf2NuitFirmePt(f,'eval'), memes=rows.every(function(r){return r.X.pts[0].txt===rows[0].X.pts[0].txt});
  return '<section class="swf2-gd cpx-rv" aria-labelledby="swf2-gd-t" data-casse="non">'
    +'<header class="swf2-gd-h"><span class="swf2-tu" aria-hidden="true">'+swf2SF('moon')+'</span><div><h2 id="swf2-gd-t">Pour le swing</h2>'
      +'<p>'+(rows.length?'Ses formules lues pour le swing : '+(memes?'':'la nuit, ')+'le drawdown, la perte max du jour, la constance et les annonces':'Sa règle de nuit, d’après le comparateur')+'</p></div>'
      +swf2PastilleHTML(nuit,true)+'</header>'
    +(best&&rows.length>1?'<p class="swf2-gd-b">La formule la plus adaptée au swing chez '+swf2E(f.nom)+' : <b>'+swf2E(best.o.p.nom)+'</b>'+(atouts.length?' — '+swf2E(atouts.join(', '))+'.':'.')+'</p>':'')
    +(rows.length?'<div class="swf2-gd-l" role="list">'+rows.map(function(r){
      return '<div class="swf2-gd-r'+(r===best&&rows.length>1?' on':'')+'" role="listitem"><span class="swf2-gd-n"><b>'+swf2E(r.o.p.nom)+'</b><small>'+swf2K(r.o.l.t)+(r.o.p.type==='direct'?' · direct':'')+'</small></span>'
        +swf2PastillesHTML(r.X,'swf2-gd-ps',memes?['nuit']:null,true)+'</div>'}).join('')+'</div>':'')
    +'<p class="swf2-gd-p">D’après les règles publiées dans le comparateur, sur le '+(rows.some(function(r){return +r.o.l.t===50000})?'50K de chaque formule':'premier compte de chaque formule')+' : vérifie-les chez '+swf2E(f.nom)+' avant de garder une position la nuit.</p>'
  +'</section>';
}
