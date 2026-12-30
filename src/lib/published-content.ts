import type { LanguageCode } from '@/i18n/ui';
import {
  getCollection,
  getEntries,
  render,
  type CollectionEntry,
} from 'astro:content';

type EditorialCollection = 'blog' | 'tips';

/** The language of an article or a tip: the folder that holds it. */
export function languageOfEntry({
  id,
  collection,
}: CollectionEntry<EditorialCollection>): LanguageCode {
  const [folder] = id.split('/');
  if (folder !== 'fr' && folder !== 'en') {
    throw new Error(
      `"${id}" has no language: move it to the "fr" or "en" folder of src/features/${collection}/content.`
    );
  }
  return folder;
}

/**
 * Every entry of one collection and language, drafts included, to build their
 * pages: a draft is built at its final address but never listed, so that it can
 * be reviewed there.
 */
export async function getEntriesToBuild<C extends EditorialCollection>(
  collection: C,
  lang: LanguageCode
): Promise<Array<CollectionEntry<C>>> {
  const entries = await getCollection(collection);
  return entries.filter((entry) => languageOfEntry(entry) === lang);
}

/** The articles an article points to at its end, without the drafts. */
export async function getRelatedPosts(
  post: CollectionEntry<'blog'>
): Promise<Array<CollectionEntry<'blog'>>> {
  const relatedPosts = await getEntries(post.data.relatedPosts);
  return relatedPosts.filter(({ data }) => !data.isDraft);
}

/** A published entry, its reading time always worked out. */
export type PublishedEntry<C extends EditorialCollection> =
  CollectionEntry<C> & {
    data: CollectionEntry<C>['data'] & { readingTimeMinutes: number };
  };

/**
 * The published entries of one collection and language, newest first, with
 * their reading time. Drafts are left out: they are built at a hidden address,
 * never listed.
 */
export async function getPublishedEntries<C extends EditorialCollection>(
  collection: C,
  lang: LanguageCode
): Promise<Array<PublishedEntry<C>>> {
  const entries = (await getEntriesToBuild(collection, lang)).filter(
    ({ data }) => !data.isDraft
  );

  const published = await Promise.all(
    entries.map(async (entry) => {
      const { remarkPluginFrontmatter } = await render(entry);
      return {
        ...entry,
        data: {
          ...entry.data,
          readingTimeMinutes: remarkPluginFrontmatter.readingTimeMinutes,
        },
      } as PublishedEntry<C>;
    })
  );

  return published.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}
