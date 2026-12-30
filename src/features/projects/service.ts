import { z } from 'zod';
import { ui, type LanguageCode } from '@/i18n/ui';
import { projectsData } from './data';
import type {
  ProjectData,
  ProjectId,
  ProjectText,
  TranslatedProject,
} from './type';

/** A demo or repository link is a public https URL, or absent. */
const projectLinksSchema = z.object({
  projectUrl: z.url({ protocol: /^https$/ }).optional(),
  codeUrl: z.url({ protocol: /^https$/ }).optional(),
});

const projects: Readonly<Record<ProjectId, ProjectData>> = projectsData;
const projectIds = Object.keys(projectsData) as Array<ProjectId>;

const addresses = new Set<string>();
for (const id of projectIds) {
  const { slug, ...links } = projects[id];
  projectLinksSchema.parse(links);
  if (addresses.has(slug)) {
    throw new Error(
      `Two projects share the address /projects/${slug}: only one would be shown. Give "${id}" another slug.`
    );
  }
  addresses.add(slug);
}

function translateProject(
  id: ProjectId,
  lang: LanguageCode
): TranslatedProject {
  const texts: Readonly<Record<ProjectId, ProjectText>> =
    ui[lang].projectsContent;
  const project = projects[id];
  const text = texts[id];

  return {
    ...project,
    ...text,
    keyFeatures: Object.values(text.keyFeatures),
    galleryImages: Object.entries(project.galleryImages ?? {}).map(
      ([image, src]) => {
        const imageText = text.galleryImages?.[image];
        if (!imageText) throw new Error(`${id}: "${image}" has no text`);
        return { id: image, src, ...imageText };
      }
    ),
  };
}

/** Every project, in showcase order. */
export function getTranslatedProjects(
  lang: LanguageCode
): Array<TranslatedProject> {
  return projectIds.map((id) => translateProject(id, lang));
}

/** The home page's featured projects, in showcase order. */
export function getHomePageProjects(
  lang: LanguageCode
): Array<TranslatedProject> {
  return getTranslatedProjects(lang).filter((project) => project.onHomePage);
}

/** The projects page: highlighted projects first, then the Archives. */
export function getProjectsShowcase(lang: LanguageCode): {
  highlighted: Array<TranslatedProject>;
  archives: Array<TranslatedProject>;
} {
  const projects = getTranslatedProjects(lang);
  return {
    highlighted: projects.filter((project) => project.showcase !== 'archive'),
    archives: projects.filter((project) => project.showcase === 'archive'),
  };
}
