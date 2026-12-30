import { test } from '@playwright/test';
import type { SeriesId } from '@/lib/series-names';
import { createSiteWithOtherContent } from './support/site-with-other-content';

const series: SeriesId = 'go-for-node-devs';
const site = createSiteWithOtherContent();

test.describe('A site with a series', () => {
  // One build serves these scenarios: a single worker runs them.
  test.describe.configure({ mode: 'default' });

  test.beforeAll(async () => {
    test.setTimeout(120_000);
    await site.givenItsOnlyContentIs([
      // Listed out of order on purpose: the dates decide.
      {
        kind: 'blog',
        folder: 'fr',
        slug: 'a-la-suite',
        title: 'Les erreurs',
        series,
        publishedOn: '2026-03-01',
      },
      {
        kind: 'tips',
        folder: 'fr',
        slug: 'au-debut',
        title: 'Les interfaces',
        series,
        publishedOn: '2026-01-01',
      },
      {
        kind: 'tips',
        folder: 'fr',
        slug: 'brouillon',
        title: 'Les goroutines',
        series,
        publishedOn: '2026-02-01',
        isDraft: true,
      },
      {
        kind: 'blog',
        folder: 'fr',
        slug: 'a-part',
        title: 'Hors du sujet',
        publishedOn: '2026-01-15',
      },
      {
        kind: 'tips',
        folder: 'en',
        slug: 'interfaces',
        title: 'Interfaces',
        series,
        publishedOn: '2026-01-01',
      },
    ]);
    await site.whenItIsBuilt();
  });

  test.afterAll(async () => {
    await site.remove();
  });

  test('Given a series of a tip and an article, when a visitor opens the tip published first, then it leads to the article and the draft stays hidden', async ({
    page,
  }) => {
    await site.visitorOpens(page, '/tips/fr/au-debut');
    await site.thenTheSeriesReads(page, {
      name: 'Série · Go vu par un dev Node.js',
      place: 'Partie 1 sur 2',
      parts: [
        { title: 'Les interfaces', kind: 'Astuce' },
        { title: 'Les erreurs', kind: 'Article' },
      ],
      previous: null,
      next: '/blog/fr/a-la-suite/',
    });
  });

  test('Given a series of a tip and an article, when a visitor opens the article published last, then it leads back to the tip', async ({
    page,
  }) => {
    await site.visitorOpens(page, '/blog/fr/a-la-suite');
    await site.thenTheSeriesReads(page, {
      name: 'Série · Go vu par un dev Node.js',
      place: 'Partie 2 sur 2',
      parts: [
        { title: 'Les interfaces', kind: 'Astuce' },
        { title: 'Les erreurs', kind: 'Article' },
      ],
      previous: '/tips/fr/au-debut/',
      next: null,
    });
  });

  test('Given a draft in a series, when its author opens its hidden address, then it shows at its future place', async ({
    page,
  }) => {
    await site.visitorOpens(page, '/tips/fr/brouillon');
    await site.thenTheSeriesReads(page, {
      name: 'Série · Go vu par un dev Node.js',
      place: 'Partie 2 sur 3',
      parts: [
        { title: 'Les interfaces', kind: 'Astuce' },
        { title: 'Les goroutines', kind: 'Astuce' },
        { title: 'Les erreurs', kind: 'Article' },
      ],
      previous: '/tips/fr/au-debut/',
      next: '/blog/fr/a-la-suite/',
    });
  });

  test('Given a series in French and in English, when a visitor opens its English tip, then the series is named in English and holds the English parts only', async ({
    page,
  }) => {
    await site.visitorOpens(page, '/en/tips/en/interfaces');
    await site.thenTheSeriesReads(page, {
      name: 'Series · Go Through a Node.js Dev’s Eyes',
      place: 'Part 1 of 1',
      parts: [],
      previous: null,
      next: null,
    });
  });

  test('Given an article outside any series, when a visitor opens it, then no series is shown', async ({
    page,
  }) => {
    await site.visitorOpens(page, '/blog/fr/a-part');
    await site.thenThePageShowsNoSeries(page);
  });
});

test('Given a tip whose series is misspelled, when the site is built, then the build is refused and names the tip and the known series', async () => {
  test.setTimeout(60_000);
  const misspelled = createSiteWithOtherContent();
  await misspelled.givenItsOnlyContentIs([
    {
      kind: 'tips',
      folder: 'fr',
      slug: 'au-debut',
      title: 'Les interfaces',
      series: 'go-for-node-dev',
      publishedOn: '2026-01-01',
    },
  ]);
  await misspelled.whenItIsBuilt();
  misspelled.thenTheBuildIsRefusedNaming(['au-debut', 'go-for-node-devs']);
  await misspelled.remove();
});
