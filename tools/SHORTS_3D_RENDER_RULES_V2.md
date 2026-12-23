# CLAUDE 3D SHORT RENDER RULES (REFERENCE CARBON-COPY STANDARD) — user, 2026-12-18
Applies to ALL future Shorts. Strictest/newest rule wins over older files (SHORTS_RENDER_RULES.md, SHORTS_BUILD_SPEC.md, REF_STYLE.md).

**Update 2026-12-23:** the characters are now the 2.5D ink drawings in `new-character-and-camera/`, not 3D models. Sets, vehicles and props stay 3D. Section 1 still applies to how they look (they have no shoes or sandals).

## 1. LOCKED MASCOT & SECONDARY CHARACTERS
- Main mascot (every core beat & hook): 2.5D ink-drawn figure, large smooth white round head, thick crisp PURE-BLACK outline (replaces the old plum outline), minimal black eyes/brows/mouth, red baseball cap, yellow short-sleeved shirt, distinct clearly separated SOLID OPAQUE blue shorts, thin black arms/legs, grounded feet.
  - Optional period vest/accessory ONLY if layered cleanly with zero Z-fighting against the yellow shirt.
- Secondary characters/skeptics: same 2.5D body, distinct role/era outfits and hats.
- Mandatory look checks: pure-black outlines (ZERO purple halo/rim bleed); solid closed cap/hat crowns (no hollow donut tops when heads tilt down); ZERO plastic white glare blob on the red cap rim; ZERO stray black triangles on the yellow shirt; ZERO transparency, black leg bleed or merged pill-shaped lower body on the blue shorts.

## 2. POSE-TO-POSE ACTING & FACE-SNAPS
- Easing: anticipation (0.1–0.15 s) -> snappy ease-out pop -> brief overshoot/settle. Never slow linear drifting.
- Body language: aggressive lean into actions, 15–25° recoil on hits, subtle breathing bob on dialogue, grounded feet with contact shadows.
- Prop-locked hands: every character grips a real prop or anchor (tool, cane, lever, rope, newspaper, binoculars, caliper, wheel). BAN recycled double-fist hovering-chest idles and plank-straight arms; vary arm height, torso tilt and screen angle across consecutive shots.
- Face-snap swaps (instant on the word/SFX hit, never crossfade): smug half-lid smirk, frantic square-tooth grin, "> <" brace squint, "- -" deadpan blink, wide "O" shock, violet rage + twin ear steam puffs, nervous sweat drop.

## 3. CAMERA, LIGHTING & IN-WORLD 3D CUTAWAYS
- Cut cadence: storyboard's 22–26 shots (~2.2–3.0 s per angle). Never hold a static camera > 1.5 s.
- Opening (0:00–0:10): bright saturated outdoor/open lighting (vivid sky, crisp directional shadows, hard warm/cool contrast). Frame 0 mid-action with background threat/scale visible. BAN dim dark-brown indoor offices at 0:00–0:10.
- Camera moves: curved ease-in-out paths, 0.3–0.5 s punch-ins, sweeping elevated aerial pullbacks, foreground pass-bys, 2–4 frame impact shake. Hard cuts or crisp ~0.25 s directional whip-pans with motion blur. NO alpha-dissolve overlaps.
- Mood flips (day -> cobalt night -> warm lantern -> golden hour -> dark rainy POV) ONLY when the storyboard advances time or hits the reveal.
- In-world 3D cutaways ("You see..." reveal) inside the live set, not flat slides: peeled shell slices lifting, strata cross-sections, stress/heat gradient shaders, flip-number counters ("7 -> 0"), flip calendars ("MAY -> JULY"), countertop analogy props.
- Stylized FX: angular wood chips, spark lines, star glints, rolling loose wheels, flat translucent dust puffs. Smooth stylized water. ZERO cotton-ball foam or camo mud.
- Set discipline: max 3–4 reusable core 3D sets.

## 4. OUTPUT, CAPTIONS, TEXT & AUDIO (1080x1920)
- Always 1080x1920. ALL faces, readable diegetic signs and captions inside x 48–888, y 288–1248.
- Captions: 1 word (occasionally 2–3 quick words), lowercase/sentence-case, EXACT ElevenLabs MP3 timing; chunky bold rounded white sans-serif, heavy pure-black outline, subtle shadow, centred ~65–72% down the screen inside the safe zone.
- Zero UI clutter: NO hook banners, floating timers, stat badges or progress bars. Diegetic world signs only (1–4 bold uncropped words, letter-by-letter spelling check).
- Audio: VO dominant (exact MP3 sync); subtle mood-matched music bed + restrained physical SFX ducked 6–12 dB below narration. Clean hard cut after the final kicker line (no fade-out, no forced loop).

## 5. MANDATORY POST-RENDER STILL-FRAME QA (BEFORE EXPORT)
Inspect stills at: frame 0:00 (bright, mid-action, mute-readable); midpoint of every shot (no static holds, clipping, zombie-fist idles); every diegetic sign (uncropped, no typos); mascot close-up + down-tilted head (pure-black outline, closed cap crown, no glare blob, no chest triangle, opaque separated blue shorts, clean vest layering); exploded cutaway frame (clean slices, no flicker/clipping); caption safe-zone bounds + SFX ducking (6–12 dB below VO). Fix and re-render failing shots, then output the final MP4 + a brief timestamped PASS/FAIL report.
