# Ricks-type vertical cartoon shorts

Pipeline for 1080×1920, 30 fps cartoon shorts: Three.js scenes rendered frame by frame in headless Chromium, with synthesized music and SFX, ffmpeg finishing and word-by-word captions.

- `CLAUDE.md`: standing rules for every video.
- `tools/REF_STYLE.md`: the reference style study and retention rules.
- `tools/make_subs.py`: reference-style captions (`make_subs_pop.py` is the old yellow pop style).
- One folder per video (`hk`, `molasses`, `mumia`, `second-moon`, `synod`):
  - `web/`: the scene, characters (`roman.js`, bundled into `toon.js`), camera and shot plan (`story.js`), and the renderer page.
  - `render.mjs`: `node render.mjs <outdir> "<a-b>" <step> <quality>` (set `RESUME=1` to skip existing frames).
  - `audio*.py`: music and SFX mix. `finish2.sh`: loudness, encode and QA.
  - `timing.py`, `work/words.json`, `script.txt`: voice timing and script.

Media is not stored here. Voiceovers (`voice.mp3`), mixes, rendered frames and final videos must be added locally before re-rendering. `node_modules` must link to Playwright.
