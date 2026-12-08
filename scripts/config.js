/* =====================================================================
   CONFIGURATION DU SITE
   ---------------------------------------------------------------------
   C'est le seul fichier à modifier pour changer les catégories
   (périodes, types de monuments, provinces) ou leurs couleurs.
   Les filtres de la carte et la page « Sites » sont construits
   automatiquement à partir de ces listes.
   ===================================================================== */

/* Emplacement des fichiers de données (au format CSV, séparateur « ; »). */
const FICHIER_SITES = "data/sites.csv";
const FICHIER_MORTAISES = "data/mortaises.csv";

/* Périodes chronologiques.
   - code    : valeur écrite dans la colonne « periode » de sites.csv
   - libelle : texte affiché dans le filtre de la carte
   - couleur : couleur du point sur la carte (nom CSS ou code #rrggbb)
   Une colonne « periode » vide correspond à la dernière ligne (code ""). */
const PERIODES = [
  { code: "-150", libelle: "-150 à -100 (fer à tirer)", couleur: "black" },
  { code: "-100", libelle: "-100 à -30", couleur: "red" },
  { code: "-30",  libelle: "-30 à 15",   couleur: "yellow" },
  { code: "15",   libelle: "15 à 50",    couleur: "lightgreen" },
  { code: "50",   libelle: "50 à 100",   couleur: "green" },
  { code: "100",  libelle: "100 à 150",  couleur: "lightblue" },
  { code: "150",  libelle: "150 à 200",  couleur: "blue" },
  { code: "200",  libelle: "200 à 300",  couleur: "darkblue" },
  { code: "300",  libelle: "300 et +",   couleur: "purple" },
  { code: "",     libelle: "Inconnue",   couleur: "gray" },
];

/* Types de monuments (colonne « type » de sites.csv).
   Une colonne « type » vide correspond à « inconnu » (code ""). */
const TYPES = [
  { code: "temple",    libelle: "temple" },
  { code: "funéraire", libelle: "funéraire" },
  { code: "spectacle", libelle: "spectacle" },
  { code: "aqueduc",   libelle: "aqueduc" },
  { code: "porte",     libelle: "porte" },
  { code: "autre",     libelle: "autre" },
  { code: "",          libelle: "inconnu" },
];

/* Ordre d'affichage des provinces sur la page « Sites ».
   Une province présente dans sites.csv mais absente de cette liste
   s'affiche quand même, à la fin. */
const PROVINCES = [
  "Narbonnaise",
  "Aquitaine",
  "Lyonnaise",
  "Belgique",
  "Germanie supérieure",
  "Germanie inférieure",
  "Rhétie",
  "Italie",
  "Tarraconaise",
  "Bétique",
  "Bretagne",
  "Achaïe",
];

/* Colonnes de mesures de mortaises.csv, dans l'ordre d'affichage.
   - colonne     : nom exact de la colonne dans le CSV
   - libelle     : en-tête du tableau sur la page « Sites »
   - description : texte affiché au survol de l'en-tête (à compléter) */
const MESURES = [
  { colonne: "L",      libelle: "L",       description: "" },
  { colonne: "l",      libelle: "l",       description: "" },
  { colonne: "larg",   libelle: "larg",    description: "" },
  { colonne: "P",      libelle: "P",       description: "" },
  { colonne: "p",      libelle: "p",       description: "" },
  { colonne: "p2",     libelle: "p'",      description: "" },
  { colonne: "M",      libelle: "M",       description: "" },
  { colonne: "bloc_L", libelle: "Bloc L",  description: "Longueur du bloc" },
  { colonne: "bloc_l", libelle: "Bloc l",  description: "Largeur du bloc" },
  { colonne: "bloc_h", libelle: "Bloc h",  description: "Hauteur du bloc" },
];
