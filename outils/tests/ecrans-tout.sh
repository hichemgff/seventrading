#!/bin/sh
# Les tailles d'écran d'ordinateur (la zone utile du navigateur, sa barre d'outils déduite), trois à la fois : ecrans.mjs à chacune.
#   sh ecrans-tout.sh        puis le bilan : shots/ecrans/<largeur>x<hauteur>/bilan.json
cd "$(dirname "$0")"
TAILLES="1280x609 1366x657 1440x789 1470x845 1512x871 1536x753 1536x849 1728x1006 1920x969 2560x1329 3440x1329 3840x2049"
# 1280×609 : 13" PC (1280×720 à 150 %) · 1366×657 : 13-14" PC (1366×768) · 1440×789 : 13" MacBook Air (1440×900) ·
# 1470×845 : 13" MacBook Air M2/M3 · 1512×871 : 14" MacBook Pro · 1536×753 : 14-15" PC (1920×1080 à 125 %) ·
# 1536×849 : 16" PC (1920×1200 à 125 %) · 1728×1006 : 16" MacBook Pro · 1920×969 : écran 24" Full HD ·
# 2560×1329 : écran 27" QHD · 3440×1329 : écran 34" ultra-large · 3840×2049 : écran 4K à 100 %
i=0
for t in $TAILLES; do
  w=${t%x*}; h=${t#*x}
  JD_PORT=$((i*1000)) timeout 1200 node ecrans.mjs $w $h > shots/ecrans-$t.log 2>&1 &
  i=$((i+1))
  if [ $((i % 3)) -eq 0 ]; then wait; fi
done
wait
for t in $TAILLES; do grep -h "états" shots/ecrans-$t.log; done
