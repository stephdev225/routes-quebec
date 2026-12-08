#!/usr/bin/env bash
# Profile les fichiers bruts avec Tabalyst et copie les rapports HTML dans le site.
set -euo pipefail
cd "$(dirname "$0")/.."
tabalyst report data/raw/Rapport_Accident_*.csv -d data/profils/
mkdir -p web/public/profils
for f in data/profils/Rapport_Accident_*.html; do
  annee=$(basename "$f" .html | grep -o '[0-9]\{4\}')
  cp "$f" "web/public/profils/tabalyst-${annee}.html"
done
