// Source unique de vérité pour la vitrine, le catalogue filtrable,
// le regroupement Formation et les études de cas modales.

export const FORMATION_MODULE_ORDER = [
  'HTML / CSS',
  'JavaScript natif',
  'PHP procédural',
  'PHP orienté objet',
  'Node.js & TypeScript'
];

export const PROJECTS = [
  // =========================================================================
  // VITRINE (4 projets phares dans l’ordre demandé)
  // =========================================================================
  {
    id: 'bokkplay',
    featured: true,
    featuredIndex: '01',
    title: 'BokkPlay',
    subtitle: 'Jeu multijoueur temps réel · Teranga Neo-Arcade',
    summary:
      'Plateforme de jeux sociaux multijoueurs temps réel réunissant dix mini-jeux, un mode Party Mix, des missions secrètes et des salons synchronisés sur mobile comme sur grand écran.',
    context: 'Personnel',
    role: 'Développement front-end React/TypeScript et back-end Java/Spring Boot temps réel',
    languages: ['TypeScript', 'Java'],
    frameworks: ['React', 'Spring Boot'],
    tools: ['Temps réel', 'Multilingue FR/WO/EN'],
    architecture: 'Client / Serveur temps réel',
    image: '/media/projects/bokkplay.webp',
    imageWidth: 1200,
    imageHeight: 750,
    imageAlt: 'Interface d’accueil de BokkPlay, plateforme de jeux multijoueurs temps réel',
    links: {
      demo: 'https://bokkplay.onrender.com/',
      demoLabel: 'Voir la démo'
    },
    caseStudy: {
      overview:
        'BokkPlay (« Teranga Neo-Arcade ») est une application de jeu multijoueur temps réel pensée pour jouer rapidement sur mobile ou grand écran. Elle combine une interface React/TypeScript avec un serveur Java/Spring Boot gérant les salons, la synchronisation des manches et une démo directement jouable.',
      highlights: [
        'Dix mini-jeux sociaux et enchaînement Party Mix en temps réel',
        'Création et accès rapide aux salons sur mobile et écran TV',
        'Interface trilingue français, wolof et anglais',
        'Démo jouable publique hébergée sur Render'
      ]
    }
  },
  {
    id: 'factura',
    featured: true,
    featuredIndex: '02',
    title: 'Factura',
    subtitle: 'Facturation mobile hors ligne · F CFA',
    summary:
      'Application mobile Flutter et SQLite pour gérer un catalogue produits avec photos, éditer des factures PDF A4 ou PNG et conserver ses sauvegardes en local, sans compte ni connexion.',
    context: 'Personnel',
    role: 'Conception, développement mobile Flutter/SQLite, publication APK hors stores et portail de présentation',
    languages: ['Dart'],
    frameworks: ['Flutter'],
    tools: ['SQLite', 'Export PDF / PNG', 'GitHub Releases'],
    architecture: 'Hors ligne · Base SQLite locale',
    image: '/media/projects/factura.webp',
    imageWidth: 1200,
    imageHeight: 750,
    imageAlt: 'Site de présentation de l’application mobile de facturation hors ligne Factura',
    links: {
      demo: 'https://factura-web-mu.vercel.app/',
      demoLabel: 'Voir la présentation',
      release: 'https://github.com/yussuf9900/Factura/releases/tag/v1.0.0',
      releaseLabel: 'APK Android (v1.0.0)',
      source: 'https://github.com/yussuf9900/Factura'
    },
    caseStudy: {
      overview:
        'Factura a été conçue pour les commerçants, artisans et prestataires ayant besoin d’un outil fiable même sans réseau. Toutes les données résident en SQLite sur l’appareil (`sqflite`), avec génération de factures PDF A4 / PNG (`pdf`, `printing`), distribution directe d’APK signée avec empreinte SHA-256 via GitHub Releases, et un portail web compagnon dédié.',
      highlights: [
        'Fonctionnement 100 % hors ligne sur SQLite sans création de compte ni tracking',
        'Catalogue produits avec photos recadrées et facturation en F CFA',
        'Génération et partage de factures PDF A4 et PNG 144 DPI',
        'Distribution Android hors stores (v1.0.0) vérifiable par somme SHA-256'
      ]
    }
  },
  {
    id: 'e-senegal',
    featured: true,
    featuredIndex: '03',
    title: 'e-Sénégal',
    subtitle: 'Portail numérique de démarches publiques',
    summary:
      'Projet d’équipe inspiré du guichet public sénégalais : catalogue de démarches (état civil, identité, entreprise, transport), suivi de dossiers et livraison conteneurisée.',
    context: 'Équipe',
    role: 'Développement Laravel, conteneurisation Docker et intégration GitLab CI/CD au sein de l’équipe',
    languages: ['PHP'],
    frameworks: ['Laravel'],
    tools: ['Docker', 'GitLab CI/CD'],
    architecture: 'MVC · Conteneurisé',
    image: '/media/projects/e-senegal.webp',
    imageWidth: 1200,
    imageHeight: 750,
    imageAlt: 'Page d’accueil du portail de démarches administratives e-Sénégal',
    links: {
      demo: 'https://e-senegal-2.onrender.com/',
      demoLabel: 'Voir la démo'
    },
    caseStudy: {
      overview:
        'Réalisé en équipe, e-Sénégal s’inspire d’un guichet numérique national pour centraliser l’accès aux démarches administratives courantes (état civil, identité, entreprise, transport). Le socle Laravel s’appuie sur Docker et un pipeline GitLab CI/CD pour fiabiliser les livraisons.',
      highlights: [
        'Travail collaboratif en équipe autour d’un portail citoyen unifié',
        'Back-end et vues structurés en PHP / Laravel',
        'Environnement conteneurisé avec Docker et déploiement automatisé via GitLab CI/CD',
        'Navigation par démarches avec sélection de langue FR / WO / EN'
      ]
    }
  },
  {
    id: 'leeral',
    featured: true,
    featuredIndex: '04',
    title: 'Leeral',
    subtitle: 'Suivi eau & électricité · Senelec & Sen’Eau',
    summary:
      'Application React et Node.js de suivi budgétaire et d’estimation de factures d’électricité (Senelec / Woyofal) et d’eau (Sen’Eau), avec enregistrement de compteurs et alertes.',
    context: 'Personnel',
    role: 'Conception et développement full-stack React et Node.js',
    languages: ['JavaScript'],
    frameworks: ['React', 'Node.js'],
    tools: ['Sessions & Auth', 'Suivi de compteurs'],
    architecture: 'Client React / API Node.js',
    accessNote: 'Connexion requise',
    image: '/media/projects/leeral.webp',
    imageWidth: 1200,
    imageHeight: 750,
    imageAlt: 'Écran d’accueil de l’application Leeral de suivi eau et électricité',
    links: {
      demo: 'https://leeralapp.onrender.com/',
      demoLabel: 'Voir la démo'
    },
    caseStudy: {
      overview:
        'Leeral (version full-stack React et Node.js, distincte du calculateur statique JavaScript natif « Leeral Énergie ») permet de simuler ses factures Senelec (Woyofal ou classique) et Sen’Eau d’après ses index réels, d’enregistrer ses compteurs physiques et de suivre une limite budgétaire mensuelle. L’accès aux fonctionnalités nécessite la création d’un compte ou une connexion.',
      highlights: [
        'Simulateur Senelec (Woyofal / Facture) et Sen’Eau basé sur les index réels',
        'Gestion de compteurs enregistrés et alertes de dépassement budgétaire',
        'Accès authentifié : connexion requise après l’écran de bienvenue',
        'Application full-stack distincte du prototype calculateur JavaScript natif'
      ]
    }
  },

  // =========================================================================
  // PROJETS HISTORIQUES CONSERVÉS & PROJETS VÉRIFIÉS DU CATALOGUE
  // =========================================================================
  {
    id: 'easy-survey',
    featured: false,
    title: 'Easy Survey',
    subtitle: 'Application de gestion de sondages · Volkeno',
    summary:
      'Application web de gestion et d’analyse de sondages réalisée en stage chez Volkeno, avec un travail principal sur le back-end Django et une contribution aux interfaces React / Redux.',
    context: 'Stage',
    role: 'Travail principal sur le back-end Django (modélisation, logique métier, API) et contribution aux interfaces React / Redux',
    languages: ['Python', 'JavaScript'],
    frameworks: ['Django', 'React', 'Redux'],
    tools: ['API REST', 'Travail hybride'],
    architecture: 'Back-end Django / Front-end React',
    previewKind: 'survey',
    previewEyebrow: 'VOLKENO · STAGE FULL STACK',
    previewHeadline: 'Back-end Django & vues React / Redux',
    previewMetrics: ['Modèles & API Django', 'Vues React / Redux', 'Gestion de sondages'],
    links: {},
    caseStudy: {
      overview:
        'Développée durant mon stage chez Volkeno (septembre – décembre 2025, en mode hybride), Easy Survey est une application web dédiée à la création, la collecte et le suivi de sondages. Mon intervention principale a porté sur le back-end Django (structuration des données, règles métier et endpoints), complétée par des contributions ciblées sur les interfaces React / Redux.',
      highlights: [
        'Travail principal : architecture et logique métier du back-end Django',
        'Contribution front-end : composants et gestion d’état React / Redux',
        'Collaboration en équipe produit sur un cycle de stage de 4 mois',
        'Projet interne non déployé publiquement'
      ]
    }
  },
  {
    id: 'clash-of-titans',
    featured: false,
    title: 'Clash of Titans',
    subtitle: 'Simulation interactive Sénégal–France · Canvas 2D',
    summary:
      'Simulation web Sénégal–France en JavaScript natif et Canvas 2D permettant d’ajuster en direct la difficulté, la météo, la durée et la vitesse du match.',
    context: 'Formation',
    formationModule: 'JavaScript natif',
    role: 'Conception et développement front-end (Sonatel Academy)',
    languages: ['JavaScript', 'HTML/CSS'],
    frameworks: [],
    tools: ['Canvas 2D', 'GSAP', 'Chart.js'],
    architecture: 'Simulation Canvas 2D',
    image: '/media/projects/clash-of-titans.webp',
    imageWidth: 1200,
    imageHeight: 750,
    imageAlt: 'Interface de simulation interactive Clash of Titans Sénégal vs France',
    links: {
      demo: 'https://football-simulation.vercel.app/',
      demoLabel: 'Voir la démo',
      source: 'https://github.com/yussuf9900/FootballSimulation'
    },
    caseStudy: {
      overview:
        'Une simulation web Sénégal–France réalisée en JavaScript et Canvas durant la formation Sonatel Academy. L’interface animée permet de faire varier la difficulté, la météo, la durée et la vitesse pour explorer différentes conditions de jeu et suivre des indicateurs de match en direct.',
      highlights: [
        'Rendu terrain et physique de match en Canvas 2D',
        'Paramètres dynamiques : difficulté, météo, durée et vitesse',
        'Tableau tactique et métriques de match animées',
        'Démo publique déployée sur Vercel et code source sur GitHub'
      ]
    }
  },
  {
    id: 'clients-prestataires',
    featured: false,
    title: 'Clients × Prestataires',
    subtitle: 'Plateforme de mise en relation de services',
    summary:
      'Plateforme responsive de mise en relation entre clients et prestataires, intégrant authentification, recherche, messagerie temps réel par WebSocket et notation.',
    context: 'Personnel',
    role: 'Conception et développement full-stack PHP, MySQL et JavaScript',
    languages: ['PHP', 'JavaScript', 'HTML/CSS'],
    frameworks: [],
    tools: ['MySQL', 'WebSocket'],
    architecture: 'Messagerie temps réel WebSocket',
    previewKind: 'services',
    previewEyebrow: 'PROJET INDÉPENDANT · NON DÉPLOYÉ',
    previewHeadline: 'Mise en relation, recherche & WebSocket',
    previewMetrics: ['Authentification', 'Messagerie WebSocket', 'Recherche & notation'],
    links: {},
    caseStudy: {
      overview:
        'Une plateforme de mise en relation entre clients et prestataires développée en indépendant, avec authentification, recherche de services, messagerie et notation. L’interface responsive repose sur PHP, MySQL et JavaScript, avec WebSocket pour les échanges instantanés.',
      highlights: [
        'Parcours complet d’authentification et de gestion de profils',
        'Moteur de recherche de prestataires et système de notation',
        'Messagerie directe entre clients et prestataires via WebSocket',
        'Fiche conservée sans lien public tant que le projet n’est pas hébergé'
      ]
    }
  },
  {
    id: 'ecoshop',
    featured: false,
    title: 'EcoShop',
    subtitle: 'Application e-commerce de produits écologiques',
    summary:
      'Application web de vente de produits écologiques avec recherche, catalogue JSON dynamique, panier géré via React useContext et tunnel de paiement simulé.',
    context: 'Personnel',
    role: 'Conception et développement front-end React',
    languages: ['JavaScript', 'HTML/CSS'],
    frameworks: ['React'],
    tools: ['Context API', 'Catalogue JSON'],
    architecture: 'SPA React',
    previewKind: 'shop',
    previewEyebrow: 'PROJET INDÉPENDANT · NON DÉPLOYÉ',
    previewHeadline: 'Catalogue JSON, panier & Context API',
    previewMetrics: ['React useContext', 'Catalogue dynamique', 'Paiement simulé'],
    links: {},
    caseStudy: {
      overview:
        'EcoShop est une application web e-commerce dédiée aux produits écologiques. Elle met en œuvre la recherche instantanée, la gestion centralisée du panier via React `useContext`, un catalogue JSON dynamique et un parcours de paiement simulé.',
      highlights: [
        'Gestion d’état globale du panier avec React useContext',
        'Filtrage et recherche sur un catalogue JSON dynamique',
        'Parcours de commande et de paiement simulé de bout en bout',
        'Fiche conservée sans déploiement public actif'
      ]
    }
  },
  {
    id: 'cine-critique',
    featured: false,
    title: 'Ciné-Critique',
    subtitle: 'Plateforme cinéma & avis spectateurs',
    summary:
      'Plateforme éditoriale autour du cinéma et des critiques, pensée pour réunir découverte de films et regards des spectateurs.',
    context: 'Personnel',
    role: 'Conception et développement web (activité indépendante)',
    languages: [],
    frameworks: [],
    tools: ['Découverte de films', 'Avis & notes'],
    architecture: '',
    previewKind: 'cinema',
    previewEyebrow: 'PROJET INDÉPENDANT · FICHE EN COURS',
    previewHeadline: 'Découverte de films & critiques partagées',
    previewMetrics: ['Fiches films', 'Avis & notes', 'Expérience éditoriale'],
    links: {},
    caseStudy: {
      overview:
        'Une plateforme autour du cinéma et des avis, réalisée dans le cadre de mon activité indépendante pour réunir découverte de films et regards des spectateurs. Les détails de stack technique et le dépôt source seront rattachés après vérification.',
      highlights: [
        'Navigation éditoriale orientée découverte de films',
        'Publication et consultation d’avis et de notes spectateurs',
        'Aucun stack technique non vérifié n’est attribué sur cette fiche'
      ]
    }
  },
  {
    id: 'md-art',
    featured: false,
    title: 'MD’art — Mandiaye Diaw',
    subtitle: 'Galerie d’art en ligne & administration',
    summary:
      'Galerie web Vite/JavaScript pour l’artiste Mandiaye Diaw avec affichage euro/FCFA, administration /admin sécurisée (scrypt) et API Vercel Functions.',
    context: 'Personnel',
    role: 'Conception, développement front-end, administration /admin et API serverless',
    languages: ['JavaScript', 'HTML/CSS'],
    frameworks: ['Vite'],
    tools: ['GSAP', 'Vercel Functions', 'Vercel Blob'],
    architecture: 'API Serverless',
    image: '/media/projects/md-art.webp',
    imageWidth: 1200,
    imageHeight: 750,
    imageAlt: 'Page d’accueil de la galerie d’art en ligne MD’art de Mandiaye Diaw',
    links: {
      demo: 'https://md-art.vercel.app/',
      demoLabel: 'Voir la démo',
      source: 'https://github.com/yussuf9900/MD_art'
    },
    caseStudy: {
      overview:
        'Site galerie et back-office d’administration conçu pour les œuvres originales de Mandiaye Diaw. L’application utilise Vite, GSAP, des fonctions serverless Vercel et Vercel Blob (privé pour les données JSON, public pour les médias), avec authentification d’administration protégée par hachage `scrypt`.',
      highlights: [
        'Double affichage des tarifs en euro et en F CFA',
        'Espace /admin avec renouvellement obligatoire de mot de passe et hachage scrypt',
        'Stockage séparé données privées / visuels publics via Vercel Blob',
        'Déployé sur Vercel avec code source public vérifié'
      ]
    }
  },
  {
    id: 'taanal',
    featured: false,
    title: 'Taanal',
    subtitle: 'MVP mobile PWA, landing & suite B2B',
    summary:
      'Application Next.js et TypeScript réunissant une page de pré-inscription, un MVP mobile PWA de 19 écrans et un espace Business autour de formats créateurs courts.',
    context: 'Personnel',
    role: 'Conception et développement Next.js, TypeScript et parcours PWA',
    languages: ['TypeScript', 'HTML/CSS'],
    frameworks: ['Next.js', 'React'],
    tools: ['Tailwind CSS', 'GSAP', 'PWA'],
    architecture: 'App Router · PWA',
    image: '/media/projects/taanal.webp',
    imageWidth: 1200,
    imageHeight: 750,
    imageAlt: 'Page de présentation du produit et MVP mobile PWA Taanal',
    links: {
      demo: 'https://taanal.vercel.app/',
      demoLabel: 'Voir la démo',
      source: 'https://github.com/yussuf9900/taanal'
    },
    caseStudy: {
      overview:
        'Taanal combine une landing de pré-inscription, un prototype mobile PWA interactif de 19 écrans (`/app` et `/screens`) et une suite B2B (`/b2b`) construits avec Next.js App Router, React 19, TypeScript, Tailwind CSS et GSAP.',
      highlights: [
        'Parcours multi-surfaces : landing `/`, MVP mobile `/app` et interface marques `/b2b`',
        'Formats courts Zap, votes transparents et aperçu interactif des 19 écrans',
        'Application installable en PWA sur Vercel',
        'Code source TypeScript et déploiement vérifiés'
      ]
    }
  },
  {
    id: 'niawlou',
    featured: false,
    title: 'NIAWLOU',
    subtitle: 'Mini-application PWA FashionTech · Défi Orange Max It',
    summary:
      'Prototype PWA sénégalais connectant clientes et ateliers de couture vérifiés, avec double espace cliente/atelier, carnet de mensurations et parcours Orange Money.',
    context: 'Équipe',
    role: 'Développement du prototype PWA front-end (équipe NIAWLOU)',
    languages: ['JavaScript', 'HTML/CSS'],
    frameworks: [],
    tools: ['PWA', 'Défi Orange Max It'],
    architecture: 'PWA statique',
    previewKind: 'niawlou',
    previewEyebrow: 'DÉFI ORANGE MAX IT · CODE SOURCE',
    previewHeadline: 'Double parcours Cliente & Atelier de couture',
    previewMetrics: ['Carnet mensurations', 'Suivi commande', 'Parcours Orange Money'],
    links: {
      source: 'https://github.com/yussuf9900/Niawlou-demo'
    },
    caseStudy: {
      overview:
        'Réalisée en équipe pour le Défi Orange Max It, la mini-application PWA NIAWLOU met en relation amateurs de mode africaine et ateliers de couture vérifiés au Sénégal, avec suivi synchronisé entre l’espace cliente et le tableau de bord atelier. L’ancien lien Vercel n’étant plus actif, seul le dépôt source est proposé.',
      highlights: [
        'Double interface synchronisée : Espace Cliente et Espace Atelier',
        'Carnet de mensurations, devis et simulation de règlement Orange Money',
        'Code source public vérifié sur GitHub'
      ]
    }
  },

  // =========================================================================
  // MODULES FORMATION DOCUMENTÉS (regroupés aussi dans #formation)
  // =========================================================================
  {
    id: 'cotipro',
    featured: false,
    title: 'CotiPro — Cotisations',
    subtitle: 'Prototype front-end statique Mobile First',
    summary:
      'Prototype d’interface en pur HTML/CSS conçu en approche Mobile First pour suivre les cotisations au sein d’une classe.',
    context: 'Formation',
    formationModule: 'HTML / CSS',
    role: 'Intégration HTML/CSS responsive Mobile First',
    languages: ['HTML/CSS'],
    frameworks: [],
    tools: ['Mobile First', 'Intégration statique'],
    architecture: 'Prototype statique',
    previewKind: 'formation',
    previewEyebrow: 'FORMATION · HTML / CSS',
    previewHeadline: 'Intégration statique Mobile First',
    previewMetrics: ['HTML5 sémantique', 'CSS3 responsive', 'Zéro framework'],
    links: {
      source: 'https://github.com/yussuf9900/Gestion-Cotisations'
    },
    caseStudy: {
      overview:
        'Module d’intégration HTML/CSS pur consacré au prototypage d’une application de gestion de cotisations collectives, pensée d’abord pour les écrans mobiles sans framework externe.',
      highlights: [
        'Mise en page responsive conçue en Mobile First',
        'HTML et CSS natifs sans dépendance',
        'Dépôt documenté sur GitHub'
      ]
    }
  },
  {
    id: 'leeral-js',
    featured: false,
    title: 'Leeral Énergie (Calculateur JS)',
    subtitle: 'Calculateur Senelec statique · JavaScript natif',
    summary:
      'Application statique de calcul de facture Senelec en JavaScript pur avec routeur par hash, pages modulaires et stockage local IndexedDB — distincte du projet React/Node.js Leeral.',
    context: 'Formation',
    formationModule: 'JavaScript natif',
    role: 'Développement JavaScript modulaire natif et persistance IndexedDB',
    languages: ['JavaScript', 'HTML/CSS'],
    frameworks: [],
    tools: ['IndexedDB', 'Hash Router', 'ES Modules'],
    architecture: 'Modulaire · SPA native',
    image: '/media/projects/leeral-js.webp',
    imageWidth: 1200,
    imageHeight: 750,
    imageAlt: 'Interface du calculateur statique de facture Senelec Leeral Énergie en JavaScript natif',
    links: {
      demo: 'https://leeral.vercel.app/',
      demoLabel: 'Voir la démo',
      source: 'https://github.com/yussuf9900/Leeral'
    },
    caseStudy: {
      overview:
        'Prototype statique développé en JavaScript natif (sans framework) pour estimer une facture Senelec. L’application structure un routeur client par hash, un store applicatif, des services métier et une base IndexedDB locale. Elle est bien distincte de la version full-stack React/Node.js « Leeral » présentée en vitrine.',
      highlights: [
        'Routage côté client par hash et découpage par pages modulaires',
        'Persistance locale côté navigateur via IndexedDB et grille tarifaire JSON',
        'Démo statique en ligne sur Vercel et code source public vérifié'
      ]
    }
  },
  {
    id: 'vtc-php',
    featured: false,
    title: 'Réservation VTC',
    subtitle: 'Application de courses · PHP procédural',
    summary:
      'Application de réservation VTC en PHP procédural découpée en cinq couches fonctionnelles (model, view, controller, service, utils) sans POO.',
    context: 'Formation',
    formationModule: 'PHP procédural',
    role: 'Développement PHP procédural et structuration en couches',
    languages: ['PHP'],
    frameworks: [],
    tools: ['Sessions PHP', 'Web & Console'],
    architecture: 'MVC procédural',
    previewKind: 'formation',
    previewEyebrow: 'FORMATION · PHP PROCÉDURAL',
    previewHeadline: 'Séparation 5 dossiers en PHP procédural',
    previewMetrics: ['model / view / controller', 'service & utils', 'Espace passager & chauffeur'],
    links: {
      source: 'https://github.com/yussuf9900/VTC-PHP-Procedurale'
    },
    caseStudy: {
      overview:
        'Exercice structurant du module PHP procédural : gérer la mise en relation passagers/chauffeurs, les sessions et le calcul des courses tout en séparant strictement données, vues, contrôleurs, services et utilitaires.',
      highlights: [
        'Découpage strict en 5 dossiers (`model`, `view`, `controller`, `service`, `utils`)',
        'Gestion des rôles passager et chauffeur par sessions PHP',
        'Dépôt documenté sur GitHub'
      ]
    }
  },
  {
    id: 'ewallet-php',
    featured: false,
    title: 'E-Wallet Console',
    subtitle: 'Simulateur Mobile Money · PHP CLI',
    summary:
      'Application console PHP simulant un service de portefeuille électronique en deux étapes : socle procédural avec validation stricte puis structuration modulaire.',
    context: 'Formation',
    formationModule: 'PHP procédural',
    role: 'Développement algorithmique et refactoring modulaire en PHP CLI',
    languages: ['PHP'],
    frameworks: [],
    tools: ['CLI', 'Composer autoload'],
    architecture: 'Modulaire',
    previewKind: 'formation',
    previewEyebrow: 'FORMATION · PHP PROCÉDURAL',
    previewHeadline: 'Simulateur Mobile Money en ligne de commande',
    previewMetrics: ['Validation métier', 'Repository / Services', 'Approche progressive'],
    links: {
      source: 'https://github.com/yussuf9900/E-Wallet-PHP'
    },
    caseStudy: {
      overview:
        'Réalisé en deux phases de formation (Sprint A procédural puis Sprint B modulaire), ce simulateur console Mobile Money met l’accent sur la validation des transactions et la séparation entre validation, dépôt de données, services et contrôleur.',
      highlights: [
        'Traitement des opérations de dépôt, transfert et historique en CLI',
        'Découpage en `validator`, `repository`, `services` et `controller`',
        'Code source documenté sur GitHub'
      ]
    }
  },
  {
    id: 'approvisionnement-php',
    featured: false,
    title: 'Ventes & Approvisionnements',
    subtitle: 'Gestion stock & fournisseurs · PHP / PostgreSQL',
    summary:
      'Application web de suivi des approvisionnements, stocks et fournisseurs en PHP procédural connecté à PostgreSQL via PDO.',
    context: 'Formation',
    formationModule: 'PHP procédural',
    role: 'Développement PHP procédural et requêtes SQL PDO PostgreSQL',
    languages: ['PHP'],
    frameworks: [],
    tools: ['PostgreSQL', 'PDO'],
    architecture: 'MVC procédural',
    previewKind: 'formation',
    previewEyebrow: 'FORMATION · PHP PROCÉDURAL',
    previewHeadline: 'Gestion des stocks et PDO PostgreSQL',
    previewMetrics: ['PDO PostgreSQL', 'Suivi fournisseurs', 'MVC procédural'],
    links: {
      source: 'https://github.com/yussuf9900/Gestion-Approvisionnement'
    },
    caseStudy: {
      overview:
        'Application web pédagogique reliant une architecture PHP procédurale structurée à une base PostgreSQL via PDO pour administrer les articles, les fournisseurs et les entrées d’approvisionnement.',
      highlights: [
        'Connexion sécurisée et requêtes paramétrées PDO PostgreSQL',
        'Organisation claire entre configuration base, contrôleurs et vues',
        'Dépôt documenté sur GitHub'
      ]
    }
  },
  {
    id: 'reservations-salles',
    featured: false,
    title: 'Réservation de Salles (ODC-P8)',
    subtitle: 'Gestion de créneaux universitaires · PHP 8 POO',
    summary:
      'Application web PHP 8.3 POO assemblée avec Composer sans framework monolithique : FastRoute, conteneur IoC PHP-DI, Eloquent, PHPUnit et Dockerfile.',
    context: 'Formation',
    formationModule: 'PHP orienté objet',
    role: 'Conception orientée objet SOLID, injection de dépendances, tests et conteneurisation',
    languages: ['PHP'],
    frameworks: [],
    tools: ['FastRoute', 'PHP-DI', 'Docker', 'PHPUnit', 'Composer'],
    architecture: 'Architecture en couches · IoC / SOLID',
    previewKind: 'formation',
    previewEyebrow: 'FORMATION · PHP ORIENTÉ OBJET',
    previewHeadline: 'Front Controller, FastRoute, PHP-DI & Docker',
    previewMetrics: ['Principes SOLID', 'Tests PHPUnit', 'Dockerfile Apache/PHP 8.3'],
    links: {
      source: 'https://github.com/yussuf9900/Reservations-Salles'
    },
    caseStudy: {
      overview:
        'Projet de synthèse PHP orienté objet (ODC-P8) : administration des salles universitaires et réservation de créneaux sans doublon ni chevauchement. Assemblé autour de composants Composer spécialisés (`nikic/fast-route`, `php-di/php-di`, `illuminate/database`, `respect/validation`) et livré avec son Dockerfile.',
      highlights: [
        'Front Controller, routage HTTP explicite (404 / 405) et conteneur IoC PHP-DI',
        'Commandes CLI de migration/seed personnalisées et tests PHPUnit',
        'Image Docker Apache + PHP 8.3 prête à exécuter'
      ]
    }
  },
  {
    id: 'storemanager-pro',
    featured: false,
    title: 'StoreManager Pro (ERP / POS)',
    subtitle: 'Gestion commerciale & RBAC · PHP 8 POO pur',
    summary:
      'Application ERP et point de vente en PHP 8+ POO sans framework externe, intégrant contrôle d’accès RBAC, bascule PostgreSQL/SQLite et 294 assertions de test.',
    context: 'Formation',
    formationModule: 'PHP orienté objet',
    role: 'Architecture Clean Layered MVC, RBAC et persistance résiliente en PHP POO',
    languages: ['PHP'],
    frameworks: [],
    tools: ['PostgreSQL', 'SQLite', 'RBAC', 'PSR-4'],
    architecture: 'Clean Layered MVC',
    previewKind: 'formation',
    previewEyebrow: 'FORMATION · PHP ORIENTÉ OBJET',
    previewHeadline: 'ERP / POS from scratch avec RBAC',
    previewMetrics: ['PHP 8+ POO pur', 'PostgreSQL + fallback SQLite', '294 assertions'],
    links: {
      source: 'https://github.com/yussuf9900/Store-Manager-Pro-POO'
    },
    caseStudy: {
      overview:
        'Application de gestion commerciale (ERP/POS) construite en PHP 8+ orienté objet sans framework ni ORM tiers. Elle implémente une architecture Clean Layered MVC, une matrice de rôles RBAC et une couche de persistance résiliente PostgreSQL avec repli SQLite.',
      highlights: [
        'Architecture en couches PSR-4 sans framework externe',
        'Contrôle d’accès par rôles métier (RBAC)',
        'Résilience base de données PostgreSQL / SQLite et suite de 294 assertions'
      ]
    }
  },
  {
    id: 'php-core',
    featured: false,
    title: 'PHP-Core (yussuf/php-core)',
    subtitle: 'Micro-framework MVC modulaire · Composer',
    summary:
      'Bibliothèque MVC légère en PHP 8.1+ POO publiable via Composer, fournissant routeur HTTP, contrôleur de vues, abstraction Request/Upload, SessionManager et singleton PDO.',
    context: 'Formation',
    formationModule: 'PHP orienté objet',
    role: 'Conception et empaquetage Composer d’un noyau MVC réutilisable',
    languages: ['PHP'],
    frameworks: [],
    tools: ['Composer', 'PDO', 'PSR-4'],
    architecture: 'MVC modulaire',
    previewKind: 'formation',
    previewEyebrow: 'FORMATION · PHP ORIENTÉ OBJET',
    previewHeadline: 'Noyau MVC léger réutilisable (Composer)',
    previewMetrics: ['Router & Controller', 'Request & UploadedFile', 'SessionManager & PDO'],
    links: {
      source: 'https://github.com/yussuf9900/php-core'
    },
    caseStudy: {
      overview:
        'Micro-framework indépendant conçu pour factoriser les briques essentielles d’une application PHP orientée objet (`Controller`, `Router`, `Request`, `UploadedFile`, `SessionManager`, `Database` PDO PostgreSQL/MySQL) dans un paquet Composer PSR-4.',
      highlights: [
        'Composants découplés installables via Composer (`yussuf/php-core`)',
        'Abstraction des requêtes HTTP, uploads sécurisés et gestion de session',
        'Singleton PDO configurable pour PostgreSQL et MySQL'
      ]
    }
  },
  {
    id: 'cours-alygne-auth',
    featured: false,
    title: 'Cours-Alygne Auth',
    subtitle: 'Socle back-end d’authentification · TypeScript',
    summary:
      'Socle pédagogique back-end en TypeScript strict avec Express 5, Sequelize, MySQL, validation Zod, JWT, documentation Swagger et tests Vitest / Supertest.',
    context: 'Formation',
    formationModule: 'Node.js & TypeScript',
    role: 'Développement API TypeScript, sécurité JWT/bcryptjs et tests automatisés',
    languages: ['TypeScript'],
    frameworks: ['Node.js', 'Express'],
    tools: ['MySQL', 'Sequelize', 'JWT', 'Zod', 'Swagger', 'Vitest'],
    architecture: 'Architecture en couches',
    previewKind: 'formation',
    previewEyebrow: 'FORMATION · NODE.JS & TYPESCRIPT',
    previewHeadline: 'API Auth Express 5, JWT, Zod & Vitest',
    previewMetrics: ['route → controller → service → repo', 'JWT & bcryptjs', 'Vitest + Supertest'],
    links: {
      source: 'https://github.com/yussuf9900/cours-lives'
    },
    caseStudy: {
      overview:
        'Socle back-end d’authentification structuré en couches (`route → validation/middlewares → controller → service → repository → model → MySQL`). Utilise Node.js 22+, TypeScript strict, Express 5, Sequelize 6, Zod, JWT, bcryptjs, Pino, Swagger et une suite de tests Vitest/Supertest exécutable sans dépendance MySQL.',
      highlights: [
        'Séparation nette des responsabilités jusqu’à la couche repository',
        'Validation stricte des entrées par Zod et hachage bcryptjs',
        'Documentation Swagger et tests d’intégration Vitest / Supertest'
      ]
    }
  }
];
