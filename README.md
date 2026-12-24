# Binge

Track the TV shows and episodes you watch. Data comes from the [TVmaze API](https://www.tvmaze.com/api). There is no backend: your library is saved in the browser and can be exported and imported as a file.

## Run it

```bash
npm install
npm run dev      # http://localhost:5180
npm test
npm run build    # typechecks, then writes dist/
```

When hosting `dist/`, serve `index.html` for unknown paths so links like `/shows/82` work.

## Structure

```
src/
  app/           Router, layout, providers
  api/tvmaze/    HTTP client, rate limiter, raw types, mapping to app types
  features/
    home/        Up next with Continue Watching, then Watchlist, new episodes, Finished and Stopped Watching rows, total time
    add-watched/ First visit: turns a typed list like "Friends (3), Dark" into watched shows
    search/      Header search with quick results, and the search page
    shows/       Show page, backdrop, episode guide, queries, episode rules
    library/     Saved shows: model (pure logic + store), actions, cards
    profile/     Watch time, genres
    backup/      Export and import
  shared/        UI pieces and helpers with no knowledge of features
  styles/        Design tokens and base styles
```

## Rules worth keeping

- **Raw TVmaze types stay in `api/`.** The rest of the app uses `Show` and `Episode`.
- **Shelves are derived.** Continue Watching and Finished Watching come from the marked episodes (`library/model/entry.ts`) and are never stored. Only `stopped` is, and marking another episode clears it.
- **Rewatches** are a count on each watched episode (`times`). Always total time with `minutesOf`.
- **Specials** add watch time but don't count towards finishing a show. Unaired episodes can't be marked.
- **Change the library through `useShowActions`**, which handles undo.
- **Changing what is saved?** Bump `version` in `library/model/store.ts` with a `migrate`, and `FILE_VERSION` in `backup/format.ts`.
- **Page colour comes from artwork.** `shared/lib/tint.ts` picks it and sets `--tint`; `styles/global.css` derives the other surfaces from it.
- **Small poster first.** TVmaze only has full-size backgrounds, so `Backdrop` shows the poster until the large picture arrives.
- **All requests go through `getJson`**, which respects TVmaze's rate limit.
