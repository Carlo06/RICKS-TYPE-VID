# Ricks-type vertical cartoon shorts

Pipeline for 1080×1920, 30 fps cartoon shorts: Three.js scenes rendered frame by frame in headless Chromium, with synthesized music and SFX, ffmpeg finishing and word-by-word captions.

- `CLAUDE.md`: standing rules for every video.
- `tools/REF_STYLE.md`: the reference style study and retention rules.
- `tools/make_subs_word.py`: the current captions, one bold white word at a time (`make_subs.py`, `make_subs_chunk.py` and `make_subs_pop.py` are older styles).
- One folder per video (`hk`, `molasses`, `mumia`, `second-moon`, `synod`, `okt`, `jump`):
  - `web/`: the scene, characters (`roman.js`, bundled into `toon.js`), camera and shot plan (`story.js`), and the renderer page.
  - `render.mjs`: `node render.mjs <outdir> "<a-b>" <step> <quality>` (set `RESUME=1` to skip existing frames).
  - `audio*.py`: music and SFX mix. `finish.sh` / `finish2.sh`: loudness, encode (clean and subtitled) and QA.
  - `timing.py`, `work/words.json`, `script.txt`: voice timing and script.

Media is not stored here. Voiceovers (`voice.mp3`), mixes, rendered frames and final videos must be added locally before re-rendering. `node_modules` must link to Playwright.
