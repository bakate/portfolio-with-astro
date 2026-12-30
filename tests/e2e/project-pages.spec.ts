import { test } from '@playwright/test';
import type { LanguageCode } from '@/i18n/ui';
import { createSiteWithOtherContent } from './support/site-with-other-content';
import { createSystemUnderTest } from './support/system-under-test';

const languages = {
  fr: {
    name: 'French',
    address: '/projects/afrikazon',
    screenshots: [
      "Page d'accueil d'AfrikaZon : la nouvelle collection et les premiers produits",
      "Recherche d'AfrikaZon : filtres par groupe, taille, couleur, catégorie et prix",
      "Panier d'AfrikaZon, avec le récapitulatif de la commande",
      "Favoris d'AfrikaZon, avec un article à ajouter au panier",
      'Connexion à AfrikaZon, par lien envoyé par e-mail ou avec Google',
      "Administration d'AfrikaZon : ventes, revenus et gestion du catalogue",
    ],
    features: ['Gestion des Commandes', 'Support Client'],
  },
  en: {
    name: 'English',
    address: '/en/projects/afrikazon',
    screenshots: [
      'AfrikaZon home page: the new collection and the first products',
      'AfrikaZon search: filters by group, size, colour, category and price',
      'AfrikaZon cart, with the order summary',
      'AfrikaZon favourites, with an item to add to the cart',
      'AfrikaZon sign-in, by a link sent by email or with Google',
      'AfrikaZon administration: sales, revenue and catalogue management',
    ],
    features: ['Order Management', 'Customer Support'],
  },
} as const satisfies Record<
  LanguageCode,
  {
    name: string;
    address: string;
    screenshots: ReadonlyArray<string>;
    features: ReadonlyArray<string>;
  }
>;

for (const language of Object.values(languages)) {
  test(`Given a project with screenshots on the ${language.name} site, when a visitor using a screen reader opens it, then each screenshot says what it shows`, async ({
    page,
    request,
  }) => {
    const site = createSystemUnderTest({ page, request });
    await site.visitorOpens(language.address);
    await site.thenGalleryDescribes(language.screenshots);
  });

  test(`Given a project with many features on the ${language.name} site, when a visitor opens it, then each feature is told once`, async ({
    page,
    request,
  }) => {
    const site = createSystemUnderTest({ page, request });
    await site.visitorOpens(language.address);
    await site.thenEachIsToldOnce(language.features);
  });
}

test('Given two projects with the same address, when the site is built, then the build is refused and names the address', async () => {
  test.setTimeout(60_000);
  const site = createSiteWithOtherContent();
  await site.givenItsOnlyContentIs([]);
  await site.givenProjectsShareAnAddress('atelio', 'samoura-store');
  await site.whenItIsBuilt();
  site.thenTheBuildIsRefusedNaming(['/projects/atelio']);
  await site.remove();
});
