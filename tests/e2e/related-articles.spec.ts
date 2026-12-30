import { test } from '@playwright/test';
import { createSiteWithOtherContent } from './support/site-with-other-content';

const heading = 'Je te recommande aussi :';

test.describe('A blog with a draft', () => {
  // One build serves these scenarios: a single worker runs them.
  test.describe.configure({ mode: 'default' });

  const site = createSiteWithOtherContent();

  test.beforeAll(async () => {
    test.setTimeout(120_000);
    await site.givenItsOnlyContentIs([
      {
        kind: 'blog',
        folder: 'fr',
        slug: 'publie',
        title: 'Un article publié',
        publishedOn: '2026-01-01',
        relatedPosts: ['fr/brouillon'],
      },
      {
        kind: 'blog',
        folder: 'fr',
        slug: 'suivant',
        title: 'Un autre article',
        publishedOn: '2026-02-01',
        relatedPosts: ['fr/brouillon', 'fr/publie'],
      },
      {
        kind: 'blog',
        folder: 'fr',
        slug: 'brouillon',
        title: 'Un brouillon',
        publishedOn: '2026-03-01',
        isDraft: true,
      },
    ]);
    await site.whenItIsBuilt();
  });

  test.afterAll(() => site.remove());

  test('Given an article related to a draft and to a published article, when a visitor opens it, then only the published one is suggested', async ({
    page,
  }) => {
    await site.visitorOpens(page, '/blog/fr/suivant');
    await site.thenTheRelatedArticlesAre(page, heading, ['Un article publié']);
  });

  test('Given an article related to a draft only, when a visitor opens it, then nothing is suggested', async ({
    page,
  }) => {
    await site.visitorOpens(page, '/blog/fr/publie');
    await site.thenTheRelatedArticlesAre(page, heading, []);
  });
});

test('Given an article outside the folders of the two languages, when the site is built, then the build is refused and names the article', async () => {
  test.setTimeout(60_000);
  const misplaced = createSiteWithOtherContent();
  await misplaced.givenItsOnlyContentIs([
    {
      kind: 'blog',
      folder: 'es',
      slug: 'articulo',
      title: 'Un artículo',
      publishedOn: '2026-01-01',
    },
  ]);
  await misplaced.whenItIsBuilt();
  misplaced.thenTheBuildIsRefusedNaming(['es/articulo']);
  await misplaced.remove();
});
