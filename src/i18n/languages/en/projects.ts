import type { TranslationOf } from '@/i18n/translation';
import type { projectsContent as french } from '@/i18n/languages/fr/projects';

export const projectsContent = {
  atelio: {
    title: 'Atelio',
    description:
      'An integration API that replaces a v1 without breaking a single client, and a mobile shop-floor app that never loses a report, even offline.',
    detailedDescription:
      'Atelio is a fictional Lean shop-floor platform. The project replaces its v1 API, whose syncs lose and duplicate tickets, with a cursor-based v2 behind the same address, then adds a mobile app for shop-floor teams.',
    categoryText: 'API and shop-floor app',
    dateText: 'December 2026',
    imageAltText: 'Atelio’s daily huddle, as a team lead sees it',
    galleryImages: {
      atelioHuddle: {
        alt: 'Atelio’s daily huddle: new, stalled, to verify and deleted tickets',
        caption:
          'The daily huddle: only the tickets that matter, the rest reduced to a count',
      },
      atelioReport: {
        alt: 'Form to report a deviation in Atelio',
        caption:
          'The report: every field is saved as it is typed, and sent when the network returns',
      },
      atelioReference: {
        alt: 'Interactive reference of Atelio’s v2 API',
        caption: 'The interactive API reference, described in OpenAPI',
      },
    },
    caseStudy: {
      context:
        'A food-industry group with 40 sites copies its shop-floor tickets into its BI through Atelio’s v1 API. Every morning, team leads also review those tickets at a board. Atelio, the group and all the data are fictional: the project shows how to take over an existing API without interrupting its clients.',
      problem:
        'v1 pages by offset, latest first. When a ticket changes or disappears during a sync, the rows shift: tickets are lost or received twice, and deleted ones stay in the warehouse. A single token opens every site. On the shop floor, a dead zone or a double tap loses a report or records it twice.',
      architectureDecisions: [
        'A strangler by proxy: v2 is the only entry point, serves /v2 and forwards /v1 to the Django service unchanged. Clients migrate call by call, and v1’s contract tests are replayed through the proxy on every change.',
        'A sync by cursor: a position over the update time and the id, never a row count. Deletions are sent as changes, and reading stops at the oldest transaction still open, so that nothing committed late is missed.',
        'API keys scoped to a branch of the site hierarchy: the scope is a condition of the SQL query, not a filter applied afterwards.',
        'Business rules as pure functions, without ports or adapters: hexagonal architecture was set aside here, and an ADR says why.',
        'Safe writes: the ETag keeps anyone from overwriting a colleague’s change, and an idempotency key makes a report sent twice a single ticket.',
        'The Vue app is only a client of v2, over HTTP. The draft and the send queue live in the browser and survive a reload.',
      ],
      outcome:
        'On the same sync, with the same concurrent writes, v1 loses 23 tickets, duplicates 7 and keeps 10 deleted ones; v2, none. That comparison is also a test: CI fails if v2 counts a single one. In the app, the demonstration zone’s huddle shows 14 tickets out of 314. Both are live, on free plans, with synthetic data.',
      learnings:
        'The most convincing demonstration is a test anyone can run again: comparing both versions on the same writes beats any pitch. The project was built with coding agents, and what makes them reliable is in the repository: a glossary, written decisions, and checks that say what to fix.',
      diagram: `flowchart LR
  app["Shop-floor app<br/>Vue 3"]
  bi["Integration clients<br/>BI"]
  entry["Entry point and v2 API<br/>Deno · Hono"]
  v1["v1 API<br/>Django"]
  db[("PostgreSQL")]
  app -- "/v2" --> entry
  bi -- "/v1 and /v2" --> entry
  entry -- "/v1 unchanged" --> v1
  entry --> db
  v1 --> db`,
    },
    keyFeatures: {
      reliableSync: {
        title: 'Lossless sync',
        description:
          'An opaque cursor and reported deletions: no lost ticket, no duplicate, no ghost ticket.',
      },
      stranglerProxy: {
        title: 'Migration without a break',
        description:
          'v1 is still served at the same address, with an announced end date and a migration guide.',
      },
      scopedKeys: {
        title: 'Scoped API keys',
        description:
          'Each key sees its own branch of sites only; it can be rotated and revoked.',
      },
      offlineReport: {
        title: 'Offline reports',
        description:
          'What was typed survives a network cut and a reload, then is sent exactly once.',
      },
      dailyHuddle: {
        title: 'Daily huddle',
        description:
          'The team lead sees only the tickets that are new, stalled, to verify or deleted since the last huddle.',
      },
      observability: {
        title: 'End-to-end tracing',
        description:
          'Traces from the app and the API meet in Honeycomb; errors land in Sentry.',
      },
    },
    challenges:
      'Replacing an API with known flaws without breaking a single one of its clients.',
    learnings:
      'A promise such as “no lost ticket” is checked on a real database, with concurrent writes.',
  },
  restaurantCockpit: {
    title: 'Restaurant Activation Cockpit',
    description:
      'A cockpit that tells each account manager which restaurants to call this week, why, and what to say. Every priority can be explained.',
    detailedDescription:
      'An internal tool for a fictional booking platform: a complete data pipeline, from ingestion to the call list, where every score is a sum of readable reasons.',
    categoryText: 'Internal tool and data',
    dateText: 'December 2026',
    imageAltText:
      'The cockpit’s call list, with the reasons behind each priority',
    galleryImages: {
      restaurantCockpitCallList: {
        alt: 'The cockpit’s call list: score, reasons and actions for each restaurant',
        caption:
          'The call list: every score is broken down, with the action that answers it',
      },
      restaurantCockpitEmailDraft: {
        alt: 'Draft email to a restaurant, editable before copying',
        caption:
          'The draft email, written from computed facts; the cockpit sends nothing',
      },
      restaurantCockpitCohorts: {
        alt: 'Activation rate of the monthly cohorts, as a chart and a table',
        caption:
          'The cohorts: the activation rate, and the check of the threshold that defines it',
      },
      restaurantCockpitBlockedRestaurants: {
        alt: 'List of restaurants blocked before going live',
        caption:
          'The blocked restaurants, for the onboarding team, with what each one misses',
      },
    },
    caseStudy: {
      context:
        'At Tablée, a fictional booking platform, a quarter of new restaurants cancel within six months, most of them when their three-month commitment ends. On Monday mornings, account managers search three tools for whom to call, and end up calling whoever complains loudest.',
      problem:
        'The priority had to be one you can explain over the phone: nobody would follow an opaque score. The data comes from three sources, sometimes arrives twice or late, and does not always name the same restaurant the same way. One last constraint: no hosting cost.',
      architectureDecisions: [
        '“Activated” is defined before it is computed: 10 seated bookings within 30 days of going live. The thresholds are settings, checked against the history of the cohorts.',
        'A score with no hidden term: the sum of the weights of the reasons that apply, each with its numbers and the action that answers it. A learned model was set aside, for lack of real history.',
        'Idempotent REST ingestion with NestJS, which only lands records. dbt then resolves identities, quarantines what it cannot match, and computes the metrics.',
        'A reverse ETL in a single transaction copies those results into the schema the GraphQL API reads. If it fails, the cockpit keeps the last valid version.',
        'The AI behind a port: it receives computed facts only, computes no score and sends nothing; the API refuses a draft that promises a discount. In production, a deterministic writer plays that part, to stay at zero cost.',
        'Architecture rules checked by Biome: layers, module boundaries and the names of test scenarios.',
      ],
      outcome:
        'The cockpit is live, with four points of view: account manager, team lead, head of sales and onboarding team. Every night, a batch simulates the day, ingests it, rebuilds the metrics and updates the cockpit; an alert goes out if it fails. The history covers twelve months of synthetic, deterministic data: it proves that the pipeline works, not a business effect.',
      learnings:
        'The most useful step was defining the words before the code: “live” and “activated” are not the same state, and mixing them up skews every figure. A priority you can read reason by reason can be discussed and corrected; a mark out of 100 cannot.',
      diagram: `flowchart LR
  sources["Simulated CRM,<br/>back office and bookings"]
  ingestion["REST ingestion<br/>NestJS"]
  raw[("raw schema")]
  dbt["dbt<br/>identities, score, cohorts"]
  cockpit[("cockpit schema")]
  graphql["GraphQL API<br/>NestJS"]
  web["Cockpit<br/>React"]
  sources --> ingestion --> raw --> dbt
  dbt -- "reverse ETL" --> cockpit
  cockpit --> graphql --> web`,
    },
    keyFeatures: {
      explainedPriority: {
        title: 'Explained priorities',
        description:
          'Each restaurant to call comes with its reasons, their weight and a comparison with similar restaurants.',
      },
      emailDraft: {
        title: 'Draft email',
        description:
          'A draft written from the facts, to review and edit. Nothing is stored or sent.',
      },
      cohortTracking: {
        title: 'Cohort tracking',
        description:
          'Each cohort’s activation rate at day 37, and the churn gap that validates the threshold.',
      },
      dataQuality: {
        title: 'Visible data quality',
        description:
          'Records that cannot be matched are quarantined, counted and shown with their reason.',
      },
      nightlyBatch: {
        title: 'Monitored nightly batch',
        description:
          'Every step is measured in Grafana Cloud, with an alert on failure or silence.',
      },
      infrastructureAsCode: {
        title: 'Infrastructure as code',
        description:
          'Terraform creates the Neon database, the Render service and the monitoring, on free plans.',
      },
    },
    challenges:
      'Giving every call a priority without ever producing a figure nobody can explain.',
    learnings:
      'Defining the business terms before computing anything keeps every metric right.',
  },
  parentUp: {
    title: 'Parent Up',
    description: 'Coordination platform for separated parents.',
    imageAltText: 'Parent Up application preview',
    categoryText: 'Co-Parenting Platform',
    dateText: 'November 2025',
    detailedDescription:
      'Next.js application built on Clerk Organizations. Centralizes messaging, custody schedules, and incident tracking. Features an AI legal assistant powered by RAG.',
    keyFeatures: {
      authentication: {
        title: 'Secure Access',
        description:
          'Clerk-based authentication with family-level data isolation.',
      },
      organizationManagement: {
        title: 'Family Structure',
        description:
          'Data modeling using Clerk Organizations for consistent member access.',
      },
      invitationFlow: {
        title: 'Co-parent Invitation Flow',
        description:
          'Invite the co-parent and trusted circle members with Clerk-managed invitations.',
      },
      sharedCalendar: {
        title: 'Shared Calendar',
        description:
          'Calendar for school, medical, and extracurricular activities synchronized within the family.',
      },
      eventManagement: {
        title: 'Event and Custody Management',
        description:
          'Plan custody schedules, events, routines with notifications and reminders.',
      },
      childInformation: {
        title: 'Child Information Sheets',
        description:
          'Health, school, sizes, contacts, and documents accessible to authorized members.',
      },
      incidentReporting: {
        title: 'Incident Logs',
        description:
          'Timestamped tracking with attachments for legal record-keeping.',
      },
      secureMessaging: {
        title: 'Secure Messaging',
        description:
          'Communication between co-parents and trusted circle with notifications and attachments.',
      },
      trustedCircle: {
        title: 'Trusted Circle Management',
        description:
          'Manage extended family and caregivers with adjustable access rights.',
      },
      aiLegalAssistant: {
        title: 'AI Assistant',
        description: 'Document analysis and decision support interface.',
      },
      dashboard: {
        title: 'Family Dashboard',
        description:
          'Consolidated view of messages, events, incidents, and child info.',
      },
    },
    galleryImages: {
      parentUpAuth: {
        alt: 'Parent Up authentication screen',
        caption: 'Family-scoped access control',
      },
      parentUpInvitation: {
        alt: 'Clerk invitation flow',
        caption: 'Invite co-parent and trusted members',
      },
      parentUpDashboard: {
        alt: 'Family dashboard',
        caption: 'Messages, events, incidents overview',
      },
      parentUpProfileFamily: {
        alt: 'Family and children profile',
        caption: 'Family info and members',
      },
      parentUpTrustedCircle: {
        alt: 'Trusted circle management',
        caption: 'Extended family and caregivers',
      },
      parentUpEvents: {
        alt: 'Shared events calendar',
        caption: 'School, medical, extracurricular activities',
      },
      parentUpEvent2: {
        alt: 'Calendar preview – example 2',
        caption: 'Custody organization',
      },
      parentUpEvent3: {
        alt: 'Calendar preview – example 3',
        caption: 'Reminders and notifications',
      },
      parentUpMessaging: {
        alt: 'Secure messaging',
        caption: 'Communication between co-parents',
      },
      parentUpFeedback: {
        alt: 'Feedback and reports',
        caption: 'Continuous improvements and reporting',
      },
    },
    caseStudy: {
      context:
        'For separated parents, organising their children’s lives means many exchanges: messages, appointments, documents, and a history to keep. Parent Up brings messaging, the custody calendar, children’s records and the incident log into one app, shared between both parents and their trusted circle. Designed and shipped solo, from architecture to production, at Teranga Pulse.',
      problem:
        'Each family is a closed space: its messages, documents and events must be visible to its members only, with different rights for a parent and for a relative. Both parents must see the same information at the same time. And the app serves people who are often under pressure: security must not weigh down the experience.',
      architectureDecisions: [
        'A Turborepo monorepo and a Next.js app in TypeScript end to end.',
        'Convex as the real-time backend: both parents share the same events and messages, in real time.',
        'Families modelled as Clerk organizations: data isolation and permissions rest on the organization, rather than on hand-written security middleware.',
        'Signed, idempotent webhooks between Clerk and Convex: an event received twice does not take effect twice.',
        'Secure messaging, restricted-access documents and Google Calendar sync.',
        'An AI legal assistant built on RAG, with embeddings, the Vercel AI SDK and OpenAI.',
        'React Hook Form forms validated with Zod, Vitest tests, GitHub Actions CI/CD and error tracking with Sentry.',
      ],
      outcome:
        'An MVP shipped solo, from architecture to production: authentication and family spaces, inviting the co-parent and the trusted circle, a shared calendar, children’s records, an incident log, messaging and an AI legal assistant.',
      learnings:
        'Handing family isolation to Clerk organizations reduced security middleware complexity and made clear who owns each piece of data. On a product where trust matters this much, relying on a proven access model beats writing one.',
      diagram: `flowchart LR
  users["Parents and trusted circle"]
  web["Next.js app<br/>Turborepo monorepo"]
  clerk["Clerk<br/>one organization per family"]
  convex["Convex<br/>real-time backend"]
  gcal["Google Calendar"]
  ai["AI legal assistant<br/>RAG · Vercel AI SDK · OpenAI"]
  users --> web
  web --> clerk
  web <--> convex
  clerk -- "signed, idempotent webhooks" --> convex
  convex --> gcal
  convex --> ai`,
    },
    challenges:
      'Architecting a multi-tenant family model while maintaining a seamless UX for users in high-stress situations.',
    learnings:
      'Clerk Organizations significantly reduce security middleware complexity and clarify data ownership.',
  },
  resumeStudio: {
    title: 'Resume Studio',
    description:
      'A resume tailored to each job posting, without inventing a single skill: AI serving an isolated, tested business domain.',
    detailedDescription:
      'Resume Studio turns the professional evidence a candidate declares into an explainable match analysis, then into a resume tailored to one job posting, without ever fabricating a qualification. The domain (requirements, coverage, score, evidence) is modelled with DDD in separate packages for the domain, the application and the matching engine. The language model is just an adapter behind a port, and it is only used once it has been qualified by recorded evaluations.',
    categoryText: 'AI and DDD',
    dateText: 'Since September 2026',
    imageAltText: 'Resume Studio landing page',
    galleryImages: {
      resumeStudioLanding: {
        alt: 'Resume Studio landing page',
        caption: 'The landing page: the resume and the job posting, no account',
      },
      resumeStudioIntake: {
        alt: 'Resume Studio form: the resume and the job posting, as a file or pasted text',
        caption:
          'The resume and the job posting, the resume language, and today’s quota',
      },
      resumeStudioTailoredResume: {
        alt: 'Preview of a tailored resume in Resume Studio',
        caption:
          'The tailored resume, with content hidden to fit two pages and restorable',
      },
      resumeStudioProcessingPolicy: {
        alt: 'Resume Studio processing policy, expanded',
        caption:
          'The versioned processing policy: provider, country, purposes, data sent and retention',
      },
    },
    caseStudy: {
      context:
        'A serious candidate ends up tailoring a resume to every job posting. Resume Studio takes the resume and the job posting, then produces an explainable match analysis and a resume tailored to that posting. It is a public demo with no account: documents stay in the candidate’s browser and are deleted on their next visit after 24 hours, or right away on request.',
      problem:
        'A language model can rephrase a resume, but nothing stops it from adding a skill the candidate never had. So every line of the resume had to point back to a fact the candidate supplied, the score had to explain itself requirement by requirement, and the model had to stay replaceable without weakening those guarantees. A public demo adds two constraints: professional content goes to an external provider, which calls for explicit consent, and free usage must stay bounded.',
      architectureDecisions: [
        'A domain language first: CONTEXT.md defines the domain terms (candidate fact, job requirement, match evidence, score), and the code and tests use them word for word.',
        'A framework-free core in three packages: the domain, the application (use cases and ports) and the matching engine. None of them imports React, TanStack or the AI SDK; the web app is just an adapter.',
        'Architecture rules checked by dependency-cruiser: the domain depends on nothing outside it, the matching engine knows no provider, only server adapters reach a language model, and the interface reaches them only through the composition root.',
        'A deterministic score: the model proposes evidence, but evidence only counts if it cites text found both in the job posting and in the candidate’s facts. The score is then computed without any model: a weight of 3, 2 or 1 by requirement importance, full, partial or no coverage.',
        'The model treated as a dependency: a configuration (model and exact settings) is used only after a recorded evaluation of extraction recall, multilingual fidelity, latency, cost and provenance safety.',
        'Consent and quota in the domain: the candidate accepts a versioned processing policy before the first model call, exactly one provider is active at a time, and a daily quota per network, under a global ceiling, resets at midnight Paris time.',
      ],
      outcome:
        'The demo runs on Cloudflare Workers. Moving to DeepSeek as the provider went through the same qualification, and failing recordings showed what to change: without reasoning, extraction found about 60% of a posting’s requirements, against about 94% with low reasoning; on a French posting, the model translated the requirement values into English in 6 replays out of 15, which would have blocked French-speaking candidates. After the fix: 0 out of 15. DeepSeek serves production only once every criterion passed.',
      learnings:
        'Treat the AI model as a dependency: qualify it through recorded evaluations, like any adapter, and changing the model or a setting means qualifying it again. A failing evaluation is a result: it is what revealed what the first attempt had missed.',
      diagram: `flowchart LR
  subgraph web["Web app · TanStack Start"]
    ui["Interface and API routes"]
    adapters["Server adapters<br/>AI SDK"]
  end
  subgraph core["Framework-free core"]
    app["Application<br/>use cases and ports"]
    domain["Domain<br/>requirements, coverage, score"]
    engine["Matching engine<br/>evidence validation"]
  end
  llm["Qualified model<br/>DeepSeek"]
  ui --> app
  adapters -. ports .-> app
  app --> domain
  app --> engine
  adapters --> llm`,
    },
    keyFeatures: {
      explainableMatchScore: {
        title: 'Explainable match score',
        description:
          "Each requirement of the posting is weighted (critical, central or complementary) and judged covered, partially covered or not covered, with the candidate's facts that support it.",
      },
      noFabrication: {
        title: 'No invented qualification',
        description:
          'Every value on the resume traces back to a fact the candidate supplied. A related skill is shown next to the gap, never used to fill it.',
      },
      modelQualification: {
        title: 'Model qualified by evaluation',
        description:
          'A model and its settings are only used after a recorded evaluation: extraction recall, multilingual fidelity, latency, cost and provenance safety.',
      },
      processingConsent: {
        title: 'Versioned consent',
        description:
          'The candidate accepts a versioned processing policy before the first model operation; any material change asks for consent again.',
      },
      dailyQuota: {
        title: 'Daily quota',
        description:
          'A number of free resumes per network and per day, under a global ceiling, reset at midnight Paris time.',
      },
      architectureRules: {
        title: 'Enforced architecture',
        description:
          'Dependency rules between domain, application and adapters are checked automatically by dependency-cruiser.',
      },
    },
    challenges:
      "Using a language model without letting it invent: every proposed match must cite text found both in the posting and in the candidate's facts.",
    learnings:
      'Treat the AI model as a dependency: qualify it with recorded evaluations, like any other adapter, and changing the model or a setting means qualifying it again.',
  },
  b2bOrderPlatform: {
    title: 'b2b-order-platform',
    description:
      'Foundation of a B2B ordering platform: a NestJS API built with DDD and hexagonal architecture, and an OpenAPI contract shared with the front end.',
    detailedDescription:
      'A Turborepo monorepo laying the foundations of a B2B ordering platform. On the API side, each NestJS module separates domain, application, infrastructure and presentation: the domain and use cases stay plain TypeScript, with no dependency on Nest. On the front end, a React and Vite app whose flows are orchestrated by XState machines, with types generated from the API’s OpenAPI contract.',
    categoryText: 'B2B platform',
    dateText: 'July 2026',
    imageAltText: 'b2b-order-platform preview',
    keyFeatures: {
      isolatedDomain: {
        title: 'Isolated domain',
        description:
          'The domain and use cases import nothing from NestJS; controllers stay thin: they validate, call a use case and map errors.',
      },
      apiContract: {
        title: 'Verified API contract',
        description:
          'The API owns the OpenAPI contract; front-end types are generated from it, and a check fails as soon as they are stale.',
      },
      hardenedApi: {
        title: 'Hardened API',
        description:
          'Helmet security headers, rate limiting, Zod request validation, a stable error format and configuration validated at startup.',
      },
      frontendStateMachines: {
        title: 'Flows as state machines',
        description:
          'Front-end flows are framework-agnostic XState machines, wired to React through hooks.',
      },
    },
    challenges:
      'Keeping NestJS at the edge: decorators and injection stay in presentation and infrastructure, so business rules are tested without starting the framework.',
    learnings:
      'A generated, then verified, API contract removes a whole class of bugs between front end and back end.',
  },
  codeHaven: {
    title: 'Code Haven',
    description: 'A learning platform for aspiring developers.',
    imageAltText: 'Code Haven project image',
    categoryText: 'Web Application',
    dateText: '2024',
    detailedDescription:
      'Code Haven is an initiative to provide a comprehensive and interactive learning platform for budding and experienced developers. It offers structured courses, practical exercises, and personalized tracking.',
    keyFeatures: {
      authentication: {
        title: 'Authentication',
        description:
          'Authentication with email and password with one-time password.',
      },
      dashboard: {
        title: 'Dashboard',
        description: 'Dashboard with user management and course management.',
      },
      userManagement: {
        title: 'User Management',
        description: 'User management with role management.',
      },
      contentEditing: {
        title: 'Content Editing',
        description: 'Content editing with course editing.',
      },
      progressCalculation: {
        title: 'Progress Calculation',
        description: 'Progress calculation with course progress calculation.',
      },
      studentDashboard: {
        title: 'Student Dashboard',
        description: 'Student dashboard with course progress tracking.',
      },
      teacherMode: {
        title: 'Teacher Mode',
        description: 'Teacher mode with course creation and management.',
      },
      createNewCourses: {
        title: 'Create New Courses',
        description: 'Create new courses with chapter creation.',
      },
      createNewChapters: {
        title: 'Create New Chapters',
        description: 'Create new chapters with lesson creation.',
      },
      dragAndDrop: {
        title: 'Drag and Drop',
        description:
          'Drag and drop functionality for course and chapter creation.',
      },
      uploadThing: {
        title: 'UploadThing Integration',
        description: 'UploadThing integration for file upload.',
      },
      mux: {
        title: 'Mux Integration',
        description: 'Mux integration for video upload.',
      },
      hlsPlayer: {
        title: 'HLS Player',
        description: 'HLS player for video playback.',
      },
      richTextEditor: {
        title: 'Rich Text Editor',
        description: 'Rich text editor for course and chapter creation.',
      },
    },
    galleryImages: {
      codeHavenAuth: {
        alt: 'Alt text for CodeHaven authentication image',
        caption: 'Caption for authentication image',
      },
      codeHavenCourses: {
        alt: 'Alt text for CodeHaven courses image',
        caption: 'Caption for courses image',
      },
      codeHavenCourse: {
        alt: 'Alt text for CodeHaven specific course image',
        caption: 'Caption for specific course image',
      },
      codeHavenPreview: {
        alt: 'Alt text for CodeHaven course preview image',
        caption: 'Caption for course preview image',
      },
      codeHavenProtected: {
        alt: 'Alt text for CodeHaven protected page image',
        caption: 'Caption for protected page image',
      },
      codeHavenStudentDashboard: {
        alt: 'Alt text for CodeHaven student dashboard image',
        caption: 'Caption for student dashboard image',
      },
      codeHavenTeacherDashboard: {
        alt: 'Alt text for CodeHaven teacher dashboard image',
        caption: 'Caption for teacher dashboard image',
      },
      codeHavenEditCourse: {
        alt: 'Alt text for CodeHaven edit course page image',
        caption: 'Caption for edit course page image',
      },
    },
    challenges:
      'The main challenge was designing a user experience that is both rich and intuitive for different skill levels.',
    learnings:
      'This project reinforced the importance of modular architecture and continuous testing to ensure quality.',
  },
  afrikaZon: {
    title: 'AfrikaZon',
    description: 'An e-commerce platform to buy African clothing.',
    imageAltText: 'AfrikaZon project image',
    categoryText: 'E-commerce Platform',
    dateText: '2024',
    detailedDescription:
      'AfrikaZon connects African fashion designers with a global market. The platform emphasizes authenticity and the promotion of local talent.',
    keyFeatures: {
      authentication: {
        title: 'Authentication',
        description:
          'Authentication with email and password with one-time password.',
      },
      checkout: {
        title: 'Checkout Process',
        description: 'Checkout process with payment processing.',
      },
      productDisplay: {
        title: 'Product Display',
        description: 'Product display with search and sorting.',
      },
      cart: {
        title: 'Shopping Cart',
        description: 'Shopping cart with product management.',
      },
      paymentProcessing: {
        title: 'Payment Processing',
        description: 'Payment processing with Stripe integration.',
      },
      shipping: {
        title: 'Shipping Management',
        description: 'Shipping management with order management.',
      },
      orderManagement: {
        title: 'Order Management',
        description: 'Order management with inventory management.',
      },
      inventoryManagement: {
        title: 'Inventory Management',
        description: 'Inventory management with order management.',
      },
      customerSupport: {
        title: 'Customer Support',
        description: 'Customer support with order management.',
      },
      roleManagement: {
        title: 'Role Management',
        description: 'Role management with order management.',
      },
    },
    galleryImages: {
      afrikaZonHomePage: {
        alt: 'AfrikaZon home page: the new collection and the first products',
        caption: 'The home page, with the new collection',
      },
      afrikaZonSearch: {
        alt: 'AfrikaZon search: filters by group, size, colour, category and price',
        caption: 'Search, with its filters',
      },
      afrikaZonCart: {
        alt: 'AfrikaZon cart, with the order summary',
        caption: 'The cart, before payment',
      },
      afrikaZonFavorites: {
        alt: 'AfrikaZon favourites, with an item to add to the cart',
        caption: 'Favourites',
      },
      afrikaZonLogin: {
        alt: 'AfrikaZon sign-in, by a link sent by email or with Google',
        caption: 'Sign-in, without a password',
      },
      afrikaZonAdmin: {
        alt: 'AfrikaZon administration: sales, revenue and catalogue management',
        caption: "The shop's administration",
      },
    },
    challenges:
      'Integrating logistics for reliable international delivery was a major challenge.',
    learnings:
      'The importance of understanding cultural nuances and user expectations in different markets.',
  },
  samouraStore: {
    title: 'Samoura Store',
    description: 'An e-commerce platform to buy clothing.',
    imageAltText: 'Samoura Store project image',
    categoryText: 'E-commerce Storefront',
    dateText: '2023',
    detailedDescription:
      'Samoura Store is a modern online boutique offering a selection of clothing and accessories. The focus is on a fast and enjoyable shopping experience.',
    keyFeatures: {
      productDisplay: {
        title: 'Dynamic Product Catalog',
        description:
          'Attractive product presentation with advanced filters and sorting options.',
      },
      cart: {
        title: 'Intelligent Shopping Cart',
        description: 'Easy cart management and personalized recommendations.',
      },
    },
    challenges: 'Optimizing display performance for a large product catalog.',
    learnings:
      'Caching and progressive loading techniques are crucial for e-commerce.',
  },
  cms: {
    title: 'CMS e-commerce',
    description: 'A platform where you can create, edit, and delete content.',
    imageAltText: 'CMS project image',
    categoryText: 'Productivity Tool',
    dateText: '2023',
    detailedDescription:
      'This CMS was developed to offer a flexible and powerful solution for web content management. It allows for extensive customization and an intuitive administration interface.',
    keyFeatures: {
      userManagement: {
        title: 'User Role Management',
        description:
          'Granular role-based access control for security and collaboration.',
      },
      contentEditing: {
        title: 'Advanced WYSIWYG Editor',
        description:
          'Create and modify rich content without requiring technical skills.',
      },
    },
    challenges:
      'Ensuring data security and preventing common CMS vulnerabilities.',
    learnings:
      'A well-thought-out API design is essential for extensibility and third-party integration.',
  },
  terralhub: {
    title: 'Terral Hub',
    description:
      'TerralHub is an innovative platform designed for Senegalese farmers. It enables them to easily find secure, nearby warehouses to store their harvests post-collection, significantly helping to reduce post-harvest losses. The platform also facilitates connections with reliable transporters to move agricultural products to storage locations. Farmers can make down payments for warehouse and transport bookings via PayDunya, and track available warehouse capacity in real-time.',
    imageAltText: 'TerralHub platform preview',
    categoryText: 'Logistics Platform',
    dateText: 'May 2025',
    detailedDescription:
      'TerralHub aims to revolutionize the agricultural supply chain in Senegal by directly connecting farmers to storage and transport solutions. By reducing post-harvest losses and optimizing logistics, the platform helps improve farmer incomes and strengthen food security. It integrates a secure payment system and offers real-time visibility into storage capacities, enabling effective planning.',
    keyFeatures: {
      userManagement: {
        title: 'User Account Management',
        description:
          'Secure accounts for farmers, warehouse owners, and transporters, with personalized profiles.',
      },
      roleManagement: {
        title: 'Role and Permission Management',
        description:
          'Assignment of specific roles (farmer, warehouse, transporter, admin) with tailored access rights.',
      },
      warehouseSearchAndBooking: {
        title: 'Warehouse Search and Booking',
        description:
          'Easy location of available warehouses, consultation of details (capacity, price, services), and online booking.',
      },
      transporterSearchAndBooking: {
        title: 'Transporter Search and Booking',
        description:
          'Connection with verified transporters, quote requests, and booking of transport services.',
      },
      realTimeWarehouseMonitoring: {
        title: 'Real-Time Warehouse Capacity Monitoring',
        description:
          'Live visualization of available storage space in partner warehouses.',
      },
      securePaymentGateway: {
        title: 'Secure Payment Gateway (PayDunya)',
        description:
          'Payment of down payments and services via PayDunya, with transaction tracking.',
      },
      inventoryTrackingForFarmers: {
        title: 'Inventory Tracking and Management',
        description:
          'Tools for farmers to track their stored goods and for warehouses to manage their inventory.',
      },
      pwaSupport: {
        title: 'Progressive Web App (PWA) Support',
        description:
          'Easy access and offline features via an installable PWA on mobile and desktop.',
      },
      adminDashboard: {
        title: 'Admin Dashboard',
        description:
          'Comprehensive interface for platform management, users, transactions, and disputes.',
      },
    },
    galleryImages: {
      terralHubLogin: {
        alt: 'TerralHub Login Page',
        caption: 'Secure access to the TerralHub platform',
      },
      terralHubLogistics: {
        alt: 'TerralHub Logistics Interface',
        caption: 'Management of logistics operations',
      },
      terralHubCompaniesList: {
        alt: 'List of Partner Companies on TerralHub',
        caption: 'Trusted partners for storage and transport',
      },
      terralHubCompanyDetails: {
        alt: 'Company Details on TerralHub',
        caption: 'Complete information about partners',
      },
      terralHubWarehousesList: {
        alt: 'List of Available Warehouses on TerralHub',
        caption: 'Find the ideal warehouse for your harvests',
      },
      terralHubWarehouseDetails: {
        alt: 'Warehouse Details on TerralHub',
        caption: 'Capacity, services, and rates of warehouses',
      },
      terralHubWarehousesListMapInfo: {
        alt: 'Map of Warehouses on TerralHub',
        caption: 'Geographical location of warehouses',
      },
      terralHubAboutUs: {
        alt: 'TerralHub About Us Page',
        caption: 'Our mission for Senegalese agriculture',
      },
    },
    challenges:
      'Developing a robust and accessible solution for users with varying levels of technological proficiency, while ensuring transaction security and the reliability of logistical information.',
    learnings:
      'The importance of user-centered design and close collaboration with agricultural sector stakeholders to best meet their specific needs.',
  },
  avionics: {
    title: 'Avionics',
    description: 'High-availability flight booking engine.',
    detailedDescription:
      'Mission-critical system built with Hexagonal Architecture and Effect-TS. Strictly decouples domain logic from infrastructure for deterministic behavior.',
    categoryText: 'Critical Booking Platform',
    dateText: 'March 2026',
    imageAltText: 'Avionics Interface',
    keyFeatures: {
      monorepoArchitecture: {
        title: 'Monorepo & pnpm Catalogs',
        description:
          'Seamless sharing of domains and types between Frontend and Backend using Turborepo. Dependency versions are strictly harmonized via pnpm catalogs preventing any mismatches.',
      },
      frameworkAgnosticUi: {
        title: 'Framework Agnostic UI',
        description:
          "React components are completely 'dumb', acting only as views. Complex reservation workflows and invariants are deterministically orchestrated by XState.",
      },
      effectResilience: {
        title: 'Effect Resilience',
        description:
          'Declarative network failure management and type-level error encoding.',
      },
      propertyBasedTesting: {
        title: 'Property-Based Testing',
        description:
          'Validation of over 30 business properties via random fuzzing and payload shrinking (fast-check), ensuring survival across edge cases conventional unit tests would miss.',
      },
      nativeDi: {
        title: 'Native DI',
        description:
          'Dependency injection handled by the Effect compiler without decorators.',
      },
      parseDontValidate: {
        title: "Parse, Don't Validate API",
        description:
          'Leveraging @effect/platform for strict schemas mapping internal business failures directly to HTTP status codes, powering an interactive, always-truthful Scalar openAPI spec.',
      },
    },
    challenges:
      'Adopting the rigor of functional languages like Rust or Scala within TypeScript. This involved unlearning conventional patterns (try/catch blocks, heavy IoC) to achieve atomic concurrency under massive booking contention using optimistic locking.',
    learnings:
      'The engineering ROI of this strictness is immense. Treating failures as a formal mathematical contract rather than an implementation detail results in a bulletproof, decoupled system.',
  },
} as const satisfies TranslationOf<typeof french>;
