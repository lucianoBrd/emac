export class ConfigDB {
  static inMaintenance: boolean = false;
  static data = {
    settings: {
      layout_type: "ltr",
      layout_version: "light",
    },
    app_name: "EMAC",
    keywords: "emac,ecole militaire des aspirants de coetquidant",
  };
  static wordings = {
    settings: {
      dark: "Sombre",
      light: "Clair",
      rtl: "Dag",
      ltr: "Gad",
      music: "Musique",
    },
    general: {
      goHome: "Retour à l'accueil",
      home: "Accueil",
      about: "À propos",
      blog: "Blog",
      gallery: "Galerie",
      social: "Réseaux sociaux",
      back: "Retour",
      learn_more: "Plus d'information",
      see_all: "Voir tout",
      close: "Fermer",
      sitemap: "Sitemap",
      search: "Rechercher",
      of: "De",
      contribute: "Contribuer",
      empty_items: "Aucun élément à afficher pour le moment",
      download: "Télécharger",
    },
    page_not_found: {
      title: "Page non trouvée",
      description:
        "La page que vous essayez d'atteindre n'est pas disponible actuellement. Cela peut être dû au fait que la page n'existe pas ou a été déplacée.",
    },
    maintenance: {
      title: "Maintenance",
      description: "Maintenance en cours",
      back_soon: "Nous serons bientôt de retour",
    },
    music: {
      album: {
        title: "Album",
        description: "Album de la promotion.",
        listen: "Écouter",
      },
    },
    promotion: {
      list: {
        title: "Promotions",
        description: [
          "Promotions de l'École militaire des aspirants de Coëtquidan.",
          "Depuis sa fondation le <span>6 juillet 2021</span>, l'école comptabilise {{numberOfPromotion}} promotions.",
        ],
        keywords: "promotion,promotions",
      },
      detail: {
        title: "Promotion",
      },
      gallery: {
        title: "Galerie",
      },
      see_all: "Voir toutes",
      current: "Promotion actuelle",
      number: "Promotion n°",
    },
    emac: {
      contact: {
        address: [
          "École militaire des aspirants de Coëtquidan",
          "Académie militaire de Saint-Cyr Coëtquidan",
          "56381 GUER Cedex",
          "France",
        ],
      },
    },
  };
}
