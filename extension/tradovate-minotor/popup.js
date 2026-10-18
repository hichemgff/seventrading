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
  // L'onglet Tradovate republie tout chaque minute tant que sa connexion vit : au-delà de 2 min 30, il dort ou il est fermé.
  var actif = ['demo', 'live'].some(function (env) { return sante[env] && (Date.now() - sante[env].derniere) < 150000; });

  var pt = document.getElementById('tx-pt'), tt = document.getElementById('tx-etat-t');
  pt.className = 'tx-pt' + (actif ? ' on' : (comptes.length ? ' att' : ''));
  tt.textContent = actif ? 'En écoute · trades en direct'
    : comptes.length ? 'Onglet Tradovate en veille ou fermé' : 'Aucun onglet Tradovate ouvert';

  var ul = document.getElementById('tx-comptes'); ul.innerHTML = '';
  comptes.forEach(function (c) {
    var li = document.createElement('li');
    var g = document.createElement('div');
    g.innerHTML = '<div class="tx-nom"></div><div class="tx-meta"></div>';
    g.querySelector('.tx-nom').textContent = c.nom || c.id;
    g.querySelector('.tx-meta').textContent = (c.env === 'live' ? 'Live' : 'Démo') + (c.taille ? ' · ' + fmtTaille(c.taille) : '');
    var b = document.createElement('span');
    var lie = envoyer.indexOf(c.cle) >= 0;
    // L'historique demandé à la liaison : ce que Tradovate a répondu.
    var es = lie && e.essais ? e.essais[c.env + '|' + c.nom] : null;
    if (lie) {
      var h = document.createElement('div');
      h.className = 'tx-histo' + (es ? (es.ok ? ' ok' : ' ko') : '');
      h.textContent = !es ? 'Historique : demande en cours…'
        : es.ok ? 'Historique reçu : ' + es.n + ' trade' + (es.n > 1 ? 's' : '')
        : 'Tradovate a refusé l’historique' + (es.statut ? ' (' + es.statut + ')' : '') + (es.msg ? ' · ' + es.msg : '') + '. Télécharge le CSV du relevé Performance.';
      g.appendChild(h);
    }
    b.className = 'tx-badge' + (lie ? ' lie' : '');
    b.textContent = lie ? 'Relié' : 'À relier';
    li.appendChild(g); li.appendChild(b); ul.appendChild(li);
  });
  document.getElementById('tx-vide').hidden = comptes.length > 0;

  // Des trades lus qui attendent l'onglet Minotor.
  var att = document.getElementById('tx-att'), n = Number(e.enAttente) || 0;
  att.hidden = !n;
  att.textContent = n ? (n + (n > 1 ? ' trades attendent' : ' trade attend') + ' ton onglet Minotor : ouvre-le pour qu’ils y entrent.') : '';

  // « Ouvrir Minotor » mène là où tu as relié tes comptes (la production, ou un aperçu).
  if (e.origine) document.getElementById('tx-ouvrir').href = e.origine + '/';
}

try {
  chrome.runtime.sendMessage({ k: 'etat' }, function (e) { void chrome.runtime.lastError; rendre(e); });
} catch (e) { rendre({}); }
