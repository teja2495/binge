# Binge

Track the TV shows and episodes you watch, right in your browser.

The standalone app needs no account or backend. Your library is saved in your browser, and you can export it to a file and import it again on another device.

## Features

- **Lists** for shows In Progress, Finished Watching, Stopped Watching and on your Watchlist. Progress moves shows between lists for you.
- **Quick setup.** Type the shows you've already seen as text, like `Friends (3), Dark`, where the number is how often you watched it.
- **Episode guide** to mark single episodes, whole seasons or whole shows, including specials.
- **New episode labels** when a show you were caught up with airs something new.
- **Ratings, rewatches and total watch time.**
- **Export, import and reset** from the Profile menu.
- **Installs as an app** on phones and computers, and opens without a connection.

## Your data

Your library is kept in this browser's local storage, so clearing site data deletes it. Export your profile now and then to keep a copy.

Searches and show lookups go directly from your browser to the TVmaze API. Pictures come from TVmaze too.

## Install it

Choose **Install app** in the Profile menu. It appears when your browser supports it. On a Mac in Safari, use File > Add to Dock instead.

On iPhone and iPad, the installed app keeps a separate library from the browser. Export your profile in the browser and import it in the app to move it over.

Without a connection you can open your library, but searching and loading episodes need one.

## Run it locally

You need a current version of [Node.js](https://nodejs.org). No API key is needed.

```bash
git clone https://github.com/teja2495/binge.git
cd binge
npm install
npm run dev      # http://localhost:5180
```

| Command | What it does |
| --- | --- |
| `npm test` | Runs the unit tests |
| `npm run typecheck` | Checks types |
| `npm run build` | Checks types, then writes `dist/` |
| `npm run preview` | Serves the built `dist/` |

## Hosting

Serve `dist/` from the root of a domain, and return `index.html` for unknown paths so links like `/shows/82` work. Installing and offline use need HTTPS. Serve `sw.js` without long-term caching, so updates arrive.

### ChatGPT Sites

Run `npm run build:sites` to build and check the Worker in `dist-sites/server/index.js`. This mode relies on identity headers supplied by ChatGPT Sites and requires a connection to open the app. It separates libraries by account in this browser. Sign-in does not sync your library across devices.

The standalone build and local preview still use `dist/`. Keep the hosted deployment manifest in the Sites checkout. Deploy only the packaged Worker and its hosting metadata.

## Built with

React, TypeScript, Vite, React Router, TanStack Query, Zustand and Zod. See [AGENTS.md](AGENTS.md) for how the code is organised and the rules it follows.

## Credits

Show data and images come from [TVmaze](https://www.tvmaze.com), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Binge is not affiliated with TVmaze.

## License

The code is available under the [MIT License](LICENSE).
