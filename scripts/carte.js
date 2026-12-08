/* =====================================================================
   CARTE (page index.html)
   ---------------------------------------------------------------------
   1. crée la carte et ses fonds
   2. construit les cases à cocher des filtres (à partir de config.js)
   3. charge les sites (data/sites.csv) et place un point par site
   4. redessine les points à chaque changement de filtre
   ===================================================================== */

/* ---------- 1. La carte et ses fonds ---------- */

// Centre (latitude, longitude) et niveau de zoom au démarrage
const carte = L.map("map", { maxZoom: 18 }).setView([44, 6], 5);

// Fond « Digital Atlas of the Roman Empire » : disponible jusqu'au zoom 11
const fondEmpireRomain = L.tileLayer("https://dh.gu.se/tiles/imperium/{z}/{x}/{y}.png", {
  attribution: '&copy; <a href="https://dh.gu.se/dare/">Digital Atlas of the Roman Empire (DARE)</a>',
  maxZoom: 11,
});

// Fond moderne (CartoDB / OpenStreetMap) pour les zooms plus forts
const fondModerne = L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png", {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  subdomains: "abcd",
  maxZoom: 19,
});

const ZOOM_CHANGEMENT_FOND = 11;

// Choisit le bon fond selon le niveau de zoom actuel
function choisirFond() {
  if (carte.getZoom() > ZOOM_CHANGEMENT_FOND) {
    carte.removeLayer(fondEmpireRomain);
    fondModerne.addTo(carte);
  } else {
    carte.removeLayer(fondModerne);
    fondEmpireRomain.addTo(carte);
  }
}
choisirFond();
carte.on("zoomend", choisirFond);

// Barre d'échelle (extension L.Control.BetterScale)
L.control.betterscale().addTo(carte);

// Groupe de regroupement des points (extension MarkerCluster).
// Les points très proches sont réunis en un cercle numéroté ;
// les points ayant exactement la même position s'écartent au clic.
const groupePoints = L.markerClusterGroup({
  maxClusterRadius: 40,          // distance (en pixels) en dessous de laquelle on regroupe
  showCoverageOnHover: false,
}).addTo(carte);


/* ---------- 2. Les filtres (cases à cocher) ---------- */

/* Crée une case à cocher par élément de « liste » dans le bloc HTML
   d'identifiant « idConteneur ». Chaque case porte la valeur « code ». */
function creerFiltres(idConteneur, liste, avecCouleur) {
  const conteneur = document.getElementById(idConteneur);
  for (const element of liste) {
    const label = document.createElement("label");
    label.className = "input-text";

    const caseACocher = document.createElement("input");
    caseACocher.type = "checkbox";
    caseACocher.value = element.code;
    caseACocher.checked = true;
    caseACocher.addEventListener("change", afficherPoints);
    label.appendChild(caseACocher);

    if (avecCouleur) {
      const pastille = document.createElement("span");
      pastille.className = "pastille";
      pastille.style.backgroundColor = element.couleur;
      label.appendChild(pastille);
    }

    label.appendChild(document.createTextNode(" " + element.libelle));
    conteneur.appendChild(label);
  }
}

/* Renvoie la liste des valeurs cochées dans un bloc de filtres. */
function valeursCochees(idConteneur) {
  const cases = document.querySelectorAll("#" + idConteneur + " input:checked");
  return Array.from(cases).map(function (c) { return c.value; });
}

creerFiltres("filtre-periode", PERIODES, true);
creerFiltres("filtre-type", TYPES, false);


/* ---------- 3. Les points ---------- */

let tousLesSites = [];   // rempli une fois le CSV chargé

/* Couleur d'un site d'après sa période (voir PERIODES dans config.js). */
function couleurPeriode(code) {
  const periode = PERIODES.find(function (p) { return p.code === code; });
  return periode ? periode.couleur : "gray";
}

/* Texte de la bulle qui s'ouvre au clic sur un point. */
function textePopup(site) {
  let texte = "<b>Site :</b> " + echapper(site.lieu);
  if (site.edifice) texte += "<br><b>Édifice :</b> " + echapper(site.edifice);
  if (site.type) texte += "<br><b>Type :</b> " + echapper(site.type);
  if (site.datation) texte += "<br><b>Datation :</b> " + echapper(site.datation);
  texte += '<br><a href="sites.html#site-' + encodeURIComponent(site.id) + '">Plus d\'info</a>';
  return texte;
}

/* Efface les points puis replace uniquement ceux qui passent les filtres. */
function afficherPoints() {
  const periodesChoisies = valeursCochees("filtre-periode");
  const typesChoisis = valeursCochees("filtre-type");

  groupePoints.clearLayers();

  for (const site of tousLesSites) {
    const lat = parseFloat(site.latitude);
    const lon = parseFloat(site.longitude);
    if (isNaN(lat) || isNaN(lon)) continue;                 // site sans coordonnées : pas de point
    if (!periodesChoisies.includes(site.periode)) continue; // période décochée
    if (!typesChoisis.includes(site.type)) continue;        // type décoché

    const point = L.circleMarker([lat, lon], {
      radius: 10,
      weight: 3,
      color: couleurPeriode(site.periode),
      opacity: 1,
      fillOpacity: 0.7,
    });
    point.bindPopup(textePopup(site));
    groupePoints.addLayer(point);
  }
}


/* ---------- 4. Démarrage ---------- */

chargerDonnees()
  .then(function (sites) {
    tousLesSites = sites;
    afficherPoints();
  })
  .catch(afficherErreurChargement);


/* ---------- Fenêtre de bienvenue ---------- */
// Elle s'ouvre au chargement, sauf si le visiteur a coché « Ne plus afficher »
// (ce choix est mémorisé dans son navigateur grâce à localStorage).
const bienvenue = document.getElementById("bienvenue");
if (localStorage.getItem("masquerBienvenue") !== "oui") {
  bienvenue.showModal();
}
document.getElementById("fermer-bienvenue").addEventListener("click", function () {
  if (document.getElementById("ne-plus-afficher").checked) {
    localStorage.setItem("masquerBienvenue", "oui");
  }
  bienvenue.close();
});
