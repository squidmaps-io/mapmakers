# Map Builder Cheat Sheet

A neutral, one-page cheat sheet of web map makers at mapbuildercheatsheet.squidmaps.io, published by squidmaps (which is on the list too).

## What belongs on the list

### Main grid

**A tool belongs here if someone could reasonably use it instead of squidmaps: a general-purpose, no-code web app where you put your own data on a map, style it, and get a web map at a URL (to share or embed) or an exported image.**

Every part has to hold:

- **No-code.** The main way to use it is a visual editor. An API on the side is fine; libraries, SDKs and developer tools are out.
- **Web-based.** It works in a desktop browser. Tools that are mainly mobile apps are out.
- **Your data, your styling.** You draw, import, paste or describe your own places, lines, areas or figures, and you control how they look. You can start a map from scratch in the editor. Tools that only turn a spreadsheet or CSV into pins, style a basemap (e.g. for prints), or embed a single address are out.
- **A map is the output.** A web map at a link or an embed, or an image. Data hosting, CRMs, route planners and event platforms, where the map is a means to something else, are out.
- **Self-service.** Anyone can sign up and start making maps on their own, free or by paying online. Tools you can only get by contacting sales, booking a demo or requesting a quote are out.
- **General-purpose.** It can make many kinds of maps. A tool aimed at one audience is fine if the maps themselves are general (Maps4News and Datawrapper for newsrooms, Proxi for downtowns). A tool built for one narrow job (store locators, booking maps, sales territories) is out.

These are the **main grid**: the flip cards, which are squidmaps' competitive field. The site calls them general-purpose map makers.

### Specialized tools

Below the grid is a compact list of tools that make one kind of map well (store locators, spreadsheet-to-pins, sales territories, editors for map data like geojson.io, and so on). They're useful to someone with exactly that need, but they aren't general-purpose map makers. A tool goes on this list if it's **self-service, works in a web browser, puts your own data on a map, and does one specific job** that someone might search for. Their categories have `"tier": "list"` in `tools.json`.

### Left off entirely

Tools that don't work, aren't open for sign-up, or aren't really for making maps (event platforms, developer libraries, directories of ready-made maps, print-only basemap styling) don't appear at all. Add each one to `src/data/excluded.json` with a one-line reason, so the decision isn't revisited. If you're unsure, leave the tool off and say why.

## Writing entries

- Data lives in `src/data/tools.json`. Edit it with `npm run edit` (local editor at http://localhost:4331), or by hand.
- Keep every entry neutral and factual, from the tool's own site: what it's for, whether it has a free plan or only a trial, and its lowest price. Leave a field empty rather than guess.
- Only record a map library (`renderer`) seen on a live map, and view limits only when the tool's site states them.
- After adding or removing tools, run `python3 scripts/make-og.py` so the share image's count is right.
