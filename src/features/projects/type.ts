import type { projectsContent } from '@/i18n/languages/fr/projects';

/**
 * How prominently a project is shown: a large or compact card among the
 * highlighted projects, or a line in the projects page's Archives.
 */
export type ShowcaseLevel = 'large' | 'compact' | 'archive';

/** A video presenting the project, served from `public/`. */
export type ProjectVideo = {
  src: string;
  type: 'video/mp4' | 'video/webm';
};

/** How the project was reasoned about, end to end. */
export type CaseStudy = {
  context: string;
  problem: string;
  architectureDecisions: ReadonlyArray<string>;
  outcome: string;
  learnings: string;
  /** Mermaid source of the architecture diagram. */
  diagram?: string;
};

/** The words of a project in one language. */
export type ProjectText = {
  title: string;
  /** Short, for the cards. */
  description: string;
  detailedDescription: string;
  imageAltText: string;
  categoryText: string;
  dateText: string;
  keyFeatures: Readonly<Record<string, { title: string; description: string }>>;
  galleryImages?: Readonly<Record<string, { alt: string; caption: string }>>;
  caseStudy?: CaseStudy;
  challenges: string;
  learnings: string;
};

/** What a project holds that needs no translation. */
export type ProjectData = {
  /** Its address, under `/projects/`. */
  slug: string;
  showcase: ShowcaseLevel;
  /** Shown among the home page's featured projects. */
  onHomePage?: true;
  imageUrl?: ImageMetadata;
  /** Public demo. Absent when there is none: no demo button is shown. */
  projectUrl?: string;
  /** Public repository. Absent when private: no code button is shown. */
  codeUrl?: string;
  video?: ProjectVideo;
  tags: ReadonlyArray<string>;
  /** In display order. */
  galleryImages?: Readonly<Record<string, ImageMetadata>>;
};

type FrenchTexts = typeof projectsContent;

export type ProjectId = keyof FrenchTexts;

/**
 * The data of one project, checked against its French texts: an image without
 * a text, or a text without an image, does not compile.
 */
export type ProjectOf<Id extends ProjectId> = Omit<
  ProjectData,
  'galleryImages'
> &
  (FrenchTexts[Id] extends { galleryImages: infer Texts }
    ? { galleryImages: { readonly [Image in keyof Texts]: ImageMetadata } }
    : { galleryImages?: never });

/** A project in the visitor's language. */
export type TranslatedProject = Omit<ProjectData, 'galleryImages'> &
  Omit<ProjectText, 'keyFeatures' | 'galleryImages'> & {
    keyFeatures: ReadonlyArray<{ title: string; description: string }>;
    galleryImages: ReadonlyArray<{
      id: string;
      src: ImageMetadata;
      alt: string;
      caption: string;
    }>;
  };
