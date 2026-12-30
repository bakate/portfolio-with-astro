import { getCollection, type CollectionEntry } from 'astro:content';
import { getRelativeLocaleUrl } from 'astro:i18n';
import { languageOfEntry } from '@/lib/published-content';
import { seriesNames } from '@/lib/series-names';

export type SeriesEntry = CollectionEntry<'blog'> | CollectionEntry<'tips'>;

export type SeriesPart = {
  kind: SeriesEntry['collection'];
  title: string;
  href: string;
  isCurrent: boolean;
};

export type SeriesPlace = {
  name: string;
  /** Rank of the entry in its series, from 1. */
  number: number;
  parts: Array<SeriesPart>;
  previous: SeriesPart | undefined;
  next: SeriesPart | undefined;
};

/** The name visitors read, or nothing for an entry outside any series. */
export function getSeriesName(entry: SeriesEntry): string | undefined {
  const { series } = entry.data;
  return series ? seriesNames[series][languageOfEntry(entry)] : undefined;
}

/**
 * The place of an article or a tip in its series, or nothing when it belongs to
 * none. Articles and tips of its language are read together, in order of
 * publication. Drafts are left out, except the entry itself, so that a draft can
 * be reviewed at its future place.
 */
export async function getSeriesPlace(
  entry: SeriesEntry
): Promise<SeriesPlace | undefined> {
  const name = getSeriesName(entry);
  if (!name) return undefined;

  const lang = languageOfEntry(entry);
  const isCurrent = (other: SeriesEntry) =>
    other.collection === entry.collection && other.id === entry.id;
  const isPart = (other: SeriesEntry) =>
    other.data.series === entry.data.series &&
    languageOfEntry(other) === lang &&
    (!other.data.isDraft || isCurrent(other));

  const [posts, tips] = await Promise.all([
    getCollection('blog', isPart),
    getCollection('tips', isPart),
  ]);
  const parts = [...posts, ...tips]
    .sort(
      (a, b) =>
        a.data.pubDate.getTime() - b.data.pubDate.getTime() ||
        a.id.localeCompare(b.id)
    )
    .map((part) => ({
      kind: part.collection,
      title: part.data.title,
      href: getRelativeLocaleUrl(lang, `/${part.collection}/${part.id}`),
      isCurrent: isCurrent(part),
    }));
  const index = parts.findIndex((part) => part.isCurrent);

  return {
    name,
    number: index + 1,
    parts,
    previous: parts[index - 1],
    next: parts[index + 1],
  };
}
