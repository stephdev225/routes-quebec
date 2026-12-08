#!/usr/bin/env bash
# Télécharge les rapports d'accident de la SAAQ (Données Québec, CC BY 4.0).
set -euo pipefail
cd "$(dirname "$0")/../data/raw"
for annee in 2018 2019 2020 2021 2022; do
  curl -fL --retry 3 -o "Rapport_Accident_${annee}.csv" \
    "https://dq-prd-bucket1.s3.ca-central-1.amazonaws.com/saaq/Rapport_Accident_${annee}.csv"
done
echo "Fichiers prêts dans data/raw"
