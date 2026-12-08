/* =====================================================================
   LECTURE DES FICHIERS CSV
   ---------------------------------------------------------------------
   Fonctions partagées par la carte (carte.js) et la page Sites (sites.js).
   On utilise la bibliothèque PapaParse (chargée dans le HTML) qui sait
   lire correctement un CSV, même quand un texte contient des « ; »
   ou des guillemets.
   ===================================================================== */

/* Lit un fichier CSV et renvoie (de façon asynchrone) un tableau
   d'objets : une ligne du CSV = un objet { nomDeColonne: valeur }. */
function chargerCSV(chemin) {
  return new Promise(function (resolve, reject) {
    Papa.parse(chemin, {
      download: true,        // « chemin » est une adresse de fichier à télécharger
      header: true,          // la 1re ligne contient les noms de colonnes
      skipEmptyLines: true,  // ignore les lignes vides (fréquent en fin de fichier)
      transform: function (valeur) { return valeur.trim(); },
      complete: function (resultat) { resolve(resultat.data); },
      error: function (erreur) { reject(erreur); },
    });
  });
}

/* Charge les deux fichiers et rattache à chaque site la liste de
   ses mortaises (colonne « site_id » de mortaises.csv = colonne « id »
   de sites.csv). Résultat : un tableau de sites, chacun ayant une
   propriété supplémentaire « mortaises ». */
async function chargerDonnees() {
  const sites = await chargerCSV(FICHIER_SITES);
  const mortaises = await chargerCSV(FICHIER_MORTAISES);

  for (const site of sites) {
    site.mortaises = mortaises.filter(function (m) { return m.site_id === site.id; });
  }
  return sites;
}

/* Affiche un message d'erreur lisible dans la page si les données
   n'ont pas pu être chargées (cas typique : page ouverte par un
   double-clic au lieu de passer par un serveur, voir README). */
function afficherErreurChargement(erreur) {
  console.error(erreur);
  const message = document.createElement("div");
  message.className = "erreur-chargement";
  message.innerHTML =
    "<b>Les données n'ont pas pu être chargées.</b><br>" +
    "Si vous avez ouvert ce fichier par un double-clic, lancez plutôt " +
    "un petit serveur local (voir le fichier README.md).";
  document.body.appendChild(message);
}

/* Protège un texte avant de l'insérer dans la page en HTML
   (évite qu'un caractère comme « < » dans le CSV casse l'affichage). */
function echapper(texte) {
  const div = document.createElement("div");
  div.textContent = texte || "";
  return div.innerHTML;
}

/* Titre lisible d'un site : « Lieu, Édifice » (ou seulement le lieu). */
function titreSite(site) {
  return site.edifice ? site.lieu + ", " + site.edifice : site.lieu;
}
