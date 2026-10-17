'use strict';
/* Le popup : l'état de la synchro, les comptes vus, ce qui attend. Il ne fait
 * que lire le service worker (message 'etat') : aucun réglage ne s'y change
 * (tout se règle dans Minotor → Mon profil → Synchro Tradovate). */
function fmtTaille(n) { return n ? '$' + Math.round(n / 1000) + 'K' : ''; }

function rendre(e) {
  e = e || {};
  var comptes = e.comptes ? Object.keys(e.comptes).map(function (k) { return e.comptes[k]; }) : [];
  var envoyer = e.envoyer || [];
  var sante = e.sante || {};
  var actif = ['demo', 'live'].some(function (env) { return sante[env] && (Date.now() - sante[env].derniere) < 120000; });

  var pt = document.getElementById('tx-pt'), tt = document.getElementById('tx-etat-t');
  pt.className = 'tx-pt' + (actif ? ' on' : (comptes.length ? ' att' : ''));
  tt.textContent = actif ? 'En écoute · trades en direct'
    : comptes.length ? 'Onglet Tradovate en veille' : 'Aucun onglet Tradovate ouvert';

  var ul = document.getElementById('tx-comptes'); ul.innerHTML = '';
  comptes.forEach(function (c) {
    var li = document.createElement('li');
    var g = document.createElement('div');
    g.innerHTML = '<div class="tx-nom"></div><div class="tx-meta"></div>';
    g.querySelector('.tx-nom').textContent = c.nom || c.id;
    g.querySelector('.tx-meta').textContent = (c.env === 'live' ? 'Live' : 'Démo') + (c.taille ? ' · ' + fmtTaille(c.taille) : '');
    var b = document.createElement('span');
    var lie = envoyer.indexOf(c.cle) >= 0;
    b.className = 'tx-badge' + (lie ? ' lie' : '');
    b.textContent = lie ? 'Relié' : 'À relier';
    li.appendChild(g); li.appendChild(b); ul.appendChild(li);
  });
  document.getElementById('tx-vide').hidden = comptes.length > 0;
}

try {
  chrome.runtime.sendMessage({ k: 'etat' }, function (e) { rendre(e); });
} catch (e) { rendre({}); }
