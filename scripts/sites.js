/* =====================================================================
   PAGE « SITES » (sites.html)
   ---------------------------------------------------------------------
   Construit automatiquement, à partir des fichiers CSV :
   - le menu latéral (une entrée par province, dépliable)
   - une fiche par site, regroupées par province
   - une recherche simple dans les fiches
   ===================================================================== */

/* Regroupe les sites par province, dans l'ordre défini par PROVINCES
   (config.js), puis trie les sites par lieu et par édifice.
   Résultat : [ { nom: "Narbonnaise", sites: [...] }, ... ] */
function regrouperParProvince(sites) {
  const nomsPresents = [...new Set(sites.map(function (s) { return s.province || "Province inconnue"; }))];
  const ordre = PROVINCES.filter(function (p) { return nomsPresents.includes(p); })
    .concat(nomsPresents.filter(function (p) { return !PROVINCES.includes(p); }).sort());

  return ordre.map(function (nom) {
    const sitesDeLaProvince = sites
      .filter(function (s) { return (s.province || "Province inconnue") === nom; })
      .sort(function (a, b) { return titreSite(a).localeCompare(titreSite(b), "fr"); });
    return { nom: nom, sites: sitesDeLaProvince };
  });
}

/* Identifiant HTML d'une province (sans espaces ni accents),
   ex. « Germanie supérieure » -> « province-germanie-superieure ». */
function idProvince(nom) {
  return "province-" + nom.normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

/* Libellés lisibles pour la période et le type. */
function libellePeriode(code) {
  const p = PERIODES.find(function (x) { return x.code === code; });
  return p ? p.libelle : code;
}
function libelleType(code) {
  const t = TYPES.find(function (x) { return x.code === code; });
  return t ? t.libelle : code;
}

/* Tableau des mesures des mortaises d'un site.
   Seules les colonnes qui contiennent au moins une valeur sont affichées. */
function tableauMortaises(mortaises) {
  if (mortaises.length === 0) return "";

  const colonnesUtiles = MESURES.filter(function (mesure) {
    return mortaises.some(function (m) { return m[mesure.colonne]; });
  });
  const aDesRemarques = mortaises.some(function (m) { return m.remarque; });

  // Le tableau est placé dans un bloc qui défile horizontalement sur petit écran
  let html = '<div class="defilement-horizontal"><table class="tableau-mortaises"><thead><tr><td>Réf.</td><td>Position dans l\'édifice</td><td>Documentation</td>';
  for (const mesure of colonnesUtiles) {
    html += '<td title="' + echapper(mesure.description) + '">' + echapper(mesure.libelle) + "</td>";
  }
  if (aDesRemarques) html += "<td>Remarque</td>";
  html += "</tr></thead><tbody>";

  for (const m of mortaises) {
    html += "<tr><td>" + echapper(m.ref) + "</td><td>" + echapper(m.position) + "</td><td>" + echapper(m.illustration) + "</td>";
    for (const mesure of colonnesUtiles) {
      html += "<td>" + echapper(m[mesure.colonne]) + "</td>";
    }
    if (aDesRemarques) html += "<td>" + echapper(m.remarque) + "</td>";
    html += "</tr>";
  }
  return html + "</tbody></table></div>";
}

/* Fiche HTML complète d'un site. */
function ficheSite(site) {
  let html = '<article class="fiche-site" id="site-' + echapper(site.id) + '">';
  html += "<h3>" + echapper(titreSite(site)) + "</h3>";

  // Caractéristiques principales (les lignes vides ne sont pas affichées)
  const lignes = [
    ["Lieu", site.lieu],
    ["Édifice", site.edifice],
    ["Type", libelleType(site.type)],
    ["Datation", site.datation],
    ["Période (carte)", libellePeriode(site.periode)],
  ];
  html += '<table class="tableau-caracteristiques"><tbody>';
  for (const [nom, valeur] of lignes) {
    if (valeur) html += "<tr><td>" + nom + "</td><td>" + echapper(valeur) + "</td></tr>";
  }
  html += "</tbody></table>";

  if (site.mortaises.length > 0) {
    html += "<h4>Mortaises</h4>" + tableauMortaises(site.mortaises);
  }
  if (site.commentaire) {
    html += "<h4>Commentaires</h4><p>" + echapper(site.commentaire) + "</p>";
  }
  if (site.bibliographie) {
    // Les références sont séparées par « ; » dans le CSV : une par ligne ici
    const references = site.bibliographie.split(" ; ");
    html += "<h4>Bibliographie</h4><ul>";
    for (const ref of references) html += "<li>" + echapper(ref) + "</li>";
    html += "</ul>";
  }
  return html + "</article>";
}

/* Construit le menu latéral et le contenu principal. */
function construirePage(sites) {
  const provinces = regrouperParProvince(sites);
  const menu = document.getElementById("menu-provinces");
  const contenu = document.getElementById("liste-sites");

  document.getElementById("nombre-sites").textContent = sites.length;

  let htmlMenu = "";
  let htmlContenu = "";
  for (const province of provinces) {
    // Menu : un bouton par province + la liste (cachée) de ses sites
    htmlMenu += '<button class="dropdown-btn">' + echapper(province.nom) +
      ' <i class="fa fa-caret-down" aria-hidden="true"></i></button>';
    htmlMenu += '<div class="dropdown-container">';
    htmlMenu += '<a href="#' + idProvince(province.nom) + '"><i>Toute la province</i></a>';
    for (const site of province.sites) {
      htmlMenu += '<a href="#site-' + echapper(site.id) + '">' + echapper(titreSite(site)) + "</a>";
    }
    htmlMenu += "</div>";

    // Contenu : un titre par province puis les fiches
    htmlContenu += '<section class="province" id="' + idProvince(province.nom) + '">';
    htmlContenu += "<h2>" + echapper(province.nom) + " (" + province.sites.length + ")</h2>";
    for (const site of province.sites) htmlContenu += ficheSite(site);
    htmlContenu += "</section>";
  }
  menu.innerHTML = htmlMenu;
  contenu.innerHTML = htmlContenu;

  activerMenusDeroulants();

  // La page est construite après son chargement : si l'adresse contient
  // une ancre (ex. sites.html#site-12, depuis la carte), on y descend maintenant.
  if (location.hash) {
    const cible = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (cible) cible.scrollIntoView();
  }
}

/* Ouvre / ferme la liste des sites d'une province au clic sur son bouton. */
function activerMenusDeroulants() {
  for (const bouton of document.querySelectorAll(".dropdown-btn")) {
    bouton.addEventListener("click", function () {
      this.classList.toggle("active");
      const liste = this.nextElementSibling;
      liste.style.display = (liste.style.display === "block") ? "none" : "block";
    });
  }
}

/* Recherche : masque les fiches qui ne contiennent pas le texte saisi,
   et les provinces qui n'ont plus aucune fiche visible. */
function rechercher(texte) {
  const recherche = texte.trim().toLowerCase();
  for (const fiche of document.querySelectorAll(".fiche-site")) {
    const correspond = fiche.textContent.toLowerCase().includes(recherche);
    fiche.style.display = correspond ? "" : "none";
  }
  for (const section of document.querySelectorAll(".province")) {
    const visibles = section.querySelectorAll('.fiche-site:not([style*="none"])');
    section.style.display = visibles.length > 0 ? "" : "none";
  }
}

document.getElementById("recherche").addEventListener("input", function () {
  rechercher(this.value);
});


/* ---------- Démarrage ---------- */
chargerDonnees()
  .then(construirePage)
  .catch(afficherErreurChargement);
