import { expect, type Page } from '@playwright/test';
import { spawn } from 'node:child_process';
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';

type Entry = {
  kind: 'blog' | 'tips';
  /** Folder of the entry: its language, or a misplaced one. */
  folder: string;
  slug: string;
  title: string;
  series?: string;
  publishedOn: string;
  isDraft?: boolean;
  /** Articles only. */
  relatedPosts?: ReadonlyArray<string>;
};

const root = path.resolve(import.meta.dirname, '../../..');

function fileOf({
  kind,
  title,
  series,
  publishedOn,
  isDraft = false,
  relatedPosts = [],
}: Entry) {
  return [
    '---',
    `title: ${JSON.stringify(title)}`,
    'description: "A description"',
    `pubDate: ${publishedOn}`,
    `isDraft: ${isDraft}`,
    ...(series ? [`series: ${JSON.stringify(series)}`] : []),
    ...(kind === 'blog'
      ? [
          `relatedPosts: ${JSON.stringify(relatedPosts)}`,
          'heroImage:',
          '  url: "@/assets/blog/go-node-series-fr.png"',
          '  alt: "An image"',
        ]
      : []),
    '---',
    '',
    'Some words.',
    '',
  ].join('\n');
}

/**
 * The site built with other articles and tips than its own, in a copy of the
 * repository: what the current content does not show yet can be observed.
 */
export function createSiteWithOtherContent() {
  let project = '';
  let build = { succeeded: false, report: '' };

  const copyTheSiteWithoutItsContent = async () => {
    // Inside the repository, so that the copy finds its `node_modules`; Git
    // ignores this folder and Playwright empties it before each run.
    await mkdir(path.join(root, 'test-results'), { recursive: true });
    project = await mkdtemp(path.join(root, 'test-results', 'site-'));
    const contentFolder = /src\/features\/(blog|tips)\/content\/./;
    await cp(path.join(root, 'src'), path.join(project, 'src'), {
      recursive: true,
      filter: (source) => !contentFolder.test(source),
    });
    for (const file of ['astro.config.mjs', 'package.json', 'tsconfig.json']) {
      await cp(path.join(root, file), path.join(project, file));
    }
    await symlink(path.join(root, 'public'), path.join(project, 'public'));
  };

  return {
    async givenItsOnlyContentIs(entries: ReadonlyArray<Entry>) {
      await copyTheSiteWithoutItsContent();
      for (const entry of entries) {
        const folder = path.join(
          project,
          `src/features/${entry.kind}/content/${entry.folder}`
        );
        await mkdir(folder, { recursive: true });
        await writeFile(path.join(folder, `${entry.slug}.mdx`), fileOf(entry));
      }
    },

    /** The second project takes the address of the first one. */
    async givenProjectsShareAnAddress(address: string, second: string) {
      const file = path.join(project, 'src/features/projects/data.ts');
      const data = await readFile(file, 'utf8');
      expect(data).toContain(`slug: '${second}'`);
      await writeFile(
        file,
        data.replace(`slug: '${second}'`, `slug: '${address}'`)
      );
    },

    async whenItIsBuilt() {
      build = await new Promise((resolve, reject) => {
        const astro = spawn(
          path.join(root, 'node_modules/.bin/astro'),
          ['build'],
          { cwd: project, env: { ...process.env, NO_COLOR: '1' } }
        );
        let report = '';
        astro.stdout.on('data', (chunk) => (report += chunk));
        astro.stderr.on('data', (chunk) => (report += chunk));
        astro.on('error', reject);
        astro.on('close', (code) => resolve({ succeeded: code === 0, report }));
      });
    },

    async visitorOpens(page: Page, address: string) {
      expect(build.succeeded, build.report).toBe(true);
      const file = path.join(project, 'dist/client', address, 'index.html');
      await page.setContent(await readFile(file, 'utf8'));
    },

    async thenTheSeriesReads(
      page: Page,
      expected: {
        name: string;
        place: string;
        parts: ReadonlyArray<{ title: string; kind: string }>;
        previous: string | null;
        next: string | null;
      }
    ) {
      const series = page.getByRole('navigation', { name: expected.name });
      await expect(series).toContainText(expected.place);
      // The gaps between a part's number, title and kind come from the styles.
      await expect(series.getByRole('listitem')).toHaveText(
        expected.parts.map(
          ({ title, kind }, index) =>
            new RegExp(
              String.raw`^\s*${index + 1}\.\s*${title}\s*· ${kind}\s*$`
            )
        )
      );
      for (const [rel, address] of [
        ['prev', expected.previous],
        ['next', expected.next],
      ] as const) {
        const link = series.locator(`a[rel="${rel}"]`);
        if (address) await expect(link).toHaveAttribute('href', address);
        else await expect(link).toHaveCount(0);
      }
    },

    async thenThePageShowsNoSeries(page: Page) {
      await expect(page.getByRole('main')).toBeVisible();
      await expect(page.getByRole('main')).not.toContainText('Série');
    },

    async thenTheRelatedArticlesAre(
      page: Page,
      heading: string,
      titles: ReadonlyArray<string>
    ) {
      const main = page.getByRole('main');
      await expect(
        main.getByRole('heading', { level: 2, name: heading })
      ).toHaveCount(titles.length > 0 ? 1 : 0);
      await expect(main.getByRole('heading', { level: 3 })).toHaveText([
        ...titles,
      ]);
    },

    thenTheBuildIsRefusedNaming(clues: ReadonlyArray<string>) {
      expect(build.succeeded).toBe(false);
      for (const clue of clues) expect(build.report).toContain(clue);
    },

    async remove() {
      if (project) await rm(project, { recursive: true, force: true });
    },
  };
}
