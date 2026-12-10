# Map Builder Cheat Sheet

A one-page cheat sheet of web tools for making maps, at **https://mapbuildercheatsheet.squidmaps.io**. Each tool is a colored card grouped by category. Hover, focus or tap a card to flip it for what the tool is for, its free plan and its lowest price. Presented by [squidmaps](https://squidmaps.io), which is on the list too and says so.

## Editing the list

All the data is in **`src/data/tools.json`**: the "prices checked" date, the categories and their colors, and one entry per tool. The page, `/index.md`, `/llms.txt` and the JSON-LD are all built from it. Types, labels and helpers are in `src/data/tools.ts`.

The easiest way to edit it is the local editor:

```sh
npm run edit     # http://localhost:4331
npm run dev      # in another terminal, to see changes on the site
```

- **Tools tab:** search and filter the list. "Missing data" filters show tools with an unknown free tier, map library or view policy, no icon, or no URL. Each tool's form shows a live preview of both faces of its card, and warns when the back doesn't fit.
- **Fetch icon:** downloads the tool's site icon to `public/logos/<id>.png`.
- **Categories tab:** edit names, descriptions and colors. Each color shows its contrast with white text; aim for 4.5 or more.
- **Saving:** ⌘S / Ctrl+S, or the Save button. The server checks the data first: unique ids, valid URLs, known categories. It writes the fields in a fixed order and drops empty ones.

The editor only listens on localhost and isn't part of the built site. Its code is in `scripts/editor/`.

Guidelines:

- **Keep it neutral.** Say what the tool does and what it costs, from its own site. Leave a field out rather than guess.
- **Prices.** Update "Prices checked" when you re-check prices. It drives the "Updated …" label and the sitemap's lastmod.
- **No URL** hides a tool on the site but keeps it in the data.
- **Map library.** Only record what you've seen on a live map. `scripts/detect-renderers.mjs` checks with headless Chromium; the comment at the top of the script says how to run it.
- **View limits.** Only when the tool's site says so.
- **Icons for many tools at once:** `npm run logos` (or `npm run logos -- <id> …`).
- **Share image:** run `python3 scripts/make-og.py` (needs Pillow) after adding tools, so its count is right.

## Developing

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

Built with Astro and Tailwind, with no client framework. The filter and the tap-to-flip are a small inline script in `src/pages/index.astro`.

| Path | What |
| --- | --- |
| `src/data/tools.json` | All tools and categories |
| `src/data/tools.ts` | Types, labels and helpers |
| `scripts/editor/` | The local editor (`npm run edit`) |
| `src/pages/index.astro` | The page: filters, sections, flip cards |
| `src/layouts/Layout.astro` | Head and meta tags, header, footer |
| `src/lib/markdown.ts` | `/index.md` and `/llms.txt` |
| `src/lib/structured-data.ts` | JSON-LD (an ItemList of SoftwareApplication) |

## Accessibility

- Both faces of every card are in the document, so screen readers and search engines read the full text without flipping.
- Keyboard: tabbing to a card's link flips the card.
- With reduced motion turned on, the back fades in and the card doesn't turn.
- Links that open a new tab say so.

## Deploying

`.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages on every push to `main`. This is the same setup as map-challenge-gallery:

1. In the repo's Settings → Pages, set Source to "GitHub Actions" and the custom domain to `mapbuildercheatsheet.squidmaps.io`.
2. Add a DNS `CNAME` record from `mapbuildercheatsheet.squidmaps.io` to `squidmaps-io.github.io`.

`public/CNAME` already holds the domain.
