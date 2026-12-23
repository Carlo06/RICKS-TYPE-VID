# Reference style study (7 reference shorts, studied frame by frame)

This is the oldest rules file. The newer files listed in `CLAUDE.md` win where they disagree (captions, length, dissolves, hook text).

## Characters & facial expressions
- Bean-head characters with a white face and a thick black outline (about 1.5% of frame width). Bodies are capsule-shaped with stick limbs. Hats and costumes do the identifying: chef hat, bicorne, bowler, pith helmet, Pickelhaube, cowboy hat with goggles.
- Faces are big in frame. Most shots are medium or close-up, and the face is often 25–45% of frame width. A character is often half-cropped at the frame edge.
- The expression kit is entirely line-drawn and changes per beat (every 1–2 s):
  - Brows: angled V for anger, flat for deadpan, one raised for a smirk, and tilted up at the inner end for worry.
  - Eyes:
    - dots for neutral
    - big round O eyes with dot pupils for shock
    - closed ^ ^ arcs for happy
    - half-lidded lines for bored or smug
    - one eye squinting
    - spiral or red eyes for dazed
  - Mouths: small o, a downturned frown arc, a wide D grin with a teeth grid, a gritted-teeth rectangle, and a big open yell (dark inside, with tongue).
  - Extras: a blue sweat drop, white steam puffs from the head, purple or red face fill for rage, pink blush, a moustache that moves with the mouth, and speed lines behind a panicked character.
  - Combined, these sell every line: deadpan plus flat brows for irony, a grin with closed eyes for "boss is happy", O-eyes with sweat for panic.
- Poses: leaning, pointing, arms up, sitting with legs crossed, peeking around doors. Heads tilt about 10–15°.

## Colour & light
- Very saturated, and each scene has a deliberate palette: golden-hour orange against deep blue, purple and blue nights with warm amber practical lights, candy reds and golds for royal interiors, lime and teal for offices.
- Bloom on every light source. Volumetric god rays, lens flare and sun glare. A warm key light with a cool fill, plus rim light on characters.
- Night is never black. It is blue or violet with an orange window or lantern glow and moonlight.

## Background design quality
- These are dense dioramas. Every surface has pattern or texture: tufted throne fabric with studs, patterned carpets, wood grain, brick, stone, tiled ceilings and snow-capped fences.
- Many storytelling props with readable text: signs such as "DON'T HIT THIS TREE", "DAYS SINCE LAST CRASH 0" and "FIRST LINE IN GETS IT ALL!", plus labels, plaques and newspapers.
- Depth layers: a foreground prop (often blurred), the mid-ground character, and a detailed far background such as a city, mountains or a skyline. Wide-angle lens; DOF blur on the foreground and background.
- Life in the background: smoke, snow, rain streaks, dust, birds, flags, people in windows and lit windows at night.
- Interiors have lamps hanging in shot, windows with a bright exterior, and shelves full of objects.

## Camera
- Wide-angle with strong perspective. Low angles looking up at big objects. Top-down and overhead shots. POV shots (through a windshield or through a window). Extreme close-ups on objects (a coin, a bowl, a lock). Dutch tilts.
- The camera never stops. Every shot has a push-in, a dolly, an orbit or a crane move, and some are fast swoops (an 8-frame dive from a medium shot to an object close-up).

## Shot speed / transitions
- A new setup every 1.8–3 s (median about 2.2 s); 25–35 setups per minute.
- Hard cuts on word beats, fast camera fly-throughs between setups, whip and motion-blur transitions, and a few dissolves or double exposures.

## Captions
- One word at a time, sometimes 2–3 short words ("now the", "the emperor,", "into the stump.").
- White heavy sans (like Inter Black or Montserrat ExtraBold) with a thin black outline (about 2 px at 576 wide, so about 4 px at 1080) and a soft drop shadow.
- Small: cap height is about 2.4% of frame height, so a font size of about 64 at 1080×1920. Centred horizontally at about 70% of frame height (y ≈ 1355).
- No pop animation, no colour highlight. The word switches on the exact voice onset and stays until the next word. Punctuation is kept.

## How this is applied in our pipeline (default for every video from Hinterkaifeck on)
- **Captions:** `tools/make_subs.py` is the reference style: Inter Black 76, white, 5 px outline and soft shadow, pos(540,1355), no pop, no highlight, original case and punctuation. Fast short words are grouped. The old big yellow style is kept as `make_subs_pop.py`.
- **Grade** (main.js ink pass):
  - per-light `sat` of 1.1–1.3, plus a `bloom` value per light
  - a clamp followed by a 25% S-curve
  - vignette about 0.16–0.34
- **Palettes:**
  - day: blue sky with warm sun
  - dusk and morning: golden against deep blue
  - night: blue or violet with warm windows (never black)
  - interiors: amber lamps; attic/moonlight: blue with a lift
- **Expressions:** change on every beat. All 58 faces are in `FACE25` in `new-character-and-camera/new-character.js`. Effects: `sweat`, `lines` (shock lines), `steam`, `joy`, `zzz`, plus `blush`.
- **Cameras:**
  - a new setup about every 1.8–2.2 s (two keys on consecutive frames make a hard cut)
  - every camera key defaults to `easeOut`, so moves burst in and settle
  - wide fov 54–64 for low angles, plus close-ups, top-down shots, ECUs and POV
- **Sets:** props with readable text, such as signs, calendars, newspaper mastheads and plaques. Dense textures, foreground objects, and lights that glow.
- **Audio:** a quiet swish on each hard cut.

## Retention rules (from the user's review of Hinterkaifeck v2)
- **Hook (0–3 s):** open cold on the most gripping image of the story, matched to the first line: a face, a threat, a mystery (e.g. glowing eyes hiding in the dark). Never open on an establishing aerial.
- **No dead zones:** never more than about 1.5 s without a character or a story-driving prop on screen. Landscape-only shots are allowed once (the single "where" reveal), and short.
- **Don't zoom.** Keep the fov constant within a setup and use gentle moves (trucks, slow dollies, orbits), not punch-ins. Mostly medium and close shot sizes. Wides only for the one location reveal, the night house and the ending.
- Each context line gets a visual that says it: date → a calendar close-up, "a family" → the family on screen, "noticing things" → a worried face plus the threat in the background.
- The threat or villain recurs as a visual motif (here, the shade figure with glowing eyes) through the setup scenes.

## Rules from the user's review of Hinterkaifeck v3 (override anything above that conflicts)
- **Stay factual on true stories.** No supernatural or invented threats: no glowing eyes, ghosts or shadow figures. Only show what the record supports. For a "someone was hiding" story, imply the presence through evidence (footprints, sounds, dust, an empty hiding place), never by showing a figure.
- **Hook for a true crime:** the real location, e.g. the farmhouse at night with one lit window and a slow push toward it.
- **One consistent look: cinematic 3D environments with the flat 2.5D ink characters.**
  - Environments use smooth physically lit materials (`MeshStandardMaterial`), not 2-step toon shading. No black ink outlines on the world (`inkK = 0`). Moderate saturation (sat about 1.05–1.2), atmospheric fog, faint film grain, real light sources (lantern point lights, a daylight spot through a gap).
  - No toy-like geometry: no lollipop trees, stacked smooth cones, cartoon flat clouds or cone mountains. Use jagged spruce tiers with tint variation, soft blurred clouds and ridge-line mountains with a snowline.
  - Every character is a flat ink drawing from `new-character-and-camera/`. No 3D-modelled creatures.
- **Evidence scenes must show exactly what the narration names**, big and readable. For example: a body-shaped hollow pressed into a straw bed, shifted roof tiles with daylight through the gap, the rope. No unrelated props in those shots.
- **Export:** always 1080×1920. The chat preview shows a downscaled copy, so check with ffprobe and say so.

## Hook checklist (every video, first 3 seconds)
- **Frame 1 is already moving and talking.** Trim any silence before the voice so it starts on frame 0. No fade-in, logo, title card or establishing pause.
- **Open on the most gripping image** that matches the first line: the place, the evidence or the face of the story. It must be factual, with no invented threats. The camera is already in motion.
- **Hook text on screen** from 0 to about 2.5 s: at most 6 words, big, in the top third, apart from the captions, posing the story's question (e.g. "Someone was hiding in their attic"). Captions run as usual from frame 0.
- **Fast first cuts:** the first cut comes by 1.5–2 s, with 2–3 setups in the first 3 s.
- **Sound from frame 0:** a low hit or riser plus ambience under the first word. Music is ducked but present.
- **Check the script's first line before production.** If it doesn't open on the mystery or the stakes, suggest a stronger first line to the user before they record. If the voiceover is already recorded, build the hook around its first line.
- **QA:** make a contact sheet of the first 3 s at 6 fps and check the hook reads with the sound off.

## Particle and grain limits (Oktoberfest review)
- Confetti, dust and snow: a few hundred large flakes near the camera, only in the shots that need them. Thousands of tiny specks over a deep set read as a sandstorm.
- Film grain stays subtle (shader amplitude ~0.008). Heavier grain looks like dust over the whole frame.
- Ground under a warm dusk or orange haze should not be sandy brown; use pavement, grass or darker earth so the shot doesn't read as dusty.

## Grounding and framing (Oktoberfest v2 review)
- Every card gets a soft dark contact shadow under its feet (blob alpha ~0.88, no fog on it). In backlit or dusk scenes add a warm tint to the cards so they match the light. Keep the ground light enough that the shadows read.
- No empty foreground: in group shots bring the characters close and keep the camera low (about 1.1 m) so they fill the middle of the frame and faces and props read on a phone. Avoid a bottom third of bare ground.
- Every character in a group shot takes part in the beat: no stiff bystander with arms down when the others cheer.
- Hat feathers and thin props must not cross a mug or face so they read as something else (the white tyrol quill became a dark tuft).
- Cloud sprites fade to fully transparent at their texture edges, so no sprite box shows against the sky.
- Export is always full-bleed 1080×1920 (9:16, SAR 1:1), with no letterbox bars.

## Benchmark rules (Oktoberfest v4 frame-by-frame review; these override anything above that conflicts, including "Don't zoom")
- **Alternate shot distance.** Cut between tiny-characters-in-a-huge-set wides (high crane or super-wide) and chest-up close-ups. Never run several identical mid shots in a row.
- **Faces change at least every 2 s.** Cycle the expression presets inside a shot (rage+steam, panic+sweat, wide laugh, deadpan, shock+lines). Background crowds and grandstands animate too (3 crowd texture variants flipped every 4 frames, jumping guests); never copy-paste frozen faces.
- **Physical gags over signs.** Show the idea with props the characters touch: mugs stacking until they bury someone, stamps, flying calendars. A sign with a changing number alone is not enough.
- **Contradictions get marked.** When the narration says something was NOT there (e.g. modern tents in 1810), slam a red X stamp over it and/or desaturate the shot.
- **A cutaway/diagram beat around 0:40–0:55:** e.g. a top-down map on a table that builds stage by stage with pop-ins and a timeline. Dates on it must be factual.
- **Snappy camera:** whip-pans (yaw plus horizontal motion blur over about 3 frames) into new locations, crash-ins onto shocked faces (a fast dolly over about 6 frames), ground-level tracking for races and walks. Each gets a sound (whoosh, hit, boing).
- **No glitches:** no doubled features on animal cards, no cut-off sign text (frame the whole word or none of it), no props from another era or scene visible behind a set (hide them per scene).
- **Loop ending:** the last shot cuts back toward the opening frame so the replay is seamless.
- **Captions:** one bold pure-white word at a time, thick black outline, no colour highlight, in the lower-third safe zone (centred at 468,1185 inside the safe box). Use tools/make_subs_word.py.
- **Script formula (for scripts not yet recorded):** open in media res on the strangest image, bridge with a "You see…" line into the context, and end on the payoff or loop, with no moral wrap-up.
