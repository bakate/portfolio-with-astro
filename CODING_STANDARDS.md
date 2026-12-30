# Coding standards

These rules apply to every contribution, human or agent, and need judgement: what a tool can check is in `pnpm check` and `pnpm typecheck` instead (ADR 0001).

## Language

- Code, comments, docs, commits and pull requests are in English, even when the issue or the conversation is in French.
- The site speaks French and English, and every visible change lands in both. A route exists twice, `src/pages/<route>` and `src/pages/en/<route>`, as thin files over the same feature screen; articles are MDX under `src/features/{blog,tips}/content/{fr,en}/`.
- Names use the terms of `GLOSSARY.md`, with no synonyms.

## Code

- What needs no interaction stays a static `.astro` file; an interactive part is a React island.
- Validate untrusted input once, at the boundary, with Zod, and trust the type inside.
- A list with search and pickers is a `FilterableList`.
- In `.astro` markup, render a conditional element with a ternary that ends in `null`, never with `&&`. The linter checks it in `.tsx` only.
- No comment by default. One stays for a why the code cannot show: a security or privacy reason, a workaround, an external constraint.

## Tests

A test is a scenario a Product Manager could read to confirm a behaviour, so that the code can change entirely while its tests stay. The linter checks its `Given …, when …, then …` name and that selectors, requests and assertions stay out of its body, not what it observes.

- The only level is Playwright, in `tests/e2e/`, on the built site. A test reads what a visitor or a crawler sees, never a CSS class, and finds elements by role, accessible name, visible text or a section's anchor (`#hero`).
- The body is Given builders, one action, then checks, all helpers of `tests/e2e/support/`.
- Expected values are written out, not worked out as the code does. This overrides any general guideline to share constants with production code.
- A repository script or rule is tested as a black box: its scenarios hand it files and read its report. Local servers stand in for third-party sites.
- Each scenario goes red when the behaviour it names breaks. Check it once by breaking the code.

## Commits and pull requests

- Conventional commits, with an optional scope from `commitlint.config.js`. The pull request title becomes the commit on `main`.
- The description is short: what changes and why, and its issue (`Closes #2`).
