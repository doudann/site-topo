// Une page par catégorie : URL, titre, texte d'introduction.
export const CATEGORY_PAGES = [
  { key: 'station', slug: 'stations-totales', label: 'Stations totales',
    intro: "Mesure des angles et des distances pour le levé de détails, l'implantation de bâtiments et le contrôle d'ouvrages. Stations manuelles et robotisées, calibrées au banc." },
  { key: 'gnss', slug: 'recepteurs-gnss', label: 'Récepteurs GNSS',
    intro: "Positionnement au centimètre par satellites en mode RTK, pour le bornage, le cadastre et les grands levés. Récepteurs avec ou sans compensation d'inclinaison." },
  { key: 'niveau', slug: 'niveaux', label: 'Niveaux',
    intro: "Mesure des différences d'altitude pour les pentes, les réseaux et le suivi de tassements. Niveaux optiques, électroniques et numériques de précision." },
  { key: 'drone', slug: 'drones', label: 'Drones RTK',
    intro: "Photogrammétrie aérienne : orthophotos, modèles 3D et calcul de volumes sur de grandes surfaces, en quelques heures de vol." },
  { key: 'laser', slug: 'lasers', label: 'Lasers & mesure',
    intro: "Lasers rotatifs pour le terrassement et le dallage, lasers lignes pour l'intérieur, télémètres pour les mesures rapides." },
  { key: 'accessoire', slug: 'accessoires', label: 'Accessoires',
    intro: "Trépieds, prismes et mires : les accessoires qui garantissent la précision de vos mesures." },
];

export const catBySlug = (slug) => CATEGORY_PAGES.find((c) => c.slug === slug);
export const catByKey = (key) => CATEGORY_PAGES.find((c) => c.key === key);
