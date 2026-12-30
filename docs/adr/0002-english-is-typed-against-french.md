# 2. English is typed against French

- Status: accepted
- Date: 2026-12-30

## Context

A key missing in English silently showed the French text. The heading of the articles' table of contents was missing this way.

## Decision

Each English file `satisfies TranslationOf<typeof french>` (`src/i18n/translation.ts`): the same keys at every depth, and as many items in each list. French, the default language, is the reference.

## Consequences

- A forgotten or leftover translation fails `pnpm typecheck`, which names it.
- Types see the keys, not the words: a text copied without being translated still passes.
