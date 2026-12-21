
/* ═════ L'École, deuxième couche (outils/ecole/ecole-plus.js, après ecole.js) ═════
   21 décembre 2026, après la deuxième version (« on peut encore largement mieux faire, trop simple, pas d'effet wow, va beaucoup
   plus loin ») :
   - L'amphi (#ecole/amphi) : la salle de cours en direct dans Minotor — l'écran du formateur (son graphique qui bouge dans la démo,
     le direct YouTube ou Vimeo d'une vraie école), sa bulle de caméra qui parle, les spectateurs, le chat du direct, les réactions
     qui montent, le sondage en direct, les mains levées.
   - Le parcours de l'élève (#ecole/parcours) : la carte de sa formation (un chemin, une étape par leçon, le certificat au bout), son
     niveau et ses points, sa série de jours, ses badges, la promo par niveau (jamais d'argent).
   - En ce moment : qui est là et ce qu'il fait, le fil de l'école qui s'écrit en direct.
   - Le bilan de la promo : une story plein écran, les chiffres de la semaine qui montent, à publier dans #annonces.
   - La couleur de l'école (réglages) : le bandeau, les auras et l'amphi la prennent ; l'action reste en or. */
var EC_COULEURS=[['#5E5CE6','Indigo'],['#0A84FF','Bleu'],['#64D2FF','Ciel'],['#66D4CF','Lagon'],['#BF5AF2','Violet'],['#FF6482','Rose'],['#AC8E68','Bronze'],['#8E8E93','Graphite']];
var EC_NIVEAUX=[[0,'Apprenti'],[150,'Initié'],[350,'Discipliné'],[650,'Constant'],[1000,'Confirmé'],[1500,'Mentor']];
var EC_FLOTS=['🔥','🎯','👏','🙏','😅','💯'];
var ECP={t:[],flux:null,am:null,story:null};
function ecCouleur(){var c=EC.D&&EC.D.ecole.couleur;return EC_COULEURS.some(function(x){return x[0]===c})?c:'#5E5CE6'}
function ecSimStop(){ECP.t.forEach(function(x){clearInterval(x);clearTimeout(x)});ECP.t=[]}
function ecSim(fn,ms){ECP.t.push(setInterval(fn,ms))}
function ecPrisAu(a){return a[Math.floor(Math.random()*a.length)]}

/* ── Les points, le niveau, la série, les badges ── */
function ecXP(e){
  if(!e)return 0;var x=0;
  ecCatalogue().forEach(function(c){
    ecLeconsDe(c).forEach(function(l){var t=ecType(l);
      if(t==='quiz'){var q=(e.quiz||{})[l.id];if(q&&q.n){x+=ecQuizOk(e,l.id)?20:5;if(q.s===q.n)x+=10}}
      else if(t==='devoir'){var s=ecDevoirEtat(e,l.id);x+=s==='valide'?40:s==='attente'||s==='refaire'?10:0}
      else if(ecFait(e,l))x+=10});
    if(ecCertifie(e,c))x+=100});
  return x;
}
function ecNiveau(x){var i=0;while(i+1<EC_NIVEAUX.length&&x>=EC_NIVEAUX[i+1][0])i++;
  var a=EC_NIVEAUX[i+1];return {i:i,n:EC_NIVEAUX[i][1],de:EC_NIVEAUX[i][0],a:a?a[0]:null,suiv:a?a[1]:null,p:a?(x-EC_NIVEAUX[i][0])/(a[0]-EC_NIVEAUX[i][0]):1}}
function ecJourCle(ms){var d=new Date(ms);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()}
function ecJoursAppris(e){var S={};ecLecons().forEach(function(l){var q=ecQuand(e,l);if(q)S[ecJourCle(q)]=1});return S}
function ecSerieApp(e){
  var S=ecJoursAppris(e),d=new Date(),n=0;d.setHours(12,0,0,0);
  if(!S[ecJourCle(d.getTime())])d.setDate(d.getDate()-1);
  while(S[ecJourCle(d.getTime())]){n++;d.setDate(d.getDate()-1)}
  return n;
}
function ecBadges(e){
  var L=ecLecons(),C=ecCatalogue(),fait=L.filter(function(l){return ecFait(e,l)}).length;
  var parfait=Object.keys(e.quiz||{}).some(function(k){var q=e.quiz[k];return q.n&&q.s===q.n});
  var dv=L.some(function(l){return ecType(l)==='devoir'&&ecDevoirEtat(e,l.id)==='valide'});
  var cert=C.some(function(c){return ecCertifie(e,c)}),ent=C.filter(function(c){return ecPctCours(e,c)>0}).length;
  var parle=Object.keys(EC.D.msgs||{}).some(function(s){return (EC.D.msgs[s]||[]).some(function(m){return m.uid===e.uid})});
  return [['play_circle','Premier pas','Une première leçon terminée',fait>0],['star_fill','Sans faute','Un quiz réussi à 100 %',parfait],
    ['checkmark_seal','Rendu validé','Un devoir validé par ton formateur',dv],['rosette','Certifié','Un cours entier terminé',cert],
    ['flame','Régulier','5 jours d’affilée à apprendre',ecSerieApp(e)>=5],['compass','Curieux','Trois cours commencés',ent>=3],
    ['chat_bubble','La voix de la promo','Un message dans les salons',parle],['graduationcap','À mi-chemin','La moitié de la formation',L.length&&fait/L.length>=.5]];
}

/* ── En ce moment : qui est là, le fil de l'école ── */
function ecPresents(){
  var E=ecEleves(),now=Date.now();
  if(EC.D.demo){
    var L=ecLecons(),act=['regarde','révise','fait le quiz'];
    return E.filter(function(e){return (e.inact||0)<1}).slice(0,8).map(function(e,i){
      var l=ecProchaineDe(e,ecCatalogue()[i%ecCatalogue().length])||L[i%L.length];
      var q=i%4===3?'dans #'+['setups','général','questions-cours'][i%3]:i%4===2&&ecLiveEtat(ecProchainLive()||{quand:0})==='direct'?'dans l’amphi':(ecType(l)==='quiz'?'fait le quiz':ecPrisAu(act.slice(0,2)))+' « '+l.t+' »';
      return {e:e,q:q}});
  }
  return E.filter(function(e){return now-ecDerniereLecon(e)<36e5}).map(function(e){var l=ecLecons().reduce(function(m,x){return ecQuand(e,x)>ecQuand(e,m||x)?x:m},null);return {e:e,q:l?'a fini « '+l.t+' »':'dans l’école'}});
}
function ecEvenements(){
  var R=[];
  ecEleves().forEach(function(e){
    ecCatalogue().forEach(function(c){
      ecLeconsDe(c).forEach(function(l){var t=ecType(l),q=ecQuand(e,l);if(!q)return;
        if(t==='quiz'){var z=(e.quiz||{})[l.id]||{};R.push({q:q,e:e,ic:'checkmark_circle',t:(ecQuizOk(e,l.id)?'a réussi le quiz':'a tenté le quiz')+' « '+l.t+' » ('+z.s+' / '+z.n+')',k:ecQuizOk(e,l.id)?'pos':''})}
        else if(t==='devoir')R.push({q:q,e:e,ic:'doc_text',t:'a rendu le devoir « '+l.t+' »'});
        else R.push({q:q,e:e,ic:'play_circle',t:'a terminé « '+l.t+' »'})});
      if(ecCertifie(e,c))R.push({q:ecCertQuand(e,c)+1,e:e,ic:'rosette',t:'a obtenu le certificat « '+c.t+' »',k:'pos'})});
  });
  return R.sort(function(a,b){return b.q-a.q}).slice(0,14);
}
function ecFluxLigne(x,neuf){
  return '<li class="ec-fx'+(neuf?' neuf':'')+'">'+ecAv(x.e,'ec-av-s')+'<span><b>'+ecE(x.e.pseudo.split(' ')[0])+'</b> '+ecE(x.t)+'</span><em>'+(Date.now()-x.q<6e4?'à l’instant':ecIlya(x.q))+'</em></li>';
}
function ecMaintenantHTML(){
  var P=ecPresents(),F=ECP.flux||(ECP.flux=ecEvenements()),lv=ecProchainLive(),dir=lv&&ecLiveEtat(lv)==='direct',f=EC.role==='formateur';
  return '<section class="ec-mtn ec-in">'
    +'<div class="ec-mtn-l"><div class="ec-bloc-h"><h2>En ce moment</h2><span id="ec-pres-n">'+P.length+' dans l’école</span></div>'
      +'<div class="ec-pile" aria-hidden="true">'+P.slice(0,7).map(function(x,i){return '<span style="--i:'+i+'">'+ecAv(x.e)+'<i></i></span>'}).join('')+'</div>'
      +'<ul class="ec-pres">'+P.slice(0,5).map(function(x){return '<li>'+ecAv(x.e,'ec-av-s')+'<span><b>'+ecE(x.e.pseudo)+'</b><em>'+ecE(x.q)+'</em></span></li>'}).join('')+'</ul>'
      +(dir?'<button type="button" class="ec-btn or ec-mtn-am" onclick="ecOnglet(\'amphi\')"><i class="ec-pouls-d" aria-hidden="true"></i>'+ecE(lv.t)+' · Entrer dans l’amphi</button>':'')
    +'</div>'
    +'<div class="ec-mtn-c"><div class="ec-bloc-h"><h2>Le fil de l’école</h2><span>Ce qui se passe, au moment où ça se passe</span></div>'
      +'<ul class="ec-flux" id="ec-flux" aria-live="polite">'+F.slice(0,7).map(function(x){return ecFluxLigne(x)}).join('')+'</ul></div>'
    +(f?'<button type="button" class="ec-mtn-s" onclick="ecStory()"><span class="ec-mtn-s-f" aria-hidden="true"><i></i><i></i></span><span class="ec-mtn-s-b" aria-hidden="true">'+[0,1,2,3,4].map(function(){return '<i></i>'}).join('')+'</span>'
      +'<span class="ec-sur">Le bilan de la promo</span><b>Ta semaine en story</b><em>Les leçons, les certificats, l’élève de la semaine. À publier dans #annonces.</em><span class="ec-mtn-s-j">'+ecSF('play_fill')+'</span></button>'
      :ecNiveauMiniHTML())
  +'</section>';
}
function ecNiveauMiniHTML(){
  var m=ecMoiEleve();if(!m)return '';var x=ecXP(m),n=ecNiveau(x),s=ecSerieApp(m);
  return '<button type="button" class="ec-mtn-s ec-mtn-n" onclick="ecOnglet(\'parcours\')"><span class="ec-mtn-s-f" aria-hidden="true"><i></i><i></i></span>'
    +'<span class="ec-sur">Mon parcours</span><span class="ec-niv-mini">'+ecAn(n.p,{t:'neu',ep:7,w:58,c:'<b>'+(n.i+1)+'</b>'})+'<span><b>'+ecE(n.n)+'</b><em>'+x+' points'+(n.a?' · encore '+(n.a-x)+' pour '+n.suiv:'')+'</em></span></span>'
    +'<em>'+ecSF('flame')+(s?s+' jour'+(s>1?'s':'')+' d’affilée':'Une leçon aujourd’hui lance ta série')+'</em><span class="ec-mtn-s-j">'+ecSF('chevron_right')+'</span></button>';
}
// Dans la démo, l'école vit : quelqu'un finit une leçon, une autre réussit un quiz…
function ecFluxSim(){
  if(!EC.D||!EC.D.demo)return;
  ecSim(function(){
    var ul=document.getElementById('ec-flux');if(!ul)return;
    var E=ecEleves().filter(function(e){return (e.inact||0)<3}),e=ecPrisAu(E),L=ecLecons(),l=ecPrisAu(L),t=ecType(l);
    var x={q:Date.now(),e:e,t:t==='quiz'?'a réussi le quiz « '+l.t+' » (3 / 3)':t==='devoir'?'a rendu le devoir « '+l.t+' »':ecPrisAu(['a terminé « '+l.t+' »','a commencé « '+l.t+' »','a posté un setup dans #setups','a réagi dans #général'])};
    ECP.flux.unshift(x);ECP.flux=ECP.flux.slice(0,20);
    ul.insertAdjacentHTML('afterbegin',ecFluxLigne(x,true));
    while(ul.children.length>7)ul.lastElementChild.remove();
  },5200);
}

/* ── L'amphi : la salle de cours en direct ── */
function ecAmphiLive(){var lv=ecLives().find(function(v){return ecLiveEtat(v)==='direct'});return lv||null}
function ecAmphiEtat(lv){
  if(ECP.am&&ECP.am.id===lv.id)return ECP.am;
  var E=ecEleves();
  ECP.am={id:lv.id,b:[],px:21482,tick:0,vu:Math.max(3,Math.round(E.length*.8)),chat:[],sondage:null,mains:[],moiMain:false,flots:0,v0:Date.now()};
  var a=ECP.am,px=a.px;
  for(var i=0;i<46;i++){var o=px,c=o+(Math.random()-.47)*14,h=Math.max(o,c)+Math.random()*6,l=Math.min(o,c)-Math.random()*6;a.b.push({o:o,h:h,l:l,c:c});px=c}a.px=px;
  if(EC.D.demo){
    var p=function(i){return E[i%E.length]};
    a.chat=[[p(5),'Bonjour Karim 👋'],[p(1),'On attend le retest des 21 480 ?'],[EC.D.moi,'Exactement. Pas d’entrée tant qu’on n’a pas clôturé au-dessus.'],
      [p(9),'Mon plan du matin est dans #setups'],[p(3),'Le volume est faible sur cette bougie'],[p(12),'🔥🔥']].map(function(x,i){return {u:x[0],t:x[1],q:Date.now()-(6-i)*41e3,f:x[0]===EC.D.moi}});
    a.sondage={q:'Tu prends ce long au-dessus de l’ouverture ?',o:['Oui, j’entre','J’attends le retest','Non, pas de setup'],v:[4,9,2],moi:null};
    a.mains=[p(2),p(7)];
  }
  return a;
}
// Une vraie école : le chat, les votes et les mains passent par les messages du salon « amphi » (marqués du live).
function ecAmphiMsgs(lv){return (EC.D.msgs.amphi||[]).filter(function(m){return m.live===lv.id})}
function ecAmphiReel(lv,a){
  var M=ecAmphiMsgs(lv),S=null;
  a.chat=M.filter(function(m){return m.texte}).map(function(m){return {u:{uid:m.uid,pseudo:m.pseudo},t:m.texte,q:m.cree,f:m.role==='formateur'}});
  M.forEach(function(m){if(m.sondage)S={q:m.sondage.q,o:m.sondage.o,v:m.sondage.o.map(function(){return 0}),moi:null,id:m.id}});
  if(S)M.forEach(function(m){if(m.vote!=null&&m.sid===S.id&&S.v[m.vote]!=null){S.v[m.vote]++;if(m.uid===ecMoiUid())S.moi=m.vote}});
  a.sondage=S;
  var mains={};M.forEach(function(m){if(m.main)mains[m.uid]={uid:m.uid,pseudo:m.pseudo};if(m.parole)delete mains[m.parole]});
  a.mains=Object.keys(mains).map(function(k){return mains[k]});a.moiMain=!!mains[ecMoiUid()];
  a.vu=Object.keys(M.reduce(function(o,m){o[m.uid]=1;return o},{})).length||1;
}
function ecAmphiHTML(){
  var lv=ecAmphiLive(),f=EC.role==='formateur';
  if(!lv){
    var nx=ecProchainLive();
    return '<section class="ec-attente ec-in" style="--ec-k:'+ecCouleur()+'"><span class="ec-attente-f" aria-hidden="true"><i></i><i></i></span>'
      +'<span class="ec-sur">L’amphi</span><h2>'+(nx?ecE(nx.t):'Aucun direct pour l’instant')+'</h2>'
      +(nx?'<p>'+ecE(ecDate(nx.quand))+' à '+ecHeure(nx.quand)+' · avec '+ecE(nx.hote||'')+'</p><div class="ec-rebours ec-rebours-g" data-ec-rebours="'+nx.quand+'" aria-label="Compte à rebours"></div><p class="ec-calme">Les portes s’ouvrent à l’heure : l’écran du formateur, le chat, les sondages, les mains levées.</p>'
        :'<p>'+(f?'Programme un live : à l’heure dite, l’amphi s’ouvre ici pour toute ton école.':'Quand ton formateur lance un direct, il se passe ici.')+'</p>')
      +(f?'<div class="ec-attente-a"><button type="button" class="ec-btn or" onclick="ecAmphiMaintenant()">'+ecSF('waveform')+'Ouvrir l’amphi maintenant</button><button type="button" class="ec-btn" onclick="ecOnglet(\'lives\')">'+ecSF('calendar')+'Les lives</button></div>':'')
      +'</section>';
  }
  var a=ecAmphiEtat(lv);if(!EC.D.demo)ecAmphiReel(lv,a);
  var hote=(ecStaff().find(function(s){return s.pseudo===lv.hote})||{pseudo:lv.hote||'Formateur'}),inf=lv.lien&&typeof vdoInfo==='function'?vdoInfo(lv.lien):null;
  var ecran=EC.D.demo||!lv.lien?'<canvas class="ec-gr" id="ec-gr" aria-label="Le graphique partagé par le formateur"></canvas><span class="ec-gr-t">MNQ · 1 min <em>graphique Minotor</em></span>'
    :inf?'<div class="ec-am-v">'+vdoHTML(lv.lien)+'</div>'
    :'<div class="ec-am-ext">'+ecSF('dot_radiowaves_left_right')+'<b>Le direct se passe dans la visio de l’école</b><button type="button" class="ec-btn or" onclick="window.open(\''+ecA(lv.lien)+'\',\'_blank\',\'noopener\')">Ouvrir le direct</button><em>Le chat, les sondages et les mains levées restent ici.</em></div>';
  return '<div class="ec-amphi" style="--ec-k:'+ecCouleur()+'">'
    +'<section class="ec-scene">'
      +'<div class="ec-ecran-l">'+ecran
        +'<div class="ec-am-h"><span class="ec-direct-p"><i aria-hidden="true"></i>En direct</span><span class="ec-am-vu">'+ecSF('eye')+'<b id="ec-am-vu">'+a.vu+'</b></span><span class="ec-am-du" id="ec-am-du" data-ec-depuis="'+lv.quand+'"></span></div>'
        +'<div class="ec-cam"><span class="ec-cam-o" aria-hidden="true"><i></i><i></i></span>'+ecAv(hote,'ec-av-cam')+'<span><b>'+ecE(hote.pseudo)+'</b><em>'+(EC.D.demo||!lv.lien?'partage son écran':'en direct')+'</em></span><span class="ec-onde" aria-hidden="true">'+[0,1,2,3,4].map(function(){return '<i></i>'}).join('')+'</span></div>'
        +'<div class="ec-flots" id="ec-flots" aria-hidden="true"></div>'
      +'</div>'
      +'<div class="ec-scene-b"><div class="ec-scene-t"><b>'+ecE(lv.t)+'</b><span>'+ecE(lv.desc||'')+'</span></div>'
        +'<div class="ec-reac-b" role="group" aria-label="Réagir">'+EC_FLOTS.map(function(k){return '<button type="button" onclick="ecFlot(\''+k+'\',true)" aria-label="Réagir '+k+'">'+k+'</button>'}).join('')+'</div>'
        +(f?'<button type="button" class="ec-btn" onclick="ecSondageLancer()">'+ecSF('chart_bar')+'Lancer un sondage</button>'
          :'<button type="button" class="ec-btn'+(a.moiMain?' or':'')+'" id="ec-main-b" aria-pressed="'+a.moiMain+'" onclick="ecMainLever()">'+ecSF('person_crop_circle_badge_plus')+(a.moiMain?'Main levée':'Lever la main')+'</button>')
      +'</div>'
      +'<div id="ec-sond">'+ecSondageHTML(a)+'</div>'
    +'</section>'
    +'<aside class="ec-am-c">'
      +(f?'<div class="ec-mains" id="ec-mains">'+ecMainsHTML(a)+'</div>':'')
      +'<div class="ec-am-ch"><b>Le chat du direct</b><span>'+ecSF('person_3')+'<em id="ec-am-vu2">'+a.vu+'</em></span></div>'
      +'<ul class="ec-achat" id="ec-achat" role="log" aria-live="polite">'+a.chat.map(ecAchatLigne).join('')+'</ul>'
      +'<div class="ec-am-compo"><input id="ec-atxt" type="text" maxlength="300" placeholder="Écrire dans le chat" autocomplete="off" onkeydown="if(event.key===\'Enter\'){event.preventDefault();ecAmphiDire()}"><button type="button" class="ec-envoi" aria-label="Envoyer" onclick="ecAmphiDire()">'+ecSF('paperplane')+'</button></div>'
    +'</aside></div>';
}
function ecAchatLigne(m){return '<li class="ec-al'+(m.f?' f':'')+'">'+ecAv(m.u,'ec-av-s')+'<span><b>'+ecE(String(m.u.pseudo||'').split(' ')[0])+(m.f?'<i class="ec-role">Formateur</i>':'')+'</b> '+ecFormat(m.t)+'</span></li>'}
function ecMainsHTML(a){
  return '<div class="ec-am-ch"><b>Mains levées</b><span><em>'+a.mains.length+'</em></span></div>'
    +(a.mains.length?'<ul class="ec-mains-l">'+a.mains.map(function(u){return '<li>'+ecAv(u,'ec-av-s')+'<b>'+ecE(u.pseudo)+'</b><button type="button" class="ec-btn" onclick="ecParole(\''+ecA(u.uid)+'\')">Donner la parole</button></li>'}).join('')+'</ul>':'<p class="ec-calme">Personne pour l’instant.</p>');
}
function ecSondageHTML(a){
  var S=a.sondage;if(!S)return '';var tot=S.v.reduce(function(s,x){return s+x},0)||0,f=EC.role==='formateur';
  return '<section class="ec-sond"><div class="ec-sond-h"><span class="ec-sur">'+ecSF('chart_bar')+'Sondage en direct</span><b>'+ecE(S.q)+'</b><em>'+tot+' vote'+(tot>1?'s':'')+'</em>'
    +(f?'<button type="button" class="ec-x" aria-label="Fermer le sondage" onclick="ecSondageFin()">'+ecSF('xmark')+'</button>':'')+'</div>'
    +'<div class="ec-sond-o">'+S.o.map(function(o,i){var p=tot?S.v[i]/tot:0;
      return '<button type="button" class="ec-so'+(S.moi===i?' moi':'')+'" '+(f||S.moi!=null?'disabled ':'')+'onclick="ecVoter('+i+')"><i style="width:'+Math.round(p*100)+'%"></i><span>'+ecE(o)+'</span><b>'+Math.round(p*100)+' %</b></button>'}).join('')+'</div></section>';
}
function ecAmphiMaj(){
  var lv=ecAmphiLive();if(!lv||ecVue()!=='amphi')return;var a=ecAmphiEtat(lv);ecAmphiReel(lv,a);
  var ul=document.getElementById('ec-achat');if(ul){var bas=ul.scrollHeight-ul.scrollTop-ul.clientHeight<60;ul.innerHTML=a.chat.map(ecAchatLigne).join('');if(bas)ul.scrollTop=ul.scrollHeight}
  var s=document.getElementById('ec-sond');if(s)s.innerHTML=ecSondageHTML(a);
  var m=document.getElementById('ec-mains');if(m)m.innerHTML=ecMainsHTML(a);
  ['ec-am-vu','ec-am-vu2'].forEach(function(i){var x=document.getElementById(i);if(x)x.textContent=a.vu});
}
function ecAmphiEcrire(o){
  var lv=ecAmphiLive();if(!lv||EC.D.demo)return;var moi=ecMoi(),id=ecId('a');
  var m=Object.assign({uid:moi.uid,pseudo:moi.pseudo,role:EC.role==='formateur'?'formateur':'eleve',texte:'',cree:Date.now(),reac:{},epingle:false,live:lv.id},o);
  (EC.D.msgs.amphi=EC.D.msgs.amphi||[]).push(Object.assign({id:id},m));
  ecEcrire(function(){var R=ecRef();return R.F.setDoc(R.msg('amphi',id),m)},null,true);
}
function ecAmphiDire(){
  var i=document.getElementById('ec-atxt'),v=i?i.value.trim():'';if(!v)return;i.value='';
  var lv=ecAmphiLive();if(!lv)return;var a=ecAmphiEtat(lv),moi=ecMoi();
  if(EC.D.demo){a.chat.push({u:moi,t:v.slice(0,300),q:Date.now(),f:EC.role==='formateur'});ecAchatAjout(a.chat[a.chat.length-1])}
  else{ecAmphiEcrire({texte:v.slice(0,300)});ecAmphiMaj()}
}
function ecAchatAjout(m){var ul=document.getElementById('ec-achat');if(!ul)return;ul.insertAdjacentHTML('beforeend',ecAchatLigne(m));while(ul.children.length>80)ul.firstElementChild.remove();ul.scrollTop=ul.scrollHeight}
function ecFlot(k,moi){
  var lv=ecAmphiLive();if(lv&&moi&&!EC.D.demo){var a=ecAmphiEtat(lv),t=Date.now();if(t-(a.flots||0)>2000){a.flots=t;ecAmphiEcrire({flot:k})}}
  if(ecCalme())return;var z=document.getElementById('ec-flots');if(!z)return;
  var s=document.createElement('span');s.textContent=k;s.style.left=(70+Math.random()*24)+'%';s.style.setProperty('--d',(Math.random()*40-20)+'px');if(moi)s.className='moi';
  z.appendChild(s);setTimeout(function(){s.remove()},3200);
}
function ecVoter(i){
  var lv=ecAmphiLive();if(!lv)return;var a=ecAmphiEtat(lv),S=a.sondage;if(!S||S.moi!=null)return;
  if(EC.D.demo){S.moi=i;S.v[i]++;document.getElementById('ec-sond').innerHTML=ecSondageHTML(a)}
  else{ecAmphiEcrire({vote:i,sid:S.id});ecAmphiMaj()}
}
function ecSondageLancer(){
  jdDemander({titre:'Un sondage pour l’amphi',texte:'Les élèves répondent en un geste : Oui, J’attends, Non.',etiquette:'La question',ph:'Tu prends ce trade ?',requis:true,max:120,ok:'Lancer'}).then(function(q){if(!q)return;
    var lv=ecAmphiLive();if(!lv)return;var a=ecAmphiEtat(lv),o=['Oui','J’attends','Non'];
    if(EC.D.demo){a.sondage={q:String(q).slice(0,120),o:o,v:[0,0,0],moi:null};document.getElementById('ec-sond').innerHTML=ecSondageHTML(a)}
    else{ecAmphiEcrire({sondage:{q:String(q).slice(0,120),o:o}});ecAmphiMaj()}});
}
function ecSondageFin(){var lv=ecAmphiLive();if(!lv)return;var a=ecAmphiEtat(lv);a.sondage=null;if(!EC.D.demo)ecAmphiEcrire({sondage:null});var s=document.getElementById('ec-sond');if(s)s.innerHTML=''}
function ecMainLever(){
  var lv=ecAmphiLive();if(!lv)return;var a=ecAmphiEtat(lv);a.moiMain=!a.moiMain;
  if(!EC.D.demo)ecAmphiEcrire(a.moiMain?{main:true}:{parole:ecMoiUid()});
  var b=document.getElementById('ec-main-b');if(b){b.classList.toggle('or',a.moiMain);b.setAttribute('aria-pressed',a.moiMain);b.innerHTML=ecSF('person_crop_circle_badge_plus')+(a.moiMain?'Main levée':'Lever la main')}
  ecToast(a.moiMain?'Ta main est levée : ton formateur la voit.':'Main baissée.');
}
function ecParole(uid){
  var lv=ecAmphiLive();if(!lv)return;var a=ecAmphiEtat(lv),u=a.mains.find(function(x){return x.uid===uid});if(!u)return;
  a.mains=a.mains.filter(function(x){return x.uid!==uid});
  var m={u:ecMoi(),t:'🎙 '+u.pseudo+' a la parole.',q:Date.now(),f:true};
  if(EC.D.demo){a.chat.push(m);ecAchatAjout(m);document.getElementById('ec-mains').innerHTML=ecMainsHTML(a)}
  else{ecAmphiEcrire({parole:uid,texte:m.t});ecAmphiMaj()}
}
function ecAmphiMaintenant(){
  var v={id:ecId('v'),t:'Séance en direct',quand:Date.now(),duree:60,lien:'',hote:ecMoi().pseudo,desc:'Ouvert à l’instant.'};
  ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.ecole(),{lives:EC.D.ecole.lives})},function(){(EC.D.ecole.lives=EC.D.ecole.lives||[]).push(v)});
}
// Le graphique du formateur (démo) : des bougies d'une minute qui se forment sous les yeux de la classe.
function ecGraphe(){
  var cv=document.getElementById('ec-gr');if(!cv||!ECP.am)return;var a=ECP.am,r=cv.getBoundingClientRect(),dp=window.devicePixelRatio||1;
  if(!r.width||!r.height)return;if(cv.width!==Math.round(r.width*dp)||cv.height!==Math.round(r.height*dp)){cv.width=Math.round(r.width*dp);cv.height=Math.round(r.height*dp)}
  var x=cv.getContext('2d'),W=r.width,H=r.height,B=a.b.slice(-Math.max(20,Math.floor(W/14)));x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,W,H);
  var hi=Math.max.apply(null,B.map(function(b){return b.h}))+6,lo=Math.min.apply(null,B.map(function(b){return b.l}))-6,dr=64,pl=W-dr;
  var y=function(v){return 74+(hi-v)/(hi-lo)*(H-100)};
  x.strokeStyle='rgba(255,255,255,.05)';x.lineWidth=1;for(var g=0;g<6;g++){var gy=74+g*(H-100)/5;x.beginPath();x.moveTo(0,gy);x.lineTo(pl,gy);x.stroke()}
  x.font='600 11px -apple-system,BlinkMacSystemFont,sans-serif';
  [[a.b[0].o,'Ouverture'],[Math.max.apply(null,a.b.slice(0,20).map(function(b){return b.h})),'Plus haut du matin']].forEach(function(n){var ly=y(n[0]);if(ly<70||ly>H-20)return;
    x.setLineDash([4,4]);x.strokeStyle='rgba(235,235,245,.32)';x.beginPath();x.moveTo(0,ly);x.lineTo(pl,ly);x.stroke();x.setLineDash([]);x.fillStyle='rgba(235,235,245,.5)';x.fillText(n[1],8,ly-5)});
  var w=pl/B.length;
  B.forEach(function(b,i){var cx=i*w+w/2,up=b.c>=b.o;x.strokeStyle=x.fillStyle=up?'#30D158':'#FF453A';
    x.beginPath();x.moveTo(cx,y(b.h));x.lineTo(cx,y(b.l));x.stroke();var t=Math.min(y(b.o),y(b.c)),hh=Math.max(1.5,Math.abs(y(b.o)-y(b.c)));x.fillRect(cx-w*.32,t,w*.64,hh)});
  var d=B[B.length-1],ly=y(d.c);x.fillStyle='#FFFFFF';x.fillRect(pl+4,ly-10,dr-8,20);x.fillStyle='#000';x.font='700 11px -apple-system,BlinkMacSystemFont,sans-serif';x.fillText(d.c.toFixed(2),pl+8,ly+4);
  x.strokeStyle='rgba(255,255,255,.35)';x.setLineDash([2,3]);x.beginPath();x.moveTo(0,ly);x.lineTo(pl,ly);x.stroke();x.setLineDash([]);
}
function ecAmphiSim(){
  var lv=ecAmphiLive();if(!lv)return;var a=ecAmphiEtat(lv);
  ecGraphe();requestAnimationFrame(ecGraphe);
  var du=function(){var el=document.getElementById('ec-am-du');if(!el)return;var s=Math.max(0,Math.floor((Date.now()-lv.quand)/1e3));el.textContent=String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};du();ecSim(du,1000);
  var ul=document.getElementById('ec-achat');if(ul)ul.scrollTop=ul.scrollHeight;
  if(!EC.D.demo)return;
  if(!ecCalme())ecSim(function(){var b=a.b[a.b.length-1];a.tick++;var v=(Math.random()-.46)*5;b.c+=v;b.h=Math.max(b.h,b.c);b.l=Math.min(b.l,b.c);
    if(a.tick%9===0)a.b.push({o:b.c,h:b.c,l:b.c,c:b.c});if(a.b.length>160)a.b.shift();ecGraphe()},650);
  var E=ecEleves(),lignes=['On vient de casser le plus haut du matin','J’attends la clôture','Le stop sous la mèche ?','Merci pour l’explication 🙏','Je suis dedans, stop au breakeven','Trop tôt pour moi, je regarde','Quelle taille de position ici ?','Belle bougie 🔥','La règle des deux trades, je la garde','C’est le setup du module 3 ça'];
  var rep=['Stop sous la mèche, oui, et jamais plus de 1 % du compte.','Bonne question : on regarde ça en fin de séance.','Patience, on attend la confirmation.'];
  ecSim(function(){var f=Math.random()<.18,m={u:f?EC.D.moi:ecPrisAu(E),t:f?ecPrisAu(rep):ecPrisAu(lignes),q:Date.now(),f:f};a.chat.push(m);if(a.chat.length>120)a.chat.shift();ecAchatAjout(m)},3400);
  ecSim(function(){if(Math.random()<.7)ecFlot(ecPrisAu(EC_FLOTS))},1300);
  ecSim(function(){a.vu=Math.max(3,a.vu+Math.round(Math.random()*2-.8));['ec-am-vu','ec-am-vu2'].forEach(function(i){var x=document.getElementById(i);if(x)x.textContent=a.vu});
    var S=a.sondage;if(S&&Math.random()<.6){var i=Math.random()<.55?1:Math.random()<.6?0:2;S.v[i]++;var s=document.getElementById('ec-sond');if(s)s.innerHTML=ecSondageHTML(a)}},2600);
}

/* ── Le parcours de l'élève : la carte de sa formation ── */
function ecParcoursHTML(){
  var m=ecMoiEleve();if(!m)return ecVideHTML();
  var x=ecXP(m),n=ecNiveau(x),s=ecSerieApp(m),B=ecBadges(m),S=ecJoursAppris(m),nx=ecProchaine();
  var jours='';for(var i=6;i>=0;i--){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-i);jours+='<span class="'+(S[ecJourCle(d.getTime())]?'on':'')+(i===0?' auj':'')+'"><i></i><em>'+'DLMMJVS'[d.getDay()]+'</em></span>'}
  var E=ecEleves().map(function(e){return {e:e,x:ecXP(e)}}).sort(function(a,b){return b.x-a.x}),rg=E.findIndex(function(r){return r.e===m});
  var top=E.slice(0,8);if(rg>=8)top.push(E[rg]);
  return '<div class="ec-prc" style="--ec-k:'+ecCouleur()+'">'
    +'<section class="ec-niv ec-in"><span class="ec-niv-f" aria-hidden="true"><i></i><i></i></span>'
      +'<div class="ec-niv-a">'+ecAn(n.p,{t:'neu',ep:10,w:116,c:'<b data-ec-n="'+(n.i+1)+'">'+(n.i+1)+'</b><em>niveau</em>'})+'</div>'
      +'<div class="ec-niv-t"><span class="ec-sur">Ton niveau</span><h2>'+ecE(n.n)+'</h2><p>'+ecN(x)+' points'+(n.a?' · encore <b>'+(n.a-x)+'</b> pour passer <b>'+ecE(n.suiv)+'</b>':' · le plus haut niveau de l’école')+'</p>'
        +'<div class="ec-niv-b">'+ecProg(n.p,{t:'neu',h:6})+'</div>'
        +'<p class="ec-niv-r">Une leçon 10 points · un quiz réussi 20 (30 sans faute) · un devoir validé 40 · un certificat 100</p></div>'
      +'<div class="ec-serie"><span class="ec-sur">'+ecSF('flame')+'Ta série</span><b>'+ecN(s)+'<small> jour'+(s>1?'s':'')+'</small></b><div class="ec-sem">'+jours+'</div>'
        +'<em>'+(S[ecJourCle(Date.now())]?'Fait aujourd’hui. Reviens demain pour la prolonger.':'Une leçon aujourd’hui '+(s?'prolonge':'lance')+' ta série.')+'</em></div>'
    +'</section>'
    +'<section class="ec-bloc ec-in" style="--i:1"><div class="ec-bloc-h"><h2>Tes badges</h2><span>'+B.filter(function(b){return b[3]}).length+' sur '+B.length+'</span></div>'
      +'<div class="ec-bdg-g">'+B.map(function(b,i){return '<div class="ec-bdg'+(b[3]?' on':'')+'" style="--i:'+i+'"><span>'+ecSF(b[0])+'</span><b>'+b[1]+'</b><em>'+b[2]+'</em></div>'}).join('')+'</div></section>'
    +'<div class="ec-prc-g">'
      +'<section class="ec-carte-p">'+ecCatalogue().map(function(c,ci){return ecCheminHTML(m,c,ci,nx)}).join('')+'</section>'
      +'<aside class="ec-bloc ec-prc-cl"><div class="ec-bloc-h"><h2>La promo</h2><span>Par points, jamais par argent</span></div><ol class="ec-cl">'
        +top.map(function(r){var i=E.indexOf(r),nv=ecNiveau(r.x);return '<li class="'+(r.e===m?'moi':'')+'"><em>'+(i+1)+'</em>'+ecAv(r.e,'ec-av-s')+'<span><b>'+ecE(r.e===m?'Toi':r.e.pseudo)+'</b><i>'+ecE(nv.n)+'</i></span><b class="ec-cl-x">'+r.x+'</b></li>'}).join('')+'</ol></aside>'
    +'</div></div>';
}
// Un cours = un chemin : les étapes serpentent, la leçon en cours brille, le certificat attend au bout.
function ecCheminHTML(m,c,ci,nx){
  var L=ecLeconsDe(c),pas=92,X=[50,74,82,66,42,24,18,34],cert=ecCertifie(m,c),p=ecPctCours(m,c);
  var pts=L.map(function(l,i){return {l:l,x:X[(i+ci*3)%X.length],y:60+i*pas}});pts.push({fin:true,x:50,y:60+L.length*pas+10});
  var H=pts[pts.length-1].y+70,d='M'+pts[0].x*6+' '+pts[0].y,nf=0;
  for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i],my=(a.y+b.y)/2;d+=' C'+a.x*6+' '+my+' '+b.x*6+' '+my+' '+b.x*6+' '+b.y}
  L.forEach(function(l){if(ecFait(m,l))nf++});
  var cur=pts.findIndex(function(q){return q.l&&!ecFait(m,q.l)});
  var noeuds=pts.map(function(q,i){
    if(q.fin)return '<button type="button" class="ec-nd ec-nd-cert'+(cert?' on':'')+'" style="left:'+q.x+'%;top:'+q.y+'px" onclick="ecOnglet(\'certificats\')" aria-label="Le certificat du cours'+(cert?', obtenu':'')+'">'+ecSF('rosette')+'<span class="ec-nd-l"><b>'+(cert?'Certificat obtenu':'Le certificat')+'</b></span></button>';
    var l=q.l,t=ecType(l),ok=ecFait(m,l),en=i===cur,ic=t==='quiz'?'checkmark_seal':t==='devoir'?'square_pencil':t==='lecture'?'book':'play_fill',st=t==='devoir'?ecDevoirEtat(m,l.id):'';
    return '<button type="button" class="ec-nd'+(ok?' ok':'')+(en?' cur':'')+(st==='attente'?' att':'')+'" style="left:'+q.x+'%;top:'+q.y+'px;--i:'+i+'" onclick="ecLecon(\''+l.id+'\')" aria-label="'+ecE(l.t)+(ok?', terminée':en?', ta prochaine leçon':'')+'">'
      +(ok?ecSF(st==='attente'?'hourglass':'checkmark'):ecSF(ic))
      +(en?'<span class="ec-nd-bulle">'+(p>0?'Reprendre ici':'Commencer')+'</span>':'')
      +'<span class="ec-nd-l '+(q.x>55?'g':'d')+'"><b>'+ecE(l.t)+'</b><em>'+ecE(EC_TYPES[t][0]+(l.d?' · '+l.d:''))+'</em></span></button>'}).join('');
  var lg=cur<0?1:cur/(pts.length-1);
  return '<div class="ec-chemin ec-in" style="--i:'+(ci+2)+';--ec-c:'+ecE(c.teinte||'#64D2FF')+'"><div class="ec-chemin-h">'+ecCouvHTML(c,'ec-couv-s')+'<span><span class="ec-sur">Cours '+(ci+1)+'</span><b>'+ecE(c.t)+'</b><em>'+nf+' sur '+L.length+' étapes'+(cert?' · certifié':'')+'</em></span>'+ecAn(p,{t:p>=1?'pos':'neu',ep:5,w:40})+'</div>'
    +'<div class="ec-chemin-c" style="height:'+H+'px"><svg viewBox="0 0 600 '+H+'" preserveAspectRatio="none" aria-hidden="true"><path class="ec-ch-f" d="'+d+'"/><path class="ec-ch-o" d="'+d+'" pathLength="1" style="--lg:'+lg.toFixed(3)+'"/></svg>'+noeuds+'</div></div>';
}

/* ── Le bilan de la promo, en story ── */
function ecStoryDiapos(){
  var E=ecEleves(),sem=Date.now()-7*864e5,L=ecLecons(),nl=0,nq=0,nc=0,top=null,best=-1,coince={};
  E.forEach(function(e){var k=0;L.forEach(function(l){var q=ecQuand(e,l);if(q>sem){nl++;k++;if(ecType(l)==='quiz'&&ecQuizOk(e,l.id))nq++}});
    ecCatalogue().forEach(function(c){if(ecCertifie(e,c)&&ecCertQuand(e,c)>sem)nc++});if(k>best){best=k;top=e}
    L.some(function(l){if(!ecFait(e,l)){coince[l.id]=(coince[l.id]||0)+1;return true}return false})});
  var K=ecKpis(),cl=Object.keys(coince).sort(function(a,b){return coince[b]-coince[a]})[0],lc=cl&&ecTrouveLecon(cl);
  var D=[{sur:EC.D.ecole.nom,big:'Ta semaine',t:'Sept jours de ta promo, en quelques images.',k:'titre'},
    {sur:'Ils ont appris',big:nl,t:'leçons terminées cette semaine',s:nq+' quiz réussis'},
    {sur:'Ils ont tradé',big:K.act,t:'élèves en séance ces 7 jours',s:K.fi+' compte'+(K.fi>1?'s':'')+' financé'+(K.fi>1?'s':'')+' · '+K.po+' payout'+(K.po>1?'s':'')+' certifié'+(K.po>1?'s':'')+' depuis l’entrée'},
    {sur:'Ils ont fini',big:nc,t:'certificat'+(nc>1?'s':'')+' obtenu'+(nc>1?'s':'')+' cette semaine',s:'Un cours entier, quiz réussis et devoirs validés',k:'cert'}];
  if(top&&best>0)D.push({sur:'L’élève de la semaine',e:top,t:best+' leçon'+(best>1?'s':'')+' cette semaine',s:ecNiveau(ecXP(top)).n});
  if(lc)D.push({sur:'Ce qui coince',big:'« '+lc.t+' »',t:coince[cl]+' élève'+(coince[cl]>1?'s':'')+' s’y arrête'+(coince[cl]>1?'nt':''),s:'Un live dessus la semaine prochaine ?',k:'txt'});
  D.push({sur:'À publier',big:'Bravo à tous',t:'Partage ce bilan dans #annonces : la promo le voit en ouvrant l’école.',k:'fin'});
  return D;
}
function ecStory(){ECP.story={i:0,D:ecStoryDiapos()};ecStoryRendre();document.addEventListener('keydown',ecStoryTouche)}
function ecStoryTouche(ev){if(!ECP.story)return;if(ev.key==='Escape')ecStoryFermer();else if(ev.key==='ArrowRight')ecStoryVa(1);else if(ev.key==='ArrowLeft')ecStoryVa(-1)}
function ecStoryFermer(){clearTimeout(ECP.storyT);ECP.story=null;document.removeEventListener('keydown',ecStoryTouche);var o=document.getElementById('ec-story');if(o)o.remove()}
function ecStoryVa(d){var s=ECP.story;if(!s)return;var i=s.i+d;if(i<0)i=0;if(i>=s.D.length){ecStoryFermer();return}s.i=i;ecStoryRendre()}
function ecStoryRendre(){
  var s=ECP.story;if(!s)return;clearTimeout(ECP.storyT);var o=document.getElementById('ec-story');
  if(!o){o=document.createElement('div');o.id='ec-story';o.className='ec-story';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Le bilan de la promo');document.body.appendChild(o)}
  var d=s.D[s.i],fin=s.i===s.D.length-1;
  o.style.setProperty('--ec-k',ecCouleur());
  o.innerHTML='<div class="ec-st-c"><span class="ec-st-f" aria-hidden="true"><i></i><i></i><i></i></span>'
    +'<div class="ec-st-b">'+s.D.map(function(_,i){return '<i class="'+(i<s.i?'vu':i===s.i?'en':'')+'"><b></b></i>'}).join('')+'</div>'
    +'<div class="ec-st-h"><span class="ec-blason ec-blason-s">'+ecE(ecIni(EC.D.ecole.nom))+'</span><b>'+ecE(EC.D.ecole.nom)+'</b><em>Le bilan de la promo</em><button type="button" class="ec-x" aria-label="Fermer" onclick="ecStoryFermer()">'+ecSF('xmark')+'</button></div>'
    +'<div class="ec-st-d ec-st-'+(d.k||'n')+'" id="ec-st-d"><span class="ec-sur">'+ecE(d.sur)+'</span>'
      +(d.e?ecAv(d.e,'ec-av-xl')+'<b class="ec-st-n">'+ecE(d.e.pseudo)+'</b>':typeof d.big==='number'?'<b class="ec-st-g" data-ec-n="'+d.big+'">'+d.big+'</b>':'<b class="ec-st-g ec-st-gt">'+ecE(d.big)+'</b>')
      +'<p>'+ecE(d.t)+'</p>'+(d.s?'<em>'+ecE(d.s)+'</em>':'')
      +(fin&&EC.role==='formateur'?'<button type="button" class="ec-btn or" onclick="ecStoryPublier()">'+ecSF('paperplane')+'Publier dans #annonces</button>':'')+'</div>'
    +'<button type="button" class="ec-st-z g" aria-label="Précédente" onclick="ecStoryVa(-1)"></button><button type="button" class="ec-st-z d" aria-label="Suivante" onclick="ecStoryVa(1)"></button>'
  +'</div>';
  ecAnimer(o);
  if(!fin&&!ecCalme())ECP.storyT=setTimeout(function(){ecStoryVa(1)},4800);
}
function ecStoryPublier(){
  var D=ECP.story.D,moi=ecMoi(),t='**Le bilan de la semaine** : '+D.filter(function(d){return typeof d.big==='number'}).map(function(d){return d.big+' '+d.t}).join(' · ')
    +(D.some(function(d){return d.e})?' · élève de la semaine : @'+D.find(function(d){return d.e}).e.pseudo:'')+'. Bravo à tous.';
  var m={id:ecId('x'),uid:moi.uid,pseudo:moi.pseudo,role:'formateur',texte:t.slice(0,2000),cree:Date.now(),reac:{},epingle:false};
  ecStoryFermer();
  ecEcrire(function(){var R=ecRef(),o=Object.assign({},m);delete o.id;return R.F.setDoc(R.msg('annonces',m.id),o)},function(){(EC.D.msgs.annonces=EC.D.msgs.annonces||[]).push(m)});
  ecToast('Publié dans #annonces.');
}

/* ── À la une : le cours mis en avant, en grand ── */
function ecUneHTML(){
  var C=ecCatalogue();if(!C.length)return '';var f=EC.role==='formateur',m=ecMoiEleve(),E=ecEleves();
  var c=f?C.slice().sort(function(a,b){return E.filter(function(e){return ecPctCours(e,b)>0}).length-E.filter(function(e){return ecPctCours(e,a)>0}).length})[0]
    :(C.find(function(x){var p=ecPctCours(m,x);return p>0&&p<1})||C.find(function(x){return ecPctCours(m,x)<1})||C[0]);
  var L=ecLeconsDe(c),nx=m?ecProchaineDe(m,c):L[0],p=m?ecPctCours(m,c):E.filter(function(e){return ecCertifie(e,c)}).length/Math.max(1,E.length),ins=E.filter(function(e){return ecPctCours(e,c)>0}).length;
  return '<section class="ec-une ec-in" style="--ec-c:'+ecE(c.teinte||'#64D2FF')+'"><span class="ec-une-f" aria-hidden="true"><i></i><i></i><b>'+ecE(ecIni(c.t))+'</b></span>'
    +'<div class="ec-une-t"><span class="ec-sur">'+(f?'Le plus suivi de ton école':p>0?'Tu en es là':'À la une')+'</span><h2>'+ecE(c.t)+'</h2><p>'+ecE(c.sous||'')+'</p>'
      +'<span class="ec-une-m">'+L.length+' leçons · '+ecDureeTxt(ecDuree0(c))+' · '+ins+' élève'+(ins>1?'s':'')+' inscrit'+(ins>1?'s':'')+'</span>'
      +'<div class="ec-une-a"><button type="button" class="ec-btn or" onclick="'+(nx?'ecLecon(\''+nx.id+'\')':'ecCours(\''+c.id+'\')')+'">'+ecSF('play_fill')+(f?'Voir le cours':p>0?'Reprendre':'Commencer')+'</button><button type="button" class="ec-btn" onclick="ecCours(\''+c.id+'\')">Le programme</button></div></div>'
    +'<div class="ec-une-r">'+ecAn(p,{t:f?'neu':'pos',ep:9,w:104,c:'<b>'+Math.round(p*100)+'%</b><em>'+(f?'certifiés':'fait')+'</em>'})+'</div></section>';
}

/* ── Les branchements dans les rendus d'ecole.js ── */
ecApercuHTML=(function(o){return function(){return ecEleves().length?ecMaintenantHTML()+o():o()}})(ecApercuHTML);
ecMonEcoleHTML=(function(o){return function(){return o().replace('<div class="ec-moi">','<div class="ec-moi">'+ecMaintenantHTML())}})(ecMonEcoleHTML);
ecCatalogueHTML=(function(o){return function(){var h=o();if(EC.role!=='formateur')h=h.replace(/^<button type="button" class="ec-next[\s\S]*?<\/button>(?=<div class="ec-cat-g">)/,'');return ecUneHTML()+h}})(ecCatalogueHTML);
function ecPlusApres(v){
  ecSimStop();
  if(v==='amphi'){ecAmphiSim();if(!ECP.rs){ECP.rs=1;window.addEventListener('resize',function(){if(ecVue()==='amphi')ecGraphe()})}}
  if(v==='apercu')ecFluxSim();
}
