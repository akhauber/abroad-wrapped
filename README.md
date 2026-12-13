# Abroad Wrapped 2026

A fullscreen, presenter-controlled, editorial-style React presentation. Anime.js drives motion; D3 draws the interactive vote charts. No raw ballots are published.

## First-time deployment

1. In Settings → Pages, choose GitHub Actions.
2. In Settings → Secrets and variables → Actions, create a **repository secret** named `SHEET_CSV_URL` using the Google Sheets CSV endpoint. Do not put the link in code or commit raw survey exports.
3. Run **Refresh and deploy Wrapped** from the Actions tab. Without the secret, the seeded aggregate snapshot still builds and deploys.
4. The site is served at https://akhauber.github.io/abroad-wrapped/.

The workflow refreshes approximately every 30 minutes. It keeps the last valid committed aggregate on network/schema failures, checks for changes, tests the parser, builds, and publishes changed content. GitHub may delay scheduled runs. The first run generates and commits a lockfile; subsequent builds use npm ci.

## Editing content

Edit `src/data/content.json`: travel values, moments (rank, title, story, photo), opening and closing lines, portraits, gallery, first/last photo, manually reviewed extra responses and gratitude. Use paths such as `photos/moment-5.jpg` relative to the `public/` directory. Put licensed audio in `public/music/`, with chapter names as keys in the music object. Assets are preloaded at the readiness screen and the current results are bundled into the build. Missing assets become placeholders. Large assets increase startup time.

Edit `scripts/schema.json` to approve new destination/food/hangout aliases or update the roster. Unknown open-ended answers become “Other responses”; raw stories, individual ballots, photo URLs and unapproved questions never enter the public results. Two sensitive questions remain excluded. All public data and files are inspectable, regardless of UI reveal state.

## Controls

Space/Right advances or reveals; Left goes back one state; F fullscreen; M mute; G slide navigator; R replay; Escape closes navigator. The browser remembers the last position for the same presentation version. Start explicitly to enable audio. Audio files are not included.

## Local development

```sh
npm install
npm run dev
npm run build
python3 -m unittest discover -s tests
```

To test sync against a local CSV without committing it: `python3 scripts/sync.py /path/to/data.csv`. The output is a sanitized aggregate only. Never commit your raw CSV. Review all personal content before publishing it.
