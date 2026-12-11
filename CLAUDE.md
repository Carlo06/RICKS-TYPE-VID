# Shorts pipeline notes
- Standing style for ALL videos: follow tools/REF_STYLE.md (studied from the user's 7 reference shorts):
  - clean, moderately saturated cinematic grade with bloom on light sources
  - expressive faces that change per beat (sweat, shock lines, steam, blush). Use the full FACE range, incl. the new ones in roman.js: sob, pleading, despair, weary, grimace, exhausted, thirsty, hopeful, horror, dread, desperate, startled (new eye kinds teary/sad/wide/tired/sparkle, mouths cry/gasp/grit/pout/dry/pant in toonbase.js). Copy these from amazon/web into each new project.
  - dense sets with readable text props
  - close, low and wide camera angles with constant motion
  - a new setup every about 2 s, alternating huge wides and chest-up close-ups; faces change every 2 s; prop gags; whip-pans and crash-ins on shocked faces; a diagram/cutaway beat; loop back to the opening frame (see Benchmark rules)
  - captions from tools/make_subs_word.py: one bold pure-white word at a time, thick black outline, no highlight, LOCKED to one fixed lower-third y for every word (y=1382, ~28% from the bottom; user request), never jumping per shot; frame shots so bodies sit clear of that line where possible
- MAIN CHARACTER BY GENRE (user, 2026-12-11): NBA / basketball / sports stories use MILO as the hero (outfit key `milo` in roman.js: orange hoodie with hood, teal scarf, brown hair, navy pants; never recoloured). SURVIVAL stories use the yellow-shirt / blue-shorts / red-cap man (`capman`, below). Other cast never wear the hero's outfit.
- Survival hero (user's pick 2026-12-10): flat 2D cartoon man with a white oval head, thick black outline, expressive eyebrows, yellow shirt, blue shorts, red cap. Outfit key `capman` in roman.js OUTFITS:
  `capman: { tunic: "#f2c230", pants: "#2f6fd0", skin: "#fbf7f2", cap: "#d8302a", shorts: true, shoes: "#f1efe9" }`
  (needs the `shorts` and `nocap` support in roman.js/antdraw.js from the heat project). Never recoloured or restyled; other cast must not wear this outfit.
- Look: cinematic 3D environments with simple 2D cartoon characters (smooth lit materials, no world outlines, no toy geometry, all characters and animals are 2D cards). True stories stay factual: no supernatural figures. Evidence shots show exactly what the narration names. See the v3-review rules at the end of tools/REF_STYLE.md.
- Hook (every video): voice and motion start on frame 0, the most gripping factual image, a hook text of 6 words or fewer for 0–2.5 s, the first cut by 2 s, a sound hit at frame 0, and a first-3-s QA sheet. Full checklist in tools/REF_STYLE.md.
- Scripts: for every "WHAT IF" topic, write the script + storyboard with tools/SCRIPT_FORMULA.md (45-60 s, EXACTLY 20 scenes, pain-first close-up hook, one character, mid-thought loop ending, exact output format).
- VIDEO LENGTH (user, 2026-12-10): every video is 45-60 s long. Size scripts, cuts and pacing to land the final video in that range.
- Standing rules:
  - Voice at 1.2x (atempo); music about -22 dB under the voice with ducking; SFX peaks no more than 0.5x the voice peak. No screechy/piercing sounds (user, 2026-12-11): no screech(), no glitch(), birds/crickets soft and low-passed, rustle/swish band-limited, low-pass the SFX bus at ~4.5 kHz and music at ~5 kHz (see amazon/audio.py).
  - The music cuts before the twist and a sting plays. Music also drops to silence for 0.3 s right before each pivot line ("But here's...", "Then comes...").
  - Loop: the final frame must match frame 0's camera distance and framing (no close-up end into a wide start); no stray voice tails at splices. Vary the lighting between scenes. Master to -14 LUFS.
  - Run QA. Progress updates: send the user ONLY ONE image per update (one combined contact sheet), never several files (user: it uses up their weekly limit). Keep sends to a minimum. No render progress updates: give one estimated finish time (in Philippine time, PHT = UTC+8, plus minutes left), then stay silent until the video is delivered (saves the user's limits).
  - Deliver ONLY the subtitled version (user: "do not add anymore the NO Subtitle, I only use the w/ subtitle one"). No clean version.
  - Report the exact time from receipt to delivery.
