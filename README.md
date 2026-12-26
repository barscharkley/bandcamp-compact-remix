# Bandcamp Compact

A userscript that makes Bandcamp album pages **compact and tracklist-first**.

![Bandcamp Compact preview](preview.png)

- Tracklist and credits sit right at the top, under the release title
- Cover, player and buy options are grouped in one column
- "supported by" supporters block, recommendations and the page footer are hidden
- Unified, cleaner type and tighter spacing; fits a half-screen window at 100% zoom
- Adds a compact **volume bar** under the player
- Adds **preview MP3 download links** next to each track

## Install

1. Install the [ScriptCat](https://scriptcat.org/) extension in Brave, Chrome or Edge.
2. Open the [raw userscript](bandcamp-compact.user.js) and press **Install** (or paste its contents into a new ScriptCat script).
3. Open any album on `*.bandcamp.com/album/...`.

## Notes

- For album pages (`*.bandcamp.com/album/*`).
- Download links save the free 128 kbps preview stream Bandcamp serves to every page.
- Volume level is remembered in `localStorage` (`bcModernVolume`).
