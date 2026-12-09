# Shorts pipeline notes
- Standing style for ALL videos: follow tools/REF_STYLE.md (studied from the user's 7 reference shorts):
  - clean, moderately saturated cinematic grade with bloom on light sources
  - expressive faces that change per beat (sweat, shock lines, steam, blush)
  - dense sets with readable text props
  - close, low and wide camera angles with constant motion
  - a new setup every about 2 s, alternating huge wides and chest-up close-ups; faces change every 2 s; prop gags; whip-pans and crash-ins on shocked faces; a diagram/cutaway beat; loop back to the opening frame (see Benchmark rules)
  - captions from tools/make_subs_word.py: one bold pure-white word at a time, thick black outline, no highlight, in the lower-third safe zone (y≈1460), never sitting on a character's body
- MAIN CHARACTER (every video, user's pick): MILO, the curious everyman in an orange hoodie. Outfit key `milo` in roman.js OUTFITS:
  `milo: { tunic: "#e86a3a", pants: "#2e3550", skin: "#fbf7f2", hair: "#3a2418", hood: true, scarf: "#2f9e8f", shoes: "#f1efe9" }`
  (orange hoodie with pouch, teal scarf, dark-brown hair, navy pants, white sneakers; reference sheet kept locally, not in this repo). Milo is the hero/viewpoint of every short, never recoloured or restyled; other cast must not wear orange hoodies. When a new project's roman.js lacks `milo`, add this exact line.
- Look: cinematic 3D environments with simple 2D cartoon characters (smooth lit materials, no world outlines, no toy geometry, all characters and animals are 2D cards). True stories stay factual: no supernatural figures. Evidence shots show exactly what the narration names. See the v3-review rules at the end of tools/REF_STYLE.md.
- Hook (every video): voice and motion start on frame 0, the most gripping factual image, a hook text of 6 words or fewer for 0–2.5 s, the first cut by 2 s, a sound hit at frame 0, and a first-3-s QA sheet. Full checklist in tools/REF_STYLE.md.
- Standing rules:
  - Voice at 1.2x (atempo); music about -22 dB under the voice with ducking; SFX peaks no more than 0.5x the voice peak.
  - The music cuts before the twist and a sting plays. Vary the lighting between scenes. Master to -14 LUFS.
  - Run QA, and send progress contact sheets during production.
  - Always deliver a subtitled version and a clean version.
  - Report the exact time from receipt to delivery.
