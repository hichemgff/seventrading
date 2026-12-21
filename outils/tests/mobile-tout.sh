#!/bin/sh
# Les téléphones et les tablettes (tactile, JD_MOBILE=1) : ecrans.mjs à chaque taille, trois à la fois.
#   sh mobile-tout.sh        puis le bilan : shots/ecrans/<largeur>x<hauteur>/bilan.json
cd "$(dirname "$0")"
TAILLES="${TAILLES:-360x780 375x667 390x844 430x932 768x1024 820x1180 1024x1366 1180x820 1366x1024}"
# 360×780 : Android courant · 375×667 : iPhone SE · 390×844 : iPhone 13 à 15 · 430×932 : iPhone Pro Max ·
# 768×1024 : iPad mini · 820×1180 : iPad Air · 1024×1366 : iPad Pro 12,9" · 1180×820 : iPad Air couché · 1366×1024 : iPad Pro couché
i=0
for t in $TAILLES; do
  w=${t%x*}; h=${t#*x}
  JD_MOBILE=1 JD_PORT=$((i*1000)) timeout 1500 node ecrans.mjs $w $h > shots/mobile-$t.log 2>&1 &
  i=$((i+1))
  if [ $((i % 3)) -eq 0 ]; then wait; fi
done
wait
for t in $TAILLES; do echo "$t: $(grep -h "états" shots/mobile-$t.log)"; done
