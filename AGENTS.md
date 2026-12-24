# Binge

A TV show and episode tracker. It is a static React single-page app with no backend: show data comes from the [TVmaze API](https://www.tvmaze.com/api), and the library is saved in the browser's local storage.

## Commands

```bash
npm install
npm run dev        # http://localhost:5180
npm test           # Vitest, once
npx vitest run src/features/library/model/entry.test.ts   # one file
npm run typecheck
npm run build      # typechecks, then writes dist/
```

There is no linter or formatter. Match the surrounding code: no semicolons, single quotes, two-space indent, trailing commas. Before finishing a change, run `npm test` and `npm run build`.

## Structure

```
src/
  app/           Router, layout, providers
  api/tvmaze/    HTTP client, rate limiter, raw types, mapping to app types
  features/
    home/        The library: a page for each list, and an overview with up next, new episodes and total time
    lists/       Lists as text like "Friends (3), Dark": onboarding on the first visit, and Edit lists in the Profile menu
    search/      The search bar in the header, with its results below it
    shows/       Show page, backdrop, episode guide, queries, episode rules
    library/     Saved shows: model (pure logic + store), actions, cards
    profile/     Watch time, name and onboarding state
    backup/      Profile menu: export, import and reset
  shared/        UI pieces and helpers with no knowledge of features
  styles/        Design tokens and base styles
  test/          Fixtures for tests
```

Import across folders with the `@/` alias for `src/`. Styles are CSS modules next to their component. Tests are `*.test.ts` next to the code, run in Node without a DOM, and cover logic rather than components.

## Rules

### Data

- **Raw TVmaze types stay in `api/`.** The rest of the app uses `Show` and `Episode`.
- **All requests go through `getJson`**, which respects TVmaze's rate limit. Components use the options in `features/shows/queries.ts`.
- **Change the library through `useShowActions`**, which handles undo.
- **Changing what is saved?** Bump `version` in `library/model/store.ts` with a `migrate`, and `FILE_VERSION` in `backup/format.ts`. Libraries and export files from every earlier version must keep loading. People have no other copy of their data.

### Library logic

- **Shelves are derived.** In Progress and Finished Watching come from the marked episodes (`library/model/entry.ts`) and are never stored. Only `stopped` is, and marking another episode clears it, and `started`, which keeps a show listed as being watched or stopped before any episode is marked.
- **New Episode** labels are derived too: a show the person was caught up with has aired something since they last watched (`hasNewEpisode`). Those shows come first in In Progress.
- **Rewatches** are a count on each watched episode (`times`). Always total time with `minutesOf`.
- **Specials** add watch time but don't count towards finishing a show. Unaired episodes can't be marked.

### Interface

- **Page colour comes from artwork.** `shared/lib/tint.ts` picks it and sets `--tint`; `styles/global.css` derives the other surfaces from it.
- **Small poster first.** TVmaze only has full-size backgrounds, so `Backdrop` shows the poster until the large picture arrives.
- **Keep the TVmaze credit** in the footer. Its CC BY-SA license requires it.

## Deployment

A push to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes to https://teja2495.github.io/binge/. So **pushing to `main` releases to users.**

- The site lives under `/binge/`, while development runs at `/`. The workflow passes `--base`, and the router reads it from `import.meta.env.BASE_URL`. Never hard-code a path from the root: use router links, imported assets or `BASE_URL`.
- GitHub Pages has no rewrites, so the workflow copies `index.html` to `404.html` to make links like `/binge/shows/82` open the app.

The repository is public. Never commit secrets, personal details or a real exported profile (`binge-profile-*.json`).
