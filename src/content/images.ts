/**
 * Emplacements photographiques du site.
 *
 * Déposez vos photos dans /public/images/ puis renseignez leur chemin ici
 * (ex. "/images/accueil.jpg"). Tant qu'une valeur est null, un visuel
 * graphique aux couleurs de la marque est affiché à la place.
 *
 * Privilégiez des photos réelles de vos locaux et de votre équipe, ou des
 * photographies sous licence adaptée. Format conseillé : JPG/WebP, 1600 px de large.
 */
export const images: Record<"hero" | "about" | "entreprises" | "particuliers" | "contact", { src: string | null; alt: string }> = {
  hero: { src: null, alt: "Rendez-vous d'accompagnement dans les bureaux de Juris-Excellence" },
  about: { src: null, alt: "Les bureaux de Juris-Excellence à Abidjan" },
  entreprises: { src: null, alt: "Accompagnement d'un dirigeant d'entreprise" },
  particuliers: { src: null, alt: "Accompagnement d'un particulier dans ses démarches" },
  contact: { src: null, alt: "Accueil de Juris-Excellence" },
};

/**
 * Photos des cartes de prestations (facultatives). Tant qu'une valeur est null,
 * une illustration vectorielle dédiée est affichée.
 * Ex. : assistance_administrative: "/images/services/assistance.jpg"
 */
export const serviceImages: Record<
  | "assistance_administrative" | "mise_en_relation" | "pret_bancaire" | "coaching"
  | "solutions_digitales" | "ressources_humaines" | "abonnement_mensuel" | "prestation_carte",
  string | null
> = {
  assistance_administrative: null,
  mise_en_relation: null,
  pret_bancaire: null,
  coaching: null,
  solutions_digitales: null,
  ressources_humaines: null,
  abonnement_mensuel: null,
  prestation_carte: null,
};
