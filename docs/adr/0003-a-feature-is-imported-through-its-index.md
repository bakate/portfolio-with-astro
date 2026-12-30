# 3. A feature is imported through its index

- Status: accepted
- Date: 2026-12-30

## Context

The template forbids a feature from importing another one. Here the home page exists to compose the others: it shows projects and experience.

## Decision

A page or a feature imports another feature through `@/features/<feature>`, its `index.ts`. Its other files are private. `tooling/biome/feature-public-api.grit` checks it.

## Consequences

- A feature's files can move without touching its callers.
- The contact API route imports `src/features/contact/server.ts` directly, with a `biome-ignore`: the index would load the whole page into the server function.
