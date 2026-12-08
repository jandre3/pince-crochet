# Atlas des utilisations de la pince à crochet

**Site en cours de construction !** Version en ligne : https://jandre3.github.io/pince-crochet/

Ce site propose un inventaire des édifices qui utilisent la technique de la pince à crochet.
Sous l'onglet Bibliographie sont rassemblées les références aux publications utilisées pour la création de cette base de données.

N'hésitez pas à nous signaler d'autres sites, que nous ajouterons volontiers, ou tout autre commentaire.

---

## Organisation des fichiers

```
index.html          page Carte
sites.html          page Sites (fiches générées automatiquement)
about.html          page À propos
bibliography.html   page Bibliographie (export Zotero)
contact.html        page Contact

data/
  sites.csv         UNE LIGNE PAR ÉDIFICE (lieu, type, période, coordonnées…)
  mortaises.csv     UNE LIGNE PAR MORTAISE MESURÉE (rattachée à un édifice par site_id)

scripts/
  config.js         listes des périodes, types, provinces, colonnes de mesures
  donnees.js        lecture des CSV (partagé par la carte et la page Sites)
  carte.js          construction de la carte et des filtres
  sites.js          construction de la page Sites
  L.Control.BetterScale.js   extension Leaflet (barre d'échelle)

styles/
  styles2.css       styles du site
```

Les données ne sont écrites **qu'à un seul endroit** : les fichiers CSV.
La carte et la page Sites se mettent à jour toutes seules.

## Ajouter ou modifier un site

1. Ouvrir `data/sites.csv` (avec Excel, LibreOffice ou un éditeur de texte).
2. Ajouter une ligne avec un `id` **unique** (par ex. le prochain numéro libre).
   - `datation` : texte libre, tel qu'il figure dans la publication (ex. `40-50 apr. J.-C.`).
   - `periode` : un des codes de `PERIODES` dans `scripts/config.js` (`-150`, `-100`, `-30`, `15`, `50`, `100`, `150`, `200`, `300`), ou vide si inconnue.
     Règle suivie : la tranche qui contient le **milieu** de la datation (40-50 apr. J.-C. → 45 → `15`) ;
     vide si la datation est trop vague (« Haut Empire », « époque impériale ? »).
   - `type` : un des codes de `TYPES` (`temple`, `funéraire`, `spectacle`, `aqueduc`, `porte`, `autre`), ou vide si inconnu.
   - `latitude` / `longitude` : en degrés décimaux, **avec un point** (`43.8382`). Sans coordonnées, le site apparaît dans la page Sites mais pas sur la carte.
   - `bibliographie` : plusieurs références séparées par ` ; ` (espace, point-virgule, espace).
3. Pour les mesures, ajouter une ou plusieurs lignes dans `data/mortaises.csv` avec `site_id` = l'`id` du site.
4. Enregistrer **en CSV UTF-8, séparateur point-virgule** (dans Excel : *Enregistrer sous → CSV UTF-8 (délimité par des points-virgules)*).

Pour ajouter une **nouvelle catégorie** (une période, un type, une province, une colonne de mesure),
il suffit de compléter la liste correspondante dans `scripts/config.js`.

## Voir le site sur son ordinateur

Les navigateurs refusent de lire les fichiers CSV quand on ouvre `index.html` par un double-clic.
Il faut lancer un petit serveur local depuis le dossier du site :

```
python -m http.server 8000
```

puis ouvrir http://localhost:8000 dans le navigateur (Ctrl+C dans le terminal pour l'arrêter).

## Publier les modifications

Le site en ligne est publié par GitHub Pages à partir de la branche `main`.

```
git status                      # quels fichiers ont changé ?
git add .                       # préparer tous les changements
git commit -m "Ajout du site X" # enregistrer une version (en local)
git push                        # envoyer sur GitHub -> site mis à jour en ~1 minute
```
