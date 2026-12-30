import { test } from '@playwright/test';
import { createStaticChecksUnderTest } from './support/static-checks-under-test';

const refused = [
  {
    file: 'src/features/blog/screens/Screen.astro',
    what: 'import from a parent folder',
    code: "---\nimport Card from '../components/Card.astro';\n---\n<Card />",
    advice: 'Import through the `@/` alias',
  },
  {
    file: 'src/pages/projects.astro',
    what: "import a feature's private component",
    code: "---\nimport Card from '@/features/projects/components/Card.astro';\n---\n<Card />",
    advice: 'ADR 0003',
  },
  {
    file: 'src/features/home/list.ts',
    what: "import another feature's private file",
    code: "export { projects } from '@/features/projects/service';",
    advice: 'ADR 0003',
  },
  {
    file: 'src/components/list.tsx',
    what: 'render markup with `&&`',
    code: 'export const List = ({ n }: { n: number }) => <p>{n && <b>n</b>}</p>;',
    advice: 'ternary',
  },
  {
    file: 'tests/e2e/home.spec.ts',
    what: 'name a test without Given, when, then',
    code: "test('shows the projects', async () => {});",
    advice: 'Name the scenario',
  },
  {
    file: 'tests/e2e/home.spec.ts',
    what: 'drive the page from the body of a scenario',
    code: "test('Given a page, when it opens, then it shows', async ({ page }) => {\n  await page.goto('/');\n});",
    advice: 'move this selector, request or assertion into a helper',
  },
  {
    file: 'tests/e2e/support/helper.ts',
    what: 'import a value of the site into a test',
    code: "import { profile } from '@/lib/profile';\nexport const name = profile.name;",
    advice: 'Only `import type` is allowed',
  },
] as const;

const accepted = [
  {
    file: 'src/features/blog/screens/Screen.astro',
    what: 'import through the alias',
    code: "---\nimport Card from '@/features/blog/components/Card.astro';\n---\n<Card />",
  },
  {
    file: 'src/pages/projects.astro',
    what: 'import a feature through its index',
    code: "---\nimport { Screen } from '@/features/projects';\n---\n<Screen />",
  },
  {
    file: 'src/components/list.tsx',
    what: 'render markup with a ternary',
    code: 'export const List = ({ n }: { n: number }) => <p>{n > 0 ? <b>n</b> : null}</p>;',
  },
  {
    file: 'tests/e2e/home.spec.ts',
    what: 'call a helper from a scenario',
    code: "test('Given a page, when it opens, then it shows', async ({ page }) => {\n  await visitorOpens({ page });\n});",
  },
  {
    file: 'tests/e2e/support/helper.ts',
    what: 'import a type of the site into a test',
    code: "import type { Proof } from '@/features/home';\nexport const figureOf = (proof: Proof) => proof.figure;",
  },
] as const;

for (const { file, what, code, advice } of refused) {
  test(`Given a contributor in ${file}, when they ${what}, then it is refused with "${advice}"`, async () => {
    const checks = createStaticChecksUnderTest();
    await checks.contributorWrites(file, code);
    checks.thenItIsRefusedWith(advice);
  });
}

for (const { file, what, code } of accepted) {
  test(`Given a contributor in ${file}, when they ${what}, then it is accepted`, async () => {
    const checks = createStaticChecksUnderTest();
    await checks.contributorWrites(file, code);
    checks.thenItIsAccepted();
  });
}
