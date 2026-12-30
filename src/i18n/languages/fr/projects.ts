export const projectsContent = {
  atelio: {
    title: 'Atelio',
    description:
      "Une API d'intégration qui remplace une v1 sans casser un seul client, et une app mobile de terrain qui ne perd aucun signalement, même hors réseau.",
    detailedDescription:
      "Atelio est une plateforme de terrain Lean fictive. Le projet remplace son API v1, dont les synchronisations perdent et dupliquent des tickets, par une v2 à curseur servie derrière la même adresse, puis ajoute une application mobile pour les équipes d'atelier.",
    categoryText: 'API et application de terrain',
    dateText: 'Décembre 2026',
    imageAltText: "Le point du jour d'Atelio, vu par un chef d'équipe",
    galleryImages: {
      atelioHuddle: {
        alt: "Point du jour d'Atelio : tickets nouveaux, bloqués, à vérifier et supprimés",
        caption:
          'Le point du jour : seulement les tickets qui comptent, les autres réduits à un nombre',
      },
      atelioReport: {
        alt: "Formulaire de signalement d'un écart dans Atelio",
        caption:
          'Le signalement : chaque champ est sauvegardé à la saisie, et envoyé au retour du réseau',
      },
      atelioReference: {
        alt: "Référence interactive de l'API v2 d'Atelio",
        caption: "La référence interactive de l'API, décrite en OpenAPI",
      },
    },
    caseStudy: {
      context:
        "Un groupe agroalimentaire de 40 sites copie ses tickets d'atelier dans son outil de BI par l'API v1 d'Atelio. Chaque matin, les chefs d'équipe passent aussi ces tickets en revue devant un tableau. Atelio, le groupe et toutes les données sont fictifs : le projet montre comment reprendre une API existante sans interrompre ses clients.",
      problem:
        "La v1 pagine par décalage, du plus récent au plus ancien. Si un ticket change ou disparaît pendant une synchronisation, les lignes glissent : des tickets sont perdus ou reçus deux fois, et ceux qui ont été supprimés restent dans l'entrepôt de données. Un seul jeton ouvre tous les sites. Sur le terrain, une zone sans réseau ou un double appui perd un signalement ou l'enregistre deux fois.",
      architectureDecisions: [
        "Un strangler par proxy : la v2 est le seul point d'entrée, sert /v2 et transmet /v1 au service Django sans rien y changer. Les clients migrent appel par appel, et les tests de contrat de la v1 sont rejoués à travers le proxy à chaque modification.",
        "Une synchronisation par curseur : une position sur la date de mise à jour et l'identifiant, jamais un nombre de lignes. Les suppressions sont transmises comme des changements, et la lecture s'arrête à la plus ancienne transaction encore ouverte, pour ne rien manquer de ce qui est validé en retard.",
        "Des clés d'API limitées à une branche de la hiérarchie des sites : cette limite est une condition de la requête SQL, pas un filtre appliqué après coup.",
        "Des règles métier en fonctions pures, sans ports ni adaptateurs : l'architecture hexagonale a été écartée ici, et un ADR dit pourquoi.",
        "Des écritures sûres : l'ETag empêche d'écraser le changement d'un collègue, et une clé d'idempotence fait qu'un signalement envoyé deux fois ne crée qu'un ticket.",
        "L'application Vue n'est qu'un client de la v2, par HTTP. Le brouillon et la file d'envoi vivent dans le navigateur et survivent à un rechargement.",
      ],
      outcome:
        "Sur la même synchronisation, avec les mêmes écritures concurrentes, la v1 perd 23 tickets, en duplique 7 et en garde 10 supprimés ; la v2, aucun. Cette comparaison est aussi un test : la CI échoue si la v2 en compte un seul. Dans l'application, le point du jour de la zone de démonstration montre 14 tickets sur 314. Les deux sont en ligne, sur des offres gratuites, avec des données synthétiques.",
      learnings:
        "La démonstration la plus convaincante est un test que l'on peut relancer : comparer les deux versions sur les mêmes écritures vaut mieux qu'un argumentaire. Le projet a été construit avec des agents de code, et ce qui les rend fiables est dans le dépôt : un glossaire, des décisions écrites, et des vérifications qui disent quoi corriger.",
      diagram: `flowchart LR
  app["Application de terrain<br/>Vue 3"]
  bi["Clients d'intégration<br/>BI"]
  entry["Point d'entrée et API v2<br/>Deno · Hono"]
  v1["API v1<br/>Django"]
  db[("PostgreSQL")]
  app -- "/v2" --> entry
  bi -- "/v1 et /v2" --> entry
  entry -- "/v1 inchangée" --> v1
  entry --> db
  v1 --> db`,
    },
    keyFeatures: {
      reliableSync: {
        title: 'Synchronisation sans perte',
        description:
          'Un curseur opaque et des suppressions transmises : ni ticket perdu, ni doublon, ni ticket fantôme.',
      },
      stranglerProxy: {
        title: 'Migration sans rupture',
        description:
          'La v1 reste servie à la même adresse, avec sa date de fin annoncée et un guide de migration.',
      },
      scopedKeys: {
        title: "Clés d'API limitées",
        description:
          'Chaque clé ne voit que sa branche de sites ; elle se renouvelle et se révoque.',
      },
      offlineReport: {
        title: 'Signalement hors réseau',
        description:
          'La saisie survit à une coupure et à un rechargement, puis part une seule fois.',
      },
      dailyHuddle: {
        title: 'Point du jour',
        description:
          "Le chef d'équipe ne voit que les tickets nouveaux, bloqués, à vérifier ou supprimés depuis le dernier point.",
      },
      observability: {
        title: 'Suivi de bout en bout',
        description:
          "Les traces de l'application et de l'API se rejoignent dans Honeycomb ; les erreurs arrivent dans Sentry.",
      },
    },
    challenges:
      'Remplacer une API dont les défauts sont connus sans casser un seul de ses clients.',
    learnings:
      'Une promesse comme « aucun ticket perdu » se vérifie sur une vraie base, avec des écritures concurrentes.',
  },
  restaurantCockpit: {
    title: 'Restaurant Activation Cockpit',
    description:
      "Un cockpit qui dit à chaque account manager quels restaurants appeler cette semaine, pourquoi, et quoi leur dire. Chaque priorité s'explique.",
    detailedDescription:
      "Un outil interne pour une plateforme de réservation fictive : une chaîne de données complète, de l'ingestion à la liste d'appels, où chaque score est une somme de raisons lisibles.",
    categoryText: 'Outil interne et données',
    dateText: 'Décembre 2026',
    imageAltText:
      "La liste d'appels du cockpit, avec les raisons de chaque priorité",
    galleryImages: {
      restaurantCockpitCallList: {
        alt: "Liste d'appels du cockpit : score, raisons et actions de chaque restaurant",
        caption:
          "La liste d'appels : chaque score est détaillé, avec l'action qui y répond",
      },
      restaurantCockpitEmailDraft: {
        alt: "Brouillon d'e-mail à un restaurant, modifiable avant copie",
        caption:
          "Le brouillon d'e-mail, écrit à partir de faits calculés ; le cockpit n'envoie rien",
      },
      restaurantCockpitCohorts: {
        alt: "Taux d'activation des cohortes mensuelles, en courbe et en tableau",
        caption:
          "Les cohortes : le taux d'activation, et la vérification du seuil qui le définit",
      },
      restaurantCockpitBlockedRestaurants: {
        alt: 'Liste des restaurants bloqués avant leur mise en ligne',
        caption:
          "Les restaurants bloqués, pour l'équipe onboarding, avec ce qui leur manque",
      },
    },
    caseStudy: {
      context:
        'Chez Tablée, une plateforme de réservation fictive, un quart des nouveaux restaurants résilient dans les six mois, la plupart à la fin de leur engagement de trois mois. Le lundi matin, les account managers cherchent dans trois outils qui appeler, et finissent par rappeler celui qui se plaint le plus fort.',
      problem:
        "Il fallait une priorité que l'on puisse expliquer au téléphone : un score opaque ne serait pas suivi. Les données viennent de trois sources, arrivent parfois deux fois ou en retard, et ne désignent pas toujours le même restaurant de la même façon. Dernière contrainte : aucun coût d'hébergement.",
      architectureDecisions: [
        "« Activé » est défini avant d'être calculé : 10 réservations honorées dans les 30 jours suivant la mise en ligne. Les seuils sont des réglages, vérifiés sur l'historique des cohortes.",
        "Un score sans terme caché : la somme des poids des raisons qui s'appliquent, chacune avec ses chiffres et l'action qui y répond. Un modèle appris a été écarté, faute d'historique réel.",
        "Une ingestion idempotente en REST avec NestJS, qui ne fait qu'enregistrer. dbt rapproche ensuite les identités, met en quarantaine ce qu'il ne reconnaît pas, et calcule les indicateurs.",
        "Un reverse ETL en une seule transaction copie ces résultats dans le schéma que lit l'API GraphQL. S'il échoue, le cockpit garde la dernière version valide.",
        "L'IA derrière un port : elle ne reçoit que des faits calculés, ne calcule aucun score et n'envoie rien ; l'API refuse un brouillon qui promet une remise. En production, un rédacteur déterministe tient ce rôle, pour rester à coût zéro.",
        "Les règles d'architecture sont vérifiées par Biome : couches, frontières entre modules et noms des scénarios de test.",
      ],
      outcome:
        "Le cockpit est en ligne, avec quatre points de vue : account manager, team lead, head of sales et équipe onboarding. Chaque nuit, un traitement simule la journée, l'ingère, reconstruit les indicateurs et met à jour le cockpit ; une alerte part s'il échoue. L'historique couvre douze mois de données synthétiques et déterministes : il prouve que la chaîne fonctionne, pas un effet commercial.",
      learnings:
        "Le plus utile a été de définir les mots avant le code : « en ligne » et « activé » ne sont pas le même état, et les confondre fausse tous les chiffres. Une priorité que l'on peut lire raison par raison se discute et se corrige ; une note sur 100, non.",
      diagram: `flowchart LR
  sources["CRM, back-office<br/>et réservations simulés"]
  ingestion["Ingestion REST<br/>NestJS"]
  raw[("Schéma raw")]
  dbt["dbt<br/>identités, score, cohortes"]
  cockpit[("Schéma cockpit")]
  graphql["API GraphQL<br/>NestJS"]
  web["Cockpit<br/>React"]
  sources --> ingestion --> raw --> dbt
  dbt -- "reverse ETL" --> cockpit
  cockpit --> graphql --> web`,
    },
    keyFeatures: {
      explainedPriority: {
        title: 'Priorités expliquées',
        description:
          'Chaque restaurant à appeler vient avec ses raisons, leur poids et une comparaison avec des restaurants similaires.',
      },
      emailDraft: {
        title: "Brouillon d'e-mail",
        description:
          "Un brouillon écrit à partir des faits, à relire et à modifier. Rien n'est enregistré ni envoyé.",
      },
      cohortTracking: {
        title: 'Suivi des cohortes',
        description:
          "Le taux d'activation au jour 37 de chaque cohorte, et l'écart de résiliation qui valide le seuil.",
      },
      dataQuality: {
        title: 'Qualité des données visible',
        description:
          'Les enregistrements impossibles à rapprocher sont mis en quarantaine, comptés et affichés avec leur motif.',
      },
      nightlyBatch: {
        title: 'Traitement de nuit surveillé',
        description:
          'Chaque étape est mesurée dans Grafana Cloud, avec une alerte en cas d’échec ou de silence.',
      },
      infrastructureAsCode: {
        title: 'Infrastructure décrite en code',
        description:
          'Terraform crée la base Neon, le service Render et la supervision, sur des offres gratuites.',
      },
    },
    challenges:
      'Donner une priorité à chaque appel sans jamais produire un chiffre que personne ne sait expliquer.',
    learnings:
      'Définir les mots du métier avant de calculer évite de fausser tous les indicateurs.',
  },
  parentUp: {
    title: 'Parent Up',
    description: 'Plateforme de coordination pour parents séparés.',
    imageAltText: "Aperçu de l'application Parent Up",
    categoryText: 'SaaS Coparentalité',
    dateText: 'Novembre 2025',
    detailedDescription:
      'Application Next.js structurée autour des Organisations Clerk. Elle centralise la messagerie, le calendrier de garde et le suivi des incidents. Inclut une assistance juridique basée sur un moteur RAG.',
    keyFeatures: {
      authentication: {
        title: 'Accès Sécurisé',
        description:
          'Authentification via Clerk avec isolation des données par cellule familiale.',
      },
      organizationManagement: {
        title: 'Structure Familiale',
        description:
          'Modélisation des familles via Clerk Organizations. Partage des ressources entre membres autorisés.',
      },
      invitationFlow: {
        title: 'Flux d’Invitation',
        description:
          'Système automatisé pour inviter le coparent et le cercle de confiance.',
      },
      sharedCalendar: {
        title: 'Calendrier Synchrone',
        description:
          'Suivi des rendez-vous médicaux et scolaires partagé en temps réel.',
      },
      eventManagement: {
        title: 'Planning de Garde',
        description:
          'Configuration des routines et alternances avec rappels automatiques.',
      },
      childInformation: {
        title: 'Dossiers Enfants',
        description:
          'Centralisation des documents santé, scolarité et contacts d’urgence.',
      },
      incidentReporting: {
        title: 'Registre des Incidents',
        description:
          'Journal de suivi horodaté avec stockage de pièces jointes pour historique légal.',
      },
      secureMessaging: {
        title: 'Messagerie Interne',
        description: 'Canal de communication chiffré avec notifications push.',
      },
      trustedCircle: {
        title: 'Cercle de Confiance',
        description:
          'Gestion fine des permissions pour les proches et les intervenants.',
      },
      aiLegalAssistant: {
        title: 'Assistance IA',
        description:
          'Interface de chat pour l’analyse documentaire et l’aide à la décision.',
      },
      dashboard: {
        title: 'Vue Consolidée',
        description:
          'Tableau de bord regroupant les urgences, messages et événements du jour.',
      },
    },
    galleryImages: {
      parentUpAuth: {
        alt: "Écran d'authentification Parent Up",
        caption: "Connexion et gestion de l'accès par famille",
      },
      parentUpInvitation: {
        alt: "Flux d'invitation via Clerk",
        caption: 'Inviter le coparent et le cercle de confiance',
      },
      parentUpDashboard: {
        alt: 'Tableau de bord familial',
        caption: 'Vue synthétique: messages, événements, incidents',
      },
      parentUpProfileFamily: {
        alt: 'Profil famille et enfants',
        caption: 'Informations et membres de la famille',
      },
      parentUpTrustedCircle: {
        alt: 'Gestion du cercle de confiance',
        caption: 'Famille élargie et intervenants',
      },
      parentUpEvents: {
        alt: 'Calendrier des événements partagés',
        caption: 'Activités scolaires, médicales, extrascolaires',
      },
      parentUpEvent2: {
        alt: 'Aperçu calendrier – exemple 2',
        caption: 'Organisation des gardes',
      },
      parentUpEvent3: {
        alt: 'Aperçu calendrier – exemple 3',
        caption: 'Rappels et notifications',
      },
      parentUpMessaging: {
        alt: 'Messagerie sécurisée',
        caption: 'Communication entre coparents',
      },
      parentUpFeedback: {
        alt: 'Feedback et rapports',
        caption: 'Retour et améliorations continues',
      },
    },
    caseStudy: {
      context:
        "Pour des parents séparés, organiser la vie des enfants passe par de nombreux échanges : messages, rendez-vous, documents, et un historique à conserver. Parent Up réunit la messagerie, le calendrier de garde, les dossiers des enfants et le registre des incidents dans une seule application, partagée entre les deux parents et leur cercle de confiance. Conçue et livrée en solo, de l'architecture à la production, chez Teranga Pulse.",
      problem:
        "Chaque famille est un espace fermé : ses messages, ses documents et ses événements ne doivent être visibles que de ses membres, avec des droits différents pour un parent et pour un proche. Les deux parents doivent voir la même information au même moment. Et l'application s'adresse à des personnes souvent sous pression : la sécurité ne doit pas alourdir le parcours.",
      architectureDecisions: [
        'Un monorepo Turborepo et une application Next.js en TypeScript de bout en bout.',
        'Convex comme backend temps réel : les deux parents partagent les mêmes événements et messages, en temps réel.',
        "Les familles modélisées comme des organisations Clerk : l'isolation des données et les permissions reposent sur l'organisation, plutôt que sur un middleware de sécurité écrit à la main.",
        'Des webhooks signés et idempotents entre Clerk et Convex : un événement reçu deux fois ne produit pas deux effets.',
        'Une messagerie sécurisée, des documents à accès restreint et une synchronisation avec Google Calendar.',
        'Un assistant juridique fondé sur le RAG, avec des embeddings, le Vercel AI SDK et OpenAI.',
        'Des formulaires React Hook Form validés par Zod, des tests Vitest, une CI/CD GitHub Actions et le suivi des erreurs avec Sentry.',
      ],
      outcome:
        "Un MVP livré en solo, de l'architecture à la production : authentification et espaces familiaux, invitation du coparent et du cercle de confiance, calendrier partagé, dossiers des enfants, registre des incidents, messagerie et assistant juridique IA.",
      learnings:
        "Confier l'isolation des familles aux organisations Clerk a réduit la complexité du middleware de sécurité et clarifié à qui appartient chaque donnée. Sur un produit où la confiance compte autant, s'appuyer sur un modèle d'accès éprouvé vaut mieux qu'en écrire un.",
      diagram: `flowchart LR
  users["Parents et cercle de confiance"]
  web["Application Next.js<br/>monorepo Turborepo"]
  clerk["Clerk<br/>une organisation par famille"]
  convex["Convex<br/>backend temps réel"]
  gcal["Google Calendar"]
  ai["Assistant juridique<br/>RAG · Vercel AI SDK · OpenAI"]
  users --> web
  web --> clerk
  web <--> convex
  clerk -- "webhooks signés, idempotents" --> convex
  convex --> gcal
  convex --> ai`,
    },
    challenges:
      'Structurer un modèle de données multi-tenants (par famille) tout en maintenant une UX fluide pour des utilisateurs sous pression.',
    learnings:
      "L'utilisation des organisations Clerk réduit la complexité du middleware de sécurité et clarifie l'ownership des données.",
  },
  resumeStudio: {
    title: 'Resume Studio',
    description:
      "Un CV adapté à chaque offre, sans inventer aucune compétence : l'IA au service d'un domaine métier isolé et testé.",
    detailedDescription:
      "Resume Studio transforme les preuves professionnelles qu'un candidat déclare en une analyse de correspondance explicable, puis en un CV adapté à une offre d'emploi, sans jamais inventer de qualification. Le domaine (exigences, couverture, score, preuves) est modélisé en DDD dans des packages séparés pour le domaine, l'application et le moteur de correspondance. Le modèle de langage n'est qu'un adaptateur derrière un port, et il ne sert qu'après avoir été qualifié par des évaluations enregistrées.",
    categoryText: 'IA et DDD',
    dateText: 'Depuis septembre 2026',
    imageAltText: "Page d'accueil de Resume Studio",
    galleryImages: {
      resumeStudioLanding: {
        alt: "Page d'accueil de Resume Studio",
        caption: "L'accueil : le CV et l'offre, sans compte",
      },
      resumeStudioIntake: {
        alt: "Formulaire de Resume Studio : le CV et l'offre d'emploi, par fichier ou texte collé",
        caption: "Le CV et l'offre, la langue du CV, et le quota du jour",
      },
      resumeStudioTailoredResume: {
        alt: 'Aperçu d’un CV adapté dans Resume Studio',
        caption:
          'Le CV adapté, avec le contenu masqué pour tenir sur deux pages et restaurable',
      },
      resumeStudioProcessingPolicy: {
        alt: 'Politique de traitement de Resume Studio, dépliée',
        caption:
          'La politique de traitement versionnée : fournisseur, pays, finalités, données envoyées et conservation',
      },
    },
    caseStudy: {
      context:
        "Un candidat sérieux doit adapter son CV à chaque offre. Resume Studio prend le CV et l'offre d'emploi, puis produit une analyse de correspondance explicable et un CV adapté à cette offre. C'est une démo publique, sans compte : les documents restent dans le navigateur du candidat, et sont supprimés à sa visite suivante après 24 heures, ou tout de suite à sa demande.",
      problem:
        "Un modèle de langage sait reformuler un CV, mais rien ne l'empêche d'y ajouter une compétence que le candidat n'a jamais eue. Il fallait donc que chaque phrase du CV renvoie à un fait fourni par le candidat, que le score s'explique exigence par exigence, et que le modèle reste remplaçable sans affaiblir ces garanties. Deux contraintes de démo publique s'y ajoutent : le contenu professionnel part chez un fournisseur externe, ce qui demande un consentement explicite, et l'usage gratuit doit rester borné.",
      architectureDecisions: [
        "Un langage métier d'abord : le fichier CONTEXT.md définit les termes du domaine (fait du candidat, exigence de l'offre, preuve de correspondance, score), que le code et les tests reprennent mot pour mot.",
        "Un cœur sans framework, en trois packages : le domaine, l'application (cas d'usage et ports) et le moteur de correspondance. Aucun n'importe React, TanStack ni le SDK d'IA ; l'application web n'est qu'un adaptateur.",
        "Des règles d'architecture vérifiées par dependency-cruiser : le domaine ne dépend de rien d'extérieur, le moteur ne connaît aucun fournisseur, seuls les adaptateurs serveur atteignent un modèle de langage, et l'interface ne les atteint qu'à travers la racine de composition.",
        "Un score déterministe : le modèle propose des preuves, mais une preuve ne compte que si elle cite un texte présent à la fois dans l'offre et dans les faits du candidat. Le score se calcule ensuite sans modèle : poids 3, 2 ou 1 selon l'importance de l'exigence, couverture totale, partielle ou nulle.",
        "Le modèle traité comme une dépendance : une configuration (modèle et réglages exacts) ne sert qu'après une évaluation enregistrée du rappel d'extraction, de la fidélité multilingue, de la latence, du coût et de la sûreté de la provenance.",
        'Consentement et quota dans le domaine : le candidat accepte une politique de traitement versionnée avant le premier appel au modèle, un seul fournisseur est actif à la fois, et un quota journalier par réseau, sous un plafond global, est remis à zéro à minuit, heure de Paris.',
      ],
      outcome:
        "La démo est en ligne sur Cloudflare Workers. Le passage à DeepSeek comme fournisseur a suivi la même qualification, et ce sont des enregistrements en échec qui ont montré quoi changer : sans raisonnement, l'extraction retrouvait environ 60 % des exigences d'une offre, contre environ 94 % avec un raisonnement faible ; sur une offre en français, le modèle traduisait en anglais les valeurs des exigences dans 6 rejeux sur 15, ce qui aurait bloqué les candidats francophones. Après correction : 0 sur 15. DeepSeek ne sert en production qu'une fois tous les critères franchis.",
      learnings:
        "Traiter le modèle d'IA comme une dépendance : on le qualifie par des évaluations enregistrées, comme n'importe quel adaptateur, et changer de modèle ou de réglage oblige à le qualifier de nouveau. Une évaluation en échec est un résultat : c'est elle qui a révélé ce que le premier essai avait manqué.",
      diagram: `flowchart LR
  subgraph web["Application web · TanStack Start"]
    ui["Interface et routes API"]
    adapters["Adaptateurs serveur<br/>AI SDK"]
  end
  subgraph core["Cœur, sans framework"]
    app["Application<br/>cas d'usage et ports"]
    domain["Domaine<br/>exigences, couverture, score"]
    engine["Moteur de correspondance<br/>validation des preuves"]
  end
  llm["Modèle qualifié<br/>DeepSeek"]
  ui --> app
  adapters -. ports .-> app
  app --> domain
  app --> engine
  adapters --> llm`,
    },
    keyFeatures: {
      explainableMatchScore: {
        title: 'Score de correspondance explicable',
        description:
          "Chaque exigence de l'offre est pondérée (critique, centrale ou complémentaire) et jugée couverte, partiellement couverte ou non couverte, avec les faits du candidat qui la justifient.",
      },
      noFabrication: {
        title: 'Aucune qualification inventée',
        description:
          'Chaque valeur du CV renvoie à un fait fourni par le candidat. Une compétence voisine est montrée à côté du manque, sans jamais le combler.',
      },
      modelQualification: {
        title: 'Modèle qualifié par évaluation',
        description:
          "Un modèle et ses réglages ne servent qu'après une évaluation enregistrée : rappel d'extraction, fidélité multilingue, latence, coût et sûreté de la provenance.",
      },
      processingConsent: {
        title: 'Consentement versionné',
        description:
          'Le candidat accepte une politique de traitement versionnée avant la première opération du modèle ; tout changement important demande un nouvel accord.',
      },
      dailyQuota: {
        title: 'Quota journalier',
        description:
          'Un nombre de CV gratuits par réseau et par jour, sous un plafond global, remis à zéro à minuit, heure de Paris.',
      },
      architectureRules: {
        title: 'Architecture vérifiée',
        description:
          'Les règles de dépendance entre domaine, application et adaptateurs sont vérifiées automatiquement par dependency-cruiser.',
      },
    },
    challenges:
      "Utiliser un modèle de langage sans le laisser inventer : toute correspondance proposée doit citer un texte présent à la fois dans l'offre et dans les faits du candidat.",
    learnings:
      "Traiter le modèle d'IA comme une dépendance : on le qualifie par des évaluations enregistrées, comme n'importe quel adaptateur, et changer de modèle ou de réglage oblige à le qualifier de nouveau.",
  },
  b2bOrderPlatform: {
    title: 'b2b-order-platform',
    description:
      "Socle d'une plateforme de commandes B2B : une API NestJS en DDD et architecture hexagonale, et un contrat OpenAPI partagé avec le front.",
    detailedDescription:
      "Monorepo Turborepo qui pose les fondations d'une plateforme de commandes B2B. Côté API, chaque module NestJS sépare domaine, application, infrastructure et présentation : le domaine et les cas d'usage restent en TypeScript pur, sans dépendance à Nest. Côté front, une application React et Vite dont les parcours sont orchestrés par des machines XState, avec des types générés depuis le contrat OpenAPI de l'API.",
    categoryText: 'Plateforme B2B',
    dateText: 'Juillet 2026',
    imageAltText: 'Aperçu de b2b-order-platform',
    keyFeatures: {
      isolatedDomain: {
        title: 'Domaine isolé',
        description:
          "Le domaine et les cas d'usage n'importent rien de NestJS ; les contrôleurs restent fins : ils valident, appellent un cas d'usage et traduisent les erreurs.",
      },
      apiContract: {
        title: "Contrat d'API vérifié",
        description:
          "L'API possède le contrat OpenAPI ; les types du front en sont générés, et une vérification échoue dès qu'ils sont périmés.",
      },
      hardenedApi: {
        title: 'API durcie',
        description:
          "En-têtes de sécurité Helmet, limitation de débit, validation Zod des requêtes, format d'erreur stable et configuration validée au démarrage.",
      },
      frontendStateMachines: {
        title: "Parcours en machines d'états",
        description:
          'Les parcours du front sont des machines XState indépendantes du framework, branchées sur React par des hooks.',
      },
    },
    challenges:
      "Garder NestJS à la périphérie : décorateurs et injection restent dans la présentation et l'infrastructure, pour que les règles métier se testent sans démarrer le framework.",
    learnings:
      "Un contrat d'API généré puis vérifié supprime toute une classe de bugs entre le front et le back.",
  },
  codeHaven: {
    title: 'Code Haven',
    description: "Une plateforme d'apprentissage pour les futurs développeurs.",
    imageAltText: 'Image du projet Code Haven',
    categoryText: 'Application Web',
    dateText: '2024',
    detailedDescription:
      "Code Haven est une initiative visant à fournir une plateforme d'apprentissage complète et interactive pour les développeurs en herbe et confirmés. Elle propose des cours structurés, des exercices pratiques et un suivi personnalisé.",
    keyFeatures: {
      authentication: {
        title: 'Authentification avec Auth.js',
        description:
          'Authentification sécurisée via un lien magique ou Google.',
      },
      dashboard: {
        title: 'Tableau de Bord',
        description:
          'Tableau de bord avec des fonctionnalités de suivi et de gestion des cours.',
      },
      userManagement: {
        title: 'Gestion des Utilisateurs',
        description: 'Gestion des utilisateurs avec des rôles différents.',
      },
      contentEditing: {
        title: 'Édition de Contenu',
        description:
          'Édition de contenu avec des fonctionnalités de suivi et de gestion des cours.',
      },
      progressCalculation: {
        title: 'Calcul de Progression',
        description:
          'Calcul de progression avec des fonctionnalités de suivi et de gestion des cours.',
      },
      studentDashboard: {
        title: 'Tableau de Bord Étudiant',
        description:
          'Tableau de bord étudiant avec des fonctionnalités de suivi et de gestion des cours.',
      },
      teacherMode: {
        title: 'Mode Enseignant',
        description:
          'Mode enseignant avec des fonctionnalités de suivi et de gestion des cours.',
      },
      createNewCourses: {
        title: 'Création de Cours',
        description:
          'Création de cours avec des fonctionnalités de suivi et de gestion des cours.',
      },
      createNewChapters: {
        title: 'Création de Chapitres',
        description:
          'Création de chapitres avec des fonctionnalités de suivi et de gestion des cours.',
      },
      dragAndDrop: {
        title: 'Glisser-Déposer',
        description:
          'Glisser-déposer pour organiser les cours et les chapitres.',
      },
      uploadThing: {
        title: 'Intégration UploadThing',
        description: "Intégration d'UploadThing pour le stockage des vidéos.",
      },
      mux: {
        title: 'Intégration Mux',
        description: "Intégration d'Mux pour le stockage des vidéos.",
      },
      hlsPlayer: {
        title: 'Lecteur HLS',
        description: 'Lecteur HLS pour la lecture des vidéos.',
      },
      richTextEditor: {
        title: 'Éditeur de Texte Riche',
        description: 'Éditeur de texte riche pour la création de cours.',
      },
    },
    galleryImages: {
      codeHavenAuth: {
        alt: "Texte alternatif pour l'image d'authentification de CodeHaven",
        caption: "Légende pour l'image d'authentification",
      },
      codeHavenCourses: {
        alt: "Texte alternatif pour l'image des cours de CodeHaven",
        caption: "Légende pour l'image des cours",
      },
      codeHavenCourse: {
        alt: "Texte alternatif pour l'image d'un cours spécifique de CodeHaven",
        caption: "Légende pour l'image d'un cours",
      },
      codeHavenPreview: {
        alt: "Texte alternatif pour l'aperçu d'un cours CodeHaven",
        caption: "Légende pour l'image d'aperçu",
      },
      codeHavenProtected: {
        alt: 'Texte alternatif pour une page protégée de CodeHaven',
        caption: "Légende pour l'image d'une page protégée",
      },
      codeHavenStudentDashboard: {
        alt: 'Texte alternatif pour le tableau de bord étudiant de CodeHaven',
        caption: 'Légende pour le tableau de bord étudiant',
      },
      codeHavenTeacherDashboard: {
        alt: 'Texte alternatif pour le tableau de bord enseignant de CodeHaven',
        caption: 'Légende pour le tableau de bord enseignant',
      },
      codeHavenEditCourse: {
        alt: "Texte alternatif pour la page d'édition de cours de CodeHaven",
        caption: "Légende pour la page d'édition de cours",
      },
    },
    challenges:
      'Le principal défi a été de concevoir une expérience utilisateur à la fois riche et intuitive pour différents niveaux de compétence.',
    learnings:
      "Ce projet a renforcé l'importance d'une architecture modulaire et de tests continus pour assurer la qualité.",
  },
  afrikaZon: {
    title: 'AfrikaZon',
    description:
      "Une plateforme e-commerce où l'on peut acheter des vêtements africains.",
    imageAltText: 'Image du projet AfrikaZon',
    categoryText: 'Plateforme E-commerce',
    dateText: '2024',
    detailedDescription:
      "AfrikaZon connecte les créateurs de mode africaine avec un marché global. La plateforme met l'accent sur l'authenticité et la promotion des talents locaux.",
    keyFeatures: {
      authentication: {
        title: 'Authentification',
        description:
          'Authentification sécurisée via email et mot de passe avec one-time password.',
      },
      checkout: {
        title: 'Processus de Paiement',
        description: 'Processus de paiement sécurisé via Stripe.',
      },
      productDisplay: {
        title: 'Affichage des Produits',
        description:
          'Affichage des produits avec des fonctionnalités de recherche et de tri.',
      },
      cart: {
        title: "Panier d'Achat",
        description:
          "Panier d'achat avec des fonctionnalités de gestion des produits.",
      },
      paymentProcessing: {
        title: 'Traitement des Paiements',
        description: 'Traitement des paiements sécurisé via Stripe.',
      },
      shipping: {
        title: 'Gestion des Expéditions',
        description:
          'Gestion des expéditions avec des fonctionnalités de suivi.',
      },
      orderManagement: {
        title: 'Gestion des Commandes',
        description: 'Gestion des commandes avec des fonctionnalités de suivi.',
      },
      inventoryManagement: {
        title: "Gestion d'Inventaire",
        description: "Gestion d'inventaire avec des fonctionnalités de suivi.",
      },
      customerSupport: {
        title: 'Support Client',
        description: 'Support client lié aux commandes.',
      },
      roleManagement: {
        title: 'Gestion des Rôles',
        description:
          'Gestion des rôles (admin, client) avec des fonctionnalités de suivi.',
      },
    },
    galleryImages: {
      afrikaZonHomePage: {
        alt: "Page d'accueil d'AfrikaZon : la nouvelle collection et les premiers produits",
        caption: "La page d'accueil, avec la nouvelle collection",
      },
      afrikaZonSearch: {
        alt: "Recherche d'AfrikaZon : filtres par groupe, taille, couleur, catégorie et prix",
        caption: 'La recherche, avec ses filtres',
      },
      afrikaZonCart: {
        alt: "Panier d'AfrikaZon, avec le récapitulatif de la commande",
        caption: 'Le panier, avant le paiement',
      },
      afrikaZonFavorites: {
        alt: "Favoris d'AfrikaZon, avec un article à ajouter au panier",
        caption: 'Les favoris',
      },
      afrikaZonLogin: {
        alt: 'Connexion à AfrikaZon, par lien envoyé par e-mail ou avec Google',
        caption: 'La connexion, sans mot de passe',
      },
      afrikaZonAdmin: {
        alt: "Administration d'AfrikaZon : ventes, revenus et gestion du catalogue",
        caption: "L'administration de la boutique",
      },
    },
    challenges:
      "L'intégration logistique pour une livraison internationale fiable a été un défi majeur.",
    learnings:
      "L'importance de comprendre les nuances culturelles et les attentes des utilisateurs sur différents marchés.",
  },
  samouraStore: {
    title: 'Samoura Store',
    description:
      "Une plateforme e-commerce où l'on peut acheter des vêtements.",
    imageAltText: 'Image du projet Samoura Store',
    categoryText: 'Boutique E-commerce',
    dateText: '2023',
    detailedDescription:
      "Samoura Store est une boutique en ligne moderne offrant une sélection de vêtements et accessoires. L'accent est mis sur une expérience d'achat rapide et agréable.",
    keyFeatures: {
      productDisplay: {
        title: 'Catalogue Produits Dynamique',
        description:
          'Présentation attrayante des produits avec filtres et options de tri avancées.',
      },
      cart: {
        title: "Panier d'Achat Intelligent",
        description:
          'Gestion facile du panier et recommandations personnalisées.',
      },
    },
    challenges:
      "Optimiser les performances d'affichage pour un grand catalogue de produits.",
    learnings:
      "Les techniques de mise en cache et de chargement progressif sont cruciales pour l'e-commerce.",
  },
  cms: {
    title: 'CMS e-commerce',
    description:
      'Une plateforme où tu peux créer, éditer et supprimer du contenu.',
    imageAltText: 'Image du projet CMS',
    categoryText: 'Outil de Productivité',
    dateText: '2023',
    detailedDescription:
      "Ce CMS a été développé pour offrir une solution flexible et puissante pour la gestion de contenu web. Il permet une personnalisation poussée et une interface d'administration intuitive.",
    keyFeatures: {
      userManagement: {
        title: 'Gestion des Rôles Utilisateurs',
        description:
          "Contrôle d'accès granulaire basé sur les rôles pour la sécurité et la collaboration.",
      },
      contentEditing: {
        title: 'Éditeur WYSIWYG Avancé',
        description:
          'Création et modification de contenu riche sans nécessiter de compétences techniques.',
      },
    },
    challenges:
      'Assurer la sécurité des données et prévenir les vulnérabilités courantes des CMS.',
    learnings:
      "Une conception d'API bien pensée est essentielle pour l'extensibilité et l'intégration tierce.",
  },
  terralhub: {
    title: 'Terral Hub',
    description: `TerralHub est une plateforme innovante conçue pour les agriculteurs sénégalais. Elle leur permet de trouver facilement des entrepôts sécurisés à proximité pour stocker leurs récoltes après la moisson, contribuant ainsi à réduire significativement les pertes post-récolte. La plateforme facilite également la mise en relation avec des transporteurs fiables pour acheminer les produits agricoles vers les lieux de stockage. Les agriculteurs peuvent effectuer des paiements d'acomptes pour les réservations d'entrepôts et de transport via PayDunya, et suivre en temps réel la capacité disponible des entrepôts.`,
    imageAltText: 'Aperçu de la plateforme TerralHub',
    categoryText: 'Plateforme Logistique',
    dateText: 'Mai 2025',
    detailedDescription: `TerralHub vise à révolutionner la chaîne d'approvisionnement agricole au Sénégal en connectant directement les agriculteurs aux solutions de stockage et de transport. En réduisant les pertes post-récolte et en optimisant la logistique, la plateforme contribue à améliorer les revenus des agriculteurs et à renforcer la sécurité alimentaire. Elle intègre un système de paiement sécurisé et offre une visibilité en temps réel sur les capacités de stockage, permettant une planification efficace.`,
    keyFeatures: {
      userManagement: {
        title: 'Gestion des Comptes Utilisateurs',
        description:
          "Comptes sécurisés pour agriculteurs, propriétaires d'entrepôts et transporteurs, avec profils personnalisés.",
      },
      roleManagement: {
        title: 'Gestion des Rôles et Permissions',
        description:
          "Attribution de rôles spécifiques (agriculteur, entrepôt, transporteur, admin) avec des droits d'accès adaptés.",
      },
      warehouseSearchAndBooking: {
        title: "Recherche et Réservation d'Entrepôts",
        description:
          "Localisation facile d'entrepôts disponibles, consultation des détails (capacité, prix, services) et réservation en ligne.",
      },
      transporterSearchAndBooking: {
        title: 'Recherche et Réservation de Transporteurs',
        description:
          'Mise en relation avec des transporteurs vérifiés, demande de devis et réservation de services de transport.',
      },
      realTimeWarehouseMonitoring: {
        title: 'Suivi en Temps Réel de la Capacité des Entrepôts',
        description:
          "Visualisation en direct de l'espace de stockage disponible dans les entrepôts partenaires.",
      },
      securePaymentGateway: {
        title: 'Passerelle de Paiement Sécurisée (PayDunya)',
        description:
          "Paiement d'acomptes et de services via PayDunya, avec suivi des transactions.",
      },
      inventoryTrackingForFarmers: {
        title: 'Suivi des Stocks et Gestion',
        description:
          'Outils pour les agriculteurs pour suivre leurs stocks entreposés et pour les entrepôts pour gérer leur inventaire.',
      },
      pwaSupport: {
        title: 'Support Progressive Web App (PWA)',
        description:
          'Accès facile et fonctionnalités hors-ligne via une PWA installable sur mobile et bureau.',
      },
      adminDashboard: {
        title: 'Tableau de Bord Administrateur',
        description:
          'Interface complète pour la gestion de la plateforme, des utilisateurs, des transactions et des litiges.',
      },
    },
    galleryImages: {
      terralHubLogin: {
        alt: 'Page de connexion de TerralHub',
        caption: 'Accès sécurisé à la plateforme TerralHub',
      },
      terralHubLogistics: {
        alt: 'Interface de logistique de TerralHub',
        caption: 'Gestion des opérations logistiques',
      },
      terralHubCompaniesList: {
        alt: 'Liste des entreprises partenaires sur TerralHub',
        caption: 'Partenaires de confiance pour le stockage et transport',
      },
      terralHubCompanyDetails: {
        alt: "Détails d'une entreprise sur TerralHub",
        caption: 'Informations complètes sur les partenaires',
      },
      terralHubWarehousesList: {
        alt: 'Liste des entrepôts disponibles sur TerralHub',
        caption: "Trouve l'entrepôt idéal pour tes récoltes",
      },
      terralHubWarehouseDetails: {
        alt: "Détails d'un entrepôt sur TerralHub",
        caption: 'Capacité, services et tarifs des entrepôts',
      },
      terralHubWarehousesListMapInfo: {
        alt: 'Carte des entrepôts sur TerralHub',
        caption: 'Localisation géographique des entrepôts',
      },
      terralHubAboutUs: {
        alt: 'Page À Propos de TerralHub',
        caption: "Notre mission pour l'agriculture sénégalaise",
      },
    },
    challenges:
      'Développer une solution robuste et accessible pour des utilisateurs avec différents niveaux de maîtrise technologique, tout en assurant la sécurité des transactions et la fiabilité des informations logistiques.',
    learnings:
      "L'importance d'une conception centrée sur l'utilisateur et d'une collaboration étroite avec les acteurs du secteur agricole pour répondre au mieux à leurs besoins spécifiques.",
  },
  avionics: {
    title: 'Avionics',
    description: 'Moteur de réservation de vols à haute disponibilité.',
    detailedDescription:
      "Système critique conçu en architecture hexagonale avec Effect-TS. Sépare strictement le domaine pur de l'infrastructure pour garantir un comportement déterministe sous forte charge.",
    categoryText: 'Système Distribué',
    dateText: 'Mars 2026',
    imageAltText: "Interface d'Avionics",
    keyFeatures: {
      monorepoArchitecture: {
        title: 'Monorepo Turborepo',
        description:
          'Partage de types et de logique métier entre services via catalogs pnpm.',
      },
      frameworkAgnosticUi: {
        title: 'UI "Dumb" & XState',
        description:
          "Les composants React se limitent à l'affichage aveugle. Toute la logique, et le workflows de réservation complexes, sont orchestrés par des machines d'états déterministes (XState).",
      },
      effectResilience: {
        title: 'Résilience via Effect',
        description:
          'Gestion déclarative des pannes réseau et encodage des erreurs dans le système de types.',
      },
      propertyBasedTesting: {
        title: 'Property-Based Testing',
        description:
          'Validation des invariants via fast-check pour couvrir les cas limites.',
      },
      nativeDi: {
        title: 'Injection de Dépendances',
        description:
          'Utilisation du compilateur Effect pour injecter les services sans decorators.',
      },
      parseDontValidate: {
        title: 'API Incassable & OpenAPI',
        description:
          'Approche "Parse, don\'t validate" propulsée par @effect/platform. Les endpoints ne lâchent aucun throw : chaque erreur métier mappe automatiquement vers les bons statuts HTTP d\'une documentation Scalar vivante.',
      },
    },
    challenges:
      "Passer d'une approche orientée objet classique à une architecture 100% fonctionnelle pour garantir l'atomicité des réservations.",
    learnings:
      "Le traitement de l'échec comme un contrat de type (et non une exception) rend le système prédictible et facile à tester.",
  },
} as const;
