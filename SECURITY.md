# Security

## Reporting a vulnerability

Please report it privately through GitHub: open the repository's **Security** tab and choose **Report a vulnerability**. Do not open a public issue for it. Say what you ran, what happened, and what you expected; a small deck file that reproduces it helps most.

## What the tools do and do not protect against

- A deck is a web page. Opening, linting, snapshotting or recording a deck runs its HTML and JavaScript in a browser (headless Chromium with its default sandbox for the tools). Treat a deck from someone you do not know like any other file from them.
- The tools read local files only from the deck's own folder. A reference that leaves it (`../`, an absolute path, a symlink pointing out) is blocked in the headless browser and refused by `bundle-share.mjs`. `BEATDECK_ALLOW_OUTSIDE_FILES=1` switches this off; use it only for decks you wrote.
- The tools do not block a deck's network requests.
- Nothing in this repository runs at install time beyond `npm install` and Playwright's Chromium download.
