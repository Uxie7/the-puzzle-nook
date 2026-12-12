# The Puzzle Nook

A cozy browser jigsaw puzzle: watercolour artwork, gentle interactions, no timers.

## Features
- A growing library of illustrated puzzles, organised by category
- 24, 48 or 100 interlocking pieces
- Portrait, landscape and square artwork, shown uncropped
- Drag and drop, snapping, connected groups that move together
- Zoom, Move view, Fit, Reference image, progress bar and Reset
- Saved progress, saved puzzles, completed and recently played
- Search and category filters; layouts for phone, tablet and desktop

## Running it
Open `index.html`, or serve the folder:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000. Fonts load from Google Fonts, with system fallbacks offline.

## Project structure
| File | Purpose |
|---|---|
| `index.html` | Home: daily puzzle, collections, recently played |
| `explore.html` | Search and category filtering |
| `play.html` | Puzzle board |
| `collection.html` | Completed, saved and recent puzzles |
| `together.html` | Puzzle Together (coming soon) |
| `backend/server.py` | FastAPI server: rooms, live sync and snapping |
| `backend/requirements.txt` | Server dependencies |
| `nook.js` | Puzzle list, page rendering, puzzle engine, saving |
| `nook.css` | Colours, layout, responsive rules |
| `art.js` | Artwork embedded as data URIs |
| `ARTCREDITS.md` | Artwork attribution and licence status |

Each HTML page loads the same three shared files and picks its view from `data-page` or the URL hash, for example `play.html#play-lake-48`.

## How the puzzle engine works
- Pieces are Bézier paths drawn on an HTML canvas. Edge shapes are generated from the puzzle ID and piece count, so they are the same on every load.
- Each piece stores its position, group and locked state. Neighbours dropped close together merge into one group.
- A group placed at its correct board position locks.

## Puzzle Together
Coming soon. Private rooms where friends solve the same puzzle. The room server lives in `backend/`.

## Deploying
The site is static. Import the repository into any static host with no build command, using the repository root as the publish folder.

## Saving
Progress is stored in the browser's `localStorage` under the key `nook`. It does not sync across browsers or devices.

## Adding a puzzle
1. Add the image to `art.js` under a new ID (letters and numbers only, no hyphens).
2. Add `['id','Title','Category']` to the list `P` at the top of `nook.js`.
3. Record it in `ARTCREDITS.md`.
