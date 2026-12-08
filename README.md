# Routes du Québec

Tableau de bord interactif des **rapports d'accident de la SAAQ, 2018 à 2022** : 583 889 accidents, explorables par région, année, heure, météo, état de la chaussée et type d'usager.

**Site :** https://routes-quebec.vercel.app

## Ce que le projet montre

- **Un vrai jeu de données public, avec ses défauts.** En-têtes contenant des tabulations, espaces parasites, noms de régions mal encodés, valeurs plafonnées. Chaque correction est journalisée et publiée sur la page [Qualité des données](https://routes-quebec.vercel.app/qualite).
- **Une chaîne de traitement reproductible** : profilage, nettoyage, agrégation, tests.
- **Un site rapide sans bibliothèque de graphiques** : les 110 Mo de CSV deviennent un cube de comptes d'environ 115 Ko compressés, filtré dans le navigateur. Les graphiques sont dessinés en SVG.
- **Des vues partageables** : les filtres vivent dans l'URL, par exemple [Capitale-Nationale en 2022](https://routes-quebec.vercel.app/?annees=2022&regions=03).

## Quelques constats (bilan routier 2018 à 2022)

- 1,6 % des accidents sont mortels ou graves, soit environ 1 sur 62.
- Quand un piéton est impliqué, cette part monte à 11,6 %, plus de 7 fois la moyenne.
- L'hiver compte le plus d'accidents, l'été les plus graves : 0,9 % de mortels ou graves en janvier, 2,6 % en juillet.
- Nord-du-Québec et Gaspésie : peu d'accidents, mais la part la plus élevée d'accidents graves.

## Architecture

```
data/raw/           CSV bruts de la SAAQ (non versionnés, voir telecharger.sh)
pipeline/
  telecharger.sh    récupère les 5 fichiers sur Données Québec
  profiler.sh       profile les fichiers avec Tabalyst
  codes.py          libellés officiels, tirés de la documentation de la SAAQ
  clean.py          nettoyage et journal des corrections
  aggregate.py      produit web/public/data/cube.json et qualite.json
  tests/            pytest
web/                Next.js 15, React 19, TypeScript, Tailwind CSS 4
  src/lib/cube.ts   filtrage et agrégation, fonctions pures testées avec Vitest
  src/components/   graphiques SVG, filtres, grille horaire
docs/               documentation officielle des variables (PDF de la SAAQ)
```

## Lancer le projet

```bash
# Données
cd pipeline
pip install -r requirements.txt
./telecharger.sh
./profiler.sh
python aggregate.py
pytest -q tests

# Site
cd ../web
npm install
npm run dev
```

## Choix et limites

- **Bilan routier par défaut** : les dommages matériels sous le seuil de 2 000 $ sont exclus, comme dans les publications de la SAAQ. Un filtre permet de les inclure.
- **Victimes** : la source code « 3 ou plus » par 9. Le total affiché est donc un minimum.
- **Gravité, pas risque** : sans données de circulation, on ne peut pas calculer un risque par kilomètre. Le site parle de « part mortelle ou grave ».
- **Pas de localisation précise** : la SAAQ a révisé les données pour respecter la Loi 25.

## Crédits

- Données : Société de l'assurance automobile du Québec (SAAQ), [Rapports d'accident](https://www.donneesquebec.ca/recherche/dataset/rapports-d-accident), Données Québec, licence CC BY 4.0.
- Profilage : [Tabalyst](https://tabalyst.com/fr/), outil open source de Loribel Labs (MPL-2.0), utilisé tel quel. Ce projet n'y est pas affilié.

Conception et développement : Stéphane Kouamé. Code sous licence MIT.
