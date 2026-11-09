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
    b.className = 'tx-badge' + (lie ? ' lie' : '');
    b.textContent = lie ? 'Relié' : 'À relier';
    li.appendChild(g); li.appendChild(b); ul.appendChild(li);
  });
  document.getElementById('tx-vide').hidden = comptes.length > 0;

  // 0.10 : ce que l'onglet Tradovate a lu aujourd'hui (exécutions → trades), et ce qui retient un trade.
  var fx = document.getElementById('tx-flux'), lignes = [];
  ['demo', 'live'].forEach(function (env) {
    var x = sante[env], g = x && x.diag;
    if (!g || Date.now() - (x.derniere || 0) > 150000) return;
    var t = (env === 'live' ? 'Live' : 'Démo') + ' · aujourd’hui : ' + (g.exec || 0) + ' exécution' + (g.exec > 1 ? 's' : '') + ' → ' + (g.trades || 0) + ' trade' + (g.trades > 1 ? 's' : '');
    if (g.contrat) t += ' · ' + g.contrat + ' sans contrat (recharge l’onglet Tradovate)';
    if (g.compte) t += ' · ' + g.compte + ' sans compte';
    lignes.push(t);
  });
  if (fx) { fx.hidden = !lignes.length; fx.textContent = lignes.join(' — '); }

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
