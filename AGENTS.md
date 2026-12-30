# AGENTS.md

Bilingual (FR/EN) portfolio and blog of Bakate Idrissa Ba. Its job is to convince recruiters (a permanent position comes first), then freelance clients, so the content matters as much as the code.

The code is the reference: copy what is next to your change. `pnpm check` and `pnpm typecheck` enforce the rules a tool can check, and each error says what to do instead. Fix the code rather than the rule. A `biome-ignore` needs a reason a reviewer would accept.

## Where to look

- `src/features/projects`: the reference feature. Copy its structure for a new one.
- `CODING_STANDARDS.md`: the rules that need judgement. Read it before writing code, a test or a commit.
- `GLOSSARY.md`: the site's terms. Read it before naming anything.
- `docs/adr/README.md`: the decisions. Read the ADR an error names, and record a new one when you make a decision a newcomer would ask about.
- `tooling/biome`: the repository's own rules, with refused and accepted code in `tests/e2e/static-checks.spec.ts`.
- `src/lib/profile.ts`: identity, links, booking page and CV paths.
- `docs/agents/issue-tracker.md`: read it before creating or updating an issue.
- `gh issue view 1`: the spec of the redesign. Decide from it when an issue is ambiguous.

## Direction

- **Positioning**: the method (isolated, tested business domain: DDD, hexagonal architecture, TDD), never a framework. Angular is one skill among others. The interface says "Bakate Idrissa"; SEO, sharing and structured data say "Bakate Idrissa Ba".
- **Visual**: restraint. Generous whitespace, one accent colour, a strong heading font; no radial gradients, blurred blobs, over-rounded cards or tilt on hover. Content stays visible without JavaScript and honours `prefers-reduced-motion`.

## Recipe: add a project

1. **Scenarios first.** Add the project to `tests/e2e/projects-showcase.spec.ts` and, with a case study, to `project-case-studies.spec.ts`. Done when they fail for the missing project.
2. **Images.** 1600 px wide PNG files in `src/assets/projects/<project>/`.
3. **Words.** The French entry in `src/i18n/languages/fr/projects.ts`, then the English one: `pnpm typecheck` lists what is missing.
4. **Data.** The entry in `src/features/projects/data.ts`, in display order, under the key of step 3. Its images carry the keys of their texts: `pnpm typecheck` names the ones that do not match.
5. **Check.** Done when `pnpm check`, `pnpm typecheck` and `pnpm test:e2e` pass.

## What the code does not say

- `pnpm preview` does not work: the Vercel adapter refuses it. `vercel dev` serves the contact form's API route; the test suite runs its built function with Resend played by a stand-in.
- `pnpm exec playwright test <file>` runs on the last build; `pnpm test:e2e` builds first.
- `pnpm check:links` calls third-party sites, so it runs weekly in CI, not on pull requests.
- Brand icons come from `react-icons`: lucide 1.x dropped them.
